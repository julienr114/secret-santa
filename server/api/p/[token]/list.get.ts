import { findMyListFor } from '#server/database/listSharing';
import { reusableListsFor } from '#server/database/listReuse';
import { requireMyDraw } from '#server/http/drawList';

// « Ma liste de cadeaux », from my Secret Santa (tickets 107, 201, 204): my
// list for the event if I have one (a list I hold where I figure, in the
// event), else none, and then the lists of my other occasions I could take
// up (« Quelle liste de cadeaux ? »). Nothing is changed here.
export default defineEventHandler(async (event) => {
  const { db, group, account } = await requireMyDraw(event);
  const held = await findMyListFor(db, account.id, group.id);
  return {
    list: held?.id ?? null,
    reusable: held ? [] : await reusableListsFor(db, account.id, group, true),
  };
});
