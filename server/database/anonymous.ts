import { and, eq, inArray, isNotNull } from 'drizzle-orm';
import type { Db } from './client';
import {
  accounts,
  assignments,
  secretSantas,
  familyMembers,
  giftListHolders,
  giftListPeople,
  giftListVisits,
  parties,
  participations,
  persons,
} from './schema';
import { listParticipationsByEmail } from './home';
import { peopleOfLists } from './lists';
import { sharedEventsOf } from './listSharing';
import { yearsOver } from './years';
import type { ModeRow } from '#server/utils/anonymous';
import { drawnPeopleOf, type DrawOfReader } from '#server/utils/listAccess';
import { drawStillSecret } from '#server/utils/anonymous';
import { decrypt } from '#server/utils/crypto';
import { mergeRules } from '#server/utils/rules';
import { nowIso } from '#server/http/context';

// « Mode anonyme » (lot 27 ter): my setting on a list, kept with my
// visits of it, and the only place where a draw is read for a gift list.

/** My mode on a list, as it is kept. */
export const findMode = async (
  db: Db,
  listId: string,
  accountId: string,
): Promise<ModeRow> => {
  const row = await db
    .select({
      anonymous: giftListVisits.anonymous,
      notice: giftListVisits.anonymousNotice,
    })
    .from(giftListVisits)
    .where(
      and(
        eq(giftListVisits.listId, listId),
        eq(giftListVisits.accountId, accountId),
      ),
    )
    .get();
  return { anonymous: row?.anonymous ?? null, notice: row?.notice ?? null };
};

/** Keeps my mode on a list. */
export const saveMode = (
  db: Db,
  listId: string,
  accountId: string,
  mode: ModeRow,
) =>
  db
    .insert(giftListVisits)
    .values({
      listId,
      accountId,
      lastSeenAt: nowIso(),
      anonymous: mode.anonymous,
      anonymousNotice: mode.notice,
    })
    .onConflictDoUpdate({
      target: [giftListVisits.listId, giftListVisits.accountId],
      set: { anonymous: mode.anonymous, anonymousNotice: mode.notice },
    });

/**
 * The addresses of those a gift list is about: the accounts that hold
 * it, and the accounts of the people who figure on it.
 * @param db - The database.
 * @param listId - The list.
 * @returns Their addresses, lower case as accounts keep them.
 */
const addressesOnList = async (db: Db, listId: string): Promise<string[]> => {
  const holders = await db
    .select({ email: accounts.email })
    .from(giftListHolders)
    .innerJoin(accounts, eq(accounts.id, giftListHolders.accountId))
    .where(eq(giftListHolders.listId, listId));
  const linked = await db
    .select({ email: accounts.email })
    .from(giftListPeople)
    .innerJoin(familyMembers, eq(familyMembers.id, giftListPeople.memberId))
    .innerJoin(accounts, eq(accounts.id, familyMembers.linkedAccountId))
    .where(eq(giftListPeople.listId, listId));
  return [...holders, ...linked].map((row) => row.email);
};

/**
 * My participations: by my address, and the one my link vouched for.
 * @param db - The database.
 * @param mine - My address, and a participation my link vouched for.
 * @param mine.email - The address of the account looking.
 * @param mine.participationId - A participation its link vouched for.
 * @returns The participations, with their Secret Santa and person.
 */
const myParticipations = async (
  db: Db,
  mine: { email: string | null; participationId: string | null },
) => {
  const byAddress = mine.email
    ? await listParticipationsByEmail(db, mine.email)
    : [];
  const byLink = mine.participationId
    ? await db
        .select({
          participation: participations,
          edition: secretSantas,
          person: persons,
          groupName: parties.name,
        })
        .from(participations)
        .innerJoin(persons, eq(persons.id, participations.personId))
        .innerJoin(
          secretSantas,
          eq(secretSantas.id, participations.secretSantaId),
        )
        .innerJoin(parties, eq(parties.id, secretSantas.partyId))
        .where(eq(participations.id, mine.participationId))
    : [];
  return [...byAddress, ...byLink];
};

/**
 * The person a participation draws, decrypted here and never sent.
 * @param db - The database.
 * @param row - The participation.
 * @param dataKey - The key of the draws.
 * @returns The id of the person drawn, or null.
 */
const receiverIdOf = async (
  db: Db,
  row: { edition: { id: string }; person: { id: string } },
  dataKey: CryptoKey,
): Promise<string | null> => {
  const assignment = await db
    .select()
    .from(assignments)
    .where(
      and(
        eq(assignments.secretSantaId, row.edition.id),
        eq(assignments.giverPersonId, row.person.id),
      ),
    )
    .get();
  if (!assignment) return null;
  const receiver = await decrypt(
    { enc: assignment.receiverEnc, iv: assignment.receiverIv },
    dataKey,
  );
  return receiver.ok ? receiver.value : null;
};

/**
 * The people these participations draw, decrypted here and never sent.
 * @param db - The database.
 * @param rows - The participations.
 * @param dataKey - The key of the draws.
 * @returns The ids of the people drawn.
 */
const receiverIdsOf = async (
  db: Db,
  rows: readonly { edition: { id: string }; person: { id: string } }[],
  dataKey: CryptoKey,
): Promise<string[]> =>
  (await Promise.all(rows.map((row) => receiverIdOf(db, row, dataKey)))).filter(
    (id): id is string => id !== null,
  );

/**
 * The addresses of those I give to, in the draws still a secret.
 * @param db - The database.
 * @param mine - My address, and a participation my link vouched for.
 * @param mine.email - The address of the account looking.
 * @param mine.participationId - A participation its link vouched for.
 * @param dataKey - The key of the draws.
 * @param today - Today (YYYY-MM-DD).
 * @returns Their addresses, lower case; those without one are left out.
 */
const secretReceiverAddresses = async (
  db: Db,
  mine: { email: string; participationId: string | null },
  dataKey: CryptoKey,
  today: string,
): Promise<string[]> => {
  const secret = (await myParticipations(db, mine)).filter((row) => {
    const rules = mergeRules(row.edition.rules);
    return drawStillSecret(
      {
        status: row.edition.status,
        revealedAt: row.edition.revealedAt,
        eventDate: rules.ok ? rules.value.eventDate : '',
      },
      today,
    );
  });
  if (secret.length === 0) return [];
  const receiverIds = await receiverIdsOf(db, secret, dataKey);
  if (receiverIds.length === 0) return [];
  const receivers = await db
    .select({ email: persons.email })
    .from(persons)
    .where(inArray(persons.id, receiverIds));
  return receivers.flatMap((receiver) =>
    receiver.email === null ? [] : [receiver.email.toLowerCase()],
  );
};

/**
 * Whether, in a draw still secret, one of these participations gives to
 * someone a gift list is about (who holds it, or figures on it with an
 * account). The draw is decrypted here, for the one who gives only, and
 * nothing but yes or no ever leaves: not who, not which draw.
 * @param db - The database.
 * @param listId - The list.
 * @param mine - Whose draws to read.
 * @param mine.email - The address of the account looking.
 * @param mine.participationId - A participation its link vouched for.
 * @param dataKey - The key of the draws.
 * @param today - Today (YYYY-MM-DD).
 * @returns True when the list should open in anonymous mode.
 */
export const givesToSomeoneOn = async (
  db: Db,
  listId: string,
  mine: { email: string; participationId: string | null },
  dataKey: CryptoKey,
  today: string,
): Promise<boolean> => {
  const addresses = new Set(await addressesOnList(db, listId));
  if (addresses.size === 0) return false;
  const receivers = await secretReceiverAddresses(db, mine, dataKey, today);
  return receivers.some((receiver) => addresses.has(receiver));
};

/**
 * Whether a list holds no one but the person I give to (ticket 228, « Garder
 * la surprise »): a classic Secret Santa, where each has a list with them
 * alone and one person gives them a gift. Then the mode anonymous is always
 * on, by whatever path the list is opened, as long as the draw is a secret.
 * @param db - The database.
 * @param listId - The list.
 * @param mine - My address, and a participation my link vouched for.
 * @param mine.email - The address of the account looking.
 * @param mine.participationId - A participation its link vouched for.
 * @param dataKey - The key of the draws.
 * @param today - Today (YYYY-MM-DD).
 * @returns True when the list is only about the one I gave to.
 */
export const isOnlyMyDrawn = async (
  db: Db,
  listId: string,
  mine: { email: string; participationId: string | null },
  dataKey: CryptoKey,
  today: string,
): Promise<boolean> => {
  const people = await db
    .select({
      accountId: familyMembers.accountId,
      isSelf: familyMembers.isSelf,
      linkedAccountId: familyMembers.linkedAccountId,
    })
    .from(giftListPeople)
    .innerJoin(familyMembers, eq(familyMembers.id, giftListPeople.memberId))
    .where(eq(giftListPeople.listId, listId))
    .limit(2);
  const [only] = people;
  if (people.length !== 1 || !only) return false;
  // The account of that one person: their own, or the one they are linked to.
  const accountId = only.isSelf ? only.accountId : only.linkedAccountId;
  if (!accountId) return false;
  const [account] = await db
    .select({ email: accounts.email })
    .from(accounts)
    .where(eq(accounts.id, accountId))
    .limit(1);
  if (!account) return false;
  const receivers = await secretReceiverAddresses(db, mine, dataKey, today);
  return receivers.includes(account.email.toLowerCase());
};

/**
 * Whose part of a list the draw lets me read (ticket 215, « Le droit du
 * tirage »): the accounts of the people I give to, in a Secret Santa drawn
 * and not over, who figure on the list, when it is published. By my
 * address or by the participation my personal link vouched for, member of
 * the occasion or not. The draws are decrypted here, for the one who gives
 * only; only the accounts of people of this list leave, never who gives to
 * whom, nor in which Secret Santa.
 * @param db - The database.
 * @param list - The list.
 * @param list.id - Its id.
 * @param list.sharedAt - When anyone with the link got in, or null.
 * @param mine - My address, and a participation my link vouched for.
 * @param mine.email - The address of the account looking, if any.
 * @param mine.participationId - A participation its link vouched for.
 * @param dataKey - The key of the draws.
 * @param today - Today (YYYY-MM-DD).
 * @returns The accounts whose part of the list I read, once each.
 */
export const drawnOnList = async (
  db: Db,
  list: { id: string; sharedAt: string | null },
  mine: { email: string | null; participationId: string | null },
  dataKey: CryptoKey,
  today: string,
): Promise<string[]> => {
  if (!mine.email && !mine.participationId) return [];
  const rows = (await myParticipations(db, mine)).filter(
    (row) => row.edition.status !== 'preparing',
  );
  if (rows.length === 0) return [];
  const people = (await peopleOfLists(db, [list.id], 'all')).get(list.id) ?? [];
  if (people.length === 0) return [];
  const published =
    list.sharedAt !== null || (await sharedEventsOf(db, list.id)).length > 0;
  if (!published) return [];
  const over = await yearsOver(
    db,
    rows.map((row) => ({
      partyId: row.edition.partyId,
      yearId: row.edition.yearId,
    })),
    today,
  );
  const drawn = (
    await Promise.all(
      rows.map(async (row) => ({
        status: row.edition.status,
        over: over.has(row.edition.yearId),
        receiverId: over.has(row.edition.yearId)
          ? null
          : await receiverIdOf(db, row, dataKey),
      })),
    )
  ).filter((draw) => draw.receiverId !== null);
  if (drawn.length === 0) return [];
  // The person drawn, by address; one who left has none any more, and the
  // draw kept the account they were instead (ticket 219).
  const receivers = await db
    .select({
      id: persons.id,
      email: persons.email,
      drawAccountId: persons.drawAccountId,
    })
    .from(persons)
    .where(
      inArray(
        persons.id,
        drawn.map((draw) => draw.receiverId ?? ''),
      ),
    );
  const addresses = receivers.flatMap((row) =>
    row.email ? [row.email.toLowerCase()] : [],
  );
  const known =
    addresses.length === 0
      ? []
      : await db
          .select({ id: accounts.id, email: accounts.email })
          .from(accounts)
          .where(inArray(accounts.email, addresses));
  const accountOf = new Map(
    known.map((account) => [account.email, account.id]),
  );
  const draws: DrawOfReader[] = drawn.map((draw) => {
    const receiver = receivers.find((row) => row.id === draw.receiverId);
    return {
      status: draw.status,
      over: draw.over,
      receiverAccountId: receiver?.email
        ? (accountOf.get(receiver.email.toLowerCase()) ?? null)
        : (receiver?.drawAccountId ?? null),
    };
  });
  return drawnPeopleOf(
    {
      published,
      accountIds: people.map((person) => person.member.accountId),
    },
    draws,
  );
};

/**
 * Wipes the link a person who left kept to their account (ticket 219): it
 * only serves the right of the draw, so it goes with the Secret Santa it
 * served: once every one of their years is over, or nothing was drawn.
 * Run by the morning task.
 * @param db - The database.
 * @param today - Today (YYYY-MM-DD).
 * @returns How many links were wiped.
 */
export const forgetDrawLinks = async (
  db: Db,
  today: string,
): Promise<number> => {
  const linked = await db
    .select({ id: persons.id })
    .from(persons)
    .where(isNotNull(persons.drawAccountId));
  if (linked.length === 0) return 0;
  const ids = linked.map((row) => row.id);
  const draws = (
    await Promise.all(
      Array.from({ length: Math.ceil(ids.length / 50) }, (_, at) =>
        db
          .select({
            personId: participations.personId,
            partyId: secretSantas.partyId,
            yearId: secretSantas.yearId,
            status: secretSantas.status,
          })
          .from(participations)
          .innerJoin(
            secretSantas,
            eq(secretSantas.id, participations.secretSantaId),
          )
          .where(
            inArray(participations.personId, ids.slice(at * 50, at * 50 + 50)),
          ),
      ),
    )
  ).flat();
  const over = await yearsOver(db, draws, today);
  const serving = new Set(
    draws
      .filter((draw) => draw.status !== 'preparing' && !over.has(draw.yearId))
      .map((draw) => draw.personId),
  );
  const stale = ids.filter((id) => !serving.has(id));
  await Promise.all(
    Array.from({ length: Math.ceil(stale.length / 50) }, (_, at) =>
      db
        .update(persons)
        .set({ drawAccountId: null })
        .where(inArray(persons.id, stale.slice(at * 50, at * 50 + 50))),
    ),
  );
  return stale.length;
};

/**
 * Whether the Secret Santa of a participation is over (« Après la date »,
 * Q-009): what the page of a link that no longer opens says, « Ce Secret
 * Santa est fini ».
 * @param db - The database.
 * @param participationId - The participation its link vouched for.
 * @param today - Today (YYYY-MM-DD).
 * @returns True once over.
 */
export const participationOver = async (
  db: Db,
  participationId: string,
  today: string,
): Promise<boolean> => {
  const [row] = await db
    .select({
      partyId: secretSantas.partyId,
      yearId: secretSantas.yearId,
      status: secretSantas.status,
    })
    .from(participations)
    .innerJoin(secretSantas, eq(secretSantas.id, participations.secretSantaId))
    .where(eq(participations.id, participationId))
    .limit(1);
  if (!row || row.status === 'preparing') return false;
  return (await yearsOver(db, [row], today)).has(row.yearId);
};

/**
 * The budget of the Secret Santa of a participation, for the head of the
 * list of the one its link gave (ticket 218, « Budget : 30 € »): no secret,
 * every message of the Secret Santa says it.
 * @param db - The database.
 * @param participationId - The participation its link vouched for.
 * @returns The budget as written, or null when there is none.
 */
export const budgetOfParticipation = async (
  db: Db,
  participationId: string,
): Promise<string | null> => {
  const [row] = await db
    .select({ rules: secretSantas.rules })
    .from(participations)
    .innerJoin(secretSantas, eq(secretSantas.id, participations.secretSantaId))
    .where(eq(participations.id, participationId))
    .limit(1);
  const rules = row ? mergeRules(row.rules) : null;
  return rules?.ok && rules.value.budget ? rules.value.budget : null;
};
