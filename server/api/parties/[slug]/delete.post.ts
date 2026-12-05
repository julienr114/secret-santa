import { partyIsEmpty } from '#server/utils/parties';
import { deleteParty } from '#server/database/partyDelete';
import { requireParty } from '#server/http/party';
import { giftListParties, secretSantas } from '#server/database/schema';
import { count, eq } from 'drizzle-orm';

// An organiser deletes an event with nothing in it (ticket 241): no Secret
// Santa of any year, no gift list. It takes along what the super-admin's
// deletion takes (members, journal, news). Otherwise 409: the page does
// not offer it, and the server does not trust the page.
export default defineEventHandler(async (event) => {
  const { db, party, account } = await requireParty(event, 'organiser');
  const [santas] = await db
    .select({ n: count() })
    .from(secretSantas)
    .where(eq(secretSantas.partyId, party.id));
  const [lists] = await db
    .select({ n: count() })
    .from(giftListParties)
    .where(eq(giftListParties.partyId, party.id));
  if (!partyIsEmpty(santas?.n ?? 0, lists?.n ?? 0)) {
    throw createError({ statusCode: 409, statusMessage: 'party_not_empty' });
  }
  await deleteParty(db, party, account.id);
  return { ok: true };
});
