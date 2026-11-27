import { and, count, desc, eq, inArray, lt, ne, sql } from 'drizzle-orm';
import type { BatchItem } from 'drizzle-orm/batch';
import type { Db } from './client';
import {
  accounts,
  contentReports,
  giftLists,
  moderationLog,
  parties,
  sessions,
} from './schema';
import { newId } from '#server/http/context';
import {
  STATUS_OF,
  type Decision,
  type ReportKind,
  type ReportStatus,
} from '#server/utils/reports';

// The reports of pages opened by a link, and the journal of moderation
// (ticket 132). Nothing is erased on a decision: the content is made
// unreachable, and the decision can be taken back.

export type ReportRow = typeof contentReports.$inferSelect;

/**
 * Records a report, and writes it in the journal.
 * @param db - The database.
 * @param report - What is reported, why, and who is to answer.
 * @param report.kind - A list, or an event's page.
 * @param report.targetId - The list or the event.
 * @param report.label - Its name, as it was when reported.
 * @param report.ownerAccountId - The account that wrote it, if known.
 * @param report.reason - One of the reasons of the form.
 * @param report.message - The free words, possibly empty.
 * @param report.replyEmail - The address to answer, or null.
 * @param report.locale - The language of the page it was sent from.
 * @param now - ISO date.
 * @returns The id of the report.
 */
export const createReport = async (
  db: Db,
  report: {
    kind: ReportKind;
    targetId: string;
    label: string;
    ownerAccountId: string | null;
    reason: string;
    message: string;
    replyEmail: string | null;
    locale: string;
  },
  now: string,
): Promise<string> => {
  const id = newId();
  await db.batch([
    db.insert(contentReports).values({ id, ...report, createdAt: now }),
    db.insert(moderationLog).values({
      id: newId(),
      reportId: id,
      action: 'reported',
      detail: report.reason,
      byAccountId: null,
      at: now,
    }),
  ]);
  return id;
};

/**
 * The reports, the latest first, each with how many others the same
 * account has had.
 * @param db - The database.
 * @returns The rows.
 */
export const listReports = async (db: Db) => {
  const rows = await db
    .select()
    .from(contentReports)
    .orderBy(desc(contentReports.createdAt));
  const owners = [...new Set(rows.flatMap((r) => r.ownerAccountId ?? []))];
  const totals = owners.length
    ? await db
        .select({ owner: contentReports.ownerAccountId, n: count() })
        .from(contentReports)
        .where(inArray(contentReports.ownerAccountId, owners))
        .groupBy(contentReports.ownerAccountId)
    : [];
  const same = new Map(totals.map((t) => [t.owner, t.n]));
  return rows.map((row) => ({
    ...row,
    // The same page reported more than once counts once in the queue.
    others: row.ownerAccountId ? (same.get(row.ownerAccountId) ?? 1) - 1 : 0,
  }));
};

/**
 * How many reports wait for a decision.
 * @param db - The database.
 * @returns The count.
 */
export const openReportsCount = async (db: Db): Promise<number> =>
  (
    await db
      .select({ n: count() })
      .from(contentReports)
      .where(eq(contentReports.status, 'open'))
  )[0]?.n ?? 0;

/**
 * A report by its id.
 * @param db - The database.
 * @param id - Its id.
 * @returns The row, or null.
 */
export const findReport = async (db: Db, id: string) =>
  (
    await db
      .select()
      .from(contentReports)
      .where(eq(contentReports.id, id))
      .limit(1)
  )[0] ?? null;

/**
 * Undoes what a decision did to its target.
 * @param db - The database.
 * @param report - The report.
 * @param status - The decision to take back.
 * @param now - ISO date.
 */
const undoEffect = async (
  db: Db,
  report: ReportRow,
  status: ReportStatus,
  now: string,
) => {
  if (status === 'link_stopped') {
    await db
      .update(giftLists)
      .set({
        publicStoppedAt: null,
        publicStoppedReason: null,
        publicStoppedRule: null,
        updatedAt: now,
      })
      .where(eq(giftLists.id, report.targetId));
  } else if (status === 'emails_cut') {
    await db
      .update(parties)
      .set({ emailsOff: false })
      .where(eq(parties.id, report.targetId));
  } else if (status === 'account_suspended' && report.ownerAccountId) {
    await db
      .update(accounts)
      .set({ disabledAt: null })
      .where(eq(accounts.id, report.ownerAccountId));
  }
};

/**
 * Takes a decision on a report, in the journal too. Nothing is erased:
 * the public link of a list stops (it stays shared in its events), the
 * emails of an event are cut, an account is disabled (its sessions end).
 * Taking back (`reopen`) undoes the last decision and puts the report
 * back in the queue.
 * @param db - The database.
 * @param report - The report.
 * @param decision - What the administrator decides.
 * @param reason - The reason sent to the author, in the administrator's
 *   words.
 * @param rule - The rule of the usage rules it breaks.
 * @param adminId - The administrator.
 * @param now - ISO date.
 */
export const decideReport = async (
  db: Db,
  report: ReportRow,
  decision: Decision,
  reason: string,
  rule: string,
  adminId: string,
  now: string,
): Promise<void> => {
  // A decision already taken is taken back before another is.
  if (report.status !== 'open') {
    await undoEffect(db, report, report.status as ReportStatus, now);
  }
  const status: ReportStatus =
    decision === 'reopen' ? 'open' : STATUS_OF[decision];
  const effects: BatchItem<'sqlite'>[] = [];
  if (decision === 'stop_link') {
    effects.push(
      db
        .update(giftLists)
        .set({
          sharedAt: null,
          publicStoppedAt: now,
          publicStoppedReason: reason,
          publicStoppedRule: rule,
          updatedAt: now,
        })
        .where(eq(giftLists.id, report.targetId)),
    );
  } else if (decision === 'cut_emails') {
    effects.push(
      db
        .update(parties)
        .set({ emailsOff: true })
        .where(eq(parties.id, report.targetId)),
    );
  } else if (decision === 'suspend' && report.ownerAccountId) {
    effects.push(
      db
        .update(accounts)
        .set({ disabledAt: now })
        .where(eq(accounts.id, report.ownerAccountId)),
      db
        .update(sessions)
        .set({ revokedAt: now })
        .where(eq(sessions.accountId, report.ownerAccountId)),
    );
  }
  await db.batch([
    db
      .update(contentReports)
      .set({
        status,
        decisionReason: decision === 'reopen' ? null : reason,
        decidedAt: decision === 'reopen' ? null : now,
      })
      .where(eq(contentReports.id, report.id)),
    db.insert(moderationLog).values({
      id: newId(),
      reportId: report.id,
      action: decision,
      detail: reason,
      byAccountId: adminId,
      at: now,
    }),
    ...effects,
  ]);
};

/**
 * The journal of a report, the oldest line first.
 * @param db - The database.
 * @param reportId - The report.
 * @returns Its lines.
 */
export const journalOf = (db: Db, reportId: string) =>
  db
    .select()
    .from(moderationLog)
    .where(eq(moderationLog.reportId, reportId))
    .orderBy(moderationLog.at);

/**
 * Forgets what is older than a year: the journal, and the reports that
 * were decided before then (those still open stay).
 * @param db - The database.
 * @param before - ISO date.
 */
export const forgetModeration = async (db: Db, before: string) => {
  await db.delete(moderationLog).where(lt(moderationLog.at, before));
  await db
    .delete(contentReports)
    .where(
      and(
        ne(contentReports.status, 'open'),
        lt(
          sql`coalesce(${contentReports.decidedAt}, ${contentReports.createdAt})`,
          before,
        ),
      ),
    );
};
