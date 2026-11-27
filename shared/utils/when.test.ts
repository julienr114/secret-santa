import { describe, expect, it } from 'vitest';
import { agoOf, daysBefore } from './when';

const NOW = '2026-11-27T10:00:00.000Z';

describe('agoOf', () => {
  it('takes the largest whole unit, and never less than a minute', () => {
    expect(agoOf('2026-11-27T09:59:50.000Z', NOW)).toEqual({
      value: 1,
      unit: 'minute',
    });
    expect(agoOf('2026-11-27T09:15:00.000Z', NOW)).toEqual({
      value: 45,
      unit: 'minute',
    });
    expect(agoOf('2026-11-27T08:00:00.000Z', NOW)).toEqual({
      value: 2,
      unit: 'hour',
    });
    expect(agoOf('2026-11-24T10:00:00.000Z', NOW)).toEqual({
      value: 3,
      unit: 'day',
    });
  });

  it('does not go negative for an instant ahead of now', () => {
    expect(agoOf('2026-11-27T11:00:00.000Z', NOW)).toEqual({
      value: 1,
      unit: 'minute',
    });
  });
});

describe('daysBefore', () => {
  it('counts the calendar days of a zone', () => {
    expect(daysBefore('2026-11-27T08:02:00.000Z', NOW, 0)).toBe(0);
    expect(daysBefore('2026-11-26T22:14:00.000Z', NOW, 0)).toBe(1);
  });

  it('moves the day with the zone', () => {
    // 23:30 UTC the evening before is already « today » at +60.
    expect(daysBefore('2026-11-26T23:30:00.000Z', NOW, 60)).toBe(0);
    expect(daysBefore('2026-11-26T23:30:00.000Z', NOW, 0)).toBe(1);
  });
});
