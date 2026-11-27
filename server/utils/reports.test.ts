import { describe, expect, it } from 'vitest';
import {
  decisionsFor,
  looksLikeEmail,
  moderationKeptSince,
  ruleOf,
  tellsAuthor,
} from './reports';

describe('ruleOf', () => {
  it('points each reason at a rule', () => {
    expect(ruleOf('privacy')).toBe('others');
    expect(ruleOf('scam')).toBe('advertising');
    expect(ruleOf('illegal')).toBe('illegal');
  });
  it('falls back on « other »', () => {
    expect(ruleOf('whatever')).toBe('other');
  });
});

describe('decisionsFor', () => {
  it('offers the public link of a list, and the account', () => {
    expect(decisionsFor('list', true)).toEqual([
      'close',
      'stop_link',
      'suspend',
    ]);
  });
  it('offers the emails of an event, and no account without an owner', () => {
    expect(decisionsFor('party', false)).toEqual(['close', 'cut_emails']);
  });
});

describe('tellsAuthor', () => {
  it('tells the author of anything but a report closed', () => {
    expect(tellsAuthor('close')).toBe(false);
    expect(tellsAuthor('stop_link')).toBe(true);
    expect(tellsAuthor('suspend')).toBe(true);
  });
});

describe('moderationKeptSince', () => {
  it('is a year before', () => {
    expect(moderationKeptSince('2026-11-26T08:00:00.000Z')).toBe(
      '2025-11-26T08:00:00.000Z',
    );
  });
});

describe('looksLikeEmail', () => {
  it('accepts an address, not a link', () => {
    expect(looksLikeEmail('a@b.fr')).toBe(true);
    expect(looksLikeEmail('https://x.fr/a@b.fr')).toBe(false);
    expect(looksLikeEmail('nope')).toBe(false);
  });
});
