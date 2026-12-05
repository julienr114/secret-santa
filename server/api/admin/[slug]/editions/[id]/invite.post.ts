import { eq } from 'drizzle-orm';
import { secretSantas } from '#server/database/schema';
import { requireEdition } from '#server/http/edition';
import { generateInviteCode } from '#server/utils/invite';

// Gives a Secret Santa a new invitation link (ticket 244): the old one
// stops working. The link exists from the creation and lives until the
// draw; it has no setting, and nothing to open or close. Once drawn,
// nothing renews it.
export default defineEventHandler(async (event) => {
  const { db, edition: santa } = await requireEdition(event);
  if (santa.status !== 'preparing') {
    throw createError({ statusCode: 409, statusMessage: 'invite_drawn' });
  }
  const inviteCode = generateInviteCode();
  await db
    .update(secretSantas)
    .set({ inviteCode })
    .where(eq(secretSantas.id, santa.id));
  return { inviteCode };
});
