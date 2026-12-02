import { describe, expect, it } from 'vitest';
import {
  alreadyOnList,
  doubtAbout,
  listsInTheWay,
  sameFirstName,
  type OccasionList,
} from './samePerson';

describe('sameFirstName', () => {
  it('ignores case, accents and spaces', () => {
    expect(sameFirstName('Anaïs', ' anais ')).toBe(true);
    expect(sameFirstName('Léo', 'Leo')).toBe(true);
    expect(sameFirstName('Léo', 'Léa')).toBe(false);
    expect(sameFirstName('', '')).toBe(false);
  });
});

describe('alreadyOnList', () => {
  const people = [
    { member: { accountId: 'a1' } },
    { member: { accountId: null } },
  ];
  it('finds an account among the people', () => {
    expect(alreadyOnList(people, 'a1')).toBe(true);
    expect(alreadyOnList(people, 'a2')).toBe(false);
  });
  it('never takes someone who is not an account for one', () => {
    expect(alreadyOnList(people, null)).toBe(false);
    expect(alreadyOnList(people, undefined)).toBe(false);
  });
});

describe('doubtAbout', () => {
  const onList = [
    { id: 'p1', member: { firstName: 'Anaïs', linked: false } },
    { id: 'p2', member: { firstName: 'Jean', linked: true } },
  ];
  it('asks « c’est toi ? » for my pill with the name of someone not linked', () => {
    expect(doubtAbout({ firstName: 'Anais', isSelf: true }, onList)).toEqual({
      kind: 'me',
      personId: 'p1',
      name: 'Anaïs',
    });
  });
  it('does not ask for my pill when the same name is another account', () => {
    expect(doubtAbout({ firstName: 'Jean', isSelf: true }, onList)).toBeNull();
  });
  it('asks « c’est le même ? » for a person of my family', () => {
    expect(doubtAbout({ firstName: 'Jean', isSelf: false }, onList)).toEqual({
      kind: 'same',
      personId: 'p2',
      name: 'Jean',
    });
  });
  it('asks nothing for a name nobody has', () => {
    expect(doubtAbout({ firstName: 'Zoé', isSelf: false }, onList)).toBeNull();
  });
});

describe('listsInTheWay', () => {
  const lea = { memberId: 'm-lea', accountId: 'a-lea' };
  const list = (
    id: string,
    over: Partial<OccasionList> = {},
  ): OccasionList => ({
    id,
    year: 2026,
    partyIds: ['famille'],
    people: [lea],
    ...over,
  });

  it('finds the other list of the occasion that has the same person', () => {
    expect(listsInTheWay(list('a'), [list('b')])).toEqual(['b']);
  });

  it('tells the same person by their account, from another family', () => {
    const other = list('b', {
      people: [{ memberId: 'm-other', accountId: 'a-lea' }],
    });
    expect(listsInTheWay(list('a'), [other])).toEqual(['b']);
  });

  it('does not tell two people by their first name', () => {
    const other = list('b', {
      people: [{ memberId: 'm-other', accountId: null }],
    });
    expect(
      listsInTheWay(
        list('a', { people: [{ memberId: 'm', accountId: null }] }),
        [other],
      ),
    ).toEqual([]);
  });

  it('leaves the lists of another occasion, of another year, and itself', () => {
    expect(
      listsInTheWay(list('a'), [
        list('b', { partyIds: ['amis'] }),
        list('c', { year: 2025 }),
        list('a'),
      ]),
    ).toEqual([]);
  });

  it('finds a list that shares one occasion among several', () => {
    expect(
      listsInTheWay(list('a', { partyIds: ['famille', 'mamie'] }), [
        list('b', { partyIds: ['mamie'] }),
      ]),
    ).toEqual(['b']);
  });
});
