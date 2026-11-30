import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { barInk, fromHex } from '#shared/utils/statusBar';

// The pictures of the presentation page and the colour of the top of each
// (ticket 190): the status bar of a phone takes it, so every picture has
// one, a real colour, and no picture is left without its entry.
const NAMES = ['home', 'santa', 'list', 'bylink', 'palmares'];
const LOCALES = ['fr', 'en', 'de'];
const bars = JSON.parse(
  readFileSync('public/landing/bars.json', 'utf8'),
) as Record<string, string>;

describe('public/landing/bars.json', () => {
  it('has one entry per picture, and no entry without a picture', () => {
    const wanted = NAMES.flatMap((name) =>
      LOCALES.map((locale) => `${name}-${locale}`),
    ).toSorted();
    expect(Object.keys(bars).toSorted()).toEqual(wanted);
    for (const key of wanted) {
      expect(existsSync(`public/landing/${key}.jpg`), key).toBe(true);
    }
  });

  it('holds real colours', () => {
    for (const [key, color] of Object.entries(bars)) {
      expect(fromHex(color), key).not.toBeNull();
    }
  });

  it('gives the dark green of the awards a white writing, the cream of the app a dark one', () => {
    for (const locale of LOCALES) {
      expect(barInk(bars[`palmares-${locale}`] ?? ''), locale).toBe('light');
      expect(barInk(bars[`home-${locale}`] ?? ''), locale).toBe('dark');
    }
  });
});
