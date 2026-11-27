import { z } from 'zod';
import { useDb } from '#server/database/client';
import { clearNews } from '#server/database/news';
import { requireAccount } from '#server/http/auth';
import { nowIso } from '#server/http/context';
import { validatedBody } from '#server/http/validate';

// « Effacer » and « Tout effacer » (ticket 178): news wiped from « Quoi
// de neuf », which counts as seen and does not come back. The answer says
// what was wiped, so that « Annuler » puts back exactly that. Only my own
// news are touched.
const bodySchema = z.union([
  z.object({ all: z.literal(true) }),
  z.object({ ids: z.array(z.string().min(1).max(64)).min(1).max(100) }),
]);

export default defineEventHandler(async (event) => {
  const user = await requireAccount(event);
  const body = await validatedBody(event, bodySchema);
  return clearNews(
    useDb(event),
    user.accountId,
    'all' in body ? { all: true } : { ids: body.ids },
    nowIso(),
  );
});
