import { describe, expect, it } from 'vitest';
import { joinPermissions, permissionKeysOf } from './assistantPerms';

describe('permissionKeysOf', () => {
  it('always has « read », and nothing else for an AI that only reads', () => {
    expect(
      permissionKeysOf({
        canWrite: false,
        canClaim: false,
        canOrganize: false,
      }),
    ).toEqual(['read']);
  });

  it('adds what was ticked, in the order they are said', () => {
    expect(
      permissionKeysOf({ canWrite: true, canClaim: true, canOrganize: true }),
    ).toEqual(['read', 'write', 'claim', 'organize']);
    expect(
      permissionKeysOf({ canWrite: false, canClaim: true, canOrganize: false }),
    ).toEqual(['read', 'claim']);
  });
});

describe('joinPermissions', () => {
  const labels = ['Lire', 'Modifier', 'Cocher pour moi'];

  it('lowers the others in French and English', () => {
    expect(joinPermissions(labels, 'fr')).toBe(
      'Lire, modifier, cocher pour moi',
    );
    expect(joinPermissions(['Read', 'Edit'], 'en')).toBe('Read, edit');
  });

  it('keeps the capitals in German, where verbs are written with one', () => {
    expect(joinPermissions(['Lesen', 'Ändern'], 'de')).toBe('Lesen, Ändern');
  });
});
