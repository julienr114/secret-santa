import { describe, expect, it } from 'vitest';
import { share } from '../scripts/e2e-share.ts';

describe('share (the end-to-end files between the servers)', () => {
  it('gives every file to one server only', () => {
    const names = ['a', 'b', 'c', 'd', 'e'];
    const parts = share(names, { a: 5, b: 4, c: 3, d: 2, e: 1 }, 2);
    expect(parts.flat().toSorted()).toEqual(names);
  });

  it('gives each server about the same total, the longest first', () => {
    const seconds = { a: 45, b: 45, c: 30, d: 20, e: 10, f: 10, g: 5, h: 5 };
    const parts = share(Object.keys(seconds), seconds, 3);
    const totals = parts.map((part) =>
      part.reduce(
        (sum, name) => sum + seconds[name as keyof typeof seconds],
        0,
      ),
    );
    expect(Math.max(...totals) - Math.min(...totals)).toBeLessThanOrEqual(10);
    // The two longest are not on the same server.
    expect(parts.findIndex((part) => part.includes('a'))).not.toBe(
      parts.findIndex((part) => part.includes('b')),
    );
  });

  it('counts a file with no measure as the median', () => {
    const parts = share(['a', 'b', 'new'], { a: 10, b: 10 }, 2);
    expect(parts.flat().toSorted()).toEqual(['a', 'b', 'new']);
    // « new » costs 10 too: it does not join the server that has two.
    expect(parts.map((part) => part.length).toSorted()).toEqual([1, 2]);
  });

  it('keeps the files of a server in the order of their names', () => {
    const [part] = share(['z', 'a', 'm'], { z: 1, a: 2, m: 3 }, 1);
    expect(part).toEqual(['a', 'm', 'z']);
  });
});
