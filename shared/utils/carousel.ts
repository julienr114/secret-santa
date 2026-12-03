// « Qu'on voie que ça défile » (docs/spec/v3/accueil-et-creation.md, « Qui
// veut quoi ? », ticket 217): the last element shown by a carousel is cut at
// its edge, about half. The elements are 64 px wide at least and 12 px
// apart; their own width depends on a name or a few words, so whether one
// straddles the edge is a matter of luck: here the minimum width is widened
// a little, for all, until one does. Pure: the component measures, this
// chooses.

/** The width the spec gives an element at least, in pixels. */
export const CAROUSEL_MIN = 64;
/** The space between two elements, in pixels. */
export const CAROUSEL_GAP = 12;
/** How far the minimum width may be widened, in pixels. */
export const CAROUSEL_SPREAD = 24;

/**
 * Where the first element that crosses the edge stands: how much of it is
 * shown, from 0 to 1; null when none crosses it (everything fits, or the
 * edge falls in the space between two).
 * @param widths - The natural width of each element.
 * @param min - The minimum width of an element.
 * @param edge - Where the row ends.
 * @param gap - The space between two elements.
 * @returns The share of the cut element that is shown.
 */
export const cutShare = (
  widths: readonly number[],
  min: number,
  edge: number,
  gap = CAROUSEL_GAP,
): number | null => {
  const found = widths.reduce<{ at: number; share: number | null }>(
    (state, natural) => {
      if (state.share !== null) return state;
      const width = Math.max(natural, min);
      const share = (edge - state.at) / width;
      return share > 0 && share < 1
        ? { at: state.at, share }
        : { at: state.at + width + gap, share: null };
    },
    { at: 0, share: null },
  );
  return found.share;
};

/**
 * The minimum width that shows the last element about half: the smallest
 * one, from 64 px up to 24 px more, that brings the share of the cut
 * element nearest to a half; 64 px when none cuts one well (between a fifth
 * and four fifths), or when everything fits.
 * @param widths - The natural width of each element, measured at 64 px.
 * @param edge - Where the row ends.
 * @returns The minimum width of the elements, in pixels.
 */
export const fitCut = (widths: readonly number[], edge: number): number => {
  const total =
    widths.reduce((sum, width) => sum + Math.max(width, CAROUSEL_MIN), 0) +
    CAROUSEL_GAP * Math.max(0, widths.length - 1);
  if (total <= edge) return CAROUSEL_MIN;
  const best = Array.from({ length: CAROUSEL_SPREAD + 1 }, (_, extra) => {
    const min = CAROUSEL_MIN + extra;
    const share = cutShare(widths, min, edge);
    return { min, distance: share === null ? 1 : Math.abs(share - 0.5) };
  }).reduce((one, other) => (other.distance < one.distance ? other : one));
  const share = cutShare(widths, best.min, edge);
  return share !== null && share >= 0.2 && share <= 0.8
    ? best.min
    : CAROUSEL_MIN;
};
