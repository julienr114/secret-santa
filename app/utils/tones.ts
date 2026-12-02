import type { Tone } from '#shared/utils/homeSections';

// The soft gradients of the tiles and boxes of the home (ticket 205,
// tokens `--color-tone-*` of main.css).

/**
 * The ground of a tile or a box: from the light shade to the strong one.
 * @param tone - Its colour.
 * @returns The gradient, as CSS.
 */
export const toneGradient = (tone: Tone): string =>
  `linear-gradient(150deg, var(--color-tone-${tone}-from) 0%, var(--color-tone-${tone}-to) 125%)`;

/** The ground of « Lancer le tirage ». */
export const LAUNCH_GRADIENT =
  'linear-gradient(150deg, var(--color-launch-from) 0%, var(--color-launch-to) 110%)';

/** The colour of the icon and of the line of colour of each tone. */
export const TONE_INK: Record<Tone, string> = {
  coral: 'text-tone-coral-ink',
  mint: 'text-tone-mint-ink',
  honey: 'text-tone-honey-ink',
  lilac: 'text-tone-lilac-ink',
  gold: 'text-tone-gold-ink',
};

/** The band under a box, as the edge of a card has one. */
export const TONE_EDGE: Partial<Record<Tone, string>> = {
  honey: 'shadow-[0_3px_0_var(--color-tone-honey-edge)]',
  lilac: 'shadow-[0_3px_0_var(--color-tone-lilac-edge)]',
};
