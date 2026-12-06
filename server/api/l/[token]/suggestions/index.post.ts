import { requireAccount } from '#server/http/auth';
import { listOfLink } from '#server/http/listLink';
import { roleOnList } from '#server/http/lists';
import { suggestIdea } from '#server/http/suggestions';

// « Une autre idée pour Inès… » (ticket 249): a suggestion written on the
// list of someone else, by the link. It needs an account, and is not for
// those who hold the list or the person themself, who write an idea of
// the list.
export default defineEventHandler(async (event) => {
  const user = await requireAccount(event);
  const { db, list, only } = await listOfLink(event);
  const { role } = await roleOnList(db, list, user.accountId);
  return suggestIdea(event, db, list, only, user.accountId, role === 'holder');
});
