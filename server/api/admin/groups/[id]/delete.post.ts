import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { useDb } from '#server/database/client';
import { parties } from '#server/database/schema';
import { deleteParty } from '#server/database/partyDelete';
import { requireSuperAdmin } from '#server/http/auth';
import { notFound } from '#server/http/errors';
import { validatedBody } from '#server/http/validate';

// Deletes a group with everything it owns (`deleteParty`). Super-admin only,
// and irreversible, so the request must repeat the group's identifier (a
// POST with a body: a body on DELETE is not carried reliably by every
// runtime).
const bodySchema = z.object({ confirm: z.string() });

export default defineEventHandler(async (event) => {
  const admin = await requireSuperAdmin(event);
  const id = getRouterParam(event, 'id') ?? '';
  const { confirm } = await validatedBody(event, bodySchema);
  const db = useDb(event);
  const [group] = await db
    .select()
    .from(parties)
    .where(eq(parties.id, id))
    .limit(1);
  if (!group) throw notFound('group_not_found');
  if (confirm.trim() !== group.slug) {
    throw createError({ statusCode: 400, statusMessage: 'wrong_confirmation' });
  }
  await deleteParty(db, group, admin.accountId);
  return { ok: true };
});
