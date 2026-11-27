import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  DAILY,
  TOOLS,
  TOOL_NAMES,
  bearerOf,
  callsKeptSince,
  capReached,
  clip,
  mayCall,
  reasonOf,
  stateOfIdea,
} from './assistant';

describe('the tools', () => {
  it('are exactly those of the spec, with their permission', () => {
    const spec = readFileSync(
      join(__dirname, '..', '..', 'docs', 'spec', 'v3', 'assistant.md'),
      'utf8',
    );
    const sections = spec.split(/^## /m);
    const under = (title: string) =>
      [
        ...(sections.find((s) => s.startsWith(title)) ?? '').matchAll(
          /^\| `([a-z_]+)` \|/gm,
        ),
      ].map((m) => m[1]!);
    expect(
      [...under('Lire'), ...under('Modifier'), ...under('Cocher')].toSorted(),
    ).toEqual(TOOL_NAMES.toSorted());
    expect(under('Lire').toSorted()).toEqual(
      TOOL_NAMES.filter((n) => TOOLS[n] === 'read').toSorted(),
    );
    expect(under('Modifier').toSorted()).toEqual(
      TOOL_NAMES.filter((n) => TOOLS[n] === 'write').toSorted(),
    );
    expect(under('Cocher').toSorted()).toEqual(
      TOOL_NAMES.filter((n) => TOOLS[n] === 'claim').toSorted(),
    );
  });

  it('are called only with their permission; reading is always there', () => {
    const none = { write: false, claim: false };
    expect(mayCall(none, 'get_list')).toBe(true);
    expect(mayCall(none, 'add_line')).toBe(false);
    expect(mayCall({ write: true, claim: false }, 'add_line')).toBe(true);
    expect(mayCall({ write: true, claim: false }, 'claim_idea')).toBe(false);
    expect(mayCall({ write: false, claim: true }, 'unclaim_idea')).toBe(true);
  });
});

describe('the caps of the day', () => {
  it('stop at 50 writes and 10 claims, never reading', () => {
    expect(capReached('write', DAILY.write - 1)).toBe(false);
    expect(capReached('write', DAILY.write)).toBe(true);
    expect(capReached('claim', DAILY.claim - 1)).toBe(false);
    expect(capReached('claim', DAILY.claim)).toBe(true);
    expect(capReached('read', 10_000)).toBe(false);
  });
});

describe('the state of an idea', () => {
  const taken = { kind: 'taken' as const, by: 'Zoé' };
  it('says nothing on my own part, nor on a title', () => {
    expect(stateOfIdea({ kind: 'free' }, true, false)).toBeNull();
    expect(stateOfIdea(taken, true, false)).toBeNull();
    expect(stateOfIdea({ kind: 'free' }, false, true)).toBeNull();
  });
  it('says free, taken, mine or an open group, never a name', () => {
    expect(stateOfIdea({ kind: 'free' }, false, false)).toBe('free');
    expect(stateOfIdea(taken, false, false)).toBe('taken');
    expect(
      stateOfIdea(
        { kind: 'mine', mode: 'alone', anonymous: false },
        false,
        false,
      ),
    ).toBe('mine');
    const group = {
      kind: 'group' as const,
      closed: false,
      mine: false,
      leads: false,
      people: [{ name: 'Zoé', avatar: null, me: false }],
    };
    expect(stateOfIdea(group, false, false)).toBe('open_group');
    expect(stateOfIdea({ ...group, closed: true }, false, false)).toBe('taken');
    expect(stateOfIdea({ ...group, mine: true }, false, false)).toBe('mine');
  });
});

describe('the small rules', () => {
  it('cuts a text to its length, and keeps null', () => {
    expect(clip('abcdef', 3)).toBe('abc');
    expect(clip(null, 3)).toBeNull();
  });
  it('reads a bearer token', () => {
    expect(bearerOf('Bearer utt_abc')).toBe('utt_abc');
    expect(bearerOf('bearer x')).toBe('x');
    expect(bearerOf('Basic x')).toBeNull();
    expect(bearerOf(null)).toBeNull();
  });
  it('keeps calls for 30 days', () => {
    expect(callsKeptSince('2026-12-01T00:00:00.000Z')).toBe(
      '2026-11-01T00:00:00.000Z',
    );
  });
  it('never repeats a name in a reason, and knows few codes', () => {
    expect(reasonOf('taken')).not.toMatch(/Zoé/);
    expect(reasonOf('something_else')).toBe('The application refuses this.');
  });
});
