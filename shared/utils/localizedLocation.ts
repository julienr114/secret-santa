import { localizedPath } from './localizedPath';
import type { Locale } from '#shared/i18n';

/** What a link or a navigation may be given: a path, or an object. */
type Location = string | Record<string, unknown>;

/**
 * Puts the language of the page in a link or a navigation (ticket 189): a
 * path without a language, on a page that has one, goes to the same page
 * in that language. A route named, an address of another site or
 * something that is not a page is left as it is.
 * @param to - What the link or the navigation is given.
 * @param locale - The language of the page.
 * @returns The same, in the language.
 */
export const localizedLocation = <T extends Location | undefined>(
  to: T,
  locale: Locale,
): T => {
  if (typeof to === 'string') return localizedPath(to, locale) as T;
  if (to && typeof to === 'object' && typeof to.path === 'string') {
    return { ...to, path: localizedPath(to.path, locale) } as T;
  }
  return to;
};
