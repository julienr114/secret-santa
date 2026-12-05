import type { H3Event } from 'h3';
import { and, count, desc, eq, gt, isNotNull, or } from 'drizzle-orm';
import type { Db } from '#server/database/client';
import {
  accounts,
  familyMembers,
  giftListHolders,
  giftListIdeas,
  giftListParties,
  giftListPeople,
  giftListVisits,
  giftLists,
  participations,
  persons,
} from '#server/database/schema';
import { findDrawNote } from '#server/database/drawNotes';
import { giverHelp } from '#server/database/hints';
import { sharedEventsOf } from '#server/database/listSharing';

import { personalLink } from '#server/database/participations';

import { listPathFromDraw } from './anonymous';

import { dataKeyOf } from './context';
import { emailConfigured, sendEmails } from './email';
import { emailChoicesOf } from '#server/database/news';
import { ownEmailGoes } from '#server/utils/newsEmail';

import type { Email } from '#server/utils/messages';

import { localeOf, type Locale } from '#shared/i18n';

// The impure side of gift hints (README 22.11): what the hints page reads,
// and the two emails. Nothing here is journaled: a request stays anonymous.

/** A participation of an edition with its person, by id. */
const findWithPerson = async (db: Db, participationId: string) => {
  const [row] = await db
    .select({ participation: participations, person: persons })
    .from(participations)
    .innerJoin(persons, eq(persons.id, participations.personId))
    .where(eq(participations.id, participationId))
    .limit(1);
  return row ?? null;
};

/**
 * Writes one email to a participant of the edition, if they have an
 * address and email is set up. Best effort: the page tells the rest.
 * @returns Whether it left.
 */
export const emailParticipant = async (
  event: H3Event,
  db: Db,
  participationId: string,
  build: (data: { firstName: string; link: string }, locale: Locale) => Email,
  path = '',
): Promise<boolean> => {
  const row = await findWithPerson(db, participationId);
  if (!row?.person.email || !emailConfigured(event)) return false;
  // Never to an account that wants no email (ticket 121).
  const choices = await emailChoicesOf(db, [row.person.email]);
  if (!ownEmailGoes(choices.get(row.person.email.toLowerCase()) ?? null)) {
    return false;
  }
  const link = `${await personalLink(event, row.participation, await dataKeyOf(event), localeOf(row.person.language))}${path}`;
  const sent = await sendEmails(
    event,
    [
      {
        to: row.person.email,
        locale: localeOf(row.person.language),
        ...build(
          { firstName: row.person.firstName, link },
          localeOf(row.person.language),
        ),
      },
    ],
    { db },
  );
  return sent.ok;
};

/**
 * « La liste de cadeaux d'Inès » under a result (ticket 107, V3TirageVersListe,
 * V3TirageNouvelles): a list the receiver holds that the giver may open,
 * public or shared in the event of the draw (with all its members or with
 * the one who drew), one where they figure first, then the most recently
 * changed; where it opens, anonymous and filtered on the receiver's part
 * when they figure on it (ticket 136); and how many ideas came since the giver
 * last opened it. Nothing of what is on it.
 * @param event - The request.
 * @param db - The database.
 * @param input - Who receives, where, and who reads.
 * @param input.accountId - The receiver's account.
 * @param input.selfMemberId - Their « Moi » card, their part on the list.
 * @param input.partyId - The event of the draw.
 * @param input.giverParticipationId - Who gives, and reads this.
 * @param input.giverAccountId - Their account, if they are logged in.
 * @returns The list's line and how many ideas of theirs the giver sees on
 * it, or null.
 */
export const receiverListOf = async (
  event: H3Event,
  db: Db,
  input: {
    accountId: string;
    selfMemberId: string | null;
    partyId: string;
    giverParticipationId: string;
    giverAccountId: string | null;
  },
) => {
  const lists = await db
    .select({
      id: giftLists.id,
      title: giftLists.title,
      iconEmoji: giftLists.iconEmoji,
      iconColor: giftLists.iconColor,
      shareToken: giftLists.shareToken,
      sharedAt: giftLists.sharedAt,
    })
    .from(giftListHolders)
    .innerJoin(giftLists, eq(giftLists.id, giftListHolders.listId))
    .leftJoin(
      giftListParties,
      and(
        eq(giftListParties.listId, giftLists.id),
        eq(giftListParties.partyId, input.partyId),
      ),
    )
    .where(
      and(
        eq(giftListHolders.accountId, input.accountId),
        or(isNotNull(giftListParties.id), gt(giftLists.sharedAt, '')),
      ),
    )
    .orderBy(desc(giftLists.updatedAt));
  // Where the receiver figures (ticket 136): their « Moi », or a person
  // of another family linked to their account. Such a list comes first,
  // and opens filtered on them.
  const where = or(
    input.selfMemberId ? eq(familyMembers.id, input.selfMemberId) : undefined,
    eq(familyMembers.linkedAccountId, input.accountId),
  );
  // The right of the draw (ticket 215): the giver reads a published list
  // where the receiver figures, whatever occasion it is in, held by them or
  // not; so the line shows it too, with or without an account for the giver.
  const figured = await db
    .select({
      id: giftLists.id,
      title: giftLists.title,
      iconEmoji: giftLists.iconEmoji,
      iconColor: giftLists.iconColor,
      shareToken: giftLists.shareToken,
      sharedAt: giftLists.sharedAt,
      memberId: giftListPeople.memberId,
    })
    .from(giftListPeople)
    .innerJoin(familyMembers, eq(familyMembers.id, giftListPeople.memberId))
    .innerJoin(giftLists, eq(giftLists.id, giftListPeople.listId))
    .where(where)
    .orderBy(desc(giftLists.updatedAt));
  const published = (
    await Promise.all(
      figured.map(async (one) =>
        one.sharedAt !== null || (await sharedEventsOf(db, one.id)).length > 0
          ? [one]
          : [],
      ),
    )
  ).flat();
  // Held and shared in the event, not figured on: only for a giver who is
  // a member of it, or when anyone with the link may read.
  const readable = lists.filter(
    (one) => input.giverAccountId !== null || one.sharedAt !== null,
  );
  const list = published[0] ?? readable[0];
  const part = published.find((row) => row.id === list?.id)?.memberId;
  if (!list?.shareToken) return null;
  const [visit] = input.giverAccountId
    ? await db
        .select({ at: giftListVisits.lastSeenAt })
        .from(giftListVisits)
        .where(
          and(
            eq(giftListVisits.listId, list.id),
            eq(giftListVisits.accountId, input.giverAccountId),
          ),
        )
        .limit(1)
    : [];
  const [fresh] = visit
    ? await db
        .select({ n: count() })
        .from(giftListIdeas)
        .where(
          and(
            eq(giftListIdeas.listId, list.id),
            eq(giftListIdeas.isTitle, false),
            gt(giftListIdeas.createdAt, visit.at),
          ),
        )
    : [];
  const path = await listPathFromDraw(
    event,
    list.shareToken,
    input.giverParticipationId,
  );
  // What the giver sees of them on it, as the page of the list does: the
  // ideas of their part, titles apart (ticket 229).
  const [seen] = await db
    .select({ n: count() })
    .from(giftListIdeas)
    .innerJoin(
      giftListPeople,
      eq(giftListPeople.id, giftListIdeas.listPersonId),
    )
    .where(
      and(
        eq(giftListIdeas.listId, list.id),
        eq(giftListIdeas.isTitle, false),
        part ? eq(giftListPeople.memberId, part) : undefined,
      ),
    );
  return {
    line: {
      title: list.title,
      icon: { emoji: list.iconEmoji, color: list.iconColor },
      path: part ? `${path}&personne=${part}` : path,
      newIdeas: fresh?.n ?? 0,
    },
    seenIdeas: seen?.n ?? 0,
  };
};

/**
 * The list of an account that nobody sees yet (ticket 229): held by it,
 * neither public nor shared in an event.
 * @param db - The database.
 * @param accountId - The account.
 * @returns The most recently changed one, or null.
 */
export const draftListOf = async (db: Db, accountId: string) => {
  const held = await db
    .select({ id: giftLists.id, sharedAt: giftLists.sharedAt })
    .from(giftListHolders)
    .innerJoin(giftLists, eq(giftLists.id, giftListHolders.listId))
    .where(eq(giftListHolders.accountId, accountId))
    .orderBy(desc(giftLists.updatedAt));
  const drafts = (
    await Promise.all(
      held.map(async (one) =>
        one.sharedAt === null && (await sharedEventsOf(db, one.id)).length === 0
          ? [one.id]
          : [],
      ),
    )
  ).flat();
  return drafts[0] ?? null;
};

/**
 * « Pour t'aider à choisir » under a result (ticket 107): the receiver's
 * list as a line, their tastes, the ideas they left before the V3 when
 * they have no account, and whether the giver already asked for ideas.
 * @param event - The request.
 * @param db - The database.
 * @param input - Who receives, where, and who gives.
 * @param input.receiver - Their participation and address.
 * @param input.receiver.participationId - Their participation.
 * @param input.receiver.email - Their address, if any.
 * @param input.partyId - The event of the draw.
 * @param input.giverParticipationId - Who gives, and reads this.
 * @param input.giverEmail - Their address, for their visits of the list.
 * @returns The list's line, and the hints as the card shows them.
 */
export const resultHelp = async (
  event: H3Event,
  db: Db,
  input: {
    receiver: { participationId: string; email: string | null };
    partyId: string;
    giverParticipationId: string;
    giverEmail: string | null;
  },
) => {
  const help = await giverHelp(db, input.receiver);
  // Their visits are those of the giver's account, whoever opens the link.
  const [giver] = input.giverEmail
    ? await db
        .select({ accountId: accounts.id })
        .from(accounts)
        .where(eq(accounts.email, input.giverEmail.toLowerCase()))
        .limit(1)
    : [];
  const list = help.accountId
    ? await receiverListOf(event, db, {
        accountId: help.accountId,
        selfMemberId: help.selfMemberId,
        partyId: input.partyId,
        giverParticipationId: input.giverParticipationId,
        giverAccountId: giver?.accountId ?? null,
      })
    : null;
  return {
    list: list?.line ?? null,
    // What the giver sees of them, for « Lui demander des idées » (ticket
    // 229): ideas on a list they may open, or left before the V3. Their
    // tastes do not count. Whether their list is a draft, when there is none.
    ideasSeen: (list?.seenIdeas ?? 0) + help.ideas.length,
    draft:
      !list && help.accountId ? await draftListOf(db, help.accountId) : null,
    // What the giver noted about them, tied to the draw (ticket 232).
    note: await findDrawNote(db, input.giverParticipationId),
    hints: {
      mode: help.mode,
      portrait: help.portrait,
      ideas: help.ideas,
      requested: help.requested,
      isNew: false,
      updatedAt: null,
    },
  };
};
