import { z } from 'zod';
import type { H3Event } from 'h3';
import type { Db } from '#server/database/client';
import { countIdeas } from '#server/database/caps';
import {
  createIdea,
  findListPerson,
  personAccountOf,
} from '#server/database/lists';
import { markKindSeen } from '#server/database/news';
import { tellNewIdeas, tellTicked } from '#server/database/newsEvents';
import type { GiftListRow } from '#server/database/schema';
import { requireRoom } from '#server/http/caps';
import { ticksAnonymous } from '#server/http/anonymous';
import { dataKeyOf, nowIso } from '#server/http/context';
import { requireReach } from '#server/http/listLink';
import { notFound } from '#server/http/errors';
import { validatedBody } from '#server/http/validate';
import { splitIdea } from '#server/utils/lists';
import { newIdeaSchema } from '#server/utils/listSchemas';

// « Une autre idée pour Inès… » (ticket 249, docs/spec/v3/listes.md): an
// idea written on the list of someone else, by one who neither holds the
// list nor is that person. It is a suggestion; ticking it, from the start
// or later, is offering it.

const suggestionSchema = newIdeaSchema.extend({
  /** Offered by its author from the start (the box is ticked). */
  ticked: z.boolean().default(false),
});

/**
 * A suggestion for a person of a list, from a request. Those who hold the
 * list, and the person themself, write an idea of the list instead: they
 * get a 403. The mode anonyme the author has on this list is kept on the
 * idea, and on the tick when there is one.
 * @param event - The request.
 * @param db - The database.
 * @param list - The list.
 * @param only - The accounts the list is read for (the draw's right).
 * @param by - The account that writes.
 * @param holds - Whether they hold the list.
 * @returns The id of the idea.
 */
export const suggestIdea = async (
  event: H3Event,
  db: Db,
  list: GiftListRow,
  only: readonly string[] | null,
  by: string,
  holds: boolean,
) => {
  const body = await validatedBody(event, suggestionSchema);
  if (!(await findListPerson(db, list.id, body.listPersonId))) {
    throw notFound();
  }
  await requireReach(db, list, only, { listPersonId: body.listPersonId });
  const person = await personAccountOf(db, list.id, body.listPersonId);
  if (holds || person === by) {
    throw createError({ statusCode: 403, statusMessage: 'not_a_suggestion' });
  }
  const split = splitIdea(body.text);
  const url = body.url ?? split?.url ?? null;
  if (!split && !url) {
    throw createError({ statusCode: 400, statusMessage: 'empty_idea' });
  }
  await requireRoom('ideas', countIdeas(db, list.id));
  const anonymous = await ticksAnonymous(db, list.id, by);
  const id = await createIdea(
    db,
    list.id,
    body.listPersonId,
    { text: split?.text ?? '', url },
    body.after,
    { by, anonymous, ticked: body.ticked },
  );
  const now = nowIso();
  // The news go through the same grouping as an idea of the list, text
  // never told: a suggestion counts as a new idea for those who read it
  // (ticket 252). The person is told nothing of who ticks it (rule 4).
  await tellNewIdeas(
    db,
    {
      listId: list.id,
      listPersonId: body.listPersonId,
      by,
      dataKey: await dataKeyOf(event),
    },
    now,
  );
  if (body.ticked) {
    await tellTicked(db, { listId: list.id, by, hideFrom: person }, now);
  }
  await markKindSeen(db, by, 'hint_request', now);
  setResponseStatus(event, 201);
  return { id };
};
