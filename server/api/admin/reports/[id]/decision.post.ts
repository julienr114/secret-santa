import { z } from 'zod';
import { removeListForAdmin } from '#server/database/adminLists';
import { useDb } from '#server/database/client';
import { decideReport, findReport } from '#server/database/reports';
import { requireSuperAdmin } from '#server/http/auth';
import { nowIso } from '#server/http/context';
import { notFound } from '#server/http/errors';
import { tellDecision, tellListDeleted } from '#server/http/moderation';
import { validatedBody } from '#server/http/validate';
import {
  DECISIONS,
  canReopen,
  decisionsFor,
  ruleOf,
  tellsAuthor,
  type ReportKind,
} from '#server/utils/reports';

// « Ta décision » (ticket 132, AdminSignalement): close, stop the public
// link of a list, cut the emails of an event, or suspend the account,
// with the reason the author reads; or take the last decision back.
// Nothing is erased, but when the list is deleted (ticket 202,
// V3AdminSignalementSupprimer): that goes for everyone and cannot be taken
// back; all those who held it are told. The author and the reporter are
// told.
const bodySchema = z.object({
  decision: z.enum(DECISIONS),
  reason: z.string().trim().max(1000).default(''),
});

export default defineEventHandler(async (event) => {
  const admin = await requireSuperAdmin(event);
  const { decision, reason } = await validatedBody(event, bodySchema);
  const db = useDb(event);
  const report = await findReport(db, getRouterParam(event, 'id') ?? '');
  if (!report) throw notFound('report_not_found');
  const allowed =
    decision === 'reopen'
      ? canReopen(report.status)
      : decisionsFor(
          report.kind as ReportKind,
          report.ownerAccountId !== null,
        ).includes(decision);
  if (!allowed)
    throw createError({ statusCode: 409, statusMessage: 'conflict' });
  // An administrator does not suspend their own account.
  if (decision === 'suspend' && report.ownerAccountId === admin.accountId) {
    throw createError({ statusCode: 409, statusMessage: 'conflict' });
  }
  // The author reads the reason: it cannot be empty.
  if (tellsAuthor(decision) && reason === '') {
    throw createError({ statusCode: 422, statusMessage: 'reason_required' });
  }
  // The list goes first: the report then says it is gone, never the other
  // way round.
  const deleted =
    decision === 'delete_list'
      ? await removeListForAdmin(db, report.targetId, admin.accountId)
      : null;
  if (decision === 'delete_list' && !deleted) throw notFound('list_not_found');
  await decideReport(
    db,
    report,
    decision,
    reason,
    ruleOf(report.reason),
    admin.accountId,
    nowIso(),
  );
  await tellDecision(event, db, report, decision, reason);
  if (deleted) {
    await tellListDeleted(event, db, deleted, reason, ruleOf(report.reason));
  }
  return { ok: true };
});
