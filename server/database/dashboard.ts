import {
  and,
  count,
  desc,
  eq,
  gte,
  isNotNull,
  like,
  or,
  sql,
} from 'drizzle-orm';
import type { Db } from './client';
import {
  accounts,
  appCache,
  appCounters,
  contentReports,
  giftLists,
  jobRuns,
  parties,
  sessions,
} from './schema';
import { isGroup } from './groups';
import {
  periodFirstDay,
  periodStart,
  sumCounter,
  type JobName,
  type Period,
} from '#server/utils/dashboard';

// What the dashboard reads (ticket 127, V3Admin). No person is counted by
// name or by print: the totals come from the tables that exist, the
// people active in a period from the sessions seen, and the rest from
// the counters of the day.

/**
 * Leaves the trace of a scheduled task's run, over its last one.
 * @param db - The database.
 * @param name - The task.
 * @param run - Whether it ended well, and the number of things it did.
 * @param run.ok - Whether it ended well.
 * @param run.done - What it did, as a number (emails, events…).
 * @param now - Now (ISO).
 * @returns Once written; a trace that cannot be written never stops the task.
 */
export const recordRun = async (
  db: Db,
  name: JobName,
  run: { ok: boolean; done?: number },
  now: string,
): Promise<void> => {
  const values = { ranAt: now, ok: run.ok, done: run.done ?? null };
  await db
    .insert(jobRuns)
    .values({ name, ...values })
    .onConflictDoUpdate({ target: jobRuns.name, set: values })
    .catch(() => undefined);
};

/**
 * The last run of each task.
 * @param db - The database.
 * @returns The runs by task, none for a task that never ran.
 */
export const lastRuns = async (db: Db) =>
  Object.fromEntries(
    (await db.select().from(jobRuns)).map((row) => [row.name, row]),
  ) as Partial<Record<JobName, typeof jobRuns.$inferSelect>>;

/**
 * What was read outside, with when.
 * @param db - The database.
 * @param key - What it is.
 * @returns The value and its instant, or null.
 */
export const readCached = async (
  db: Db,
  key: string,
): Promise<{ value: string; readAt: string } | null> => {
  const [row] = await db.select().from(appCache).where(eq(appCache.key, key));
  return row ? { value: row.value, readAt: row.readAt } : null;
};

/**
 * Keeps what was read outside.
 * @param db - The database.
 * @param key - What it is.
 * @param value - The text kept.
 * @param now - Now (ISO).
 * @returns Once kept.
 */
export const writeCached = async (
  db: Db,
  key: string,
  value: string,
  now: string,
): Promise<void> => {
  await db
    .insert(appCache)
    .values({ key, value, readAt: now })
    .onConflictDoUpdate({ target: appCache.key, set: { value, readAt: now } });
};

/** The tiles of « Qui s'en sert »: the whole, then the period. */
export type Figures = {
  accounts: { total: number; fresh: number; active: number };
  events: { total: number; fresh: number };
  lists: { total: number; fresh: number; shared: number };
  emails: { total: number; fresh: number };
};

/**
 * The figures of the four tiles.
 * @param db - The database.
 * @param now - Now (ISO).
 * @param period - The period of the line under each tile.
 * @returns The totals since the start, and what the period adds.
 */
export const figuresOf = async (
  db: Db,
  now: string,
  period: Period,
): Promise<Figures> => {
  const since = periodStart(now, period);
  const firstDay = periodFirstDay(now, period);
  const one = async (query: Promise<{ n: number }[]>) =>
    (await query)[0]?.n ?? 0;
  const [
    accountsTotal,
    accountsFresh,
    accountsActive,
    eventsTotal,
    eventsFresh,
    listsTotal,
    listsFresh,
    listsShared,
    emailRows,
  ] = await Promise.all([
    one(db.select({ n: count() }).from(accounts)),
    one(
      db
        .select({ n: count() })
        .from(accounts)
        .where(gte(accounts.createdAt, since)),
    ),
    // Seen in the period: a login, or a session used since.
    one(
      db
        .select({ n: count() })
        .from(accounts)
        .where(
          or(
            gte(accounts.lastLoginAt, since),
            sql`${accounts.id} in (select ${sessions.accountId} from ${sessions} where ${sessions.lastSeenAt} >= ${since})`,
          ),
        ),
    ),
    one(db.select({ n: count() }).from(parties).where(isGroup)),
    one(
      db
        .select({ n: count() })
        .from(parties)
        .where(and(isGroup, gte(parties.createdAt, since))),
    ),
    one(db.select({ n: count() }).from(giftLists)),
    one(
      db
        .select({ n: count() })
        .from(giftLists)
        .where(gte(giftLists.createdAt, since)),
    ),
    one(
      db
        .select({ n: count() })
        .from(giftLists)
        .where(isNotNull(giftLists.sharedAt)),
    ),
    db.select().from(appCounters).where(like(appCounters.name, 'emails_sent')),
  ]);
  return {
    accounts: {
      total: accountsTotal,
      fresh: accountsFresh,
      active: accountsActive,
    },
    events: { total: eventsTotal, fresh: eventsFresh },
    lists: { total: listsTotal, fresh: listsFresh, shared: listsShared },
    emails: {
      total: sumCounter(emailRows, 'emails_sent', '0000-00-00'),
      fresh: sumCounter(emailRows, 'emails_sent', firstDay),
    },
  };
};

/**
 * When the latest report that waits was written.
 * @param db - The database.
 * @returns The instant (ISO), or null when none waits.
 */
export const latestOpenReportAt = async (db: Db): Promise<string | null> => {
  const [row] = await db
    .select({ at: contentReports.createdAt })
    .from(contentReports)
    .where(eq(contentReports.status, 'open'))
    .orderBy(desc(contentReports.createdAt))
    .limit(1);
  return row?.at ?? null;
};
