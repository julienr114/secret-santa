import { listsOfAccount } from '#server/database/adminLists';
import { findAccountById } from '#server/database/accounts';
import { useDb } from '#server/database/client';
import { requireSuperAdmin } from '#server/http/auth';
import { notFound } from '#server/http/errors';

// « Listes de cadeaux » of the sheet of an account (ticket 202,
// V3AdminCompteListes), for the super-admin only: one line per gift list it
// holds, with its occasions, how many gift ideas it has and who holds it
// with the account. Counts and names: nothing of what is written on it.
export default defineEventHandler(async (event) => {
  await requireSuperAdmin(event);
  const db = useDb(event);
  const id = getRouterParam(event, 'id') ?? '';
  if (!(await findAccountById(db, id))) throw notFound('account_not_found');
  return { lists: await listsOfAccount(db, id) };
});
