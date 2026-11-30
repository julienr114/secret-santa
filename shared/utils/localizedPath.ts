import { LOCALES, isLocale, type Locale } from '#shared/i18n';

// The language of a page is in its address (ticket 189): French at the root,
// the others with their prefix, `/en/ia`, `/de/ia`. Pure: used by the app
// (the links), the server (the emails, the notifications, the sitemap, the
// redirections of the old addresses) and the tests.

/** The language a visitor reads when the address says nothing. */
export const DEFAULT_LOCALE: Locale = 'fr';

/** The languages that have a prefix. */
export const PREFIXED = LOCALES.filter((code) => code !== DEFAULT_LOCALE);

/**
 * What a page of the app starts with: its first segment. A path that does
 * not start with one is not a page (an API, a file, `llms.txt`…) and has no
 * language. A test checks it against the folder `app/pages`.
 */
export const PAGE_ROOTS = [
  'a-propos',
  'admin',
  'arreter',
  'compte',
  'confidentialite',
  'e',
  'essai-date',
  'evenements-passes',
  'famille',
  'ia',
  'invitation',
  'l',
  'listes',
  'login',
  'mentions-legales',
  'offert-ailleurs',
  'p',
  'prenom',
  'quoi-de-neuf',
  'regles-d-usage',
  'rejoindre',
  'secret-santa',
  'signaler',
] as const;

/** A path split into its path, query and hash, to change only the path. */
const split = (value: string) => {
  const cut = value.search(/[?#]/);
  return cut === -1
    ? { path: value, rest: '' }
    : { path: value.slice(0, cut), rest: value.slice(cut) };
};

/**
 * The language an address says, and the path without it.
 * @param path - A path (`/de/ia`, `/ia`, `/en`), with or without query.
 * @returns The language (French without a prefix) and the bare path.
 */
export const stripLocale = (path: string): { locale: Locale; path: string } => {
  const { path: only, rest } = split(path);
  const [, first, ...others] = only.split('/');
  if (first && isLocale(first) && first !== DEFAULT_LOCALE) {
    return { locale: first, path: `/${others.join('/')}${rest}` };
  }
  return { locale: DEFAULT_LOCALE, path };
};

/**
 * Whether a path is one of the pages of the app, whatever its language.
 * @param path - A path, with or without its language.
 * @returns True for the root and the pages, false for an API, a file…
 */
export const isPagePath = (path: string): boolean => {
  const { path: only } = split(stripLocale(path).path);
  if (only === '/' || only === '') return true;
  const [, first] = only.split('/');
  return (PAGE_ROOTS as readonly string[]).includes(first ?? '');
};

/**
 * The address of a page in a language: `/` becomes `/en`, `/ia` becomes
 * `/en/ia`, French stays as it is. An address that already has a language
 * is changed to the one asked for; something that is not a page is left.
 * @param path - A path, with or without its language, and a query or hash.
 * @param locale - The language.
 * @returns The path in that language.
 */
export const localizedPath = (path: string, locale: Locale): string => {
  if (!path.startsWith('/') || path.startsWith('//')) return path;
  const bare = stripLocale(path).path;
  if (!isPagePath(bare)) return path;
  if (locale === DEFAULT_LOCALE) return bare;
  const { path: only, rest } = split(bare);
  return `/${locale}${only === '/' ? '' : only}${rest}`;
};

/**
 * The whole address of a page in a language, for what leaves the app (an
 * email, a notification, the sitemap).
 * @param base - The address of the site (`https://under-the-tree.party`).
 * @param path - A path, with or without its language.
 * @param locale - The language.
 * @returns The address.
 */
export const localizedUrl = (
  base: string,
  path: string,
  locale: Locale,
): string => `${base.replace(/\/+$/, '')}${localizedPath(path, locale)}`;
