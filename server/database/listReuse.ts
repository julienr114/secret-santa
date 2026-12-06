import type { Db } from './client';
import { giftListParties, type GiftListRow } from './schema';
import { findHolding, listsHeldBy, peopleOfLists } from './lists';
import {
  amOnList,
  currentYearOf,
  listsInTheWayOf,
  occasionsOf,
} from './listSharing';
import { newId } from '#server/http/context';
import type { Avatar } from '#server/utils/avatars';
import { holderMay } from '#server/utils/listAccess';
import { reuseVerdict, type ReuseVerdict } from '#server/utils/listReuse';
import type { ListPerson } from '#shared/utils/lines';
import { listYear } from '#shared/utils/years';

// Taking up a list held in another occasion (docs/spec/v3/listes.md,
// « Depuis mon Secret Santa, ou une autre occasion », ticket 204): the
// list is then in this occasion too, in the state it was in. Only a list
// that is no draft can be (Q-077): a draft is in the one occasion it was
// made for.

/** A list I could take up, as the panel « Quelle liste de cadeaux ? » shows it. */
export type ReusableList = {
  id: string;
  icon: { emoji: string; color: string };
  /** Empty when the list has no name. */
  title: string;
  /** The icons of all its people, the first one is theirs to show first. */
  avatars: Avatar[];
  /** Whom it is for, « moi » flagged. */
  people: ListPerson[];
  /** The occasions it is in that are still on, by name. */
  occasions: string[];
};

/**
 * Whether a list I hold may be taken into an occasion, and why not.
 * @param db - The database.
 * @param accountId - My account.
 * @param partyId - The occasion that would take it.
 * @param list - The list.
 * @param needsFigure - It must have me on it (from my Secret Santa).
 * @returns The verdict, and the occasions of the list still on.
 */
const verdictOf = async (
  db: Db,
  accountId: string,
  partyId: string,
  list: GiftListRow,
  needsFigure: boolean,
): Promise<{ verdict: ReuseVerdict; occasions: string[] }> => {
  const occasions = await occasionsOf(db, list);
  const years = await Promise.all(
    occasions.map(async (one) => ({
      name: one.name,
      year: (await currentYearOf(db, one.id))?.year ?? null,
    })),
  );
  const still = years.filter(
    (one) => one.year !== null && listYear(list) >= one.year,
  );
  const here = occasions.some((one) => one.id === partyId);
  const draft = list.sharedAt === null && !occasions.some((one) => one.shared);
  // Settled in this order: the dearer questions only when they matter.
  const early = reuseVerdict({
    here,
    draft,
    occasions: occasions.length,
    current: still.length > 0,
    figures: true,
    needsFigure: false,
    inTheWay: false,
  });
  if (early !== 'ok') return { verdict: early, occasions: [] };
  const figures = needsFigure ? await amOnList(db, list.id, accountId) : true;
  const inTheWay = (await listsInTheWayOf(db, list, { partyId })).length > 0;
  return {
    verdict: reuseVerdict({
      here: false,
      draft: false,
      occasions: occasions.length,
      current: true,
      figures,
      needsFigure,
      inTheWay,
    }),
    occasions: still.map((one) => one.name),
  };
};

/**
 * The lists I could take up into an occasion: those I hold and may share,
 * published, in another occasion still on, with nobody on them who already
 * has a list in this one.
 * @param db - The database.
 * @param accountId - My account.
 * @param party - The occasion.
 * @param party.id - Its id.
 * @param needsFigure - Only those where I figure (from my Secret Santa).
 * @returns The lists, the most recent first.
 */
export const reusableListsFor = async (
  db: Db,
  accountId: string,
  party: { id: string },
  needsFigure: boolean,
): Promise<ReusableList[]> => {
  const held = await listsHeldBy(db, accountId);
  const found = (
    await Promise.all(
      held.map(async (list) => {
        const holding = await findHolding(db, accountId, list.id);
        if (!holding || !holderMay(holding.level, 'share')) return null;
        const { verdict, occasions } = await verdictOf(
          db,
          accountId,
          party.id,
          list,
          needsFigure,
        );
        return verdict === 'ok' ? { list, occasions } : null;
      }),
    )
  ).flatMap((row) => (row ? [row] : []));
  // Only who is on each list: no idea goes out of this.
  const people = await peopleOfLists(
    db,
    found.map((row) => row.list.id),
    'all',
  );
  return found.map(({ list, occasions }) => {
    const there = (people.get(list.id) ?? []).filter(
      (person) => !person.member.placeholder,
    );
    return {
      id: list.id,
      icon: { emoji: list.iconEmoji, color: list.iconColor },
      title: list.title,
      avatars: there.map((person) => person.member.avatar),
      people: there.map((person) => ({
        name: person.member.firstName,
        me: person.member.accountId === accountId,
      })),
      occasions,
    };
  });
};

/**
 * Takes a list I hold into an occasion: it is in it too, and keeps its
 * state. Nothing else changes.
 * @param db - The database.
 * @param accountId - My account.
 * @param party - The occasion.
 * @param party.id - Its id.
 * @param listId - The list.
 * @param now - ISO date.
 * @param needsFigure - It must have me on it (from my Secret Santa).
 * @returns `ok` once in, or why not: `unknown` for a list I do not hold or
 * may not share, `here` when it already was there.
 */
export const reuseList = async (
  db: Db,
  accountId: string,
  party: { id: string },
  listId: string,
  now: string,
  needsFigure: boolean,
): Promise<ReuseVerdict | 'unknown'> => {
  const holding = await findHolding(db, accountId, listId);
  if (!holding || !holderMay(holding.level, 'share')) return 'unknown';
  const { verdict } = await verdictOf(
    db,
    accountId,
    party.id,
    holding.list,
    needsFigure,
  );
  if (verdict !== 'ok') return verdict;
  await db
    .insert(giftListParties)
    .values({ id: newId(), listId, partyId: party.id, createdAt: now })
    .onConflictDoNothing();
  return 'ok';
};
