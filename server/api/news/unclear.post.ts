import { z } from 'zod';
import { useDb } from '#server/database/client';
import { unclearNews } from '#server/database/news';
import { requireAccount } from '#server/http/auth';
import { validatedBody } from '#server/http/validate';

// « Annuler », just after wiping (ticket 178): the news show again, and
// those that were not seen are not seen again.
const ids = z.array(z.string().min(1).max(64)).max(100);
const bodySchema = z.object({ ids, unseen: ids });

export default defineEventHandler(async (event) => {
  const user = await requireAccount(event);
  const body = await validatedBody(event, bodySchema);
  await unclearNews(useDb(event), user.accountId, body);
  return { ok: true };
});
