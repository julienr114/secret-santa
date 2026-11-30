import { safeNext } from './safeNext';

// « Comment tu t'appelles ? » (ticket 180, V3Prenom): where to go once a
// link or a code has been used. Pure.

/** Where an address proved, with no account yet, gives its first name. */
export const FIRST_NAME_PAGE = '/prenom';

/**
 * Where to go once a link or a code has been used: home, or the page the
 * login was asked from; or « Comment tu t'appelles ? » first for an
 * address with no account yet, which then comes back to that page.
 * @param result - What the server answered.
 * @param result.pending - The address is proved, with no account yet.
 * @param next - The page asked for, if any.
 * @returns The path to open.
 */
export const afterLogin = (
  result: { pending: boolean },
  next: string | null,
): string =>
  result.pending
    ? `${FIRST_NAME_PAGE}${next ? `?next=${encodeURIComponent(next)}` : ''}`
    : (next ?? '/');

/**
 * The path that asks for the first name of a proved address from any
 * page, coming back to it after.
 * @param path - The page that was asked for (with its query).
 * @returns The path of « Comment tu t'appelles ? ».
 */
export const firstNameFrom = (path: string): string => {
  const next = safeNext(path);
  return next && next !== '/'
    ? `${FIRST_NAME_PAGE}?next=${encodeURIComponent(next)}`
    : FIRST_NAME_PAGE;
};
