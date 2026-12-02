import { describe, expect, it } from 'vitest';
import { leaveNotes } from './leave';

describe('leaveNotes', () => {
  it('says my lists stay elsewhere, my ticks stay, my Secret Santa goes', () => {
    expect(leaveNotes({ lists: 2, alone: false, secretSanta: true })).toEqual([
      { key: 'listsElsewhere', count: 2 },
      { key: 'ticks' },
      { key: 'secretSanta' },
    ]);
  });

  it('says a list left in no other occasion is for me alone', () => {
    expect(leaveNotes({ lists: 1, alone: true, secretSanta: false })).toEqual([
      { key: 'listsAlone', count: 1 },
      { key: 'ticks' },
    ]);
  });

  it('writes no line about lists when I have none here', () => {
    expect(leaveNotes({ lists: 0, alone: false, secretSanta: false })).toEqual([
      { key: 'ticks' },
    ]);
  });
});
