import { useDb } from '#server/database/client';
import { revokeAssistant } from '#server/database/assistants';
import { requireAccount } from '#server/http/auth';
import { notFound } from '#server/http/errors';
import { nowIso } from '#server/http/context';

// « Débrancher » (ticket 133, CompteAssistants): the token stops working
// at once.
export default defineEventHandler(async (event) => {
  const user = await requireAccount(event);
  const done = await revokeAssistant(
    useDb(event),
    user.accountId,
    getRouterParam(event, 'id') ?? '',
    nowIso(),
  );
  if (!done) throw notFound();
  return { ok: true };
});
