import { z } from 'zod';
import { saveDrawNote } from '#server/database/drawNotes';
import { nowIso } from '#server/http/context';
import { requirePersonalLink } from '#server/http/personal';
import { validatedBody } from '#server/http/validate';
import { IDEA_TEXT_MAX } from '#server/utils/lists';

// « J'offre autre chose à Inès » without a list (ticket 232): a note tied to
// my draw, which only I read. Written, or changed.
const bodySchema = z.object({
  text: z.string().trim().min(1).max(IDEA_TEXT_MAX),
});

export default defineEventHandler(async (event) => {
  const { db, participation, edition } = await requirePersonalLink(event);
  // One notes the person one discovered, or that the reveal shows.
  if (participation.viewCount === 0 && !edition.revealedAt) {
    throw createError({ statusCode: 409, statusMessage: 'result_not_seen' });
  }
  if (edition.status !== 'drawn') {
    throw createError({ statusCode: 409, statusMessage: 'draw_not_done' });
  }
  const { text } = await validatedBody(event, bodySchema);
  await saveDrawNote(db, participation.id, text, nowIso());
  return { text };
});
