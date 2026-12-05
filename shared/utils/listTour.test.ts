import { describe, expect, it } from 'vitest';
import { tourKindOf, tourSeen, tourSteps } from './listTour';

describe('listTour', () => {
  it('opens a visit from the address of a list just made, once per account', () => {
    expect(tourKindOf('secret', false)).toBe('secret');
    expect(tourKindOf('creer', false)).toBe('create');
    expect(tourKindOf('creer', true)).toBeNull();
    expect(tourKindOf(undefined, false)).toBeNull();
    expect(tourKindOf('autre', false)).toBeNull();
  });

  it('has five steps from a Secret Santa and three from « Créer »', () => {
    expect(tourSteps('secret')).toEqual(['me', 'line', 'share', 'name', 'add']);
    expect(tourSteps('create')).toEqual(['name', 'add', 'share']);
    // A list of one person has no head to name (ticket 221).
    expect(tourSteps('secret', true)).toEqual(['me', 'line', 'share', 'add']);
    expect(tourSteps('create', true)).toEqual(['add', 'share']);
  });

  it('keeps the note of the first line only after the visit from « Créer », to its end', () => {
    expect(tourSeen('create', 'done')).toBe('visit');
    expect(tourSeen('create', 'skipped')).toBe('both');
    expect(tourSeen('secret', 'done')).toBe('both');
  });
});
