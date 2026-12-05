import { and, count, eq } from 'drizzle-orm';
import type { z } from 'zod';
import type { Db } from '#server/database/client';
import {
  participations,
  secretSantas,
  type AccountRow,
  type PartyRow,
  type SecretSantaRow,
} from '#server/database/schema';
import { recordEvent } from '#server/database/audit';
import {
  createSecretSanta,
  listEditions,
  listParticipants,
  type Edition,
  newParticipation,
  yearIdFor,
} from '#server/database/editions';
import { deleteAnswersOfParticipations } from '#server/database/answers';
import { deleteHintsOf } from '#server/database/hints';
import { recordEntry } from '#server/database/members';
import { listPeople } from '#server/database/people';
import { quotaAccountOf } from '#server/database/quota';
import { isSwitchOn } from '#server/database/switches';
import { requireOpenYear, requireOpenYearNumber } from '#server/database/years';
import type { AdminRole } from '#server/utils/auth';
import {
  canEditParticipants,
  checkParticipantCount,
  previousEdition,
  type editionPatchSchema,
  type editionInputSchema,
} from '#server/utils/editions';
import { canOrganiseSecretSanta } from '#server/utils/quota';
import {
  carriedGame,
  GAME_OFF,
  gamePossible,
  moveGuessEnd,
} from '#server/utils/guesses';
import { mergeRules, type RulesPatch } from '#server/utils/rules';
import { nowIso } from './context';
import { unwrap } from './errors';

// What organising a Secret Santa does, once, for the routes of the
// organiser and for the tools of an AI with « Organiser » (ticket 184): the
// same checks, the same writes, the same lines in the journal. None of
// them sends an email, makes an invitation link or draws: those stay
// separate routes.

/**
 * Creates a Secret Santa, ready to prepare: its participants start as those
 * of the previous one who are still active, or every active person for a
 * first one; each gets a personal link right away. An account organises up
 * to its limit of Secret Santa in progress, and none is created while the
 * super-admin pauses them.
 * @param db - The database.
 * @param input - The account, the event, what the form gave, who acts, the
 *   key of the links.
 * @param input.account - The account that organises.
 * @param input.group - The event.
 * @param input.body - What the form of a new Secret Santa gave.
 * @param input.actor - The role written in the journal.
 * @param input.dataKey - The key of the personal links.
 * @param input.extraRules - Rules the form of the application does not have
 *   (« Éviter la même personne », for an AI).
 * @returns The Secret Santa and how many take part.
 */
export const createSantaFor = async (
  db: Db,
  input: {
    account: AccountRow;
    group: PartyRow;
    body: z.infer<typeof editionInputSchema>;
    actor: AdminRole;
    dataKey: CryptoKey;
    extraRules?: RulesPatch;
  },
) => {
  const { account, group, body, actor, dataKey } = input;
  unwrap(
    canOrganiseSecretSanta(
      await quotaAccountOf(db, account),
      await isSwitchOn(db, 'new_secret_santas'),
    ),
  );
  // Nothing is made in a year over (ticket 108); its date to come opens
  // again a year dated in the past by mistake.
  await requireOpenYearNumber(db, group, body.year, body.eventDate);
  const existing = await listEditions(db, group.id);
  const previous = previousEdition(existing, body.year);
  const previousIds = previous
    ? (
        await db
          .select({ personId: participations.personId })
          .from(participations)
          .where(eq(participations.secretSantaId, previous.id))
      ).map((r) => r.personId)
    : null;
  const people = (await listPeople(db, group.id)).filter(
    (p) => p.active && (previousIds === null || previousIds.includes(p.id)),
  );
  unwrap(checkParticipantCount(people.length));
  // The game needs four participants (ticket 226): refused when asked for
  // with fewer, left off when it only comes from the previous Secret Santa.
  if (
    body.guess &&
    body.guess.mode !== 'none' &&
    !gamePossible(people.length)
  ) {
    throw createError({ statusCode: 409, statusMessage: 'game_needs_four' });
  }
  // « Devine qui » as chosen on the form, or the previous one's.
  const game = body.guess
    ? body.guess.mode === 'none'
      ? { guessMode: 'none' as const, guessEndsAt: null, guessTimeZone: null }
      : {
          guessMode: body.guess.mode,
          guessEndsAt: body.guess.endsAt,
          guessTimeZone: body.guess.timeZone,
        }
    : gamePossible(people.length)
      ? carriedGame(previous, body.eventDate)
      : GAME_OFF;
  const createdAt = nowIso();
  const { edition, count: taking } = await createSecretSanta(db, {
    partyId: group.id,
    yearId: await yearIdFor(db, group.id, body.year, createdAt),
    year: body.year,
    label: body.label,
    // Its own rules, copied from the previous Secret Santa of the party,
    // or the party's for a first one (docs/spec/v3/secret-santa.md, « Ses
    // réglages »). The day of the party belongs to it (README 22.9), and so
    // do what the form gave.
    rules: unwrap(
      mergeRules(previous?.rules ?? group.rules, {
        eventDate: body.eventDate,
        ...(body.budget === undefined ? {} : { budget: body.budget }),
        ...(body.guardianMessage === undefined
          ? {}
          : { guardianMessage: body.guardianMessage }),
        ...(body.messageNote === undefined
          ? {}
          : { messageNote: body.messageNote }),
        ...(input.extraRules ?? {}),
      }),
    ),
    game,
    guessAutoReminder: previous?.guessAutoReminder ?? true,
    personIds: people.map((p) => p.id),
    dataKey,
    createdAt,
  });
  await recordEvent(db, {
    type: 'edition_created',
    groupId: group.id,
    editionId: edition.id,
    actor,
    meta: { label: edition.label, participants: taking },
  });
  return { edition, count: taking };
};

/**
 * Changes a Secret Santa's name, its rules and the day of its event.
 * @param db - The database.
 * @param input - The event, the Secret Santa, what changes, who acts.
 * @param input.group - The event.
 * @param input.edition - The Secret Santa.
 * @param input.body - What changes (already read by `editionPatchSchema`).
 * @param input.actor - The role written in the journal.
 * @returns The Secret Santa as saved.
 */
export const patchSantaFor = async (
  db: Db,
  input: {
    group: PartyRow;
    edition: Edition;
    body: z.infer<typeof editionPatchSchema>;
    actor: AdminRole;
  },
): Promise<Edition> => {
  const { group, edition, actor } = input;
  const { eventDate, rulesOverride, ...body } = input.body;
  // A new date to come opens again a year dated in the past by mistake.
  await requireOpenYear(db, group.id, edition.yearId, eventDate);
  if (edition.status === 'closed') {
    throw createError({ statusCode: 409, statusMessage: 'edition_closed' });
  }
  // The screen sends the edition's rules with one changed, and the day of
  // the party on its own: both go into the Secret Santa's rules.
  const rulesChanged = rulesOverride !== undefined || eventDate !== undefined;
  const before = unwrap(mergeRules(edition.rules));
  const after = unwrap(
    mergeRules(edition.rules, {
      ...((rulesOverride ?? {}) as object),
      ...(eventDate === undefined ? {} : { eventDate }),
    }),
  );
  const patch = rulesChanged ? { ...body, rules: after } : body;
  // « Devine qui » (README 22.17): the end of the guesses follows the
  // party, at the same time of day.
  const guessEndsAt =
    edition.guessEndsAt && before.eventDate && after.eventDate
      ? moveGuessEnd(edition.guessEndsAt, before.eventDate, after.eventDate)
      : edition.guessEndsAt;
  await db
    .update(secretSantas)
    .set({ ...patch, guessEndsAt })
    .where(eq(secretSantas.id, edition.id));
  if (rulesChanged) {
    await recordEvent(db, {
      type: 'rules_changed',
      groupId: group.id,
      editionId: edition.id,
      actor,
    });
  }
  return { ...edition, ...patch };
};

/**
 * Makes a member of the event take part in a Secret Santa being prepared.
 * @param db - The database.
 * @param input - The event, the Secret Santa, the person, who acts, the key.
 * @param input.group - The event.
 * @param input.edition - The Secret Santa.
 * @param input.person - The member of the event (active).
 * @param input.person.id - Its id.
 * @param input.actor - The role written in the journal.
 * @param input.dataKey - The key of the personal links.
 * @returns The id of the participation.
 */
export const takePartFor = async (
  db: Db,
  input: {
    group: PartyRow;
    edition: SecretSantaRow;
    person: { id: string };
    actor: AdminRole;
    dataKey: CryptoKey;
  },
): Promise<string> => {
  const { group, edition, person, actor, dataKey } = input;
  if (!canEditParticipants(edition.status)) {
    throw createError({
      statusCode: 409,
      statusMessage: 'participants_locked',
    });
  }
  const [existing] = await db
    .select({ id: participations.id })
    .from(participations)
    .where(
      and(
        eq(participations.secretSantaId, edition.id),
        eq(participations.personId, person.id),
      ),
    )
    .limit(1);
  if (existing) {
    throw createError({
      statusCode: 409,
      statusMessage: 'already_participating',
    });
  }
  const [size] = await db
    .select({ n: count() })
    .from(participations)
    .where(eq(participations.secretSantaId, edition.id));
  unwrap(checkParticipantCount((size?.n ?? 0) + 1));
  const row = await newParticipation(
    { secretSantaId: edition.id, personId: person.id, joinedBy: 'organiser' },
    dataKey,
  );
  await db.batch([
    db.insert(participations).values(row),
    // One more way in: by this Secret Santa (ticket 117).
    recordEntry(db, {
      partyId: group.id,
      personId: person.id,
      via: { secretSantaId: edition.id },
      now: nowIso(),
    }),
  ]);
  await recordEvent(db, {
    type: 'participant_added',
    groupId: group.id,
    editionId: edition.id,
    personId: person.id,
    actor,
  });
  return row.id;
};

/**
 * Takes a participation out of a Secret Santa being prepared. The person
 * stays a member of the event.
 * @param db - The database.
 * @param input - The event, the Secret Santa, the participation, who acts.
 * @param input.group - The event.
 * @param input.edition - The Secret Santa.
 * @param input.participation - The participation to remove.
 * @param input.participation.id - Its id.
 * @param input.participation.personId - The person.
 * @param input.actor - The role written in the journal.
 */
export const dropParticipationFor = async (
  db: Db,
  input: {
    group: PartyRow;
    edition: SecretSantaRow;
    participation: { id: string; personId: string };
    actor: AdminRole;
  },
): Promise<void> => {
  const { group, edition, participation, actor } = input;
  if (!canEditParticipants(edition.status)) {
    throw createError({
      statusCode: 409,
      statusMessage: 'participants_locked',
    });
  }
  await db.batch([
    ...deleteHintsOf(db, [participation.id]),
    // Their answer to a draw made elsewhere goes with them; one naming
    // them stays, and counts for nothing while they are out (README 22.12).
    deleteAnswersOfParticipations(db, [participation.id]),
    db.delete(participations).where(eq(participations.id, participation.id)),
  ]);
  await recordEvent(db, {
    type: 'participant_removed',
    groupId: group.id,
    editionId: edition.id,
    personId: participation.personId,
    actor,
  });
  // Under four participants the game is off again (ticket 226).
  if (
    edition.guessMode !== 'none' &&
    !gamePossible((await listParticipants(db, edition.id)).length)
  ) {
    await db
      .update(secretSantas)
      .set({ ...GAME_OFF, guessEnabledAt: null })
      .where(eq(secretSantas.id, edition.id));
  }
};

/**
 * « Devine qui » of a Secret Santa still being prepared: the mode, and the
 * end of the guesses on the day of the party. Before the draw there is no
 * guess to keep or to lose. (Once drawn, the application's own route
 * handles the guesses; the tools of an AI only prepare.)
 * @param db - The database.
 * @param input - The event, the Secret Santa, the mode and its end, who acts.
 * @param input.group - The event.
 * @param input.edition - The Secret Santa, not drawn.
 * @param input.mode - `none`, `santa` (« Qui m'offre ? ») or `all`.
 * @param input.endsAt - The end of the guesses (ISO), for a mode other than `none`.
 * @param input.timeZone - Where that end is read.
 * @param input.actor - The role written in the journal.
 */
export const setGuessFor = async (
  db: Db,
  input: {
    group: PartyRow;
    edition: Edition;
    mode: 'none' | 'santa' | 'all';
    endsAt: string | null;
    timeZone: string | null;
    actor: AdminRole;
  },
): Promise<void> => {
  const { group, edition, mode, actor } = input;
  // Not with fewer than four participants (ticket 226).
  if (
    mode !== 'none' &&
    !gamePossible((await listParticipants(db, edition.id)).length)
  ) {
    throw createError({ statusCode: 409, statusMessage: 'game_needs_four' });
  }
  const now = nowIso();
  await db
    .update(secretSantas)
    .set({
      guessMode: mode,
      guessEndsAt: mode === 'none' ? null : input.endsAt,
      guessTimeZone: mode === 'none' ? null : input.timeZone,
      ...(edition.guessMode === 'none' && mode !== 'none'
        ? { guessEnabledAt: now }
        : mode === 'none'
          ? { guessEnabledAt: null }
          : {}),
    })
    .where(eq(secretSantas.id, edition.id));
  if (edition.guessMode === 'none' && mode !== 'none') {
    await recordEvent(db, {
      type: 'guesses_enabled',
      groupId: group.id,
      editionId: edition.id,
      actor,
    });
  }
};
