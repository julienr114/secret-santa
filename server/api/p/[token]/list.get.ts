import { and, eq } from 'drizzle-orm';
import { findMyListFor } from '#server/database/listSharing';
import { reusableListsFor } from '#server/database/listReuse';
import { familyMembers } from '#server/database/schema';
import { requireMyDraw } from '#server/http/drawList';

// « Ma liste de cadeaux », from my Secret Santa (tickets 107, 201, 204): my
// list for the event if I have one (a list I hold where I figure, in the
// event), else none, and then the lists of my other occasions I could take
// up (« Quelle liste de cadeaux ? »), and my « Moi » card, where the tastes
// are written (Q-106). Nothing is changed here, nothing is made: a list is
// made by the first idea.
export default defineEventHandler(async (event) => {
  const { db, group, account } = await requireMyDraw(event);
  const held = await findMyListFor(db, account.id, group.id);
  const [self] = await db
    .select({ id: familyMembers.id })
    .from(familyMembers)
    .where(
      and(
        eq(familyMembers.accountId, account.id),
        eq(familyMembers.isSelf, true),
      ),
    )
    .limit(1);
  return {
    list: held?.id ?? null,
    reusable: held ? [] : await reusableListsFor(db, account.id, group, true),
    self: self?.id ?? null,
  };
});
