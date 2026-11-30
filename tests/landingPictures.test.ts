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
) as Record<string, { top: string; bottom: string }>;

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

  it('holds real colours, of the top and of the bottom (ticket 196)', () => {
    for (const [key, colors] of Object.entries(bars)) {
      expect(fromHex(colors.top), `${key} top`).not.toBeNull();
      expect(fromHex(colors.bottom), `${key} bottom`).not.toBeNull();
    }
  });

  it('gives the dark green of the awards a white writing, the cream of the app a dark one', () => {
    for (const locale of LOCALES) {
      expect(barInk(bars[`palmares-${locale}`]?.top ?? ''), locale).toBe(
        'light',
      );
      expect(barInk(bars[`home-${locale}`]?.top ?? ''), locale).toBe('dark');
    }
  });
});

describe('the bottom of the pictures', () => {
  it('is the green of the awards under them, and the white of the tab bar under the others', () => {
    for (const locale of LOCALES) {
      expect(bars[`palmares-${locale}`]?.bottom, locale).toBe('#085a43');
      expect(bars[`home-${locale}`]?.bottom, locale).toBe('#ffffff');
    }
  });
});
