import { describe, expect, it } from 'vitest';
import {
  MAX_PARTY_MEMBERS,
  membersLeft,
  canLeaveParty,
  checkPartySize,
  forMemberOf,
  leavingLists,
  partyInputSchema,
  partyIsEmpty,
  usualDateOf,
} from './parties';

describe('forMemberOf', () => {
  it('keeps the person of a birthday, nobody for another category', () => {
    expect(forMemberOf('birthday', 'z')).toBe('z');
    expect(forMemberOf('birthday', null)).toBeNull();
    expect(forMemberOf('birthday', undefined)).toBeNull();
    expect(forMemberOf('wedding', 'z')).toBeNull();
  });
});

describe('partyInputSchema', () => {
  it('takes whom a birthday is for, or nobody', () => {
    const base = {
      category: 'birthday',
      name: 'L’anniversaire de Zoé',
      date: '2026-12-14',
      recurring: true,
    };
    expect(
      partyInputSchema.parse({ ...base, forMemberId: 'z' }).forMemberId,
    ).toBe('z');
    expect(
      partyInputSchema.parse({ ...base, forMemberId: null }).forMemberId,
    ).toBeNull();
    expect(
      partyInputSchema.safeParse({ ...base, forMemberId: '' }).success,
    ).toBe(false);
  });

  it('takes a category, a name, an ISO day and the people taken', () => {
    expect(
      partyInputSchema.parse({
        category: 'birthday',
        name: '  L’anniversaire de Zoé ',
        date: '2026-12-14',
        recurring: true,
      }),
    ).toEqual({
      category: 'birthday',
      name: 'L’anniversaire de Zoé',
      date: '2026-12-14',
      recurring: true,
    });
  });

  it('refuses a date that is not a day, an unknown category, a web address', () => {
    const base = { category: 'christmas', name: 'Noël', recurring: true };
    expect(
      partyInputSchema.safeParse({ ...base, date: '25 décembre' }).success,
    ).toBe(false);
    expect(
      partyInputSchema.safeParse({
        ...base,
        category: 'easter',
        date: '2026-12-25',
      }).success,
    ).toBe(false);
    expect(
      partyInputSchema.safeParse({
        ...base,
        name: 'www.example.com',
        date: '2026-12-25',
      }).success,
    ).toBe(false);
  });
});

describe('usualDateOf', () => {
  it('keeps the month and the day', () => {
    expect(usualDateOf('2026-12-25')).toBe('12-25');
  });
});

describe('checkPartySize', () => {
  it('allows thirty members, not more', () => {
    expect(checkPartySize(MAX_PARTY_MEMBERS).ok).toBe(true);
    expect(checkPartySize(MAX_PARTY_MEMBERS + 1)).toMatchObject({
      ok: false,
      reason: 'too_many_members',
    });
  });
});

describe('membersLeft', () => {
  it('leaves room up to thirty, never below zero', () => {
    expect(membersLeft(0)).toBe(MAX_PARTY_MEMBERS);
    expect(membersLeft(28)).toBe(2);
    expect(membersLeft(31)).toBe(0);
  });
});

describe('canLeaveParty', () => {
  it('lets a member leave, not an organiser', () => {
    expect(canLeaveParty('member').ok).toBe(true);
    expect(canLeaveParty('organiser')).toMatchObject({
      ok: false,
      reason: 'organiser_cannot_leave',
    });
  });
});

describe('leavingLists', () => {
  it('takes my lists out, and finds those left in no party', () => {
    expect(
      leavingLists([
        { listId: 'l1', parties: 2 },
        { listId: 'l2', parties: 1 },
      ]),
    ).toEqual({ out: ['l1', 'l2'], alone: ['l2'] });
  });
});

describe('partyIsEmpty', () => {
  it('is empty with no Secret Santa and no list', () => {
    expect(partyIsEmpty(0, 0)).toBe(true);
  });
  it('is not once a Secret Santa or a list is in it', () => {
    expect(partyIsEmpty(1, 0)).toBe(false);
    expect(partyIsEmpty(0, 2)).toBe(false);
  });
});
