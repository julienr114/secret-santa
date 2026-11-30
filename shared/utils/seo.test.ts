import { describe, expect, it } from 'vitest';
import {
  alternatesOf,
  canonicalOf,
  INDEXABLE_PATHS,
  isIndexable,
  robotsMetaOf,
  robotsTxt,
  sitemapXml,
} from './seo';

const BASE = 'https://under-the-tree.party';

describe('isIndexable', () => {
  it('opens the presentation page and the two pages of the AI', () => {
    for (const path of [
      '/',
      '/ia',
      '/ia/outils',
      '/ia/outils/',
      '/en',
      '/de',
      '/en/ia',
      '/de/ia/outils',
    ]) {
      expect(isIndexable(path), path).toBe(true);
      expect(robotsMetaOf(path), path).toBe('index, follow');
    }
  });

  it('keeps everything else closed, and what carries a token or an account', () => {
    for (const path of [
      '/l/abc',
      '/p/abc',
      '/rejoindre/abc',
      '/login',
      '/login/abc',
      '/connexion',
      '/prenom',
      '/admin',
      '/compte',
      '/e/famille',
      '/listes/abc',
      '/famille/abc',
      '/secret-santa/abc',
      '/invitation/abc',
      '/arreter/abc',
      '/signaler',
      '/confidentialite',
      '/regles-d-usage',
      '/a-propos',
      '/mentions-legales',
      '/llms.txt',
      '/en/l/abc',
      '/de/p/abc',
      '/en/login',
      '/de/admin',
      '/en/confidentialite',
    ]) {
      expect(isIndexable(path), path).toBe(false);
      expect(robotsMetaOf(path), path).toBe('noindex');
    }
  });
});

describe('canonicalOf', () => {
  it('takes the base with or without a slash', () => {
    expect(canonicalOf(`${BASE}/`, '/ia')).toBe(`${BASE}/ia`);
    expect(canonicalOf(BASE, '/')).toBe(`${BASE}/`);
  });

  it('has the language in the address, French without a prefix', () => {
    expect(canonicalOf(BASE, '/ia', 'en')).toBe(`${BASE}/en/ia`);
    expect(canonicalOf(BASE, '/', 'de')).toBe(`${BASE}/de`);
    expect(canonicalOf(BASE, '/de/ia')).toBe(`${BASE}/de/ia`);
    expect(canonicalOf(BASE, '/de/ia', 'fr')).toBe(`${BASE}/ia`);
  });
});

describe('alternatesOf', () => {
  it('gives every language, and French for any other', () => {
    expect(alternatesOf(BASE, '/en/ia/outils')).toEqual([
      { hreflang: 'fr', href: `${BASE}/ia/outils` },
      { hreflang: 'en', href: `${BASE}/en/ia/outils` },
      { hreflang: 'de', href: `${BASE}/de/ia/outils` },
      { hreflang: 'x-default', href: `${BASE}/ia/outils` },
    ]);
  });
});

describe('robotsTxt', () => {
  const text = robotsTxt(BASE);

  it('opens the three pages in each language, closes the rest, and points to the sitemap', () => {
    expect(text).toContain('Allow: /$');
    expect(text).toContain('Allow: /en$');
    expect(text).toContain('Allow: /de$');
    for (const prefix of ['', '/en', '/de']) {
      expect(text).toContain(`Allow: ${prefix}/ia\n`);
      expect(text).toContain(`Allow: ${prefix}/ia/outils`);
    }
    expect(text).toContain('Disallow: /\n');
    expect(text).toContain(`Sitemap: ${BASE}/sitemap.xml`);
  });

  it('cites llms.txt, and never lets a token path in', () => {
    expect(text).toContain('For an AI that reads the web: /llms.txt');
    for (const closed of ['/l/', '/p/', '/rejoindre', '/login', '/admin']) {
      for (const prefix of ['', '/en', '/de']) {
        expect(text).not.toContain(`Allow: ${prefix}${closed}`);
      }
    }
  });
});

describe('sitemapXml', () => {
  const xml = sitemapXml(BASE);

  it('lists the three pages in each language, and nothing else', () => {
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(locs).toEqual(
      INDEXABLE_PATHS.flatMap((path) =>
        (['fr', 'en', 'de'] as const).map((locale) =>
          canonicalOf(BASE, path, locale),
        ),
      ),
    );
    expect(locs).toHaveLength(9);
    for (const closed of ['/l/', '/p/', '/rejoindre', '/login', '/admin']) {
      expect(xml).not.toContain(closed);
    }
  });

  it('gives each page its alternates, with x-default on French', () => {
    expect(xml).toContain('xmlns:xhtml="http://www.w3.org/1999/xhtml"');
    expect(xml).toContain(
      `<xhtml:link rel="alternate" hreflang="de" href="${BASE}/de/ia"/>`,
    );
    expect(xml).toContain(
      `<xhtml:link rel="alternate" hreflang="x-default" href="${BASE}/"/>`,
    );
    // Four links for each of the nine pages.
    expect(xml.match(/<xhtml:link /g)).toHaveLength(36);
  });
});
