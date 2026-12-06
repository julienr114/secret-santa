// « Insérer une ligne » (ticket 250): the idea under which an empty line
// is open, in the part of a person. One at a time, for the whole page.
export const useLineInsert = () =>
  useState<string | null>('line-insert-after', () => null);
