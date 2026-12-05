import type { H3Event } from 'h3';
import type { Db } from '#server/database/client';
import {
  findMyListFor,
  myListIdeaCount,
  myListStage,
} from '#server/database/listSharing';
import { and, asc, eq, gt, inArray } from 'drizzle-orm';
import { accounts, auditLog, partyOrganisers } from '#server/database/schema';
import { dataKeyOf } from '#server/http/context';
import { requirePersonalLink } from '#server/http/personal';
import { optionalAccount } from '#server/http/auth';
import { findAccountByEmail, findAccountById } from '#server/database/accounts';
import { avatarOf } from '#server/utils/avatars';
import { ALERT_TYPES, unseenAlerts } from '#server/utils/audit';
import { localeOf } from '#shared/i18n';
import { canReveal, personalPhase } from '#server/utils/personal';
import { editionPersons, findAnswers } from '#server/database/answers';
import { answersState } from '#server/utils/answers';
import { gamePayload } from '#server/http/guesses';
import { organizerCount } from '#server/database/groups';
import { listEditionPeople } from '#server/database/participations';
import { resultHelp } from '#server/http/hints';
import { displayName } from '#server/utils/people';

/**
 * My list for the event, for an account logged in with the person's
 * address: its stage and how many ideas it holds; nothing otherwise, or
 * without a list.
 * @param event - The request.
 * @param db - The database.
 * @param person - The person of the link.
 * @param person.email - Their address, if any.
 * @param partyId - The event.
 * @returns The stage and the count, each null without a list.
 */
const myListLine = async (
  event: H3Event,
  db: Db,
  person: { email: string | null },
  partyId: string,
) => {
  const viewer = await optionalAccount(event);
  const account = viewer ? await findAccountById(db, viewer.accountId) : null;
  if (!account || person.email !== account.email) {
    return { stage: null, ideas: null, icon: null };
  }
  const held = await findMyListFor(db, account.id, partyId);
  return {
    stage: await myListStage(db, account.id, partyId),
    ideas: await myListIdeaCount(db, account.id, partyId),
    // « Ce qui me ferait plaisir » takes the icon of my list.
    icon: held ? { emoji: held.iconEmoji, color: held.iconColor } : null,
  };
};

/**
 * The first organiser of an occasion, as the page names them: their first
 * name and their face.
 * @param db - The database.
 * @param partyId - The occasion.
 * @returns Their name and avatar, or null when it has none.
 */
const headOrganizer = async (db: Db, partyId: string) => {
  const rows = await db
    .select({ account: accounts })
    .from(partyOrganisers)
    .innerJoin(accounts, eq(accounts.id, partyOrganisers.accountId))
    .where(eq(partyOrganisers.partyId, partyId))
    .orderBy(asc(partyOrganisers.createdAt), asc(accounts.email));
  const row = rows[0];
  return row
    ? {
        // The oldest one is the face; all of them are named while waiting
        // (Q-100).
        names: rows.map((r) => r.account.firstName),
        name: row.account.firstName,
        avatar: avatarOf({
          id: row.account.id,
          avatarEmoji: row.account.avatarEmoji,
          avatarColor: row.account.avatarColor,
        }),
      }
    : null;
};

// State of a participation for the personal page (README 4.3). Never the
// result, and never counted as a consultation: link previews call this.
export default defineEventHandler(async (event) => {
  const { db, participation, edition, person, group, rules, ...rest } =
    await requirePersonalLink(event);
  // Nothing of the person they give to is on this page before the envelope
  // is opened (ticket 212): not their name, nor whether they left hints.
  const revealed = participation.viewCount > 0 && canReveal(edition.status).ok;
  // A draw made elsewhere (README 22.12): whether they answered, and how
  // many did; never what anyone answered.
  const collecting =
    edition.status === 'preparing' && edition.drawMode === 'elsewhere';
  const found = collecting
    ? await findAnswers(db, edition.id, await dataKeyOf(event))
    : [];
  const answers = collecting
    ? answersState(
        (await editionPersons(db, edition.id)).map((p) => p.id),
        found,
      )
    : null;
  // Their own answer, for the card « C'est noté : tu offres un cadeau à
  // Inès » (ticket 225): it is theirs to read, nobody else's.
  const answered = found.find((one) => one.giverId === person.id);
  const named = answered
    ? (await listEditionPeople(db, edition.id)).find(
        (one) => one.person.id === answered.receiverId,
      )
    : undefined;
  const answerResult = named
    ? await (async () => {
        const people = await listEditionPeople(db, edition.id);
        const help = await resultHelp(event, db, {
          receiver: {
            participationId: named.participationId,
            email: named.person.email,
          },
          partyId: edition.partyId,
          giverParticipationId: participation.id,
          giverEmail: person.email,
        });
        return {
          receiver: {
            name: displayName(
              named.person,
              people.map((one) => one.person),
            ),
            avatar: avatarOf(named.person),
          },
          list: help.list,
          hints: help.hints,
          note: help.note,
          receiverHasEmail: Boolean(named.person.email),
          requesterHasEmail: Boolean(person.email),
        };
      })()
    : null;
  // « Devine qui » (README 22.17): what its tile and its cards need,
  // never anyone else's guess.
  const game = await gamePayload(
    { db, participation, edition, person, group, rules, ...rest },
    await dataKeyOf(event),
  );
  // For the invitation to keep the draw in an account: is this draw
  // already in the logged-in account, can it be added, or is it someone
  // else's? Null without an account.
  const user = await optionalAccount(event);
  const account = user ? await findAccountById(db, user.accountId) : null;
  const linked = !account
    ? null
    : person.email === account.email
      ? 'mine'
      : person.email
        ? 'other'
        : 'free';
  const mine = await myListLine(event, db, person, group.id);
  // Alerts of the journal since the participant last opened it from
  // here; never opened, since the edition was created (a cancelled draw
  // stays told after a new one).
  const since = participation.journalSeenAt ?? edition.createdAt;
  const alertRows = await db
    .select({
      id: auditLog.id,
      type: auditLog.type,
      personId: auditLog.personId,
      createdAt: auditLog.createdAt,
    })
    .from(auditLog)
    .where(
      and(
        eq(auditLog.partyId, group.id),
        gt(auditLog.createdAt, since),
        inArray(auditLog.type, ALERT_TYPES),
      ),
    );
  return {
    linked,
    // Their own address, if the organiser gave one: to create an account
    // without typing it.
    email: linked === null ? (person.email ?? null) : null,
    // Whether that address already has an account (Q-018): the first idea
    // then asks to log in, never opens it.
    emailHasAccount:
      linked === null && person.email
        ? Boolean(await findAccountByEmail(db, person.email))
        : false,
    firstName: person.firstName,
    avatar: avatarOf(person),
    language: localeOf(person.language),
    groupName: group.name,
    // « Quitter » (ticket 207): the occasion this draw is in.
    partySlug: group.slug,
    // « ton organisateur » or « tes organisateurs ».
    organizers: await organizerCount(db, group.id),
    // « Hugo te fera signe », « Hugo · On ouvre les cadeaux… » (ticket
    // 212): the first organiser of the occasion, by name and face.
    organizer: await headOrganizer(db, group.id),
    editionLabel: edition.label,
    status: edition.status,
    phase: personalPhase(edition.status),
    drawMode: edition.drawMode,
    answer: answers
      ? {
          given: answers.answered.includes(person.id),
          answered: answers.answered.length,
          total: answers.answered.length + answers.missing.length,
          result: answerResult,
        }
      : null,
    // The day of the party is no secret: the messages give it to all.
    eventDate: rules.eventDate,
    // The budget and the organiser's words, shown on every state of the
    // page (lot 16 bis): no secret, the messages give them to all.
    budget: rules.budget,
    guardianMessage: rules.guardianMessage,
    revealed,
    // Revealed by the organiser: visible to the whole group (README 22.18).
    drawRevealed: Boolean(edition.revealedAt),
    journalAlerts: unseenAlerts(alertRows, person.id, since),
    // « Ma liste de cadeaux » (ticket 107): the stage of my list for the
    // event, known to my account when it is the person's.
    myList: mine.stage,
    myListIdeas: mine.ideas,
    myListIcon: mine.icon,
    guess: game
      ? {
          mode: game.mode,
          open: game.open,
          endsAt: game.endsAt,
          played: game.mine.length > 0,
          revealed: game.revealed,
          // The palmarès exists (one player at least), and was watched.
          palmares: Boolean(game.results && game.results.size !== 'none'),
          seen: Boolean(game.results?.seen),
          // Correction 15: passed their turn, and the count of players.
          skipped: game.skipped,
          canSkip: game.canSkip,
          count: game.count,
        }
      : null,
  };
});
