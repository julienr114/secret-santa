import { z } from 'zod';
import { bornWithName, readPending } from '#server/http/signup';
import { validatedBody } from '#server/http/validate';
import { nameSchema } from '#server/utils/people';

// « Comment tu t'appelles ? » (ticket 180, V3Prenom): an address proved by
// a link or a code, with no account yet, gives its first name, and the
// account is born with it, with its session. Without a proved address in
// the session (none, or kept for more than an hour), nothing is created.
const bodySchema = z.object({ firstName: nameSchema });

export default defineEventHandler(async (event) => {
  const { firstName } = await validatedBody(event, bodySchema);
  const pending = await readPending(event);
  if (!pending) {
    throw createError({ statusCode: 401, statusMessage: 'unauthorized' });
  }
  const user = await bornWithName(event, { ...pending, firstName });
  if (!user) {
    throw createError({ statusCode: 401, statusMessage: 'unauthorized' });
  }
  setResponseHeader(event, 'Cache-Control', 'no-store');
  return { user };
});
