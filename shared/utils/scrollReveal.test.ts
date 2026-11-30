import { describe, expect, it } from 'vitest';
import {
  BUBBLE_STEP_MS,
  PHONE_FROM_OPACITY,
  bubbleDelay,
  phonePose,
  scrollProgress,
} from './scrollReveal';

describe('scrollProgress', () => {
  it('is 0 as the phone enters at the bottom, and 1 from 55 % up', () => {
    expect(scrollProgress(800, 800)).toBe(0);
    expect(scrollProgress(2000, 800)).toBe(0);
    expect(scrollProgress(440, 800)).toBe(1);
    expect(scrollProgress(100, 800)).toBe(1);
  });

  it('goes back when one scrolls back up the page', () => {
    expect(scrollProgress(620, 800)).toBeCloseTo(0.5, 2);
    expect(scrollProgress(700, 800)).toBeLessThan(scrollProgress(500, 800));
  });

  it('is 1 when the window has no height yet', () => {
    expect(scrollProgress(100, 0)).toBe(1);
  });
});

describe('phonePose', () => {
  it('is the drawn pose once in place', () => {
    expect(phonePose(1, 'right')).toEqual({
      transform:
        'translateY(0.0px) rotateY(16.0deg) rotateX(5deg) rotateZ(-2deg)',
      opacity: 1,
    });
    expect(phonePose(1, 'left').transform).toContain('rotateY(-16.0deg)');
  });

  it('turns further, lower and fainter as it enters', () => {
    const entering = phonePose(0, 'right');
    expect(entering.transform).toContain('rotateY(38.0deg)');
    expect(entering.transform).toContain('translateY(40.0px)');
    expect(entering.opacity).toBe(PHONE_FROM_OPACITY);
    expect(phonePose(0, 'left').transform).toContain('rotateY(-38.0deg)');
  });
});

describe('bubbleDelay', () => {
  it('spaces the bubbles', () => {
    expect(bubbleDelay(0)).toBe(0);
    expect(bubbleDelay(2)).toBe(2 * BUBBLE_STEP_MS);
  });
});
