import { and, asc, count, eq, inArray } from 'drizzle-orm';
import type { Db } from './client';
import {
  giftListHolders,
  giftListParties,
  giftLists,
  participations,
  parties,
  partyOrganisers,
  partyYears,
  persons,
  secretSantas,
  type AccountRow,
  type PartyRow,
  type PersonRow,
} from './schema';
import { insertPersonFromAccount } from './people';
import { loadYears, timelineOf, todayOnServer } from './years';
import { loadPastLines, type PastYearLine } from './pastYears';
import { loadForWhom } from './forWhom';
import { loadLines } from './lines';
import type { HomeSanta } from './homeParties';
import { createOwnParty } from './listParties';
import { newId, nowIso } from '#server/http/context';
import { decrypt } from '#server/utils/crypto';
import { avatarOf, type Avatar } from '#server/utils/avatars';
import { freeSlug, slugify } from '#server/utils/auth';
import {
  forMemberOf,
  leavingLists,
  partyIsEmpty,
  usualDateOf,
  type PartyInput,
} from '#server/utils/parties';
import type { PartyCategory } from '#shared/utils/categories';
import type { ForWhom } from '#shared/utils/forWhom';
import { yearToPrepare } from '#shared/utils/years';

// The party (docs/spec/v3/fete.md, ticket 104): its page, its creation
// with people taken from other parties, leaving it.

/** How many icons the line of the members shows. */
const MEMBER_ICONS = 5;

export type PartyPage = {
  party: {
    id: string;
    slug: string;
    name: string;
    category: PartyCategory;
    iconEmoji: string | null;
    recurring: boolean;
    usualDate: string | null;
    /** A birthday: whom it is for, their age the year shown (ticket 118). */
    forWhom: ForWhom | null;
  };
  /**
   * The year of the party now (ticket 108): the one the home shows, else,
   * for an event over for good, its last one.
   */
  year: { year: number; date: string | null } | null;
  /** « Les années passées », the latest first, with what I did there. */
  pastYears: PastYearLine[];
  /** Only an organiser opens this page (ticket 207). */
  role: 'organiser';
  members: { count: number; avatars: Avatar[] };
  /**
   * The Secret Santas of the year, as the tiles of the home need them, and
   * the day each was drawn (« Tiré le 28 nov. »).
   */
  secretSantas: (HomeSanta & { year: number; drawnAt: string | null })[];
  /** « Préparer Noël 2027 »: the year to prepare, in the place of the card. */
  prepare: number | null;
  /**
   * May organise one more: any organiser, the limit of the account being
   * told on the form (ticket 105).
   */
  canAddSecretSanta: boolean;
  /** Nothing in it, so an organiser may delete it (ticket 241). */
  empty: boolean;
  /** A Secret Santa of any year: the follow-up is its page (ticket 243). */
  hasSecretSanta: boolean;
};

/**
 * Everything the page « Organiser » of a party shows to an organiser
 * (ticket 207): its year, its members, the Secret Santas of the year with
 * what their tiles say, its past years. Never a result of a draw.
 * @param db - The database.
 * @param input - The party, my account, my person, the key.
 * @returns The page.
 */
export const loadPartyPage = async (
  db: Db,
  input: {
    party: PartyRow;
    account: AccountRow;
    me: PersonRow | null;
    dataKey: CryptoKey;
  },
): Promise<PartyPage> => {
  const { party, account, me, dataKey } = input;
  const [years, people, santas, lists] = await Promise.all([
    loadYears(db, [party.id]),
    db
      .select()
      .from(persons)
      .where(eq(persons.partyId, party.id))
      .orderBy(asc(persons.createdAt)),
    db
      .select({
        id: secretSantas.id,
        label: secretSantas.label,
        yearId: secretSantas.yearId,
        year: partyYears.year,
        drawnAt: secretSantas.drawnAt,
      })
      .from(secretSantas)
      .innerJoin(partyYears, eq(partyYears.id, secretSantas.yearId))
      .where(eq(secretSantas.partyId, party.id))
      .orderBy(asc(secretSantas.createdAt)),
    db
      .select({ id: giftListParties.listId })
      .from(giftListParties)
      .where(eq(giftListParties.partyId, party.id)),
  ]);
  // The year the page shows; the years before are « Les années passées ».
  const timeline = timelineOf(party, years);
  const shownYear = timeline.current ?? timeline.past[0] ?? null;
  const year = years.find((row) => row.year === shownYear?.year);
  const ofYear = santas.filter((santa) => santa.yearId === year?.id);
  // My own pages, when the organiser takes part (ticket 173): « Devine
  // qui » opens from there.
  const mine = !me
    ? []
    : await db
        .select({
          secretSantaId: participations.secretSantaId,
          tokenEnc: participations.tokenEnc,
          tokenIv: participations.tokenIv,
        })
        .from(participations)
        .where(
          and(
            eq(participations.personId, me.id),
            inArray(
              participations.secretSantaId,
              ofYear.length === 0 ? [''] : ofYear.map((santa) => santa.id),
            ),
          ),
        );
  const paths = new Map(
    await Promise.all(
      mine.map(async (row) => {
        const token = await decrypt(
          { enc: row.tokenEnc, iv: row.tokenIv },
          dataKey,
        );
        return [
          row.secretSantaId,
          token.ok ? `/p/${token.value}` : null,
        ] as const;
      }),
    ),
  );
  const lines = await loadLines(
    db,
    {
      accountId: account.id,
      persons: me ? [me.id] : [],
      santas: ofYear.map((santa) => ({
        id: santa.id,
        as: paths.has(santa.id) ? 'participant' : 'organiser',
      })),
      lists: [],
    },
    nowIso(),
  );
  const forWhom = await loadForWhom(db, [party]);
  const ofPast = (past: number | undefined) =>
    years.find((row) => row.year === past)?.santas.length ?? 0;
  return {
    party: {
      id: party.id,
      slug: party.slug,
      name: party.name,
      category: party.category,
      iconEmoji: party.iconEmoji,
      recurring: party.recurring,
      usualDate: party.usualDate,
      forWhom: forWhom(party, shownYear?.year ?? null, account.id),
    },
    year: shownYear,
    pastYears: await loadPastLines(db, {
      account,
      dataKey,
      parties: [party],
      except: shownYear
        ? { partyId: party.id, year: shownYear.year }
        : undefined,
    }),
    role: 'organiser',
    members: {
      count: people.length,
      avatars: people.slice(0, MEMBER_ICONS).map(avatarOf),
    },
    secretSantas: ofYear.map((santa) => {
      const path = paths.get(santa.id) ?? null;
      const facts = lines.santas.get(santa.id);
      const line = facts?.line;
      return {
        id: santa.id,
        label: santa.label,
        year: santa.year,
        drawnAt: santa.drawnAt,
        mine: path
          ? {
              to: path,
              drawn: facts?.facts.drawn ?? false,
              dot: line?.dot ?? false,
            }
          : null,
        game:
          facts?.facts.game && path
            ? {
                to:
                  facts.facts.game.state === 'palmares'
                    ? `${path}/devine/palmares`
                    : `${path}/devine`,
                ...facts.facts.game,
              }
            : null,
        organiser: facts
          ? {
              to: `/admin/${party.slug}/editions/${santa.id}`,
              status: facts.facts.status,
              revealed: facts.facts.revealed,
              participants: facts.facts.participants,
              viewed: facts.facts.viewed,
            }
          : null,
      };
    }),
    prepare: yearToPrepare(
      {
        organiser: true,
        recurring: party.recurring,
        current: timeline.current,
        santas: ofYear.length,
        santasBefore: ofPast(timeline.past[0]?.year),
      },
      todayOnServer(),
    ),
    canAddSecretSanta: true,
    empty: partyIsEmpty(santas.length, lists.length),
    hasSecretSanta: santas.length > 0,
  };
};

/** What leaving a party takes along and leaves, for the panel (V3FeteQuitter). */
export type LeaveFacts = {
  name: string;
  /** How many of my lists are in it. */
  lists: number;
  /** One of them is in no other event. */
  alone: boolean;
  /** I take part in one of its Secret Santas. */
  secretSanta: boolean;
};

/**
 * What the panel « Quitter » says before the gesture (ticket 207): my lists
 * in the party, whether one would be left alone, whether I take part in one
 * of its Secret Santas.
 * @param db - The database.
 * @param input - The party, my account and my person.
 * @returns The facts.
 */
export const loadLeaveFacts = async (
  db: Db,
  input: { party: PartyRow; account: AccountRow; me: PersonRow },
): Promise<LeaveFacts> => {
  const { party, account, me } = input;
  const mineHere = await db
    .select({ listId: giftListParties.listId })
    .from(giftListParties)
    .innerJoin(
      giftListHolders,
      eq(giftListHolders.listId, giftListParties.listId),
    )
    .where(
      and(
        eq(giftListParties.partyId, party.id),
        eq(giftListHolders.accountId, account.id),
      ),
    );
  const ids = mineHere.map((row) => row.listId);
  const [counts, taking] = await Promise.all([
    ids.length === 0
      ? []
      : db
          .select({ listId: giftListParties.listId, n: count() })
          .from(giftListParties)
          .where(inArray(giftListParties.listId, ids))
          .groupBy(giftListParties.listId),
    db
      .select({ id: participations.id })
      .from(participations)
      .innerJoin(
        secretSantas,
        eq(secretSantas.id, participations.secretSantaId),
      )
      .where(
        and(
          eq(participations.personId, me.id),
          eq(secretSantas.partyId, party.id),
        ),
      )
      .limit(1),
  ]);
  return {
    name: party.name,
    lists: ids.length,
    alone:
      leavingLists(
        counts.map((row) => ({ listId: row.listId, parties: row.n })),
      ).alone.length > 0,
    secretSanta: taking.length > 0,
  };
};

/** A person of a party I organise, one I may take into a new one. */
export type TakenPerson = {
  id: string;
  partyId: string;
  firstName: string;
  email: string | null;
  avatar: Avatar;
};

/**
 * The parties I organise, with their people: what « Reprendre les
 * membres d'une autre fête » offers. Parties made for a list are left out.
 * @param db - The database.
 * @param account - Me.
 * @returns The parties, by name, and their people.
 */
export const partiesToTakeFrom = async (db: Db, account: AccountRow) => {
  const mine = await db
    .select({
      id: parties.id,
      name: parties.name,
      category: parties.category,
      iconEmoji: parties.iconEmoji,
    })
    .from(partyOrganisers)
    .innerJoin(parties, eq(parties.id, partyOrganisers.partyId))
    .where(
      and(
        eq(partyOrganisers.accountId, account.id),
        eq(parties.fromList, false),
      ),
    )
    .orderBy(asc(parties.name));
  const people =
    mine.length === 0
      ? []
      : await db
          .select()
          .from(persons)
          .where(
            inArray(
              persons.partyId,
              mine.map((party) => party.id),
            ),
          )
          .orderBy(asc(persons.firstName));
  return {
    parties: mine,
    people: people
      .filter((person) => person.email !== account.email)
      .map((person): TakenPerson => ({
        id: person.id,
        partyId: person.partyId,
        firstName: person.firstName,
        email: person.email,
        avatar: avatarOf(person),
      })),
  };
};

/**
 * Creates a party: me as its organiser and first member, and its year.
 * Nobody else: one comes in by its Secret Santa or its lists (ticket 117).
 * @param db - The database.
 * @param account - Me.
 * @param input - What « Pour quelle occasion ? » gave.
 * @param now - ISO date.
 * @returns The address of the new party.
 */
export const createParty = async (
  db: Db,
  account: AccountRow,
  input: PartyInput,
  now: string,
): Promise<string> => {
  const wanted = slugify(input.name) || 'fete';
  const taken = (await db.select({ slug: parties.slug }).from(parties)).map(
    (row) => row.slug,
  );
  const slug = freeSlug(wanted, taken);
  const id = newId();
  await db.batch([
    db.insert(parties).values({
      id,
      slug,
      name: input.name,
      category: input.category,
      iconEmoji: null,
      iconColor: null,
      usualDate: usualDateOf(input.date),
      recurring: input.recurring,
      forMemberId: forMemberOf(input.category, input.forMemberId),
      fromList: false,
      rules: {},
      createdBy: account.id,
      createdAt: now,
    }),
    db.insert(partyYears).values({
      id: newId(),
      partyId: id,
      year: Number(input.date.slice(0, 4)),
      date: input.date,
      createdAt: now,
    }),
    db
      .insert(partyOrganisers)
      .values({ partyId: id, accountId: account.id, createdAt: now }),
  ]);
  // Its creator: the event exists with them alone (docs/spec/v3/
  // accueil-et-creation.md, « Une autre occasion »).
  await insertPersonFromAccount(db, { groupId: id, account, now });
  return slug;
};

/**
 * Leaves a party (fete.md, « Quitter »): my lists leave it, and one left
 * in no party gets its own; my ticks stay; I am no longer one of its
 * people, so I neither see it nor take part in its next Secret Santa. My
 * person stays for the draws already made, without my address.
 * @param db - The database.
 * @param input - The party, me and my person.
 * @param now - ISO date.
 * @returns Once done.
 */
export const leaveParty = async (
  db: Db,
  input: { party: PartyRow; account: AccountRow; me: PersonRow },
  now: string,
) => {
  const { party, account, me } = input;
  const mineHere = await db
    .select({ listId: giftListParties.listId })
    .from(giftListParties)
    .innerJoin(
      giftListHolders,
      eq(giftListHolders.listId, giftListParties.listId),
    )
    .where(
      and(
        eq(giftListParties.partyId, party.id),
        eq(giftListHolders.accountId, account.id),
      ),
    );
  const ids = mineHere.map((row) => row.listId);
  const counts =
    ids.length === 0
      ? []
      : await db
          .select({ listId: giftListParties.listId, n: count() })
          .from(giftListParties)
          .where(inArray(giftListParties.listId, ids))
          .groupBy(giftListParties.listId);
  const { out, alone } = leavingLists(
    counts.map((row) => ({ listId: row.listId, parties: row.n })),
  );
  await db.batch([
    db
      .update(persons)
      .set({ email: null, active: false, drawAccountId: account.id })
      .where(eq(persons.id, me.id)),
    db
      .delete(giftListParties)
      .where(
        and(
          eq(giftListParties.partyId, party.id),
          inArray(giftListParties.listId, out.length === 0 ? [''] : out),
        ),
      ),
  ]);
  const lonely =
    alone.length === 0
      ? []
      : await db.select().from(giftLists).where(inArray(giftLists.id, alone));
  await lonely.reduce<Promise<void>>(
    (done, list) =>
      done.then(async () => {
        // A list kept apart has a party of its own, with its id.
        const [own] = await db
          .select({ id: parties.id })
          .from(parties)
          .where(eq(parties.id, list.id))
          .limit(1);
        if (own) {
          await db.insert(giftListParties).values({
            id: newId(),
            listId: list.id,
            partyId: own.id,
            visibility: 'party',
            createdAt: now,
          });
        } else {
          await createOwnParty(db, list, now);
        }
      }),
    Promise.resolve(),
  );
};
