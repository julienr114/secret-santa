// What search engines may read (ticket 187, Q-061 B; ticket 189): the
// presentation page, `/ia` and `/ia/outils`, in the three languages, and
// nothing else. Every other page keeps its `noindex`, and what carries a
// token or an account is never in the sitemap. The language is in the
// address (`/`, `/en`, `/de`): each version has its canonical address and
// points to the others by `hreflang`. Pure.
import { LOCALES, type Locale } from '#shared/i18n';
import { DEFAULT_LOCALE, localizedPath, stripLocale } from './localizedPath';

/** The pages made to be found, with their address. */
export const INDEXABLE_PATHS = ['/', '/ia', '/ia/outils'] as const;

/** What the robots read of a page. */
export type RobotsMeta = 'index, follow' | 'noindex';

/**
 * Whether a page may be indexed.
 * @param path - Its path, without the query.
 * @returns True for the three pages made to be found.
 */
export const isIndexable = (path: string): boolean => {
  const bare = stripLocale(path).path;
  const clean = bare.length > 1 ? bare.replace(/\/+$/, '') : bare;
  return (INDEXABLE_PATHS as readonly string[]).includes(clean);
};

/**
 * The robots meta of a page.
 * @param path - Its path, without the query.
 * @returns What it says.
 */
export const robotsMetaOf = (path: string): RobotsMeta =>
  isIndexable(path) ? 'index, follow' : 'noindex';

/**
 * The address of a page, the one that counts, in the language of the page.
 * @param base - The base address, with or without a slash at the end.
 * @param path - The path, starting with a slash, with or without its
 *   language.
 * @param locale - The language (French when not said: the path decides).
 * @returns The canonical address.
 */
export const canonicalOf = (
  base: string,
  path: string,
  locale: Locale = stripLocale(path).locale,
): string => {
  const origin = base.replace(/\/+$/, '');
  const where = localizedPath(path, locale);
  return where === '/' ? `${origin}/` : `${origin}${where}`;
};

/** A version of a page in another language: for `hreflang`. */
export type Alternate = { hreflang: Locale | 'x-default'; href: string };

/**
 * The other versions of a page, itself included, and the one a visitor of
 * any other language is sent to: `x-default`, the French one.
 * @param base - The base address.
 * @param path - The path, with or without its language.
 * @returns One entry per language, then `x-default`.
 */
export const alternatesOf = (base: string, path: string): Alternate[] => [
  ...LOCALES.map((locale) => ({
    hreflang: locale,
    href: canonicalOf(base, path, locale),
  })),
  { hreflang: 'x-default', href: canonicalOf(base, path, DEFAULT_LOCALE) },
];

/**
 * The text of `/robots.txt`: the three pages open in each language, the
 * rest closed, the files a page needs to be drawn and shared open too.
 * @param base - The base address of the application.
 * @returns The text.
 */
export const robotsTxt = (base: string): string =>
  [
    '# Under the Tree. Only the presentation page and the AI pages are made to',
    '# be found, in French (no prefix), English (/en) and German (/de).',
    '# For an AI that reads the web: /llms.txt',
    'User-agent: *',
    'Allow: /$',
    ...PREFIXED_OPEN.flatMap((prefix) => [`Allow: ${prefix}$`]),
    ...['/ia', '/ia/outils'].flatMap((path) =>
      ['', '/en', '/de'].map((prefix) => `Allow: ${prefix}${path}`),
    ),
    'Allow: /llms.txt',
    '# What these pages need to be shown and shared.',
    'Allow: /_nuxt/',
    'Allow: /landing/',
    'Allow: /emoji/',
    'Allow: /favicon.svg',
    'Allow: /favicon-32.png',
    'Disallow: /',
    '',
    `Sitemap: ${canonicalOf(base, '/sitemap.xml')}`,
    '',
  ].join('\n');

/** The roots of the other languages (`/en`, `/de`), open as pages. */
const PREFIXED_OPEN = ['/en', '/de'];

/**
 * The text of `/sitemap.xml`: the three pages in each language, by their
 * canonical address, each with its alternates (`hreflang`).
 * @param base - The base address of the application.
 * @returns The XML.
 */
export const sitemapXml = (base: string): string =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...INDEXABLE_PATHS.flatMap((path) =>
      LOCALES.map((locale) =>
        [
          '  <url>',
          `    <loc>${canonicalOf(base, path, locale)}</loc>`,
          ...alternatesOf(base, path).map(
            (one) =>
              `    <xhtml:link rel="alternate" hreflang="${one.hreflang}" href="${one.href}"/>`,
          ),
          '  </url>',
        ].join('\n'),
      ),
    ),
    '</urlset>',
    '',
  ].join('\n');
