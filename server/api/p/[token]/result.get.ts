import { requirePersonalLink } from '#server/http/personal';
import { readResult } from '#server/http/result';
import { unwrap } from '#server/http/errors';
import { canReveal } from '#server/utils/personal';

// The result read again by someone who already discovered it, for the page
// of what the one they give to likes: not counted, not journaled (the
// consultation is the touch of the envelope, `reveal`). Before they looked,
// nothing.
export default defineEventHandler(async (event) => {
  const context = await requirePersonalLink(event, { afterTheYear: true });
  unwrap(canReveal(context.edition.status));
  if (context.participation.viewCount === 0) {
    throw createError({ statusCode: 403, statusMessage: 'not_discovered' });
  }
  return readResult(event, context);
});
