import { z } from 'zod';
import { newListForDraw } from '#server/database/drawLists';
import { reuseList } from '#server/database/listReuse';
import { santaNameForSubject } from '#server/database/editions';
import { findMyListFor, myListFor } from '#server/database/listSharing';
import { requireMyDraw, takeMyDraw } from '#server/http/drawList';
import { nowIso } from '#server/http/context';
import { notFound } from '#server/http/errors';
import { validatedBody } from '#server/http/validate';
import { drawListTitle, IDEA_TEXT_MAX } from '#server/utils/lists';
import { localeOf } from '#shared/i18n';
import { HINT_TEXT_MAX } from '#shared/utils/hints';
import { writeFirstThing } from '#server/http/firstThing';

// « Ma liste de cadeaux », from my Secret Santa (tickets 107, 136, 201):
// my list for the event if I have one, else a new one, made for the event
// like any new list, a draft, with me on it already, first
// (V3ListeSecretNouvelle), named « Idées pour le Secret Santa ». The one
// who drew me sees it as a member of the event once I publish it. With
// `from` (ticket 204, « Reprendre une liste de cadeaux »): a list I hold in
// another occasion, which is then in this one too, in its state.
// `text` and `lately` (Q-106): the first idea written on the empty page of my
// list makes the list, and is the first thing on it.
const bodySchema = z.object({
  from: z.string().min(1).max(40).optional(),
  text: z.string().trim().max(IDEA_TEXT_MAX).optional(),
  lately: z.string().trim().max(HINT_TEXT_MAX).optional(),
});

export default defineEventHandler(async (event) => {
  const context = await requireMyDraw(event);
  const { db, group, account, person, edition } = context;
  // The body is optional: asking for my list alone sends none.
  const { from, text, lately } =
    (await validatedBody(event, bodySchema.optional())) ?? {};
  await takeMyDraw(context);
  if (!from && (text || lately)) {
    const id = await writeFirstThing(event, context, account, {
      text: text ?? '',
      lately: lately ?? '',
    });
    return { id, created: true };
  }
  if (from) {
    const verdict = await reuseList(
      db,
      account.id,
      group,
      from,
      nowIso(),
      true,
    );
    if (verdict === 'in_the_way') {
      throw createError({
        statusCode: 409,
        statusMessage: 'already_in_occasion',
      });
    }
    if (verdict !== 'ok' && verdict !== 'here') throw notFound();
    return { id: from, created: false };
  }
  const held = await findMyListFor(db, account.id, group.id);
  if (held) return { id: held.id, created: false };
  const id = await myListFor(db, account.id, group, async () => {
    const made = await newListForDraw(
      db,
      account.id,
      group,
      drawListTitle(
        localeOf(person.language),
        await santaNameForSubject(db, edition),
      ),
    );
    // Already on another list of the event this year (ticket 201).
    if (!made) {
      throw createError({
        statusCode: 409,
        statusMessage: 'already_in_occasion',
      });
    }
    return made.id;
  });
  // Made here: its visit opens on it (ticket 149).
  return { id, created: true };
});
