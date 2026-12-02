// The sharing of a list, in three states (docs/spec/v3/listes.md, « Le
// partage d'une liste, le plus simple possible », ticket 201): a draft,
// the members of the occasions the list is in, anyone with the link.
// Pure.

/** What a list's top bar says of its sharing. */
export type ListStage = 'draft' | 'members' | 'link';

/** The states a holder chooses among, from the narrowest to the widest. */
export const LIST_STAGES = ['draft', 'members', 'link'] as const;

/**
 * The stage a list's top bar shows: the widest that applies.
 * @param list - What its sharing holds.
 * @param list.isPublic - Whether anyone with the link gets in.
 * @param list.parties - The occasions whose members all see it.
 * @returns The stage.
 */
export const listStage = (list: {
  isPublic: boolean;
  parties: number;
}): ListStage => {
  if (list.isPublic) return 'link';
  return list.parties > 0 ? 'members' : 'draft';
};

/**
 * Whether the link of a list lets anyone in: not on a draft, which shows
 * nothing, but on a list shared with the members or with anyone. Only
 * then does its bar show « Copier le lien », and « Réglages de la liste »
 * « Changer de lien ».
 * @param stage - The stage of its sharing.
 * @returns Whether the link lets someone in.
 */
export const linkLetsIn = (stage: ListStage): boolean => stage !== 'draft';

/**
 * Whether a change of stage narrows who sees the list (« Resserrer le
 * partage »): it asks first. Opening it asks nothing.
 * @param from - The stage as it stands.
 * @param to - The stage asked.
 * @returns True when fewer people would see it.
 */
export const narrows = (from: ListStage, to: ListStage): boolean =>
  LIST_STAGES.indexOf(to) < LIST_STAGES.indexOf(from);

/** Who gets in under a sharing: everyone, or these addresses and accounts. */
export type Audience = {
  isPublic: boolean;
  /** The addresses of the members of the events it is shared in. */
  emails: ReadonlySet<string>;
  /** The organisers of these events. */
  accountIds: ReadonlySet<string>;
};

/**
 * Whether someone gets in under a sharing, holders aside.
 * @param audience - The sharing.
 * @param account - Who.
 * @param account.id - Their account.
 * @param account.email - Their address.
 * @returns True when they get in.
 */
const reaches = (audience: Audience, account: { id: string; email: string }) =>
  audience.isPublic ||
  audience.emails.has(account.email) ||
  audience.accountIds.has(account.id);

/**
 * How many people who ticked a gift would lose the list with a narrower
 * sharing (« Resserrer le partage »): those who got in before and no longer
 * would. Holders never lose it.
 * @param claimers - Those who ticked or offered something on the list.
 * @param holderIds - Those who hold it.
 * @param before - The sharing as it stands.
 * @param after - The sharing asked for.
 * @returns How many would lose it.
 */
export const losingClaimers = (
  claimers: readonly { id: string; email: string }[],
  holderIds: readonly string[],
  before: Audience,
  after: Audience,
): number =>
  claimers.filter(
    (account) =>
      !holderIds.includes(account.id) &&
      reaches(before, account) &&
      !reaches(after, account),
  ).length;

/**
 * How many members of the events a list leaves would lose it: their
 * active members, once each, but its holders and those who keep another
 * way in.
 * @param members - The members of the events left: their address, or
 * their id without one.
 * @param holderEmails - The addresses of those who hold the list.
 * @param after - The sharing asked for.
 * @returns How many would lose it.
 */
export const losingMembers = (
  members: readonly { id: string; email: string | null }[],
  holderEmails: readonly string[],
  after: Audience,
): number =>
  new Set(
    members
      .filter(
        (member) =>
          !after.isPublic &&
          !(member.email && holderEmails.includes(member.email)) &&
          !(member.email && after.emails.has(member.email)),
      )
      .map((member) => member.email ?? member.id),
  ).size;
