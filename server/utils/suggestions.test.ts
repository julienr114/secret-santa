import { describe, expect, it } from 'vitest';
import {
  lineRights,
  seesLine,
  seenByPerson,
  type LineFacts,
  type LineViewer,
  type Offerer,
} from './suggestions';

// « Une idée pour quelqu'un d'autre » (ticket 249): the table of rights of
// the rule 5, line by line, and what the person sees of a ticked suggestion
// (rule 6).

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

  it('lets those who hold the list move it, write under it and take it off, never change it', () => {
    const rights = lineRights(holder, suggestion);
    expect(rights).toEqual(
      expect.arrayContaining(['insertBelow', 'up', 'down', 'delete', 'tick']),
    );
    expect(rights).not.toContain('edit');
    expect(rights).not.toContain('moveTo');
    expect(rights).not.toContain('toTitle');
    expect(rights).not.toContain('wish');
    // Even ticked by others.
    expect(
      lineRights(holder, { ...suggestion, tickedByOthers: true }),
    ).toContain('delete');
  });

  it('lets the others only tick it', () => {
    expect(lineRights(other, suggestion)).toEqual(['tick']);
  });

  it('lets one who ticked it choose what the person sees', () => {
    expect(lineRights(other, { ...suggestion, tickedByMe: true })).toContain(
      'chooseWhatTheySee',
    );
    expect(lineRights(other, suggestion)).not.toContain('chooseWhatTheySee');
    expect(lineRights(author, { ...suggestion, tickedByMe: true })).toContain(
      'chooseWhatTheySee',
    );
  });

  it('lets the person only move it and write under it, even when she holds her list', () => {
    expect(lineRights(person, suggestion)).toEqual([
      'insertBelow',
      'up',
      'down',
    ]);
    expect(lineRights(personHolds, suggestion)).toEqual([
      'insertBelow',
      'up',
      'down',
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
): Offerer => ({ name, whatTheySee, anonymous });

describe('seenByPerson (rule 6)', () => {
  it('says nothing while nobody offers it', () => {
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

  it('shows the gift without a name, the gift winning over the names', () => {
    expect(seenByPerson([offer('Lou', 'gift')])).toEqual({ kind: 'gift' });
    expect(
      seenByPerson([offer('Lou', 'gift_and_name'), offer('Marc', 'gift')]),
    ).toEqual({ kind: 'gift' });
  });

  it('shows the names only when every one chose them', () => {
    expect(
      seenByPerson([
        offer('Lou', 'gift_and_name'),
        offer('Marc', 'gift_and_name'),
      ]),
    ).toEqual({ kind: 'gift_and_name', names: ['Lou', 'Marc'] });
  });

  it('never gives the name of an anonymous one', () => {
    expect(seenByPerson([offer('Lou', 'gift_and_name', true)])).toEqual({
      kind: 'gift',
    });
  });
});

describe('seesLine (rules 6 and 7)', () => {
  const quiet = { suggestion: true, offered: false };
  const offered = { suggestion: true, offered: true };
  const plain = { suggestion: false, offered: false };

  it('shows an idea of the list to everyone, session or not', () => {
    expect(seesLine({ accountId: null, isPerson: false }, plain)).toBe(true);
    expect(seesLine({ accountId: 'ines', isPerson: true }, plain)).toBe(true);
  });

  it('shows no suggestion without a session, ticked or not', () => {
    const guest = { accountId: null, isPerson: false };
    expect(seesLine(guest, quiet)).toBe(false);
    expect(seesLine(guest, offered)).toBe(false);
  });

  it('hides a suggestion from the person until someone offers it', () => {
    const ines = { accountId: 'ines', isPerson: true };
    expect(seesLine(ines, quiet)).toBe(false);
    expect(seesLine(ines, offered)).toBe(true);
  });

  it('shows it to anyone else with a session, ticked or not', () => {
    const marc = { accountId: 'marc', isPerson: false };
    expect(seesLine(marc, quiet)).toBe(true);
    expect(seesLine(marc, offered)).toBe(true);
  });
});
