import { countIdeas } from '#server/database/caps';
import { requireRoom } from '#server/http/caps';
import type { H3Event } from 'h3';
import { eq } from 'drizzle-orm';
import type { z } from 'zod';
import type { Db } from '#server/database/client';
import { claimsOfLists, deleteClaimsOfIdeas } from '#server/database/claims';
import {
  claimedIdeas,
  createIdea,
  findIdea,
  findListPerson,
  personAccountOf,
} from '#server/database/lists';
import {
  giftListIdeas,
  type GiftListIdeaRow,
  type GiftListRow,
} from '#server/database/schema';
import { notFound } from '#server/http/errors';
import { markKindSeen } from '#server/database/news';
import { tellNewIdeas } from '#server/database/newsEvents';
import { dataKeyOf, nowIso } from '#server/http/context';
import { validatedBody } from '#server/http/validate';
import { splitIdea } from '#server/utils/lists';
import {
  lineRights,
  seesLine,
  type LineAction,
} from '#server/utils/suggestions';
import { ideaPatchSchema, newIdeaSchema } from '#server/utils/listSchemas';

// Writing the ideas of a list (README 22.19, 22.20), the same for those
// who hold it, in its document, and for a person linked to their account,
// by the link, in their own section. `may` says whether the one asking
// may write for a person of the list.

/** Whether the one asking may write the ideas of a person of the list. */
type May = (listPersonId: string) => boolean | Promise<boolean>;

/**
 * A new idea for a person of the list, after another one or last, from a
 * body already read: the routes and the assistant (ticket 133) write
 * through it. An address in the text becomes its link; a line left empty
 * is not kept.
 * @param db - The database.
 * @param list - The list.
 * @param may - Who may write for whom.
 * @param by - The account that writes.
 * @param body - The idea, from `newIdeaSchema`.
 * @param dataKey - The key of the personal links, for the news.
 * @returns The id of the idea.
 */
export const createIdeaFor = async (
  db: Db,
  list: GiftListRow,
  may: May,
  by: string,
  body: z.infer<typeof newIdeaSchema>,
  dataKey: CryptoKey,
) => {
  if (
    !(await findListPerson(db, list.id, body.listPersonId)) ||
    !(await may(body.listPersonId))
  ) {
    throw notFound();
  }
  const split = splitIdea(body.text);
  const url = body.url ?? split?.url ?? null;
  if (!split && !url) {
    throw createError({ statusCode: 400, statusMessage: 'empty_idea' });
  }
  await requireRoom('ideas', countIdeas(db, list.id));
  const id = await createIdea(
    db,
    list.id,
    body.listPersonId,
    { text: split?.text ?? '', url },
    body.after,
  );
  // The news (ticket 120): those who may open the list are told; and
  // whoever asked me for ideas has had some.
  const now = nowIso();
  await tellNewIdeas(
    db,
    { listId: list.id, listPersonId: body.listPersonId, by, dataKey },
    now,
  );
  await markKindSeen(db, by, 'hint_request', now);
  return id;
};

/**
 * A new idea for a person of the list, from a request.
 * @param event - The request.
 * @param db - The database.
 * @param list - The list.
 * @param may - Who may write for whom.
 * @param by - The account that writes.
 * @returns The id of the idea.
 */
export const addIdea = async (
  event: H3Event,
  db: Db,
  list: GiftListRow,
  may: May,
  by: string,
) => {
  const body = await validatedBody(event, newIdeaSchema);
  const id = await createIdeaFor(
    db,
    list,
    may,
    by,
    body,
    await dataKeyOf(event),
  );
  setResponseStatus(event, 201);
  return { id };
};

/** Who writes: their account, and whether they hold the list. */
export type Who = { accountId: string; holds: boolean };

/**
 * Refuses what one may not do to a suggestion (docs/spec/v3/listes.md,
 * règle 5; ticket 252): 404 when they may not even read it (without a
 * session), 403 when they read it and may not do this to it.
 * @param db - The database.
 * @param list - The list.
 * @param idea - The suggestion.
 * @param who - Who asks.
 * @param action - What they ask.
 * @returns Once checked.
 */
export const requireSuggestionRight = async (
  db: Db,
  list: GiftListRow,
  idea: GiftListIdeaRow,
  who: Who,
  action: LineAction,
) => {
  const [person, claims] = await Promise.all([
    personAccountOf(db, list.id, idea.listPersonId),
    claimsOfLists(db, [list.id]),
  ]);
  const on = claims.filter((claim) => claim.ideaId === idea.id);
  const isPerson = person !== null && person === who.accountId;
  // Without a session, one cannot tell who holds the list (ticket 252).
  if (!seesLine({ accountId: who.accountId }, { suggestion: true })) {
    throw notFound();
  }
  const rights = lineRights(
    { accountId: who.accountId, holds: who.holds, isPerson },
    {
      title: idea.isTitle,
      suggestion: true,
      author: idea.suggestedBy,
      tickedByMe: on.some((claim) => claim.accountId === who.accountId),
      tickedByOthers: on.some((claim) => claim.accountId !== who.accountId),
    },
  );
  if (!rights.includes(action)) {
    throw createError({ statusCode: 403, statusMessage: 'forbidden' });
  }
};

const ideaOf = async (
  event: H3Event,
  db: Db,
  list: GiftListRow,
  may: May,
  who: Who,
  action: LineAction,
) => {
  const idea = await findIdea(
    db,
    list.id,
    getRouterParam(event, 'ideaId') ?? '',
  );
  if (!idea) throw notFound();
  // A suggestion follows the rights of its line, not the section's.
  if (idea.suggestedBy !== null) {
    await requireSuggestionRight(db, list, idea, who, action);
  } else if (!(await may(idea.listPersonId))) {
    throw notFound();
  }
  return idea;
};

/**
 * An idea corrected, from a body already read, even once ticked; an
 * address pasted in it becomes its link.
 * @param db - The database.
 * @param idea - The idea.
 * @param body - What changes, from `ideaPatchSchema`.
 * @returns Once saved.
 */
export const changeIdeaFor = async (
  db: Db,
  idea: GiftListIdeaRow,
  body: z.infer<typeof ideaPatchSchema>,
) => {
  // Someone gives it: it stays an idea (ticket 152).
  if (body.title && (await claimedIdeas(db, [idea.id])).size > 0) {
    throw createError({ statusCode: 409, statusMessage: 'idea_claimed' });
  }
  const split = body.text === undefined ? null : splitIdea(body.text);
  const title = body.title ?? idea.isTitle;
  await db
    .update(giftListIdeas)
    .set({
      // Changed, it is no longer the idea taken from an old list (lot 27).
      carriedFrom: null,
      ...(body.text === undefined ? {} : { text: split?.text ?? '' }),
      ...(body.url !== undefined
        ? { url: body.url }
        : split?.url
          ? { url: split.url }
          : {}),
      ...(body.stars === undefined ? {} : { stars: body.stars }),
      ...(body.title === undefined ? {} : { isTitle: body.title }),
      ...(body.whatTheySee === undefined
        ? {}
        : { suggestionSees: body.whatTheySee }),
      // A title has neither link nor stars.
      ...(title ? { url: null, stars: 0 } : {}),
    })
    .where(eq(giftListIdeas.id, idea.id));
};

/**
 * An idea corrected by touching it, from a request.
 * @param event - The request.
 * @param db - The database.
 * @param list - The list.
 * @param may - Who may write for whom.
 * @param who - Who asks.
 * @returns Once saved.
 */
export const changeIdea = async (
  event: H3Event,
  db: Db,
  list: GiftListRow,
  may: May,
  who: Who,
) => {
  const body = await validatedBody(event, ideaPatchSchema);
  // What those who hold the list read of a suggestion is its author's to
  // choose, from the start; the rest is the right to write it.
  const choosing = Object.keys(body).every((key) => key === 'whatTheySee');
  const idea = await ideaOf(
    event,
    db,
    list,
    may,
    who,
    choosing ? 'chooseWhatTheySee' : 'edit',
  );
  // A suggestion is for one person: no stars, never a title.
  if (idea.suggestedBy !== null && (body.stars || body.title)) {
    throw createError({ statusCode: 400, statusMessage: 'suggestion' });
  }
  if (idea.suggestedBy === null && body.whatTheySee !== undefined) {
    throw createError({ statusCode: 400, statusMessage: 'not_a_suggestion' });
  }
  // The name of one in mode anonyme stays hidden.
  if (idea.suggestionAnonymous && body.whatTheySee === 'gift_and_name') {
    throw createError({ statusCode: 409, statusMessage: 'anonymous_mode' });
  }
  await changeIdeaFor(db, idea, body);
  return { ok: true };
};

/**
 * An idea deleted, with who gave it.
 * @param db - The database.
 * @param idea - The idea.
 * @returns Once deleted.
 */
export const dropIdeaFor = async (db: Db, idea: GiftListIdeaRow) => {
  await db.batch([
    ...deleteClaimsOfIdeas(db, [idea.id]),
    db.delete(giftListIdeas).where(eq(giftListIdeas.id, idea.id)),
  ]);
};

/**
 * An idea deleted, with who gave it. An idea already ticked asks for a
 * confirmation on the screen first.
 * @param event - The request.
 * @param db - The database.
 * @param list - The list.
 * @param may - Who may write for whom.
 * @param who - Who asks.
 * @returns Once deleted.
 */
export const dropIdea = async (
  event: H3Event,
  db: Db,
  list: GiftListRow,
  may: May,
  who: Who,
) => {
  const idea = await ideaOf(event, db, list, may, who, 'delete');
  await dropIdeaFor(db, idea);
  return { ok: true };
};
