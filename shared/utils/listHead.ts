import { namesPart } from './lines';

// The top of a list for one who does not hold it (ticket 179, listes.md,
// « Le haut d'une liste, pour qui ne la tient pas »). Pure.

/**
 * Whether two names are the same once the capitals and the spaces around
 * them are set aside: the title of a list and the name of its event.
 * @param a - A name.
 * @param b - Another name.
 * @returns True when they read the same.
 */
export const sameName = (a: string, b: string): boolean => {
  const clean = (name: string) =>
    name.trim().replace(/\s+/g, ' ').toLowerCase();
  return clean(a) !== '' && clean(a) === clean(b);
};

/**
 * « Tenue par Inès », « … Inès et Hugo », « … Inès, Hugo et Léa », and from
 * four people « … Inès, Hugo et 2 autres ».
 * @param names - The first names of those who hold it, in their order.
 * @returns The piece of text: its key and its parts.
 */
export const heldByPart = (names: readonly string[]) =>
  namesPart('lists.visitor.heldBy', names);
