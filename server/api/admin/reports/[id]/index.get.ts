import { eq } from 'drizzle-orm';
import { findAccountById } from '#server/database/accounts';
import { useDb } from '#server/database/client';
import { findReport, journalOf, listReports } from '#server/database/reports';
import { giftLists } from '#server/database/schema';
import { requireSuperAdmin } from '#server/http/auth';
import { notFound } from '#server/http/errors';
import {
  canReopen,
  decisionsFor,
  type ReportKind,
} from '#server/utils/reports';

// « Signalement » (ticket 132, AdminSignalement): what was reported, who
// wrote it and whether it was reported before, the page as its link
// shows it, the decisions that make sense, and the journal.
export default defineEventHandler(async (event) => {
  await requireSuperAdmin(event);
  const db = useDb(event);
  const report = await findReport(db, getRouterParam(event, 'id') ?? '');
  if (!report) throw notFound('report_not_found');
  const owner = report.ownerAccountId
    ? await findAccountById(db, report.ownerAccountId)
    : null;
  const all = await listReports(db);
  const before = all.filter(
    (one) =>
      one.id !== report.id &&
      report.ownerAccountId !== null &&
      one.ownerAccountId === report.ownerAccountId &&
      one.createdAt < report.createdAt,
  ).length;
  const list =
    report.kind === 'list'
      ? ((
          await db
            .select({ id: giftLists.id, shareToken: giftLists.shareToken })
            .from(giftLists)
            .where(eq(giftLists.id, report.targetId))
            .limit(1)
        )[0] ?? null)
      : null;
  return {
    report: {
      id: report.id,
      kind: report.kind,
      label: report.label,
      reason: report.reason,
      message: report.message,
      hasReply: report.replyEmail !== null,
      status: report.status,
      decisionReason: report.decisionReason,
      decidedAt: report.decidedAt,
      createdAt: report.createdAt,
    },
    owner: owner
      ? {
          name: [owner.firstName, owner.lastName].filter(Boolean).join(' '),
          email: owner.email,
          createdAt: owner.createdAt,
          disabled: owner.disabledAt !== null,
        }
      : null,
    before,
    shareToken: list?.shareToken ?? null,
    decisions: decisionsFor(
      report.kind as ReportKind,
      owner !== null,
      report.kind === 'list' ? list !== null : true,
    ),
    reopenable: canReopen(report.status),
    journal: (await journalOf(db, report.id)).map((line) => ({
      action: line.action,
      at: line.at,
    })),
  };
});
