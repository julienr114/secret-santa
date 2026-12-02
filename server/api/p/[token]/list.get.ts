import { findMyListFor } from '#server/database/listSharing';
import { requireMyDraw } from '#server/http/drawList';

// « Ma liste de cadeaux », from my Secret Santa (tickets 107, 201): my
// list for the event if I have one (a list I hold where I figure, in the
// event), else none. Nothing is changed here.
export default defineEventHandler(async (event) => {
  const { db, group, account } = await requireMyDraw(event);
  const held = await findMyListFor(db, account.id, group.id);
  return { list: held?.id ?? null };
});
