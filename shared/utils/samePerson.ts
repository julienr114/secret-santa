// The same person twice on a list (ticket 203): the people of a list come
// from the family of whoever adds them, so « Anaïs » of one and « Moi » of
// Anaïs are two rows of two families. A person linked to an account is
// that account; one that is not linked is told by their first name.

/** A first name as it is compared: no case, no accent, no space around. */
const plain = (name: string): string =>
  name.normalize('NFD').replace(/\p{M}/gu, '').trim().toLowerCase();

/**
 * Whether two first names are the same.
 * @param a - A first name.
 * @param b - Another.
 * @returns True when they are, whatever the case or the accents.
 */
export const sameFirstName = (a: string, b: string): boolean =>
  plain(a) !== '' && plain(a) === plain(b);

/**
 * Whether an account is already on a list, as a person linked to it (or as
 * the « Moi » of its owner).
 * @param people - The people of the list.
 * @param accountId - The account, or null for someone who is not one.
 * @returns True when one of the people is that account.
 */
export const alreadyOnList = (
  people: readonly { member: { accountId?: string | null } }[],
  accountId: string | null | undefined,
): boolean =>
  typeof accountId === 'string' &&
  people.some((p) => p.member.accountId === accountId);

/** A doubt about a pill: who it may be on the list already. */
export type Doubt = {
  /** `me`: « c'est toi ? » ; `same`: « c'est le même ? ». */
  kind: 'me' | 'same';
  /** The person of the list it may be. */
  personId: string;
  /** Their first name, as the list writes it. */
  name: string;
};

/**
 * What to ask before a pill adds someone with the first name of a person
 * of the list (ticket 203). My own pill asks only about a person who is
 * not linked to an account; the pill of one of my people asks about any.
 * @param member - The pill touched.
 * @param member.firstName - Their first name.
 * @param member.isSelf - It is me.
 * @param onList - The people of the list.
 * @returns The doubt, or null when nothing looks the same.
 */
export const doubtAbout = (
  member: { firstName: string; isSelf: boolean },
  onList: readonly {
    id: string;
    member: { firstName: string; linked: boolean };
  }[],
): Doubt | null => {
  const found = onList.find(
    (p) =>
      sameFirstName(p.member.firstName, member.firstName) &&
      (!member.isSelf || !p.member.linked),
  );
  return found
    ? {
        kind: member.isSelf ? 'me' : 'same',
        personId: found.id,
        name: found.member.firstName,
      }
    : null;
};
