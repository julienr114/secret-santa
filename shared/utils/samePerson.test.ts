import { describe, expect, it } from 'vitest';
import { alreadyOnList, doubtAbout, sameFirstName } from './samePerson';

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
