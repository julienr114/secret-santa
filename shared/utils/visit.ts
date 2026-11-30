import { stripLocale } from './localizedPath';

// « Retour » goes back to the screen before, in the application and in this
// visit (docs/decisions/2026-11-30-retour-comme-une-app.md). The browser's
// history may hold pages from before the visit, or from another site, so
// the app keeps its own trail: the screens it showed since this page was
// opened, by their place in the history (the `position` that the router
// writes into the state of each entry). A reload starts the trail again.
// Pure.

/** The screens of a visit. */
export type Visit = {
  /** The place in the history of the page the visit began with. */
  start: number;
  /** The screens, the first one the page that was opened. */
  trail: readonly string[];
  /** Where the visit is now in the trail, -1 before the first screen. */
  index: number;
};

/**
 * A visit that has not shown anything yet.
 * @param position - The place in the history of the page opened.
 * @returns The visit.
 */
export const startVisit = (position: number): Visit => ({
  start: position,
  trail: [],
  index: -1,
});

/**
 * The visit once a screen is shown. Going forward (a new entry) forgets
 * what was ahead; going back or replacing keeps it.
 * @param visit - The visit.
 * @param position - The place in the history of the entry now shown.
 * @param path - The screen shown, with its query.
 * @returns The visit.
 */
export const arriveAt = (
  visit: Visit,
  position: number,
  path: string,
): Visit => {
  const index = position - visit.start;
  if (index < 0) return visit;
  const kept = index > visit.index ? visit.trail.slice(0, index) : visit.trail;
  const trail = Array.from(
    { length: Math.max(kept.length, index + 1) },
    (_, i) => (i === index ? path : (kept[i] ?? '')),
  );
  return { ...visit, trail, index };
};

/**
 * Whether there is a screen before this one in the visit.
 * @param visit - The visit.
 * @returns True when « Retour » can go back in the history.
 */
export const canGoBack = (visit: Visit): boolean =>
  visit.index > 0 && Boolean(visit.trail[visit.index - 1]);

/**
 * How far back the screen before a page is: the last time the page was
 * shown in the visit, and the screen just before it. Used by a gesture
 * that ends the page (deleting a list): the browser goes back to that
 * screen, and the page is no longer in the way.
 * @param visit - The visit.
 * @param page - The path of the page, without its query.
 * @returns How many entries to go back, or null when nothing came before it.
 */
export const stepsBefore = (visit: Visit, page: string): number | null => {
  const at = visit.trail
    .slice(0, visit.index + 1)
    .map((path) => stripLocale(path.split(/[?#]/)[0] ?? '').path)
    .lastIndexOf(stripLocale(page).path);
  return at >= 1 && visit.trail[at - 1] ? visit.index - (at - 1) : null;
};
