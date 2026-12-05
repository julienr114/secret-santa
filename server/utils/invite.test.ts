import { describe, expect, it } from 'vitest';
import {
  INVITE_CODE_SHAPE,
  buildInviteMessage,
  canClaim,
  canSignUp,
  invitePlace,
  generateInviteCode,
} from './invite';
import { MAX_PARTY_MEMBERS } from './parties';
import { failureOf } from '~~/tests/helpers';

describe('generateInviteCode', () => {
  it('makes 16 URL-safe characters, different each time', () => {
    const code = generateInviteCode();
    expect(code).toMatch(INVITE_CODE_SHAPE);
    expect(generateInviteCode()).not.toBe(code);
  });
});

describe('canSignUp', () => {
  const door = { status: 'preparing', members: 8, member: false } as const;

  it('lets people in until the draw, while the event is not full', () => {
    expect(canSignUp(door).ok).toBe(true);
    expect(canSignUp({ ...door, members: MAX_PARTY_MEMBERS - 1 }).ok).toBe(
      true,
    );
  });

  it('refuses a newcomer once the event has 30 members, not a member', () => {
    const full = { ...door, members: MAX_PARTY_MEMBERS };
    expect(failureOf(canSignUp(full)).reason).toBe('invite_full');
    expect(canSignUp({ ...full, member: true }).ok).toBe(true);
  });

  it('lets nobody in once the draw is done', () => {
    expect(failureOf(canSignUp({ ...door, status: 'drawn' })).reason).toBe(
      'invite_drawn',
    );
    expect(
      failureOf(canSignUp({ ...door, status: 'closed', member: true })).reason,
    ).toBe('invite_drawn');
  });
});

describe('invitePlace', () => {
  it('adds the Secret Santa between brackets only when it must be said', () => {
    expect(invitePlace('Famille Camille', null)).toBe('Famille Camille');
    expect(invitePlace('Famille Camille', 'Les adultes')).toBe(
      'Famille Camille (Les adultes)',
    );
  });
});

describe('canClaim', () => {
  it('links a person without address, or with the same one', () => {
    expect(canClaim(null, 'lea@example.com').ok).toBe(true);
    expect(canClaim('lea@example.com', 'lea@example.com').ok).toBe(true);
  });

  it('refuses a person given another address', () => {
    expect(
      failureOf(canClaim('tom@example.com', 'lea@example.com')).reason,
    ).toBe('person_has_other_email');
  });
});

describe('buildInviteMessage', () => {
  const invite = {
    place: 'Famille Démo',
    url: 'https://under-the-tree.party/rejoindre/abcdefghijklmnop',
  };

  it('names the Secret Santa, ends on the link alone', () => {
    const text = buildInviteMessage(invite, 'fr');
    expect(text).toContain('Famille Démo');
    expect(text.split('\n').at(-1)).toBe(invite.url);
  });

  it('invites to the Secret Santa, its name between brackets when needed', () => {
    expect(buildInviteMessage(invite, 'fr')).toContain(
      'Je t’invite au Secret Santa « Famille Démo »',
    );
    expect(
      buildInviteMessage(
        { ...invite, place: invitePlace('Famille Démo', 'Les adultes') },
        'fr',
      ),
    ).toContain('« Famille Démo (Les adultes) »');
  });

  it('has no placeholder left in any language', () => {
    (['fr', 'en', 'de'] as const).forEach((locale) => {
      expect(buildInviteMessage(invite, locale), locale).not.toMatch(/\{\w+\}/);
    });
  });
});
