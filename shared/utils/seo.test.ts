import { describe, expect, it } from 'vitest';
import {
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
    for (const path of ['/', '/ia', '/ia/outils', '/ia/outils/']) {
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
});

describe('robotsTxt', () => {
  const text = robotsTxt(BASE);

  it('opens the three pages, closes the rest, and points to the sitemap', () => {
    expect(text).toContain('Allow: /$');
    expect(text).toContain('Allow: /ia\n');
    expect(text).toContain('Allow: /ia/outils');
    expect(text).toContain('Disallow: /\n');
    expect(text).toContain(`Sitemap: ${BASE}/sitemap.xml`);
  });

  it('cites llms.txt, and never lets a token path in', () => {
    expect(text).toContain('For an AI that reads the web: /llms.txt');
    for (const closed of ['/l/', '/p/', '/rejoindre', '/login', '/admin']) {
      expect(text).not.toContain(`Allow: ${closed}`);
    }
  });
});

describe('sitemapXml', () => {
  it('lists the three pages by their canonical address, and nothing else', () => {
    const xml = sitemapXml(BASE);
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(locs).toEqual(
      INDEXABLE_PATHS.map((path) => canonicalOf(BASE, path)),
    );
    for (const closed of ['/l/', '/p/', '/rejoindre', '/login', '/admin']) {
      expect(xml).not.toContain(closed);
    }
  });
});
