import {
  and,
  asc,
  count,
  desc,
  eq,
  exists,
  inArray,
  isNotNull,
  or,
} from 'drizzle-orm';
import type { Db } from './client';
import {
  accounts,
  familyMembers,
  giftClaims,
  giftListHolders,
  giftListIdeas,
  giftListParties,
  giftListPeople,
  giftLists,
  giftOffList,
  parties,
  partyOrganisers,
  partyYears,
  persons,
} from './schema';
import { newId, nowIso } from '#server/http/context';
import {
  listStage,
  type Audience,
  type ListStage,
} from '#server/utils/listSharing';
import { partyEmoji, type PartyCategory } from '#shared/utils/categories';
import {
  listsInTheWay,
  type OccasionList,
  type PersonRef,
} from '#shared/utils/samePerson';
import { listYear } from '#shared/utils/years';
import { loadYears, timelineOf } from './years';

// The sharing of a list, in three states (docs/spec/v3/listes.md, tickets
// 106 and 201): a draft, the members of the occasions the list is in,
// anyone with the link. A list is in an occasion by a row of
// `gift_list_parties` (once it is not a draft) and by the occasion it was
// made for (`gift_lists.party_id`). Who gets in is decided on arrival on
// its address.

/**
 * Whether an account is a member, or an organiser, of an event the list
 * is in, once it is no draft.
 * @param db - The database.
 * @param listId - The list.
 * @param account - Its id and its address.
 * @param account.id - The account.
 * @param account.email - Its address, as the members carry it.
 * @returns True when one of these events opens the list to them.
 */
export const memberWhereShared = async (
  db: Db,
  listId: string,
  account: { id: string; email: string },
): Promise<boolean> => {
  const member = db
    .select({ id: persons.id })
    .from(persons)
    .where(
      and(
        eq(persons.partyId, giftListParties.partyId),
        eq(persons.email, account.email),
        eq(persons.active, true),
      ),
    );
  const organiser = db
    .select({ id: partyOrganisers.partyId })
    .from(partyOrganisers)
    .where(
      and(
        eq(partyOrganisers.partyId, giftListParties.partyId),
        eq(partyOrganisers.accountId, account.id),
      ),
    );
  const [found] = await db
    .select({ id: giftListParties.id })
    .from(giftListParties)
    .where(
      and(
        eq(giftListParties.listId, listId),
        or(exists(member), exists(organiser)),
      ),
    )
    .limit(1);
  return Boolean(found);
};

/**
 * The event's current year (ticket 108): the one the home shows, else
 * its last one; with its id once it exists.
 * @param db - The database.
 * @param partyId - The event.
 * @returns Its year and date, or null when it has none.
 */
export const currentYearOf = async (db: Db, partyId: string) => {
  const [party] = await db
    .select({
      id: parties.id,
      recurring: parties.recurring,
      usualDate: parties.usualDate,
    })
    .from(parties)
    .where(eq(parties.id, partyId))
    .limit(1);
  if (!party) return null;
  const years = await loadYears(db, [partyId]);
  const timeline = timelineOf(party, years);
  const current = timeline.current ?? timeline.past[0] ?? null;
  return current
    ? { ...current, id: years.find((row) => row.year === current.year)?.id }
    : null;
};

/**
 * The date of an event's current year: what a list made for it takes, the
 * year to come once the last one is over (ticket 108). That year gets its
 * row if it has none yet: its lists belong to it.
 * @param db - The database.
 * @param party - The event.
 * @param party.id - Its id.
 * @returns The ISO day, or null when its year has none.
 */
export const occasionDate = async (
  db: Db,
  party: { id: string },
): Promise<string | null> => {
  const current = await currentYearOf(db, party.id);
  if (!current) return null;
  if (!current.id) {
    await db
      .insert(partyYears)
      .values({
        id: newId(),
        partyId: party.id,
        year: current.year,
        date: current.date,
        createdAt: nowIso(),
      })
      .onConflictDoNothing();
  }
  return current.date;
};

/** An occasion a list is in, as « Qui voit la liste ? » shows it. */
export type Occasion = {
  id: string;
  slug: string;
  name: string;
  category: PartyCategory;
  emoji: string | null;
  /** Its active members. */
  members: number;
  /** The list is shared there (not a draft): its members see it. */
  shared: boolean;
};

/**
 * The events a list is shared in (its own aside), in the order they were
 * shared in.
 * @param db - The database.
 * @param listId - The list.
 * @returns One row per event.
 */
export const sharedEventsOf = (db: Db, listId: string) =>
  db
    .select({ id: parties.id, name: parties.name })
    .from(giftListParties)
    .innerJoin(parties, eq(parties.id, giftListParties.partyId))
    .where(and(eq(giftListParties.listId, listId), eq(parties.fromList, false)))
    // In the order they were shared in; saved together, by name.
    .orderBy(asc(giftListParties.createdAt), asc(parties.name));

/**
 * The occasions a list is in: those it is shared in, then the one it was
 * made for when it is not shared there (a draft), each with its members.
 * @param db - The database.
 * @param list - The list.
 * @param list.id - Its id.
 * @param list.partyId - The occasion it was made for.
 * @returns The occasions, the shared ones first.
 */
export const occasionsOf = async (
  db: Db,
  list: { id: string; partyId: string | null },
): Promise<Occasion[]> => {
  const shared = await sharedEventsOf(db, list.id);
  const ids = [
    ...new Set([
      ...shared.map((row) => row.id),
      ...(list.partyId ? [list.partyId] : []),
    ]),
  ];
  if (ids.length === 0) return [];
  const [rows, counts] = await Promise.all([
    db
      .select()
      .from(parties)
      .where(and(inArray(parties.id, ids), eq(parties.fromList, false))),
    db
      .select({ partyId: persons.partyId, n: count() })
      .from(persons)
      .where(and(inArray(persons.partyId, ids), eq(persons.active, true)))
      .groupBy(persons.partyId),
  ]);
  const members = new Map(counts.map((row) => [row.partyId, row.n]));
  const sharedIds = new Set(shared.map((row) => row.id));
  return ids.flatMap((id) => {
    const party = rows.find((row) => row.id === id);
    return party
      ? [
          {
            id: party.id,
            slug: party.slug,
            name: party.name,
            category: party.category,
            emoji: partyEmoji(party),
            members: members.get(party.id) ?? 0,
            shared: sharedIds.has(party.id),
          },
        ]
      : [];
  });
};

/**
 * Who gets in under a sharing, holders aside: the addresses of the active
 * members of the events, their organisers, or everyone.
 * @param db - The database.
 * @param partyIds - The events shared with all their members.
 * @param isPublic - Whether anyone with the link gets in.
 * @returns The audience.
 */
export const audienceOf = async (
  db: Db,
  partyIds: readonly string[],
  isPublic: boolean,
): Promise<Audience> => {
  if (partyIds.length === 0) {
    return { isPublic, emails: new Set(), accountIds: new Set() };
  }
  const [members, organisers] = await Promise.all([
    db
      .select({ email: persons.email })
      .from(persons)
      .where(
        and(inArray(persons.partyId, [...partyIds]), eq(persons.active, true)),
      ),
    db
      .select({ id: partyOrganisers.accountId })
      .from(partyOrganisers)
      .where(inArray(partyOrganisers.partyId, [...partyIds])),
  ]);
  return {
    isPublic,
    emails: new Set(members.flatMap((m) => (m.email ? [m.email] : []))),
    accountIds: new Set(organisers.map((o) => o.id)),
  };
};

/**
 * Those who ticked or offered something on a list.
 * @param db - The database.
 * @param listId - The list.
 * @returns Their accounts, once each.
 */
export const claimersOf = async (db: Db, listId: string) => {
  const rows = await db
    .selectDistinct({ id: accounts.id, email: accounts.email })
    .from(accounts)
    .where(
      or(
        exists(
          db
            .select({ id: giftClaims.id })
            .from(giftClaims)
            .where(
              and(
                eq(giftClaims.listId, listId),
                eq(giftClaims.accountId, accounts.id),
              ),
            ),
        ),
        exists(
          db
            .select({ id: giftOffList.id })
            .from(giftOffList)
            .where(
              and(
                eq(giftOffList.listId, listId),
                eq(giftOffList.accountId, accounts.id),
              ),
            ),
        ),
      ),
    );
  return rows;
};

/**
 * How many people see a list through its events: their active members,
 * once each, its holders aside.
 * @param db - The database.
 * @param partyIds - The events shared with all their members.
 * @param holderEmails - The addresses of its holders.
 * @returns The count.
 */
export const membersSeeing = async (
  db: Db,
  partyIds: readonly string[],
  holderEmails: readonly string[],
): Promise<number> => {
  if (partyIds.length === 0) return 0;
  const rows = await db
    .select({ id: persons.id, email: persons.email })
    .from(persons)
    .where(
      and(inArray(persons.partyId, [...partyIds]), eq(persons.active, true)),
    );
  const people = new Set(
    rows
      .filter((row) => !row.email || !holderEmails.includes(row.email))
      .map((row) => row.email ?? row.id),
  );
  return people.size;
};

/**
 * Changes who sees a list (docs/spec/v3/listes.md, ticket 201). Draft: the
 * list leaves the events it was shared in, and is public no more. The
 * members: it is shared in every occasion it is in, and is not public.
 * Anyone with the link: public, and still in its occasions, so that
 * coming back to the members is one gesture. A list that is in no
 * occasion cannot be given to the members.
 * @param db - The database.
 * @param list - The list, with since when it is public.
 * @param list.id - Its id.
 * @param list.partyId - The occasion it was made for.
 * @param list.sharedAt - Since when it is public, or null.
 * @param stage - The state asked.
 * @param now - ISO date.
 * @returns Once saved; `no_occasion` when the members are asked of a list
 * that is in none.
 */
export const saveStage = async (
  db: Db,
  list: { id: string; partyId: string | null; sharedAt: string | null },
  stage: ListStage,
  now: string,
): Promise<'saved' | 'no_occasion'> => {
  const occasions = await occasionsOf(db, list);
  if (stage === 'members' && occasions.length === 0) return 'no_occasion';
  const sharedAt = stage === 'link' ? (list.sharedAt ?? now) : null;
  await db.batch([
    db
      .update(giftLists)
      .set({ sharedAt, updatedAt: now })
      .where(eq(giftLists.id, list.id)),
    db
      .delete(giftListParties)
      .where(
        and(
          eq(giftListParties.listId, list.id),
          inArray(
            giftListParties.partyId,
            stage === 'draft' && occasions.length > 0
              ? occasions.map((one) => one.id)
              : [''],
          ),
        ),
      ),
    ...(stage === 'draft' ? [] : occasions).map((occasion) =>
      db
        .insert(giftListParties)
        .values({
          id: newId(),
          listId: list.id,
          partyId: occasion.id,
          createdAt: now,
        })
        .onConflictDoNothing(),
    ),
  ]);
  return 'saved';
};

/**
 * Takes a list out of an occasion (« Réglages de la liste », « Retirer »).
 * Its members no longer see it; if it was the occasion the list was made
 * for, that becomes the next one it is in, or none. Nothing else changes:
 * its ideas, its ticks.
 * @param db - The database.
 * @param list - The list.
 * @param list.id - Its id.
 * @param list.partyId - The occasion it was made for.
 * @param partyId - The occasion left.
 * @param now - ISO date.
 * @returns Once saved.
 */
export const leaveOccasion = async (
  db: Db,
  list: { id: string; partyId: string | null },
  partyId: string,
  now: string,
) => {
  const next = (await sharedEventsOf(db, list.id)).find(
    (row) => row.id !== partyId,
  );
  await db.batch([
    db
      .delete(giftListParties)
      .where(
        and(
          eq(giftListParties.listId, list.id),
          eq(giftListParties.partyId, partyId),
        ),
      ),
    db
      .update(giftLists)
      .set({
        ...(list.partyId === partyId ? { partyId: next?.id ?? null } : {}),
        updatedAt: now,
      })
      .where(eq(giftLists.id, list.id)),
  ]);
};

/** A person as the rule of the occasions reads them. */
const refOf = (row: {
  memberId: string;
  isSelf: boolean;
  accountId: string | null;
  linkedAccountId: string | null;
}): PersonRef => ({
  memberId: row.memberId,
  accountId: row.isSelf ? row.accountId : row.linkedAccountId,
});

/**
 * The lists that already hold a person of this one in one of its
 * occasions, the same year (« Une seule liste par personne et par
 * occasion », ticket 201): for the person about to be added, or the
 * occasion the list is about to enter. A draft counts: it is in its
 * occasion too.
 * @param db - The database.
 * @param list - The list.
 * @param list.id - Its id.
 * @param list.partyId - The occasion it was made for.
 * @param list.eventDate - Its date.
 * @param list.createdAt - When it was made.
 * @param adding - What it is about to hold: a person, an occasion.
 * @param adding.person - The person (their row of a family).
 * @param adding.partyId - The occasion.
 * @returns The ids of the lists in the way.
 */
export const listsInTheWayOf = async (
  db: Db,
  list: {
    id: string;
    partyId: string | null;
    eventDate: string | null;
    createdAt: string;
  },
  adding: { person?: PersonRef; partyId?: string } = {},
): Promise<string[]> => {
  const mine = await occasionsOf(db, list);
  const partyIds = [
    ...new Set([
      ...mine.map((one) => one.id),
      ...(adding.partyId ? [adding.partyId] : []),
    ]),
  ];
  if (partyIds.length === 0) return [];
  const [peopleHere, inThere, madeThere] = await Promise.all([
    peopleRefsOf(db, [list.id]),
    db
      .select({
        listId: giftListParties.listId,
        partyId: giftListParties.partyId,
      })
      .from(giftListParties)
      .where(inArray(giftListParties.partyId, partyIds)),
    db
      .select({ listId: giftLists.id, partyId: giftLists.partyId })
      .from(giftLists)
      .where(inArray(giftLists.partyId, partyIds)),
  ]);
  const at = new Map<string, Set<string>>();
  for (const row of [...inThere, ...madeThere]) {
    if (row.partyId) {
      at.set(row.listId, (at.get(row.listId) ?? new Set()).add(row.partyId));
    }
  }
  const otherIds = [...at.keys()].filter((id) => id !== list.id);
  if (otherIds.length === 0) return [];
  const [others, people] = await Promise.all([
    db.select().from(giftLists).where(inArray(giftLists.id, otherIds)),
    peopleRefsOf(db, otherIds),
  ]);
  const asked: OccasionList = {
    id: list.id,
    year: listYear(list),
    partyIds,
    people: [
      ...(peopleHere.get(list.id) ?? []),
      ...(adding.person ? [adding.person] : []),
    ],
  };
  return listsInTheWay(
    asked,
    others.map((other) => ({
      id: other.id,
      year: listYear(other),
      partyIds: [...(at.get(other.id) ?? [])],
      people: people.get(other.id) ?? [],
    })),
  );
};

/**
 * The people of some lists, as the rule of the occasions reads them.
 * @param db - The database.
 * @param listIds - The lists.
 * @returns Their people, by list.
 */
const peopleRefsOf = async (
  db: Db,
  listIds: readonly string[],
): Promise<Map<string, PersonRef[]>> => {
  const rows = await db
    .select({
      listId: giftListPeople.listId,
      memberId: familyMembers.id,
      isSelf: familyMembers.isSelf,
      accountId: familyMembers.accountId,
      linkedAccountId: familyMembers.linkedAccountId,
    })
    .from(giftListPeople)
    .innerJoin(familyMembers, eq(familyMembers.id, giftListPeople.memberId))
    .where(
      and(
        inArray(giftListPeople.listId, [...listIds]),
        eq(familyMembers.placeholder, false),
      ),
    );
  return rows.reduce(
    (acc, row) =>
      acc.set(row.listId, [...(acc.get(row.listId) ?? []), refOf(row)]),
    new Map<string, PersonRef[]>(),
  );
};

/** A public list where I offer something, as « Ce que j'offre ailleurs » shows it. */
export type ElsewhereList = {
  token: string;
  title: string;
  iconEmoji: string;
  iconColor: string;
  eventDate: string | null;
  /** What I offer there: the ideas I ticked, the gifts I added. */
  gifts: string[];
};

/**
 * « Ce que j'offre ailleurs » (docs/spec/v3/listes.md, V3OffreAilleurs):
 * the public lists where I ticked or offered something without holding
 * them nor being a member of an event they are shared in. A list that
 * stops being public leaves it.
 * @param db - The database.
 * @param account - Me.
 * @param account.id - My account.
 * @param account.email - My address.
 * @returns The lists, the nearest day first.
 */
export const elsewhereOf = async (
  db: Db,
  account: { id: string; email: string },
): Promise<ElsewhereList[]> => {
  const [claimed, offered] = await Promise.all([
    db
      .select({ list: giftLists, text: giftListIdeas.text })
      .from(giftClaims)
      .innerJoin(giftLists, eq(giftLists.id, giftClaims.listId))
      .innerJoin(giftListIdeas, eq(giftListIdeas.id, giftClaims.ideaId))
      .where(
        and(
          eq(giftClaims.accountId, account.id),
          isNotNull(giftLists.sharedAt),
        ),
      ),
    db
      .select({ list: giftLists, text: giftOffList.text })
      .from(giftOffList)
      .innerJoin(giftLists, eq(giftLists.id, giftOffList.listId))
      .where(
        and(
          eq(giftOffList.accountId, account.id),
          isNotNull(giftLists.sharedAt),
        ),
      ),
  ]);
  const byList = [...claimed, ...offered].reduce<
    Map<string, { list: typeof giftLists.$inferSelect; gifts: string[] }>
  >((acc, row) => {
    const entry = acc.get(row.list.id) ?? { list: row.list, gifts: [] };
    return acc.set(row.list.id, {
      ...entry,
      gifts: [...entry.gifts, row.text],
    });
  }, new Map());
  const held = new Set(
    (
      await db
        .select({ listId: giftListHolders.listId })
        .from(giftListHolders)
        .where(eq(giftListHolders.accountId, account.id))
    ).map((row) => row.listId),
  );
  const kept = await Promise.all(
    [...byList.values()].map(async (entry) =>
      held.has(entry.list.id) ||
      (await memberWhereShared(db, entry.list.id, account))
        ? null
        : entry,
    ),
  );
  return kept
    .flatMap((entry) =>
      entry?.list.shareToken
        ? [
            {
              token: entry.list.shareToken,
              title: entry.list.title,
              iconEmoji: entry.list.iconEmoji,
              iconColor: entry.list.iconColor,
              eventDate: entry.list.eventDate,
              gifts: entry.gifts,
            },
          ]
        : [],
    )
    .toSorted((a, b) =>
      (a.eventDate ?? '9999').localeCompare(b.eventDate ?? '9999'),
    );
};

/**
 * The active members of some events.
 * @param db - The database.
 * @param partyIds - The events.
 * @returns Their ids and addresses.
 */
export const membersOf = async (db: Db, partyIds: readonly string[]) =>
  partyIds.length === 0
    ? []
    : db
        .select({ id: persons.id, email: persons.email })
        .from(persons)
        .where(
          and(
            inArray(persons.partyId, [...partyIds]),
            eq(persons.active, true),
          ),
        );

/**
 * Whether I am on a list (ticket 139): my « Moi », or a person of someone
 * else's family linked to my account.
 * @param db - The database.
 * @param listId - The list.
 * @param accountId - My account.
 * @returns True when I am one of its people.
 */
export const amOnList = async (
  db: Db,
  listId: string,
  accountId: string,
): Promise<boolean> => {
  const [found] = await db
    .select({ id: giftListPeople.id })
    .from(giftListPeople)
    .innerJoin(familyMembers, eq(familyMembers.id, giftListPeople.memberId))
    .where(
      and(
        eq(giftListPeople.listId, listId),
        or(
          and(
            eq(familyMembers.accountId, accountId),
            eq(familyMembers.isSelf, true),
          ),
          eq(familyMembers.linkedAccountId, accountId),
        ),
      ),
    )
    .limit(1);
  return Boolean(found);
};

/**
 * The list of my Secret Santa for an event (tickets 107, 136, 201): the
 * one I hold where I figure, in that event (made for it or shared in it),
 * of its current year. The one who drew me sees it as a member of the
 * event, once it is no draft. None: « Ma liste de cadeaux » makes one.
 * @param db - The database.
 * @param accountId - My account.
 * @param partyId - The event.
 * @returns The list, with its name and since when it is public, or null.
 */
export const findMyListFor = async (
  db: Db,
  accountId: string,
  partyId: string,
) => {
  const held = await db
    .selectDistinct({
      id: giftLists.id,
      title: giftLists.title,
      iconEmoji: giftLists.iconEmoji,
      iconColor: giftLists.iconColor,
      sharedAt: giftLists.sharedAt,
      partyId: giftLists.partyId,
      eventDate: giftLists.eventDate,
      createdAt: giftLists.createdAt,
      updatedAt: giftLists.updatedAt,
    })
    .from(giftListHolders)
    .innerJoin(giftLists, eq(giftLists.id, giftListHolders.listId))
    .leftJoin(
      giftListParties,
      and(
        eq(giftListParties.listId, giftLists.id),
        eq(giftListParties.partyId, partyId),
      ),
    )
    .where(
      and(
        eq(giftListHolders.accountId, accountId),
        or(eq(giftLists.partyId, partyId), isNotNull(giftListParties.id)),
      ),
    )
    .orderBy(desc(giftLists.updatedAt));
  // A list of a year over stays there (ticket 108).
  const current = await currentYearOf(db, partyId);
  const here = held.filter((row) => !current || listYear(row) >= current.year);
  const figures = await Promise.all(
    here.map(async (row) =>
      (await amOnList(db, row.id, accountId)) ? row : null,
    ),
  );
  const list = figures.find((row) => row !== null);
  return list
    ? {
        id: list.id,
        title: list.title,
        sharedAt: list.sharedAt,
        iconEmoji: list.iconEmoji,
        iconColor: list.iconColor,
      }
    : null;
};

/**
 * What the line « Ma liste de cadeaux » says, from my Secret Santa: the
 * stage of my list for the event, or null without one.
 * @param db - The database.
 * @param accountId - My account.
 * @param partyId - The event.
 * @returns The stage, or null.
 */
export const myListStage = async (
  db: Db,
  accountId: string,
  partyId: string,
): Promise<ListStage | null> => {
  const list = await findMyListFor(db, accountId, partyId);
  if (!list) return null;
  const events = await sharedEventsOf(db, list.id);
  return listStage({
    isPublic: list.sharedAt !== null,
    parties: events.length,
  });
};

/**
 * How many gift ideas my list for the event holds (ticket 212, « ✓ 6 idées
 * de cadeaux » under « Ce qui me ferait plaisir »): the lines, not the
 * titles of its parts.
 * @param db - The database.
 * @param accountId - My account.
 * @param partyId - The event.
 * @returns The count, or null without a list.
 */
export const myListIdeaCount = async (
  db: Db,
  accountId: string,
  partyId: string,
): Promise<number | null> => {
  const list = await findMyListFor(db, accountId, partyId);
  if (!list) return null;
  const [row] = await db
    .select({ n: count() })
    .from(giftListIdeas)
    .where(
      and(eq(giftListIdeas.listId, list.id), eq(giftListIdeas.isTitle, false)),
    );
  return row?.n ?? 0;
};

/**
 * My list for an event, from my Secret Santa (ticket 107): the one I hold
 * where I figure, else a new one, made for it (a draft, like any new
 * list, docs/spec/v3/listes.md, « Une nouvelle liste »).
 * @param db - The database.
 * @param accountId - My account.
 * @param party - The event of the draw.
 * @param party.id - Its id.
 * @param make - Makes the list when there is none: its id.
 * @returns The list's id.
 */
export const myListFor = async (
  db: Db,
  accountId: string,
  party: { id: string },
  make: () => Promise<string>,
): Promise<string> => {
  const held = await findMyListFor(db, accountId, party.id);
  return held ? held.id : make();
};

/**
 * Who wrote their list for an event (ticket 107, « a écrit sa liste »):
 * among these addresses, those whose account holds a list made for it or
 * shared in it with at least one idea. A yes or no, never what.
 * @param db - The database.
 * @param partyId - The event.
 * @param emails - The addresses of its participants.
 * @returns The addresses of those who wrote one.
 */
export const wroteListFor = async (
  db: Db,
  partyId: string,
  emails: readonly string[],
): Promise<Set<string>> => {
  if (emails.length === 0) return new Set();
  const rows = await db
    .selectDistinct({ email: accounts.email })
    .from(accounts)
    .innerJoin(giftListHolders, eq(giftListHolders.accountId, accounts.id))
    .innerJoin(giftLists, eq(giftLists.id, giftListHolders.listId))
    .leftJoin(
      giftListParties,
      and(
        eq(giftListParties.listId, giftLists.id),
        eq(giftListParties.partyId, partyId),
      ),
    )
    .where(
      and(
        inArray(accounts.email, [...emails]),
        or(
          eq(giftLists.partyId, partyId),
          eq(giftListParties.partyId, partyId),
        ),
        exists(
          db
            .select({ id: giftListIdeas.id })
            .from(giftListIdeas)
            .where(
              and(
                eq(giftListIdeas.listId, giftLists.id),
                eq(giftListIdeas.isTitle, false),
              ),
            ),
        ),
      ),
    );
  return new Set(rows.map((row) => row.email));
};

/**
 * The accounts of the events a list is shared in with their members
 * (« Cocher pour quelqu'un », ticket 098): its active members who have an
 * account, by their address, and its organisers. Those without an account
 * are not known to the app: nobody may give for them under their name.
 * @param db - The database.
 * @param listId - The list.
 * @returns Their accounts, once each.
 */
export const accountsWhereShared = async (db: Db, listId: string) => {
  const shared = db
    .select({ partyId: giftListParties.partyId })
    .from(giftListParties)
    .where(eq(giftListParties.listId, listId));
  const [members, organisers] = await Promise.all([
    db
      .select({ account: accounts })
      .from(persons)
      .innerJoin(accounts, eq(accounts.email, persons.email))
      .where(and(inArray(persons.partyId, shared), eq(persons.active, true))),
    db
      .select({ account: accounts })
      .from(partyOrganisers)
      .innerJoin(accounts, eq(accounts.id, partyOrganisers.accountId))
      .where(inArray(partyOrganisers.partyId, shared)),
  ]);
  return [...members, ...organisers]
    .map((row) => row.account)
    .filter(
      (account, index, all) =>
        all.findIndex((other) => other.id === account.id) === index,
    );
};
