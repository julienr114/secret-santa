// What search engines may read (ticket 187, Q-061 B): the presentation
// page, `/ia` and `/ia/outils`, and nothing else. Every other page keeps
// its `noindex`, and what carries a token or an account is never in the
// sitemap. The language is not in the address (cookie, then the browser's
// language): one address per page, no `hreflang`. Pure.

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
  const clean = path.length > 1 ? path.replace(/\/+$/, '') : path;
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
 * The address of a page, the one that counts.
 * @param base - The base address, with or without a slash at the end.
 * @param path - The path, starting with a slash.
 * @returns The canonical address.
 */
export const canonicalOf = (base: string, path: string): string => {
  const origin = base.replace(/\/+$/, '');
  return path === '/' ? `${origin}/` : `${origin}${path}`;
};

/**
 * The text of `/robots.txt`: the three pages open, the rest closed, the
 * files a page needs to be drawn and shared open too.
 * @param base - The base address of the application.
 * @returns The text.
 */
export const robotsTxt = (base: string): string =>
  [
    '# Under the Tree. Only the presentation page and the AI pages are made to',
    '# be found. For an AI that reads the web: /llms.txt',
    'User-agent: *',
    'Allow: /$',
    'Allow: /ia',
    'Allow: /ia/outils',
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

/**
 * The text of `/sitemap.xml`: the three pages, by their canonical address.
 * @param base - The base address of the application.
 * @returns The XML.
 */
export const sitemapXml = (base: string): string =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...INDEXABLE_PATHS.map(
      (path) => `  <url><loc>${canonicalOf(base, path)}</loc></url>`,
    ),
    '</urlset>',
    '',
  ].join('\n');
