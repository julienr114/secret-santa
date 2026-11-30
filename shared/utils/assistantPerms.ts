// What an AI was given (tickets 133, 184, 188): « Lire » is always there, the
// others when they were ticked. Shared by « Mes IA » and the page `/ia`. Pure.

/** The four permissions, in the order they are said. */
export type PermissionKey = 'read' | 'write' | 'claim' | 'organize';

/**
 * The permissions of an AI, in order, « read » first.
 * @param assistant - What it was given.
 * @param assistant.canWrite - « Modifier ».
 * @param assistant.canClaim - « Cocher pour moi ».
 * @param assistant.canOrganize - « Organiser ».
 * @returns Their keys.
 */
export const permissionKeysOf = (assistant: {
  canWrite: boolean;
  canClaim: boolean;
  canOrganize: boolean;
}): PermissionKey[] => [
  'read',
  ...(assistant.canWrite ? (['write'] as const) : []),
  ...(assistant.canClaim ? (['claim'] as const) : []),
  ...(assistant.canOrganize ? (['organize'] as const) : []),
];

/**
 * The permissions in one line, « Lire, modifier, cocher pour moi »: in
 * French and English the first keeps its capital and the others do not.
 * @param labels - The names of the permissions, in order, in the language.
 * @param locale - The language of the screen.
 * @returns The line.
 */
export const joinPermissions = (
  labels: readonly string[],
  locale: string,
): string =>
  labels
    .map((label, index) =>
      index > 0 && (locale === 'fr' || locale === 'en')
        ? label.charAt(0).toLowerCase() + label.slice(1)
        : label,
    )
    .join(', ');
