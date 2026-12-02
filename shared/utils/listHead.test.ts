import { describe, expect, it } from 'vitest';
import { heldByPart } from './listHead';

describe('heldByPart', () => {
  it('names one, two and three people', () => {
    expect(heldByPart(['Inès'])).toEqual({
      key: 'lists.visitor.heldBy.one',
      params: { a: 'Inès' },
    });
    expect(heldByPart(['Inès', 'Hugo']).key).toBe('lists.visitor.heldBy.two');
    expect(heldByPart(['Inès', 'Hugo', 'Léa']).key).toBe(
      'lists.visitor.heldBy.three',
    );
  });

  it('counts the others from four people', () => {
    expect(heldByPart(['Inès', 'Hugo', 'Léa', 'Zoé'])).toEqual({
      key: 'lists.visitor.heldBy.more',
      params: { a: 'Inès', b: 'Hugo', count: 2 },
    });
  });
});
