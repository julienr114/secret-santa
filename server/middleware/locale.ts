import { isLocale } from '#shared/i18n';
import {
  DEFAULT_LOCALE,
  isPagePath,
  localizedPath,
  stripLocale,
} from '#shared/utils/localizedPath';

// The old ways to choose the language lead to the address that says it
// (ticket 189):
// - `?lang=en` goes, for good (301), to the same page in English, and
//   keeps the choice;
// - the cookie the app had before the language was in the address
//   (`locale`): on an address without a prefix, it goes to the same page in
//   its language, once, and is replaced by the cookie of the module
//   (`i18n_redirected`), which is read at the root only.
// The browser's language is read by the module, at the root, when nothing
// was chosen. Robots have no cookie: they read French. Only the pages are
// concerned: not an API, not a file.
const OLD = 'locale';
const NEW = 'i18n_redirected';
const ONE_YEAR = 60 * 60 * 24 * 365;
const KEPT = { maxAge: ONE_YEAR, sameSite: 'lax', path: '/' } as const;

export default defineEventHandler((event) => {
  if (event.method !== 'GET' && event.method !== 'HEAD') return;
  const url = getRequestURL(event);
  if (!isPagePath(url.pathname)) return;
  const { locale: here, path } = stripLocale(url.pathname);

  const asked = url.searchParams.get('lang');
  if (asked !== null) {
    url.searchParams.delete('lang');
    if (!isLocale(asked)) {
      return sendRedirect(event, `${url.pathname}${url.search}`, 301);
    }
    setCookie(event, NEW, asked, KEPT);
    deleteCookie(event, OLD, { path: '/' });
    return sendRedirect(
      event,
      `${localizedPath(path, asked)}${url.search}`,
      301,
    );
  }

  const old = getCookie(event, OLD);
  if (old === undefined) return;
  // Once: the old cookie goes, the module's one takes its place.
  deleteCookie(event, OLD, { path: '/' });
  if (!isLocale(old)) return;
  setCookie(event, NEW, old, KEPT);
  if (here === DEFAULT_LOCALE && old !== DEFAULT_LOCALE) {
    return sendRedirect(event, `${localizedPath(path, old)}${url.search}`, 302);
  }
});
