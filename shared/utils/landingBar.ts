// The bar of the landing page (Julien, 30 November 2026): blended into the
// page at the very top, white once one starts to read. Pure.

/** How far down, in pixels, the bar turns white. */
export const BAR_SOLID_FROM = 8;

/**
 * Whether the bar is white: as soon as the page has moved a little.
 * @param scrollY - How far the page is scrolled, in pixels.
 * @returns True for a white bar, false for one blended into the page.
 */
export const barIsSolid = (scrollY: number): boolean =>
  scrollY > BAR_SOLID_FROM;
