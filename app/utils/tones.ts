import type { Tone } from '#shared/utils/homeSections';

// The round of an icon of the home (tickets 205 and 209, tokens
// `--color-disc-*` and `--color-ink-*` of main.css).

/**
 * The ground of the round of an icon: a vivid gradient of two shades.
 * @param tone - Its colour.
 * @returns The gradient, as CSS.
 */
export const discGradient = (tone: Tone): string =>
  `linear-gradient(150deg, var(--color-disc-${tone}-from) 0%, var(--color-disc-${tone}-to) 100%)`;

/** The colour of the line under the title, for each tone. */
export const TONE_INK: Record<Tone, string> = {
  coral: 'text-ink-coral',
  mint: 'text-ink-mint',
  honey: 'text-ink-honey',
  lilac: 'text-ink-lilac',
  slate: 'text-ink-lilac',
  pink: 'text-ink-pink',
};

/** The ink that is not a tone's: the palmarès, a green of its own. */
export const OWN_INK = { palmares: 'text-ink-palmares' } as const;
