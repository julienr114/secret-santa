import { describe, expect, it } from 'vitest';
import {
  canReopen,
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
      'delete_list',
    ]);
  });
  it('offers deleting the list last, and not when it is already gone', () => {
    expect(decisionsFor('list', false).at(-1)).toBe('delete_list');
    expect(decisionsFor('list', true, false)).toEqual([
      'close',
      'stop_link',
      'suspend',
    ]);
    expect(decisionsFor('party', true)).not.toContain('delete_list');
  });
  it('offers the emails of an event, and no account without an owner', () => {
    expect(decisionsFor('party', false)).toEqual(['close', 'cut_emails']);
  });
});

describe('canReopen', () => {
  it('takes back a decision, never a deleted list, never a report open', () => {
    expect(canReopen('link_stopped')).toBe(true);
    expect(canReopen('closed')).toBe(true);
    expect(canReopen('list_deleted')).toBe(false);
    expect(canReopen('open')).toBe(false);
  });
});

describe('tellsAuthor', () => {
  it('tells the author of anything but a report closed', () => {
    expect(tellsAuthor('close')).toBe(false);
    expect(tellsAuthor('stop_link')).toBe(true);
    expect(tellsAuthor('suspend')).toBe(true);
    expect(tellsAuthor('delete_list')).toBe(true);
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
