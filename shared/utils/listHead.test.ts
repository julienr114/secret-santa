import { describe, expect, it } from 'vitest';
import { heldByPart, sameName } from './listHead';

describe('sameName', () => {
  it('sets the capitals and the spaces aside', () => {
    expect(
      sameName('Famille Camille, Chez Mamie', ' famille camille,  chez mamie '),
    ).toBe(true);
  });

  it('tells two different names apart, and never matches a blank', () => {
    expect(sameName('Noël 2026', 'Noël 2025')).toBe(false);
    expect(sameName('', '  ')).toBe(false);
  });
});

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
