// When something happened, in the words of a screen (ticket 127, V3Admin):
// « il y a 2 h », « aujourd'hui », « hier ». Pure: the zone is given, never
// read from the machine.

const MINUTE = 60_000;
const HOUR = 3_600_000;
const DAY = 86_400_000;

/** How long ago, in the largest whole unit of minute, hour or day. */
export type Ago = { value: number; unit: 'minute' | 'hour' | 'day' };

/**
 * How long ago an instant was.
 * @param at - The instant (ISO).
 * @param now - Now (ISO).
 * @returns The span, never under one minute.
 */
export const agoOf = (at: string, now: string): Ago => {
  const span = Math.max(Date.parse(now) - Date.parse(at), 0);
  if (span >= DAY) return { value: Math.floor(span / DAY), unit: 'day' };
  if (span >= HOUR) return { value: Math.floor(span / HOUR), unit: 'hour' };
  return { value: Math.max(Math.floor(span / MINUTE), 1), unit: 'minute' };
};

/**
 * The calendar days between an instant and now, in a time zone.
 * @param at - The instant (ISO).
 * @param now - Now (ISO).
 * @param offsetMinutes - The zone's offset from UTC, in minutes (+60 for
 *   Paris in winter).
 * @returns 0 for today, 1 for yesterday, and so on.
 */
export const daysBefore = (
  at: string,
  now: string,
  offsetMinutes: number,
): number => {
  const dayOf = (iso: string) =>
    Math.floor((Date.parse(iso) + offsetMinutes * MINUTE) / DAY);
  return dayOf(now) - dayOf(at);
};
