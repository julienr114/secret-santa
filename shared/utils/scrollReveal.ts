// The small animations of the phones of the landing page (Julien, 30
// November 2026): a phone turns into place as one scrolls and stops at a
// height of the window; it turns out again, the other way, as it leaves by
// the top; and it floats a little with the scroll, the two phones of the top
// of the page too, which do not come since they are already there. Every
// move is given by the pure functions below and goes back as one scrolls
// back; the components only apply them.

/** How much of the window the arrival lasts: from entering to 55 %. */
export const PHONE_SPAN = 0.45;
/** The turn a phone still has to make as it enters, in degrees. */
export const PHONE_EXTRA_TURN = 22;
/** How far below its place a phone enters, in pixels. */
export const PHONE_RISE = 40;
/** How transparent a phone is as it enters (1 once in place). */
export const PHONE_FROM_OPACITY = 0.5;
/** The top edge above which a phone starts to leave: 15 % of the window. */
export const PHONE_EXIT_FROM = 0.15;
/** How much of the window the leaving lasts. */
export const PHONE_EXIT_SPAN = 0.6;
/** The turn a phone makes as it leaves, the other way, in degrees. */
export const PHONE_EXIT_TURN = 38;
/** How far a phone goes up as it leaves, in pixels. */
export const PHONE_EXIT_RISE = 36;
/** How transparent a phone is once gone. */
export const PHONE_EXIT_OPACITY = 0.55;
/** The float: how far it goes up and down, in pixels. */
export const FLOAT_RISE = 8;
/** The float: how far it sways, in degrees. */
export const FLOAT_SWAY = 1.2;
/** The float: the scroll, in pixels, of one turn of the sway. */
export const FLOAT_PERIOD = 900;

/**
 * How far a phone has come: 0 as its top edge enters at the bottom of the
 * window, 1 once it is at 55 % of the window's height, where it stops.
 * Going back up gives the values back, in the other direction.
 * @param top - The distance of the phone's top edge to the top of the window.
 * @param viewport - The height of the window.
 * @returns A number from 0 to 1.
 */
export const scrollProgress = (top: number, viewport: number): number => {
  if (viewport <= 0) return 1;
  const value = (viewport - top) / (viewport * PHONE_SPAN);
  return Math.min(1, Math.max(0, value));
};

/**
 * How far a phone has left: 0 while its top edge is below 15 % of the
 * window, 1 once it is gone by the top.
 * @param top - The distance of the phone's top edge to the top of the window.
 * @param viewport - The height of the window.
 * @returns A number from 0 to 1.
 */
export const exitProgress = (top: number, viewport: number): number => {
  if (viewport <= 0) return 0;
  const value =
    (viewport * PHONE_EXIT_FROM - top) / (viewport * PHONE_EXIT_SPAN);
  return Math.min(1, Math.max(0, value));
};

/**
 * The float of a phone with the scroll: bounded, and different for each
 * `phase`, so that two phones do not move as one.
 * @param scrollY - How far the page is scrolled.
 * @param phase - Where the phone is in its sway, in radians.
 * @returns How far it is moved up or down, and how far it is turned.
 */
export const phoneFloat = (
  scrollY: number,
  phase: number,
): { rise: number; sway: number } => {
  const angle = (scrollY / FLOAT_PERIOD) * 2 * Math.PI + phase;
  return {
    rise: FLOAT_RISE * Math.sin(angle),
    sway: FLOAT_SWAY * Math.cos(angle * 0.7 + phase),
  };
};

/** What a phone needs to know to be placed. */
export type PhoneSpot = {
  /** The distance of its top edge to the top of the window. */
  top: number;
  /** The height of the window. */
  viewport: number;
  /** How far the page is scrolled. */
  scrollY: number;
  /** The way it turns once in place. */
  facing: 'right' | 'left';
  /** Where it is in its sway, in radians. */
  phase: number;
};

/**
 * The pose of a phone, from the arrival to the leaving, with the float.
 * @param spot - Where the phone and the window are.
 * @param finalTurn - How far it turns once in place, in degrees.
 * @returns The transform to apply, its opacity, and the figures behind it.
 */
export const phonePose = (
  spot: PhoneSpot,
  finalTurn = 16,
): {
  transform: string;
  opacity: number;
  arrival: number;
  exit: number;
  rise: number;
} => {
  const arrival = scrollProgress(spot.top, spot.viewport);
  const exit = exitProgress(spot.top, spot.viewport);
  const floating = phoneFloat(spot.scrollY, spot.phase);
  const sign = spot.facing === 'right' ? 1 : -1;
  const turn =
    sign *
    (finalTurn + PHONE_EXTRA_TURN * (1 - arrival) - PHONE_EXIT_TURN * exit);
  const rise =
    PHONE_RISE * (1 - arrival) - PHONE_EXIT_RISE * exit + floating.rise;
  const roll = sign * -2 + sign * floating.sway;
  const opacity =
    PHONE_FROM_OPACITY +
    (1 - PHONE_FROM_OPACITY) * arrival -
    (1 - PHONE_EXIT_OPACITY) * exit;
  return {
    transform: `translateY(${rise.toFixed(1)}px) rotateY(${turn.toFixed(1)}deg) rotateX(5deg) rotateZ(${roll.toFixed(2)}deg)`,
    opacity: Number(opacity.toFixed(2)),
    arrival,
    exit,
    rise: Number(floating.rise.toFixed(1)),
  };
};
