import { describe, expect, it } from 'vitest';
import {
  barInk,
  fromHex,
  luminance,
  medianColor,
  phoneScreen,
  toHex,
} from './statusBar';

describe('medianColor', () => {
  it('keeps the colour most samples share, whatever a few pixels do', () => {
    const green = { r: 8, g: 90, b: 67 };
    const samples = [
      green,
      green,
      green,
      { r: 255, g: 255, b: 255 },
      green,
      { r: 0, g: 0, b: 0 },
      green,
    ];
    expect(medianColor(samples)).toEqual(green);
  });

  it('is white without a sample', () => {
    expect(medianColor([])).toEqual({ r: 255, g: 255, b: 255 });
  });
});

describe('toHex and fromHex', () => {
  it('go back and forth', () => {
    expect(toHex({ r: 8, g: 90, b: 67 })).toBe('#085a43');
    expect(fromHex('#085a43')).toEqual({ r: 8, g: 90, b: 67 });
  });

  it('refuses what is not a colour', () => {
    expect(fromHex('green')).toBeNull();
    expect(fromHex('#fff')).toBeNull();
  });
});

describe('luminance', () => {
  it('goes from black to white', () => {
    expect(luminance({ r: 0, g: 0, b: 0 })).toBe(0);
    expect(luminance({ r: 255, g: 255, b: 255 })).toBeCloseTo(1, 5);
  });
});

describe('barInk', () => {
  it('writes in white on a dark colour: the green of the awards', () => {
    expect(barInk('#085a43')).toBe('light');
    expect(barInk('#2b1b3d')).toBe('light');
  });

  it('writes in dark on a light colour: the cream of the app', () => {
    expect(barInk('#fff6f1')).toBe('dark');
    expect(barInk('#ffffff')).toBe('dark');
  });

  it('writes in dark when the text is not a colour', () => {
    expect(barInk('nothing')).toBe('dark');
  });
});

describe('phoneScreen', () => {
  it('keeps the capture at its true height: 716 px for 390 px of width', () => {
    expect(phoneScreen(390, 28).image).toBe(716);
    expect(phoneScreen(240, 28).image).toBe(441);
  });

  it('adds a zone of about 6 % of the width for the home line', () => {
    expect(phoneScreen(240, 28).home).toBe(14);
    expect(phoneScreen(220, 26).home).toBe(13);
  });

  it('is the status bar, the capture and the zone together', () => {
    const { image, home, total } = phoneScreen(240, 28);
    expect(total).toBe(28 + image + home);
  });
});
