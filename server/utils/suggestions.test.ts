import { describe, expect, it } from 'vitest';
import {
  lineRights,
  seesLine,
  seenByPerson,
  type LineFacts,
  type LineViewer,
  type Offerer,
} from './suggestions';

// « Une idée pour quelqu'un d'autre » (tickets 249 and 252): the table of
// rights of the rule 5, line by line, and what those who hold the list and
// the person read of a suggestion (rule 6).

const lou = 'lou';
const author: LineViewer = { accountId: lou, holds: false, isPerson: false };
const other: LineViewer = { accountId: 'marc', holds: false, isPerson: false };
const holder: LineViewer = { accountId: 'cam', holds: true, isPerson: false };
const person: LineViewer = { accountId: 'ines', holds: false, isPerson: true };
const personHolds: LineViewer = { ...person, holds: true };
const suggestion: LineFacts = {
  title: false,
  suggestion: true,
  author: lou,
  tickedByMe: false,
  tickedByOthers: false,
};
const idea: LineFacts = { ...suggestion, suggestion: false, author: null };

describe('lineRights, a suggestion (rule 5)', () => {
  it('lets its author change it and take it off while nobody else ticked it', () => {
    const rights = lineRights(author, suggestion);
    expect(rights).toContain('edit');
    expect(rights).toContain('delete');
    expect(rights).toContain('tick');
    expect(rights).not.toContain('up');
    expect(rights).not.toContain('moveTo');
    expect(rights).not.toContain('toTitle');
    expect(rights).not.toContain('wish');
  });

  it('keeps its author from taking it off once another has ticked it, not from changing it', () => {
    const rights = lineRights(author, { ...suggestion, tickedByOthers: true });
    expect(rights).not.toContain('delete');
    expect(rights).toContain('edit');
  });

  it('lets those who hold the list move it, write under it and take it off, never change it nor tick it', () => {
    const rights = lineRights(holder, suggestion);
    expect(rights).toEqual(['insertBelow', 'up', 'down', 'delete']);
    // Even ticked by others.
    expect(
      lineRights(holder, { ...suggestion, tickedByOthers: true }),
    ).toContain('delete');
  });

  it('lets the others only tick it', () => {
    expect(lineRights(other, suggestion)).toEqual(['tick']);
  });

  it('lets its author choose what the person sees from the start, and another once they tick it', () => {
    expect(lineRights(author, suggestion)).toContain('chooseWhatTheySee');
    expect(lineRights(other, { ...suggestion, tickedByMe: true })).toContain(
      'chooseWhatTheySee',
    );
    expect(lineRights(other, suggestion)).not.toContain('chooseWhatTheySee');
  });

  it('lets the person only move it and write under it', () => {
    expect(lineRights(person, suggestion)).toEqual([
      'insertBelow',
      'up',
      'down',
    ]);
    // Holding her own list, she may take it off like the others who hold it.
    expect(lineRights(personHolds, suggestion)).toEqual([
      'insertBelow',
      'up',
      'down',
      'delete',
    ]);
  });
});

describe('lineRights, an idea of the list', () => {
  it('lets those who hold the list and the person write it', () => {
    for (const viewer of [holder, person]) {
      const rights = lineRights(viewer, idea);
      expect(rights).toEqual(
        expect.arrayContaining([
          'edit',
          'delete',
          'up',
          'down',
          'moveTo',
          'toTitle',
          'wish',
          'insertBelow',
          'tick',
        ]),
      );
    }
  });

  it('lets the others only tick it', () => {
    expect(lineRights(other, idea)).toEqual(['tick']);
  });

  it('never ticks a title, and writes it without stars or moving', () => {
    const title: LineFacts = { ...idea, title: true };
    expect(lineRights(other, title)).toEqual([]);
    const rights = lineRights(holder, title);
    expect(rights).not.toContain('tick');
    expect(rights).not.toContain('wish');
    expect(rights).not.toContain('moveTo');
    expect(rights).toContain('toTitle');
  });
});

const offer = (
  name: string,
  whatTheySee: Offerer['whatTheySee'],
  anonymous = false,
  author = false,
): Offerer => ({ name, whatTheySee, anonymous, author });

describe('seenByPerson (rule 6)', () => {
  it('says nothing only when nobody writes it, which never happens to a suggestion', () => {
    expect(seenByPerson([])).toBeNull();
  });

  it('says a surprise, counted by those who offer it', () => {
    expect(seenByPerson([offer('Lou', 'surprise')])).toEqual({
      kind: 'surprise',
      count: 1,
    });
    expect(
      seenByPerson([offer('Lou', 'surprise'), offer('Marc', 'gift')]),
    ).toEqual({ kind: 'surprise', count: 2 });
  });

  it('shows the gift, and the names of those who chose to give theirs, each for themselves', () => {
    expect(seenByPerson([offer('Lou', 'gift', false, true)])).toEqual({
      kind: 'gift',
      by: null,
      offeredBy: [],
    });
    // Lou wrote it and gives his name; Marc offers it and does not.
    expect(
      seenByPerson([
        offer('Lou', 'gift_and_name', false, true),
        offer('Marc', 'gift'),
      ]),
    ).toEqual({ kind: 'gift', by: 'Lou', offeredBy: [] });
    expect(
      seenByPerson([
        offer('Lou', 'gift_and_name', false, true),
        offer('Marc', 'gift_and_name'),
      ]),
    ).toEqual({ kind: 'gift', by: 'Lou', offeredBy: ['Marc'] });
    expect(
      seenByPerson([
        offer('Lou', 'gift', false, true),
        offer('Marc', 'gift_and_name'),
      ]),
    ).toEqual({ kind: 'gift', by: null, offeredBy: ['Marc'] });
  });

  it('the most discreet wins for what is read: a surprise hides the names', () => {
    expect(
      seenByPerson([
        offer('Lou', 'gift_and_name', false, true),
        offer('Marc', 'surprise'),
      ]),
    ).toEqual({ kind: 'surprise', count: 2 });
  });

  it('never gives the name of an anonymous one', () => {
    expect(seenByPerson([offer('Lou', 'gift_and_name', true, true)])).toEqual({
      kind: 'gift',
      by: null,
      offeredBy: [],
    });
  });
});

describe('seesLine (rules 6 and 7)', () => {
  const quiet = { suggestion: true };
  const plain = { suggestion: false };

  it('shows an idea of the list to everyone, session or not', () => {
    expect(seesLine({ accountId: null }, plain)).toBe(true);
    expect(seesLine({ accountId: 'ines' }, plain)).toBe(true);
  });

  it('shows no suggestion without a session (one cannot tell who holds the list)', () => {
    expect(seesLine({ accountId: null }, quiet)).toBe(false);
  });

  it('shows it to anyone with a session, ticked or not', () => {
    expect(seesLine({ accountId: 'ines' }, quiet)).toBe(true);
    expect(seesLine({ accountId: 'marc' }, quiet)).toBe(true);
  });
});
