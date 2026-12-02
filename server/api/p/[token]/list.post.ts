import { newListForDraw } from '#server/database/drawLists';
import { santaNameForSubject } from '#server/database/editions';
import { findMyListFor, myListFor } from '#server/database/listSharing';
import { requireMyDraw, takeMyDraw } from '#server/http/drawList';
import { drawListTitle } from '#server/utils/lists';
import { localeOf } from '#shared/i18n';

// « Ma liste de cadeaux », from my Secret Santa (tickets 107, 136, 201):
// my list for the event if I have one, else a new one, made for the event
// like any new list, a draft, with me on it already, first
// (V3ListeSecretNouvelle), named « Idées pour le Secret Santa ». The one
// who drew me sees it as a member of the event once I publish it.
export default defineEventHandler(async (event) => {
  const context = await requireMyDraw(event);
  const { db, group, account, person, edition } = context;
  await takeMyDraw(context);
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
