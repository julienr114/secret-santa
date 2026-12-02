import { z } from 'zod';
import { deleteListAsAdmin } from '#server/database/adminLists';
import { useDb } from '#server/database/client';
import { requireSuperAdmin } from '#server/http/auth';
import { nowIso } from '#server/http/context';
import { notFound } from '#server/http/errors';
import { tellListDeleted } from '#server/http/moderation';
import { validatedBody } from '#server/http/validate';

// « Supprimer la liste de cadeaux » by the super-admin (ticket 202,
// V3AdminListeSupprimer): the list, its ideas, its ticks, its links with
// the occasions and its public link go, for everyone, with no way back. The
// reason is required: those who held it read it in their email. The action
// is in the journal of the administration, and the line « La liste de
// cadeaux a été supprimée » of « Quoi de neuf » is the deletion's own.
// A POST with a body: a body on DELETE is not carried by every runtime.
const bodySchema = z.object({
  reason: z.string().trim().max(1000).default(''),
});

export default defineEventHandler(async (event) => {
  const admin = await requireSuperAdmin(event);
  const { reason } = await validatedBody(event, bodySchema);
  if (reason === '') {
    throw createError({ statusCode: 422, statusMessage: 'reason_required' });
  }
  const db = useDb(event);
  const deleted = await deleteListAsAdmin(
    db,
    {
      id: getRouterParam(event, 'id') ?? '',
      adminId: admin.accountId,
      reason,
    },
    nowIso(),
  );
  if (!deleted) throw notFound('list_not_found');
  await tellListDeleted(event, db, deleted, reason, null);
  return { ok: true };
});
