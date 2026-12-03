import type { LocationQuery } from 'vue-router';

/**
 * What the address of a list carries from a draw (lot 27 ter, ticket
 * 215): `anonyme` asks for the anonymous mode, `p` is the participation of
 * the one who gives, signed. Sent along as they are: the server alone
 * decides what they open.
 * @param query - The query of the page.
 * @returns « ?anonyme=1&p=… », or nothing.
 */
export const listFromOf = (query: LocationQuery): string => {
  const { anonyme, p } = query;
  const params = new URLSearchParams({
    ...(anonyme === undefined ? {} : { anonyme: '1' }),
    ...(typeof p === 'string' ? { p } : {}),
  }).toString();
  return params ? `?${params}` : '';
};

/**
 * The same address, added to another one that has a query of its own.
 * @param path - A path, with or without a query.
 * @param from - What `listFromOf` gave.
 * @returns The path with it added.
 */
export const withListFrom = (path: string, from: string): string =>
  from ? `${path}${path.includes('?') ? '&' : '?'}${from.slice(1)}` : path;
