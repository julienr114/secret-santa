import { useDb } from '#server/database/client';
import { exportOfAccount } from '#server/database/personalData';
import { requireAccount } from '#server/http/auth';
import { nowIso } from '#server/http/context';
import { exportFileName } from '#server/utils/personalData';

// « Télécharger mes données » (ticket 131, CompteDonnees): one file, at
// once, with what the application keeps about the logged-in account, and
// nothing of another one. Never a result of a draw.
export default defineEventHandler(async (event) => {
  const user = await requireAccount(event);
  const data = await exportOfAccount(useDb(event), user.accountId);
  if (!data) throw createError({ statusCode: 404, statusMessage: 'not_found' });
  const now = nowIso();
  setResponseHeaders(event, {
    'content-type': 'application/json; charset=utf-8',
    'content-disposition': `attachment; filename="${exportFileName(now)}"`,
    'cache-control': 'no-store',
  });
  return JSON.stringify({ exportedAt: now, ...data }, null, 2);
});
