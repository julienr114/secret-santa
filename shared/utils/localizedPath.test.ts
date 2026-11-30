import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  PAGE_ROOTS,
  isPagePath,
  localizedPath,
  localizedUrl,
  stripLocale,
} from './localizedPath';

describe('localizedPath', () => {
  it('leaves French as it is, and prefixes the others', () => {
    expect(localizedPath('/ia', 'fr')).toBe('/ia');
    expect(localizedPath('/ia', 'en')).toBe('/en/ia');
    expect(localizedPath('/', 'de')).toBe('/de');
    expect(localizedPath('/l/abc?x=1#top', 'de')).toBe('/de/l/abc?x=1#top');
  });

  it('changes the language of an address that has one', () => {
    expect(localizedPath('/en/ia', 'de')).toBe('/de/ia');
    expect(localizedPath('/de/ia', 'fr')).toBe('/ia');
    expect(localizedPath('/en', 'fr')).toBe('/');
    expect(localizedPath('/de/', 'en')).toBe('/en');
  });

  it('leaves what is not a page: an API, a file, another site', () => {
    expect(localizedPath('/api/lists', 'en')).toBe('/api/lists');
    expect(localizedPath('/llms.txt', 'de')).toBe('/llms.txt');
    expect(localizedPath('/landing/og-en.png', 'en')).toBe(
      '/landing/og-en.png',
    );
    expect(localizedPath('https://example.com/ia', 'en')).toBe(
      'https://example.com/ia',
    );
    expect(localizedPath('//example.com/ia', 'en')).toBe('//example.com/ia');
  });

  it('never prefixes twice', () => {
    expect(localizedPath(localizedPath('/ia', 'en'), 'en')).toBe('/en/ia');
  });
});

describe('stripLocale', () => {
  it('reads the language and gives the bare path', () => {
    expect(stripLocale('/de/admin/x')).toEqual({
      locale: 'de',
      path: '/admin/x',
    });
    expect(stripLocale('/en')).toEqual({ locale: 'en', path: '/' });
    expect(stripLocale('/admin/x')).toEqual({ locale: 'fr', path: '/admin/x' });
    expect(stripLocale('/fr/admin')).toEqual({
      locale: 'fr',
      path: '/fr/admin',
    });
    expect(stripLocale('/en?x=1')).toEqual({ locale: 'en', path: '/?x=1' });
  });
});

describe('localizedUrl', () => {
  it('gives the whole address', () => {
    expect(localizedUrl('https://under-the-tree.party/', '/ia', 'en')).toBe(
      'https://under-the-tree.party/en/ia',
    );
    expect(localizedUrl('https://under-the-tree.party', '/', 'fr')).toBe(
      'https://under-the-tree.party/',
    );
  });
});

describe('the pages of the app', () => {
  it('are all in PAGE_ROOTS, and PAGE_ROOTS has nothing else', () => {
    const found = readdirSync('app/pages')
      .map((name) => name.replace(/\.vue$/, ''))
      .filter((name) => name !== 'index')
      .toSorted();
    expect([...PAGE_ROOTS].toSorted()).toEqual(found);
  });

  it('are pages, the root too', () => {
    expect(isPagePath('/')).toBe(true);
    expect(isPagePath('/de/listes/abc')).toBe(true);
    expect(isPagePath('/api/x')).toBe(false);
  });
});
