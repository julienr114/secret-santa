/**
 * The title of a browser tab: the screen, then where it belongs
 * (« Envoyer par email — Famille Camille · Noël 2026 »), or the app's
 * name when it belongs nowhere or is not known yet.
 * @param screen - The screen's title.
 * @param context - Group, then edition; empty parts are left out.
 * @param appName - The app's name, when there is no context.
 * @returns The tab's title.
 */
export const pageTitle = (
  screen: string,
  context: readonly (string | null | undefined)[],
  appName: string,
): string => {
  const where = context.filter((part): part is string => Boolean(part));
  return `${screen} — ${where.length > 0 ? where.join(' · ') : appName}`;
};

/**
 * The names of the context line of a Secret Santa screen: its event, then
 * itself. When both have the same name (an event made with its Secret
 * Santa takes its name, ticket 243) only the Secret Santa is named: it is
 * the one that leads to its follow-up (ticket 245).
 * @param event - The name of the event.
 * @param santa - The name of the Secret Santa.
 * @returns The names to show, in order.
 */
export const contextNames = (
  event: string | null | undefined,
  santa: string | null | undefined,
): string[] => {
  const same = (a: string, b: string) =>
    a.trim().toLocaleLowerCase() === b.trim().toLocaleLowerCase();
  const names = [event, santa].filter((name): name is string => Boolean(name));
  return names.length === 2 && same(names[0] ?? '', names[1] ?? '')
    ? names.slice(1)
    : names;
};
