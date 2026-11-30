import { describe, expect, it } from 'vitest';
import {
  FLOAT_RISE,
  FLOAT_SWAY,
  PHONE_EXIT_OPACITY,
  PHONE_FROM_OPACITY,
  exitProgress,
  phoneFloat,
  phonePose,
  scrollProgress,
  type PhoneSpot,
} from './scrollReveal';

const spot = (over: Partial<PhoneSpot> = {}): PhoneSpot => ({
  top: 300,
  viewport: 800,
  scrollY: 0,
  facing: 'right',
  phase: 0,
  ...over,
});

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

describe('exitProgress', () => {
  it('is 0 while the top edge is below 15 % of the window', () => {
    expect(exitProgress(800, 800)).toBe(0);
    expect(exitProgress(120, 800)).toBe(0);
  });

  it('grows as the phone goes up and out, up to 1', () => {
    expect(exitProgress(-120, 800)).toBeCloseTo(0.5, 2);
    expect(exitProgress(-360, 800)).toBe(1);
    expect(exitProgress(-2000, 800)).toBe(1);
  });

  it('is 0 when the window has no height yet', () => {
    expect(exitProgress(-100, 0)).toBe(0);
  });
});

describe('phoneFloat', () => {
  it('stays inside its bounds, wherever the page is scrolled', () => {
    Array.from({ length: 160 }, (_, index) => index * 37).forEach((y) => {
      const { rise, sway } = phoneFloat(y, 1.3);
      expect(Math.abs(rise)).toBeLessThanOrEqual(FLOAT_RISE);
      expect(Math.abs(sway)).toBeLessThanOrEqual(FLOAT_SWAY);
    });
  });

  it('moves with the scroll, and differently for two phases', () => {
    expect(phoneFloat(0, 0).rise).not.toBe(phoneFloat(200, 0).rise);
    expect(phoneFloat(300, 0).rise).not.toBe(phoneFloat(300, 2.8).rise);
  });

  it('gives the same figure for the same scroll', () => {
    expect(phoneFloat(500, 0.4)).toEqual(phoneFloat(500, 0.4));
  });
});

describe('phonePose', () => {
  it('is the drawn pose in place, up to the float', () => {
    const pose = phonePose(spot({ top: 300, scrollY: 0, phase: 0 }));
    expect(pose.arrival).toBe(1);
    expect(pose.exit).toBe(0);
    expect(pose.opacity).toBe(1);
    expect(pose.transform).toContain('rotateY(16.0deg)');
    expect(phonePose(spot({ facing: 'left' })).transform).toContain(
      'rotateY(-16.0deg)',
    );
  });

  it('turns further, lower and fainter as it enters', () => {
    const entering = phonePose(spot({ top: 800 }));
    expect(entering.transform).toContain('rotateY(38.0deg)');
    expect(entering.opacity).toBe(PHONE_FROM_OPACITY);
    expect(phonePose(spot({ top: 800, facing: 'left' })).transform).toContain(
      'rotateY(-38.0deg)',
    );
  });

  it('turns the other way, higher and fainter as it leaves by the top', () => {
    const leaving = phonePose(spot({ top: -360 }));
    expect(leaving.exit).toBe(1);
    expect(leaving.transform).toContain('rotateY(-22.0deg)');
    expect(leaving.opacity).toBe(PHONE_EXIT_OPACITY);
  });

  it('is the same on the way back: a pure function of where things are', () => {
    const going = phonePose(spot({ top: -100, scrollY: 1000 }));
    const back = phonePose(spot({ top: -100, scrollY: 1000 }));
    expect(back).toEqual(going);
  });

  it('floats even when it neither enters nor leaves', () => {
    const a = phonePose(spot({ top: 300, scrollY: 0 }));
    const b = phonePose(spot({ top: 300, scrollY: 225 }));
    expect(a.arrival).toBe(1);
    expect(b.arrival).toBe(1);
    expect(a.transform).not.toBe(b.transform);
  });
});
