import { describe, expect, it } from 'vitest';
import { contextNames, pageTitle } from './titles';

describe('pageTitle', () => {
  it('names the group and the edition', () => {
    expect(
      pageTitle(
        'Envoyer par email',
        ['Famille Camille', 'Noël 2026'],
        'Under the Tree',
      ),
    ).toBe('Envoyer par email — Famille Camille · Noël 2026');
  });

  it('names the group alone on a screen of the group', () => {
    expect(
      pageTitle('Nouvelle édition', ['Famille Camille'], 'Under the Tree'),
    ).toBe('Nouvelle édition — Famille Camille');
  });

  it('leaves out what is not known yet', () => {
    expect(
      pageTitle('Exclusions', [undefined, 'Noël 2026'], 'Under the Tree'),
    ).toBe('Exclusions — Noël 2026');
  });

  it('falls back on the app without any context', () => {
    expect(pageTitle('Exclusions', [null, ''], 'Under the Tree')).toBe(
      'Exclusions — Under the Tree',
    );
  });
});

describe('contextNames', () => {
  it('names the event and its Secret Santa', () => {
    expect(contextNames('Famille Camille', 'Noël 2026')).toEqual([
      'Famille Camille',
      'Noël 2026',
    ]);
  });

  it('names only the Secret Santa when both have the same name', () => {
    expect(contextNames('Noël du Foot 2026', 'Noël du Foot 2026')).toEqual([
      'Noël du Foot 2026',
    ]);
    expect(contextNames(' noël du foot ', 'Noël du Foot')).toEqual([
      'Noël du Foot',
    ]);
  });

  it('leaves out what is not known yet', () => {
    expect(contextNames('Famille', undefined)).toEqual(['Famille']);
    expect(contextNames(undefined, 'Noël 2026')).toEqual(['Noël 2026']);
    expect(contextNames('', '')).toEqual([]);
  });
});
