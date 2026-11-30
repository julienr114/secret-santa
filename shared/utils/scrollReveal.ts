// The small animations of the landing page (Julien, 30 November 2026): the
// phones turn into place as one scrolls, and stop at a height of the window,
// and come back if one goes up; the bubbles of the AI come one after
// another. The figures live here, pure, so that they are tested and the
// components only apply them.

/** How much of the window the move of a phone lasts: from entering to 55 %. */
export const PHONE_SPAN = 0.45;
/** The turn a phone still has to make as it enters, in degrees. */
export const PHONE_EXTRA_TURN = 22;
/** How far below its place a phone enters, in pixels. */
export const PHONE_RISE = 40;
/** How transparent a phone is as it enters (1 once in place). */
export const PHONE_FROM_OPACITY = 0.5;
/** The pause between two bubbles of the AI, in milliseconds. */
export const BUBBLE_STEP_MS = 800;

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
 * The pose of a phone for a progress.
 * @param progress - 0 (entering) to 1 (in place).
 * @param facing - The way it turns once in place.
 * @param finalTurn - How far it turns once in place, in degrees.
 * @returns The transform to apply, and its opacity.
 */
export const phonePose = (
  progress: number,
  facing: 'right' | 'left',
  finalTurn = 16,
): { transform: string; opacity: number } => {
  const left = 1 - progress;
  const sign = facing === 'right' ? 1 : -1;
  const turn = sign * (finalTurn + PHONE_EXTRA_TURN * left);
  const roll = sign * -2;
  return {
    transform: `translateY(${(PHONE_RISE * left).toFixed(1)}px) rotateY(${turn.toFixed(1)}deg) rotateX(5deg) rotateZ(${roll}deg)`,
    opacity: Number(
      (PHONE_FROM_OPACITY + (1 - PHONE_FROM_OPACITY) * progress).toFixed(2),
    ),
  };
};

/**
 * The moment a bubble comes, once the section is seen.
 * @param index - Its place among the bubbles, from 0.
 * @returns The wait in milliseconds.
 */
export const bubbleDelay = (index: number): number => index * BUBBLE_STEP_MS;
