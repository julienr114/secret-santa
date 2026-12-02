import { describe, expect, it } from 'vitest';
import { CONFETTI_COLORS, CONFETTI_COUNT, confettiOf } from './confetti';

describe('confettiOf', () => {
  it('always draws the same pieces for the same seed', () => {
    expect(confettiOf(7)).toEqual(confettiOf(7));
    expect(confettiOf(7)).not.toEqual(confettiOf(8));
  });

  it('scatters twenty pieces of the palette in the upper right of the tile', () => {
    const pieces = confettiOf(42);
    expect(pieces).toHaveLength(CONFETTI_COUNT);
    pieces.forEach((piece) => {
      expect(piece.left).toBeGreaterThanOrEqual(34);
      expect(piece.left).toBeLessThanOrEqual(93);
      expect(piece.top).toBeGreaterThanOrEqual(9);
      expect(piece.top).toBeLessThanOrEqual(37);
      expect(piece.turn).toBeLessThanOrEqual(180);
      expect(CONFETTI_COLORS).toContain(piece.color);
    });
  });
});
