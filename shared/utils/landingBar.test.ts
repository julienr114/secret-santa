import { describe, expect, it } from 'vitest';
import { BAR_SOLID_FROM, barIsSolid } from './landingBar';

describe('barIsSolid', () => {
  it('is blended into the page at the very top', () => {
    expect(barIsSolid(0)).toBe(false);
    expect(barIsSolid(BAR_SOLID_FROM)).toBe(false);
  });

  it('turns white as soon as the page has moved a little', () => {
    expect(barIsSolid(BAR_SOLID_FROM + 1)).toBe(true);
    expect(barIsSolid(900)).toBe(true);
  });

  it('is never white for a bounce above the top', () => {
    expect(barIsSolid(-40)).toBe(false);
  });
});
