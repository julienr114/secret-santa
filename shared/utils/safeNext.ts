import { PAGE_ROOTS, stripLocale } from './localizedPath';

// Where a login, or « Comment tu t'appelles ? », leads back to (ticket 197,
// Q-068): any page of the app, and only a page of the app. The address comes
// from a query string, so it is anything a stranger may write: it is read
// again as an address of the app, and what is kept is that reading, never
// the text received. Pure: the client and the server both use it.

/** The longest address kept. */
export const NEXT_MAX = 512;
/** Where the address is read from: an origin of no one. */
const ORIGIN = 'https://app.invalid';
/** What no address may hold: control characters, line breaks, `\`. */
const FORBIDDEN = /[\p{Cc}\p{Zl}\p{Zp}\\]/u;
/** The pages one never goes back to: the way in itself. */
const WAY_IN = ['/login', '/prenom'] as const;

/**
 * Whether a path is the way in, or goes beyond what a page is.
 * @param path - A path without its language, in lower case.
 * @returns True for a path that is refused.
 */
const refused = (path: string): boolean =>
  WAY_IN.some((one) => path === one || path.startsWith(`${one}/`)) ||
  path === '/api' ||
  path.startsWith('/api/');

/**
 * The page to go back to after logging in or giving one's first name.
 * Refused: anything that is not a path of the app (`//…`, `/\…`, a scheme,
 * an origin), anything with a control character or a line break, the login
 * and the first-name pages and the API (written any way: `/LOGIN`,
 * `/en/login`, `/%6Cogin`, `/a/../login`), an address of more than 512
 * characters, a path that is no page of the app (`/robots.txt`).
 * @param next - The address asked for, from a query string.
 * @returns The path, its query and its anchor, as read again; or null.
 */
export const safeNext = (next: unknown): string | null => {
  if (typeof next !== 'string') return null;
  if (next.length === 0 || next.length > NEXT_MAX) return null;
  if (!next.startsWith('/') || next.startsWith('//')) return null;
  if (FORBIDDEN.test(next)) return null;
  const url = (() => {
    try {
      return new URL(next, ORIGIN);
    } catch {
      return null;
    }
  })();
  if (!url || url.origin !== ORIGIN) return null;
  // Judged on what the path says once decoded, once.
  const decoded = (() => {
    try {
      return decodeURIComponent(url.pathname);
    } catch {
      return null;
    }
  })();
  if (decoded === null || FORBIDDEN.test(decoded)) return null;
  if (url.pathname.startsWith('//') || decoded.startsWith('//')) return null;
  const { path } = stripLocale(decoded.toLowerCase());
  if (refused(path)) return null;
  const [, root] = path.split('/');
  if (root && !(PAGE_ROOTS as readonly string[]).includes(root)) return null;
  const kept = `${url.pathname}${url.search}${url.hash}`;
  return kept.length > NEXT_MAX ? null : kept;
};

/**
 * The login page, asking to come back to a page afterwards.
 * @param page - The page that was asked for, with its query.
 * @returns `/login?next=…`, or `/login` when that page cannot be asked for.
 */
export const loginFrom = (page: string): string => {
  const next = safeNext(page);
  return next && next !== '/'
    ? `/login?next=${encodeURIComponent(next)}`
    : '/login';
};
