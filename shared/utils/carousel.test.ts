import { describe, expect, it } from 'vitest';
import {
  CAROUSEL_GAP,
  CAROUSEL_MIN,
  CAROUSEL_SPREAD,
  cutShare,
  fitCut,
} from './carousel';

describe('cutShare', () => {
  it('gives the share of the element that straddles the edge', () => {
    // 64 + 12 = 76 per element: the third starts at 152, the edge at 184.
    expect(cutShare([64, 64, 64, 64], 64, 184)).toBeCloseTo(0.5);
  });

  it('says none when everything fits or the edge falls between two elements', () => {
    expect(cutShare([64, 64], 64, 400)).toBeNull();
    // The first ends at 64, the second starts at 76: 70 is in the space.
    expect(cutShare([64, 64, 64], 64, 70)).toBeNull();
  });

  it('widens each element to the minimum', () => {
    expect(cutShare([40, 40, 40], 64, 100)).toBeCloseTo((100 - 76) / 64);
  });
});

describe('fitCut', () => {
  it('keeps 64 px when everything fits', () => {
    expect(fitCut([64, 64, 64], 360)).toBe(CAROUSEL_MIN);
  });

  it('widens the elements until the last one shown is cut about half', () => {
    // Five elements of 64: the edge at 290 falls near the end of the fourth
    // (starts at 228, ends 292): a sliver of the next is not enough.
    const widths = Array.from({ length: 8 }, () => 64);
    const min = fitCut(widths, 290);
    const share = cutShare(widths, min, 290)!;
    expect(min).toBeGreaterThan(CAROUSEL_MIN);
    expect(min).toBeLessThanOrEqual(CAROUSEL_MIN + CAROUSEL_SPREAD);
    expect(share).toBeGreaterThanOrEqual(0.2);
    expect(share).toBeLessThanOrEqual(0.8);
  });

  it('leaves 64 px when it already cuts one about half', () => {
    expect(
      fitCut(
        Array.from({ length: 8 }, () => 64),
        184,
      ),
    ).toBe(CAROUSEL_MIN);
  });

  it('always leaves one cut at the edge for the widths of a phone', () => {
    const names = [105, 64, 88, 64, 70, 96, 64, 80];
    for (const edge of [330, 346, 360, 380, 400, 416]) {
      const min = fitCut(names, edge);
      const share = cutShare(names, min, edge);
      expect(share, `edge ${edge}`).not.toBeNull();
      expect(share!, `edge ${edge}`).toBeGreaterThan(0.1);
      expect(share!, `edge ${edge}`).toBeLessThan(0.9);
    }
    expect(CAROUSEL_GAP).toBe(12);
  });
});
