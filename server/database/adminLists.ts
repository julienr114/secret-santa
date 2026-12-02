import { and, count, desc, eq, inArray } from 'drizzle-orm';
import type { Db } from './client';
import {
  giftClaims,
  giftGiverClaims,
  giftListHolders,
  giftListIdeas,
  giftLists,
  moderationLog,
  type GiftListRow,
} from './schema';
import { deleteList, holdersOfLists, type ListHolder } from './lists';
import { membersOf, occasionsOf } from './listSharing';
import { newId } from '#server/http/context';
import { accountName } from '#shared/utils/accountName';
import { listStage, type ListStage } from '#server/utils/listSharing';

// The gift lists as the super-admin sees them (ticket 202, V3AdminCompteListes,
// V3AdminListe): a line per list in the sheet of an account, a page per list
// with who holds it, where it is seen and how much is on it, and the
// deletion for everyone. Counts only: never who ticks what, never a result
// of a draw.

/**
 * How many ideas each list holds (titles are not ideas).
 * @param db - The database.
 * @param listIds - The lists.
 * @returns The count by list id; 0 for a list without any.
 */
const ideaCounts = async (
  db: Db,
  listIds: readonly string[],
): Promise<Map<string, number>> => {
  const counts = new Map<string, number>(listIds.map((id) => [id, 0]));
  if (listIds.length === 0) return counts;
  const rows = await db
    .select({ listId: giftListIdeas.listId, n: count() })
    .from(giftListIdeas)
    .where(
      and(
        inArray(giftListIdeas.listId, [...listIds]),
        eq(giftListIdeas.isTitle, false),
      ),
    )
    .groupBy(giftListIdeas.listId);
  for (const row of rows) counts.set(row.listId, row.n);
  return counts;
};

/** A line of « Listes de cadeaux » in the sheet of an account. */
export type AdminAccountList = {
  id: string;
  title: string;
  /** The occasions it is in, by name. */
  occasions: string[];
  ideas: number;
  /** The first names of the others who hold it. */
  withNames: string[];
};

/**
 * The gift lists an account holds, the latest first.
 * @param db - The database.
 * @param accountId - The account.
 * @returns One line per list.
 */
export const listsOfAccount = async (
  db: Db,
  accountId: string,
): Promise<AdminAccountList[]> => {
  const rows = await db
    .select({ list: giftLists })
    .from(giftListHolders)
    .innerJoin(giftLists, eq(giftLists.id, giftListHolders.listId))
    .where(eq(giftListHolders.accountId, accountId))
    .orderBy(desc(giftLists.createdAt));
  const ids = rows.map((row) => row.list.id);
  const [ideas, holders] = await Promise.all([
    ideaCounts(db, ids),
    holdersOfLists(db, ids),
  ]);
  return Promise.all(
    rows.map(async ({ list }) => ({
      id: list.id,
      title: list.title,
      occasions: (await occasionsOf(db, list)).map((one) => one.name),
      ideas: ideas.get(list.id) ?? 0,
      withNames: (holders.get(list.id) ?? [])
        .filter((holder) => holder.accountId !== accountId)
        .map(accountName),
    })),
  );
};

/** A gift list, for the administration. */
export type AdminList = {
  id: string;
  title: string;
  createdAt: string;
  stage: ListStage;
  /** Those who hold it: their account and first name. */
  holders: { accountId: string; name: string }[];
  /** The occasions it is shared in, with their addresses. */
  occasions: { slug: string; name: string }[];
  /** The people who see it through them, once each. */
  people: number;
  ideas: number;
  /** The ideas with at least one tick; never by whom. */
  ticked: number;
  /** Its link, to see it as its members do. */
  shareToken: string | null;
};

/**
 * One gift list for the administration.
 * @param db - The database.
 * @param id - The list.
 * @returns The list, or null when there is none.
 */
export const adminListOf = async (
  db: Db,
  id: string,
): Promise<AdminList | null> => {
  const [list] = await db
    .select()
    .from(giftLists)
    .where(eq(giftLists.id, id))
    .limit(1);
  if (!list) return null;
  const [holders, occasions, ideas, claimed, givenNames] = await Promise.all([
    holdersOfLists(db, [id]),
    occasionsOf(db, list),
    ideaCounts(db, [id]),
    db
      .selectDistinct({ ideaId: giftClaims.ideaId })
      .from(giftClaims)
      .where(eq(giftClaims.listId, id)),
    db
      .selectDistinct({ ideaId: giftGiverClaims.ideaId })
      .from(giftGiverClaims)
      .where(eq(giftGiverClaims.listId, id)),
  ]);
  const shared = occasions.filter((one) => one.shared);
  const members = await membersOf(
    db,
    shared.map((one) => one.id),
  );
  return {
    id,
    title: list.title,
    createdAt: list.createdAt,
    stage: listStage({
      isPublic: list.sharedAt !== null,
      parties: shared.length,
    }),
    holders: (holders.get(id) ?? []).map((holder) => ({
      accountId: holder.accountId,
      name: accountName(holder),
    })),
    occasions: shared.map((one) => ({ slug: one.slug, name: one.name })),
    people: new Set(members.map((member) => member.email ?? member.id)).size,
    ideas: ideas.get(id) ?? 0,
    ticked: new Set([...claimed, ...givenNames].map((row) => row.ideaId)).size,
    shareToken: list.shareToken,
  };
};

/** What the deletion leaves to tell: the list and those who held it. */
export type DeletedList = {
  list: Pick<GiftListRow, 'id' | 'title'>;
  holders: ListHolder[];
};

/**
 * Deletes a gift list for everyone: the list, its ideas, its ticks, its
 * links with the occasions and its public link go (the existing
 * deletion), and those who had news of it get the line « La liste de
 * cadeaux a été supprimée », but the administrator. The people of the list
 * stay among the family of those who held it. Writes no journal: a
 * decision on a report has its own.
 * @param db - The database.
 * @param id - The list.
 * @param adminId - The super-admin who deletes it.
 * @returns The list and its holders, as they were, or null when there is
 *   no such list.
 */
export const removeListForAdmin = async (
  db: Db,
  id: string,
  adminId: string,
): Promise<DeletedList | null> => {
  const [list] = await db
    .select({ id: giftLists.id, title: giftLists.title })
    .from(giftLists)
    .where(eq(giftLists.id, id))
    .limit(1);
  if (!list) return null;
  const holders = (await holdersOfLists(db, [list.id])).get(list.id) ?? [];
  await deleteList(db, list.id, adminId);
  return { list, holders };
};

/**
 * Deletes a gift list for everyone from its page or the sheet of an
 * account, and writes the line of the administration's journal.
 * @param db - The database.
 * @param input - What is done.
 * @param input.id - The list.
 * @param input.adminId - The super-admin who deletes it.
 * @param input.reason - Why: what the holders read.
 * @param now - ISO date.
 * @returns The list and its holders, as they were, or null when there is
 *   no such list.
 */
export const deleteListAsAdmin = async (
  db: Db,
  input: { id: string; adminId: string; reason: string },
  now: string,
): Promise<DeletedList | null> => {
  const deleted = await removeListForAdmin(db, input.id, input.adminId);
  if (!deleted) return null;
  await db.insert(moderationLog).values({
    id: newId(),
    reportId: listJournalKey(input.id),
    action: 'delete_list',
    detail: input.reason,
    byAccountId: input.adminId,
    at: now,
  });
  return deleted;
};

/**
 * The key under which the journal of the administration keeps what was
 * done to a list without a report: the journal of a report is by report.
 * @param listId - The list.
 * @returns The key.
 */
export const listJournalKey = (listId: string): string => `list:${listId}`;
