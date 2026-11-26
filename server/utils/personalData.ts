// Personal data (ticket 131, README 22.26): when an account that nobody
// visits is told, then deleted, and the name of the file of « Télécharger
// mes données ». Pure.

/** Years without a visit before the email that warns (Julien, 19 Nov 2026). */
export const INACTIVE_YEARS = 3;
/** Days between that email and the deletion. */
export const WARNING_DAYS = 30;

/** What the daily task does with an account. */
export type PurgeStage = 'keep' | 'warn' | 'delete';

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * The instant `years` years before `now`.
 * @param now - ISO date.
 * @param years - A number of years.
 * @returns ISO date.
 */
const yearsBefore = (now: string, years: number): string => {
  const date = new Date(now);
  date.setUTCFullYear(date.getUTCFullYear() - years);
  return date.toISOString();
};

/**
 * Where an account stands against the purge: kept while someone came in the
 * last three years; warned once after that; deleted thirty days after the
 * warning, unless it came back (a visit after the warning clears it).
 * @param account - Its last visit (the creation if none) and its warning.
 * @param account.lastLoginAt - The last visit.
 * @param account.createdAt - The creation.
 * @param account.inactiveWarnedAt - When the warning went out.
 * @param now - ISO date.
 * @returns What to do.
 */
export const purgeStage = (
  account: {
    lastLoginAt: string | null;
    createdAt: string;
    inactiveWarnedAt: string | null;
  },
  now: string,
): PurgeStage => {
  const lastSeen = account.lastLoginAt ?? account.createdAt;
  if (lastSeen > yearsBefore(now, INACTIVE_YEARS)) return 'keep';
  const warned = account.inactiveWarnedAt;
  if (!warned || warned < lastSeen) return 'warn';
  return Date.parse(now) - Date.parse(warned) >= WARNING_DAYS * DAY_MS
    ? 'delete'
    : 'keep';
};

/**
 * The name of the downloaded file.
 * @param now - ISO date.
 * @returns « under-the-tree-mes-donnees-2026-11-26.json ».
 */
export const exportFileName = (now: string): string =>
  `under-the-tree-my-data-${now.slice(0, 10)}.json`;

/**
 * Whether the deletion is blocked: an account that alone organises an
 * event where others are members would leave them without an organiser.
 * @param parties - The events I organise, with their other organisers and
 *   their other members.
 * @returns The names of the events that block.
 */
export const blockingParties = (
  parties: readonly {
    name: string;
    otherOrganisers: number;
    otherMembers: number;
  }[],
): string[] =>
  parties
    .filter((party) => party.otherOrganisers === 0 && party.otherMembers > 0)
    .map((party) => party.name);

/**
 * The instant before which an account must have been seen to be kept.
 * @param now - ISO date.
 * @returns ISO date, three years earlier.
 */
export const inactiveBefore = (now: string): string =>
  yearsBefore(now, INACTIVE_YEARS);
