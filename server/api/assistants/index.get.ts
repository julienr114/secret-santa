import { useDb } from '#server/database/client';
import { assistantsOf, callsOf } from '#server/database/assistants';
import { requireAccount } from '#server/http/auth';
import { nowIso, secretsOf } from '#server/http/context';
import { callsKeptSince } from '#server/utils/assistant';

// « Mes assistants » (ticket 133, CompteAssistants): the assistants
// plugged to the account, what they did in the last 30 days, and the
// address to give to an assistant.
export default defineEventHandler(async (event) => {
  const user = await requireAccount(event);
  const db = useDb(event);
  const [plugged, calls] = await Promise.all([
    assistantsOf(db, user.accountId),
    callsOf(db, user.accountId, callsKeptSince(nowIso())),
  ]);
  return {
    address: `${secretsOf(event).baseUrl}/mcp`,
    assistants: plugged.map((row) => ({
      id: row.id,
      name: row.name,
      canWrite: row.canWrite,
      canClaim: row.canClaim,
      canOrganize: row.canOrganize,
      createdAt: row.createdAt,
      lastUsedAt: row.lastUsedAt,
    })),
    calls,
  };
});
