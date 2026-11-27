import type { Db } from '#server/database/client';
import { readCached, writeCached } from '#server/database/dashboard';
import {
  readIsFresh,
  requestsOf,
  requestsQuery,
} from '#server/utils/dashboard';

// What Cloudflare says of the Worker (ticket 127, Q-039, the choice A): the
// requests of the day and of the month, by its analytics (GraphQL), with a
// token in read-only. Read at most once an hour and kept in the base; never
// counted by the app itself. Without the token or the account, nothing is
// asked and nothing is shown.

const ENDPOINT = 'https://api.cloudflare.com/client/v4/graphql';
const KEY = 'cloudflare-requests';

/** The requests read at Cloudflare. */
export type CloudflareUsage = {
  today: number;
  month: number;
  /** When they were read (ISO). */
  readAt: string;
};

/**
 * Asks Cloudflare for the requests between two instants.
 * @param settings - The token and the account.
 * @param settings.token - The read-only token.
 * @param settings.accountId - The account.
 * @param from - The first instant (ISO).
 * @param to - The last instant (ISO).
 * @returns The requests, or null when Cloudflare did not answer as expected.
 */
const askRequests = async (
  settings: { token: string; accountId: string },
  from: string,
  to: string,
): Promise<number | null> => {
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${settings.token}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify(requestsQuery(settings.accountId, from, to)),
  }).catch(() => null);
  if (!response?.ok) return null;
  return requestsOf(await response.json().catch(() => null));
};

/**
 * The requests of the day and of the month: from the base within the
 * hour, otherwise read again.
 * @param db - The database.
 * @param settings - The token and the account; any one empty means nothing.
 * @param settings.token - The read-only token.
 * @param settings.accountId - The account.
 * @param now - Now (ISO).
 * @returns The requests, or null without a token, or when they cannot be
 *   read (the last good reading is kept, a day old at most is not shown).
 */
export const cloudflareUsageOf = async (
  db: Db,
  settings: { token: string; accountId: string },
  now: string,
): Promise<CloudflareUsage | null> => {
  if (!settings.token || !settings.accountId) return null;
  const cached = await readCached(db, KEY);
  if (cached && readIsFresh(cached.readAt, now)) {
    return {
      ...(JSON.parse(cached.value) as Omit<CloudflareUsage, 'readAt'>),
      readAt: cached.readAt,
    };
  }
  const startOfDay = `${now.slice(0, 10)}T00:00:00.000Z`;
  const startOfMonth = `${now.slice(0, 7)}-01T00:00:00.000Z`;
  const [today, month] = await Promise.all([
    askRequests(settings, startOfDay, now),
    askRequests(settings, startOfMonth, now),
  ]);
  if (today === null || month === null) {
    return cached &&
      Date.parse(now) - Date.parse(cached.readAt) < 24 * 3_600_000
      ? {
          ...(JSON.parse(cached.value) as Omit<CloudflareUsage, 'readAt'>),
          readAt: cached.readAt,
        }
      : null;
  }
  await writeCached(db, KEY, JSON.stringify({ today, month }), now);
  return { today, month, readAt: now };
};
