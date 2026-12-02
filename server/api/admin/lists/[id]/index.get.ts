import { adminListOf } from '#server/database/adminLists';
import { useDb } from '#server/database/client';
import { requireSuperAdmin } from '#server/http/auth';
import { notFound } from '#server/http/errors';

// A gift list for the administration (ticket 202, V3AdminListe), for the
// super-admin only: who holds it, where it is seen, how many gift ideas it
// has and how many are ticked. Never who ticked what, never whom anybody
// gives to: counts, and the link to see it as its members do.
export default defineEventHandler(async (event) => {
  await requireSuperAdmin(event);
  const list = await adminListOf(
    useDb(event),
    getRouterParam(event, 'id') ?? '',
  );
  if (!list) throw notFound('list_not_found');
  return list;
});
