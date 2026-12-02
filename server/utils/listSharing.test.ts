import { describe, expect, it } from 'vitest';
import {
  linkLetsIn,
  listStage,
  losingClaimers,
  losingMembers,
  narrows,
  type Audience,
} from './listSharing';

const audience = (over: Partial<Audience> = {}): Audience => ({
  isPublic: false,
  emails: new Set(),
  accountIds: new Set(),
  ...over,
});

describe('listStage', () => {
  it('says the widest stage that applies', () => {
    expect(listStage({ isPublic: false, parties: 0 })).toBe('draft');
    expect(listStage({ isPublic: false, parties: 2 })).toBe('members');
    expect(listStage({ isPublic: true, parties: 2 })).toBe('link');
    expect(listStage({ isPublic: true, parties: 0 })).toBe('link');
  });
});

describe('linkLetsIn', () => {
  it('lets someone in once shared with the members, or with anyone', () => {
    expect(linkLetsIn('draft')).toBe(false);
    expect(linkLetsIn('members')).toBe(true);
    expect(linkLetsIn('link')).toBe(true);
  });
});

describe('narrows', () => {
  it('asks only when fewer people would see the list', () => {
    expect(narrows('members', 'draft')).toBe(true);
    expect(narrows('link', 'members')).toBe(true);
    expect(narrows('link', 'draft')).toBe(true);
    expect(narrows('draft', 'members')).toBe(false);
    expect(narrows('members', 'link')).toBe(false);
    expect(narrows('members', 'members')).toBe(false);
  });
});

describe('losingClaimers', () => {
  const lea = { id: 'a-lea', email: 'lea@x.fr' };
  const tom = { id: 'a-tom', email: 'tom@x.fr' };
  const me = { id: 'a-me', email: 'me@x.fr' };

  it('counts those who ticked, got in, and would no longer', () => {
    const before = audience({ emails: new Set([lea.email, tom.email]) });
    const after = audience({ emails: new Set([tom.email]) });
    expect(losingClaimers([lea, tom], [], before, after)).toBe(1);
  });

  it('never counts a holder, nor someone who keeps another way in', () => {
    const before = audience({ isPublic: true });
    const after = audience({
      emails: new Set([lea.email]),
      accountIds: new Set([tom.id]),
    });
    expect(losingClaimers([lea, tom, me], [me.id], before, after)).toBe(0);
  });

  it('counts everyone who ticked when a public list goes back to a draft', () => {
    expect(
      losingClaimers([lea, tom], [], audience({ isPublic: true }), audience()),
    ).toBe(2);
  });
});

describe('losingMembers', () => {
  it('counts the members who lose it, once each, holders and those still in aside', () => {
    const members = [
      { id: 'p1', email: 'me@x.fr' },
      { id: 'p2', email: 'hugo@x.fr' },
      { id: 'p3', email: 'hugo@x.fr' },
      { id: 'p4', email: null },
      { id: 'p5', email: 'tom@x.fr' },
    ];
    expect(
      losingMembers(
        members,
        ['me@x.fr'],
        audience({ emails: new Set(['tom@x.fr']) }),
      ),
    ).toBe(2);
    expect(
      losingMembers(members, ['me@x.fr'], audience({ isPublic: true })),
    ).toBe(0);
  });
});
