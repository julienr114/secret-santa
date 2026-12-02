import { reusableListsFor } from '#server/database/listReuse';
import { requireParty } from '#server/http/party';

// « Reprendre une liste de cadeaux », from an occasion (docs/spec/v3/
// listes.md, ticket 204): the lists I hold in my other occasions that
// could be in this one too, for its members.
export default defineEventHandler(async (event) => {
  const { db, party, account } = await requireParty(event);
  return reusableListsFor(db, account.id, party, false);
});
