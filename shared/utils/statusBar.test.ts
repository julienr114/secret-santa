import { describe, expect, it } from 'vitest';
import { barInk, fromHex, luminance, medianColor, toHex } from './statusBar';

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
