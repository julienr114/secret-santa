import { describe, expect, it } from 'vitest';
import { lineOf, lostNotice } from './adminLists';

describe('lostNotice', () => {
  it('says the gift ideas and the ticked gifts', () => {
    expect(lostNotice(6, 3)).toEqual({
      key: 'adminLists.delete.lostBoth',
      count: 6,
      parts: { ideas: 6, ticked: 3 },
    });
  });
  it('says the gift ideas alone when nothing is ticked', () => {
    expect(lostNotice(2, 0)).toEqual({
      key: 'adminLists.delete.lostIdeas',
      count: 2,
      parts: null,
    });
  });
  it('says the list alone when it is empty', () => {
    expect(lostNotice(0, 0).key).toBe('adminLists.delete.lostNothing');
  });
});

describe('lineOf', () => {
  it('keeps what there is, in order, with the same dot', () => {
    expect(lineOf(['Famille Camille', '6 idées', false, null])).toBe(
      'Famille Camille · 6 idées',
    );
    expect(lineOf([null, '2 idées'])).toBe('2 idées');
    expect(lineOf([])).toBe('');
  });
});
