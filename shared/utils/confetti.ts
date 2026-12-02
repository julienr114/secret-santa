// The confetti of a gold tile of the palmarès (V3AccueilApresNoel): small
// bars of colour scattered in its upper right, always the same ones for
// the same seed, so that the server and the browser draw the same.

/** One piece of confetti. */
export type Confetti = {
  /** Its place, in percent of the tile. */
  left: number;
  top: number;
  width: number;
  height: number;
  /** Its turn, in degrees. */
  turn: number;
  color: string;
};

/** The colours of the palette of the application. */
export const CONFETTI_COLORS = [
  '#ff8478',
  '#6eb0f2',
  '#4fcaa3',
  '#f4b82e',
  '#b993dd',
] as const;

/** How many pieces a tile gets. */
export const CONFETTI_COUNT = 20;

/**
 * A small generator: the same seed gives the same numbers between 0 and 1.
 * @param seed - Any integer.
 * @returns The first `count` numbers.
 */
const numbers = (seed: number, count: number): number[] =>
  Array.from({ length: count }).reduce<{ state: number; out: number[] }>(
    (acc) => {
      const state = (Math.imul(acc.state, 1664525) + 1013904223) >>> 0;
      return { state, out: [...acc.out, state / 4294967296] };
    },
    { state: seed >>> 0, out: [] },
  ).out;

/**
 * The pieces of confetti of a tile.
 * @param seed - What tells one tile from another.
 * @returns Pieces in the upper right of the tile.
 */
export const confettiOf = (seed: number): Confetti[] => {
  const random = numbers(seed, CONFETTI_COUNT * 6);
  return Array.from({ length: CONFETTI_COUNT }, (_, index) => {
    const [a = 0, b = 0, c = 0, d = 0, e = 0, f = 0] = random.slice(
      index * 6,
      index * 6 + 6,
    );
    return {
      left: Math.round(34 + a * 59),
      top: Math.round(9 + b * 28),
      width: 6 + Math.round(c * 2),
      height: 3 + Math.round(d),
      turn: Math.round(e * 180),
      color:
        CONFETTI_COLORS[Math.floor(f * CONFETTI_COLORS.length)] ?? '#ff8478',
    };
  });
};
