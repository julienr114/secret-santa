// The dashboard of the super-admin (ticket 127, docs/spec/v3/
// administration.md, V3Admin): the period of the tiles, what the badge of
// the « Admin » tab counts, where a scheduled task stands, and what is
// read at Cloudflare. Pure: the routes read, and ask here.

/** The periods of the tiles: « 7 jours », « 30 jours », « 12 mois ». */
export const PERIODS = ['7d', '30d', '12m'] as const;
export type Period = (typeof PERIODS)[number];

const DAY_MS = 86_400_000;
const PERIOD_DAYS: Record<Period, number> = { '7d': 7, '30d': 30, '12m': 365 };

/**
 * Whether a text is a period.
 * @param value - Any text.
 * @returns True for a period.
 */
export const isPeriod = (value: unknown): value is Period =>
  PERIODS.includes(value as Period);

/**
 * The instant a period starts at: its length back from now.
 * @param now - Now (ISO).
 * @param period - The period.
 * @returns The instant (ISO).
 */
export const periodStart = (now: string, period: Period): string =>
  new Date(Date.parse(now) - PERIOD_DAYS[period] * DAY_MS).toISOString();

/**
 * The day a period starts at, as the counters name their days.
 * @param now - Now (ISO).
 * @param period - The period.
 * @returns « 2026-11-20 ».
 */
export const periodFirstDay = (now: string, period: Period): string =>
  periodStart(now, period).slice(0, 10);

/**
 * What a counter adds up to from a day on.
 * @param rows - The counters, one per day and name.
 * @param name - The counter.
 * @param fromDay - The first day counted (« 2026-11-20 »).
 * @returns The sum.
 */
export const sumCounter = (
  rows: readonly { day: string; name: string; count: number }[],
  name: string,
  fromDay: string,
): number =>
  rows
    .filter((row) => row.name === name && row.day >= fromDay)
    .reduce((sum, row) => sum + row.count, 0);

/**
 * How much of a cap is used, in whole percent.
 * @param used - What is used.
 * @param cap - The cap.
 * @returns 0 to 100 and over; 0 without a cap.
 */
export const percentOf = (used: number, cap: number): number =>
  cap > 0 ? Math.round((used / cap) * 100) : 0;

/**
 * What the badge of the « Admin » tab counts: only what waits for a
 * decision (administration.md). A cap at 70 % does not enter it: it comes
 * as a news that presses.
 * @param waiting - What waits.
 * @param waiting.openReports - The reports of pages not decided yet.
 * @returns The number on the badge.
 */
export const adminBadge = (waiting: { openReports: number }): number =>
  waiting.openReports;

/** The scheduled tasks that leave a trace of their last run. */
export const JOBS = [
  'morning_summary',
  'reminders',
  'guesses',
  'purge',
] as const;
export type JobName = (typeof JOBS)[number];

/** Where a task stands: never run, fine, late, or failed. */
export type JobState = 'never' | 'ok' | 'late' | 'failed';

/**
 * Where a scheduled task stands: red when it failed, or has not run for
 * more than a day.
 * @param run - Its last run, null when it never ran.
 * @param run.ranAt - When (ISO).
 * @param run.ok - Whether it ended well.
 * @param now - Now (ISO).
 * @returns Its state.
 */
export const jobState = (
  run: { ranAt: string; ok: boolean } | null,
  now: string,
): JobState => {
  if (!run) return 'never';
  if (!run.ok) return 'failed';
  return Date.parse(now) - Date.parse(run.ranAt) > DAY_MS ? 'late' : 'ok';
};

/** The prices written in the configuration, with the date they were read. */
export type SpendPrices = {
  /** The fixed part of the month (the plan). */
  base: number;
  /** For a million requests. */
  perMillionRequests: number;
  /** The cap of the month the gauge is set against. */
  cap: number;
  /** The day the prices were read (« 2026-11-27 »). */
  asOf: string;
};

/**
 * The prices of the configuration, when they are all there. Nothing is
 * guessed: a missing or wrong figure means no gauge.
 * @param raw - The text of `NUXT_SPEND_PRICES` (JSON), possibly empty.
 * @returns The prices, or null.
 */
export const parseSpendPrices = (raw: string): SpendPrices | null => {
  if (!raw.trim()) return null;
  try {
    const value = JSON.parse(raw) as Partial<
      Record<keyof SpendPrices, unknown>
    >;
    const { base, perMillionRequests, cap, asOf } = value;
    if (
      typeof base === 'number' &&
      typeof perMillionRequests === 'number' &&
      typeof cap === 'number' &&
      cap > 0 &&
      typeof asOf === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(asOf)
    ) {
      return { base, perMillionRequests, cap, asOf };
    }
  } catch {
    return null;
  }
  return null;
};

/**
 * What the month has cost so far, from its requests and the prices. Only
 * the requests are counted: the CPU time and the database are not.
 * @param requests - The requests of the month.
 * @param prices - The prices.
 * @returns The spend, to the cent.
 */
export const monthSpend = (requests: number, prices: SpendPrices): number =>
  Math.round(
    (prices.base + (requests / 1_000_000) * prices.perMillionRequests) * 100,
  ) / 100;

/**
 * The query to Cloudflare's analytics (GraphQL) for the requests of the
 * Worker between two instants.
 * @param accountId - The account at Cloudflare.
 * @param from - The first instant (ISO).
 * @param to - The last instant (ISO).
 * @returns The body to post.
 */
export const requestsQuery = (accountId: string, from: string, to: string) => ({
  query: `query Requests($account: String!, $from: Time!, $to: Time!) {
  viewer {
    accounts(filter: { accountTag: $account }) {
      workersInvocationsAdaptive(
        limit: 10000
        filter: { datetime_geq: $from, datetime_leq: $to }
      ) {
        sum { requests }
      }
    }
  }
}`,
  variables: { account: accountId, from, to },
});

/**
 * The requests in an answer of Cloudflare's analytics.
 * @param answer - The answer, as read from its JSON.
 * @returns The requests added up, or null when the answer is not the
 *   expected one.
 */
export const requestsOf = (answer: unknown): number | null => {
  const rows = (
    answer as {
      data?: {
        viewer?: {
          accounts?: {
            workersInvocationsAdaptive?: { sum?: { requests?: unknown } }[];
          }[];
        };
      };
    }
  )?.data?.viewer?.accounts?.[0]?.workersInvocationsAdaptive;
  if (!Array.isArray(rows)) return null;
  const counts = rows.map((row) => row?.sum?.requests);
  return counts.every((requests) => typeof requests === 'number')
    ? (counts as number[]).reduce((total, requests) => total + requests, 0)
    : null;
};

/** The requests a day the gauge is set against (as in V3Admin). */
export const REQUESTS_CAP_DAY = 100_000;

/** What is read at Cloudflare, kept for an hour. */
export const CLOUDFLARE_READ_MS = 3_600_000;

/**
 * Whether a reading of Cloudflare is still good.
 * @param readAt - When it was read (ISO), null when never.
 * @param now - Now (ISO).
 * @returns True within the hour.
 */
export const readIsFresh = (readAt: string | null, now: string): boolean =>
  readAt !== null && Date.parse(now) - Date.parse(readAt) < CLOUDFLARE_READ_MS;
