/**
 * The default parent of a page (docs/spec/v3/navigation.md): where
 * « Retour » leads when there is no screen before in the application
 * (an email, a link, an address typed, the page reloaded). Everywhere
 * else « Retour » goes back to the screen before, whatever it is.
 * @param fallback - The default parent's path, with its query.
 * @returns The same, as a value that follows its source.
 */
export const useParent = (fallback: MaybeRefOrGetter<string>) =>
  computed(() => toValue(fallback));
