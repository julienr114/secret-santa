import { deleteDrawNote } from '#server/database/drawNotes';
import { requirePersonalLink } from '#server/http/personal';

// Takes my note about the one I drew away (ticket 232).
export default defineEventHandler(async (event) => {
  const { db, participation } = await requirePersonalLink(event);
  await deleteDrawNote(db, participation.id);
  return { ok: true };
});
