import { z } from 'zod';
import { and, asc, desc, eq, exists, inArray, or, sql } from 'drizzle-orm';
import type { Db } from '#server/database/client';
import {
  familyMembers,
  giftClaims,
  giftListIdeas,
  giftListParties,
  giftListPeople,
  giftLists,
  parties,
  partyOrganisers,
  partyYears,
  participations,
  persons,
  secretSantas,
  type AccountRow,
  type AssistantRow,
  type GiftListRow,
} from '#server/database/schema';
import {
  claimsOfLists,
  leaveClaim,
  recordVisit,
} from '#server/database/claims';
import {
  familyOf,
  claimedIdeas,
  findHolding,
  findIdea,
  findList,
  findMember,
  holdersOfLists,
  listsHeldBy,
  peopleOfLists,
} from '#server/database/lists';
import {
  memberWhereShared,
  sharedEventsOf,
} from '#server/database/listSharing';
import { listStage } from '#server/utils/listSharing';
import { findEdition, listEditions } from '#server/database/editions';
import { createParty } from '#server/database/parties';
import { findPerson } from '#server/database/people';
import { findPersonByGroupEmail } from '#server/database/invite';
import { tellTicked } from '#server/database/newsEvents';
import { tickIdea } from '#server/http/claims';
import { changeIdeaFor, createIdeaFor, dropIdeaFor } from '#server/http/ideas';
import { holderView, visitorDocument } from '#server/http/lists';
import { addToSanta } from '#server/http/entries';
import { refuseWhileSignupsPaused } from '#server/http/pauses';
import {
  createSantaFor,
  dropParticipationFor,
  patchSantaFor,
  setGuessFor,
  takePartFor,
} from '#server/http/santaOps';
import { unwrap } from '#server/http/errors';
import { ticksAnonymous } from '#server/http/anonymous';
import {
  clip,
  reasonOf,
  type CallWhat,
  type Refusal,
  type ToolName,
  stateOfIdea,
} from '#server/utils/assistant';
import {
  IDEA_TEXT_MAX,
  LIST_TITLE_MAX,
  MEMBER_FIELD_MAX,
  MEMBER_NAME_MAX,
  ageOn,
} from '#server/utils/lists';
import { HINT_TEXT_MAX } from '#shared/utils/hints';
import {
  PARTY_CATEGORIES,
  CATEGORY_DEFAULTS,
  type PartyCategory,
} from '#shared/utils/categories';
import { instantOf } from '#shared/utils/dates';
import { translateKey, localeOf } from '#shared/i18n';
import {
  newSecretSantaDate,
  newSecretSantaYear,
} from '#shared/utils/newSecretSanta';
import { isoAfter } from '#server/utils/accounts';
import {
  canEditParticipants,
  editionInputSchema,
} from '#server/utils/editions';
import { mergeRules } from '#server/utils/rules';
import { canUseEmail, emailSchema, nameSchema } from '#server/utils/people';
import { isoDaySchema, partyNameSchema } from '#server/utils/parties';
import type { RulesPatch } from '#server/utils/rules';

// The tools of the assistant (ticket 133), one by one as
// docs/spec/v3/assistant.md lists them, and no other. Each goes through
// the access rules and the writing functions of the application: no rule
// is written again here. No reply carries a result of a draw, nor whether
// a list can only be opened because its author was drawn.

/** What a tool call runs with. */
export type Ctx = {
  db: Db;
  account: AccountRow;
  assistant: AssistantRow;
  dataKey: CryptoKey;
  now: string;
};

/** A refusal of the assistant's own, with a sentence when it helps. */
export type Refusing = Error & { refusal: { code: Refusal; reason?: string } };

/**
 * A refusal to throw: the dispatcher turns it into the reply of the tool.
 * @param code - The code.
 * @param reason - A sentence, without a first name.
 * @returns The error to throw.
 */
export const refuse = (code: Refusal, reason?: string): Refusing =>
  Object.assign(new Error(code), { refusal: { code, reason } });

/**
 * Whether an error is a refusal of the assistant's own.
 * @param error - What was thrown.
 * @returns True for one made by `refuse`.
 */
export const isRefusal = (error: unknown): error is Refusing =>
  error instanceof Error && 'refusal' in error;

/** What a tool gives back, and what it did in a sentence. */
export type Outcome = { data: unknown; what: CallWhat };

type Tool<S extends z.ZodType> = {
  description: string;
  input: S;
  run: (ctx: Ctx, args: z.infer<S>) => Promise<Outcome>;
};
const tool = <S extends z.ZodType>(spec: Tool<S>) => spec;

const id = z.string().min(1).max(64);

// What an identifier is and where it comes from, said once for the AI that
// reads the schema (ticket 183). Fixed English texts.
const LIST_ID = id.describe(
  'Id of the list, from list_my_lists (or list_lists_shared_with_me to read one of someone else).',
);
const LINE_ID = id.describe(
  'Id of the line (an idea or a title) of the list, from get_list.',
);
const SANTA_ID = id.describe(
  'Id of the Secret Santa, from list_my_events (it must not be drawn yet).',
);
const MEMBER_ID = id.describe(
  'Id of a member of the event, from list_my_events.',
);
const IDEA_ID = id.describe('Id of the idea, from get_list.');
// Described last: a description set before `.nullable()` or `.optional()`
// does not reach the schema the AI reads.
const LINK = z
  .url({ protocol: /^https?$/ })
  .max(2000)
  .nullable()
  .optional()
  .describe('An http or https link, up to 2000 characters; null clears it.');
const STARS = z
  .number()
  .int()
  .min(0)
  .max(3)
  .optional()
  .describe('How much it is wanted, from 0 to 3 stars.');
const SHORT = 80;

const todayOf = (ctx: Ctx) => ctx.now.slice(0, 10);

/**
 * A list the account may open by its id: one it holds, or one shared with
 * all the members of an event it is a member of. Never one opened only
 * because its author was drawn: that one is the same as no list at all.
 * @param ctx - The call.
 * @param listId - The list.
 * @returns The list and what I am to it.
 */
const openList = async (
  ctx: Ctx,
  listId: string,
): Promise<{ list: GiftListRow; role: 'holder' | 'member' }> => {
  const held = await findHolding(ctx.db, ctx.account.id, listId);
  if (held) return { list: held.list, role: 'holder' };
  const list = await findList(ctx.db, listId);
  if (
    list &&
    (await memberWhereShared(ctx.db, list.id, {
      id: ctx.account.id,
      email: ctx.account.email,
    }))
  ) {
    return { list, role: 'member' };
  }
  throw refuse('not_found');
};

/** A list I hold: for what writes. */
const heldList = async (ctx: Ctx, listId: string): Promise<GiftListRow> => {
  const held = await findHolding(ctx.db, ctx.account.id, listId);
  if (!held) throw refuse('not_found');
  return held.list;
};

const lineOf = (idea: {
  id: string;
  text: string;
  url: string | null;
  stars: number;
  title: boolean;
}) => ({
  id: idea.id,
  kind: idea.title ? ('title' as const) : ('idea' as const),
  text: clip(idea.text, IDEA_TEXT_MAX),
  link: clip(idea.url, 2000),
  stars: idea.stars,
});

const first = <T>(rows: T[]): T | undefined => rows[0];

/** Where the end of "Guess the Giver" is read, when an AI sets it: the app's own. */
const GAME_ZONE = 'Europe/Paris';

/**
 * An event the account organises (never the pseudo-event of a list), or
 * the same answer as no event at all.
 * @param ctx - The call.
 * @param eventId - The event.
 * @returns The event.
 */
const organisedEvent = async (ctx: Ctx, eventId: string) => {
  const [row] = await ctx.db
    .select({ party: parties })
    .from(parties)
    .innerJoin(
      partyOrganisers,
      and(
        eq(partyOrganisers.partyId, parties.id),
        eq(partyOrganisers.accountId, ctx.account.id),
      ),
    )
    .where(and(eq(parties.id, eventId), eq(parties.fromList, false)));
  if (!row) throw refuse('not_found');
  return row.party;
};

/**
 * A Secret Santa of an event the account organises, not drawn yet: before
 * the draw only, an AI prepares and the person launches.
 * @param ctx - The call.
 * @param santaId - The Secret Santa.
 * @returns Its event and the Secret Santa.
 */
const preparedSanta = async (ctx: Ctx, santaId: string) => {
  const [row] = await ctx.db
    .select({ partyId: secretSantas.partyId })
    .from(secretSantas)
    .where(eq(secretSantas.id, santaId));
  if (!row) throw refuse('not_found');
  const group = await organisedEvent(ctx, row.partyId);
  const edition = await findEdition(ctx.db, group.id, santaId);
  if (!edition) throw refuse('not_found');
  if (!canEditParticipants(edition.status)) {
    throw refuse('refused', reasonOf('participants_locked'));
  }
  return { group, edition };
};

/** What the tools of « Organiser » act as in the journal: an organiser. */
const ORGANISER = 'guardian' as const;

/**
 * "Guess the Giver" as an AI says it, with the end of the guesses on the day
 * of the party, as the form of the application sets it.
 * @param mode - `none`, `who_gives_me` or `all_pairs`.
 * @param date - The day of the party (ISO).
 * @returns The mode, its end and its zone.
 */
const guessOf = (mode: 'none' | 'who_gives_me' | 'all_pairs', date: string) =>
  mode === 'none'
    ? ({ mode: 'none' } as const)
    : {
        mode: mode === 'all_pairs' ? ('all' as const) : ('santa' as const),
        endsAt: instantOf(date, '18:00', GAME_ZONE),
        timeZone: GAME_ZONE,
      };

const santaFields = {
  name: editionInputSchema.shape.label
    .optional()
    .describe('The name of the Secret Santa, e.g. "Noël 2027".'),
  date: editionInputSchema.shape.eventDate
    .optional()
    .describe('The day of the exchange, YYYY-MM-DD.'),
  budget: editionInputSchema.shape.budget.describe(
    'The budget per gift, as a number; null for none.',
  ),
  note: editionInputSchema.shape.guardianMessage.describe(
    'A word for the participants, shown in their envelope; null for none.',
  ),
  guessWho: z
    .enum(['none', 'who_gives_me', 'all_pairs'])
    .optional()
    .describe(
      'The guessing game, named after its action (formerly "Devine qui"): "none", "who_gives_me" ("Who’s my Santa?": each guesses who gives to them) or "all_pairs" ("Who gives to whom?": everyone guesses every pair). Needs at least four participants.',
    ),
  avoidSame: z
    .boolean()
    .optional()
    .describe('True to avoid giving to the same person as in earlier years.'),
};

/**
 * Creates an event the account organises, with the checks of « Pour quelle
 * occasion ? »: not while sign-ups are paused, never in the past (a day of
 * margin for the time zones).
 * @param ctx - The call.
 * @param event - Its name, category and day.
 * @returns The event.
 */
const createEventFor = async (
  ctx: Ctx,
  event: { name: string; category: PartyCategory; date: string },
) => {
  await refuseWhileSignupsPaused(ctx.db, ctx.account.isSuperAdmin);
  if (event.date < isoAfter(ctx.now, -24 * 60 * 60 * 1000).slice(0, 10)) {
    throw refuse('refused', reasonOf('date_past'));
  }
  const slug = await createParty(
    ctx.db,
    ctx.account,
    {
      category: event.category,
      name: event.name,
      date: event.date,
      recurring: CATEGORY_DEFAULTS[event.category].recurring ?? false,
    },
    ctx.now,
  );
  const [party] = await ctx.db
    .select()
    .from(parties)
    .where(eq(parties.slug, slug));
  if (!party) throw refuse('not_found');
  return party;
};

/**
 * The event a Secret Santa made without one comes with: named like the
 * Secret Santa (or after its category and year), on its day.
 * @param ctx - The call.
 * @param args - The name, day and category given.
 * @returns The event.
 */
const newEventForSanta = (
  ctx: Ctx,
  args: { name?: string; date?: string; category?: PartyCategory },
) => {
  if (!args.date) {
    throw refuse(
      'refused',
      'No event given: give the day of the event in date.',
    );
  }
  const category = args.category ?? 'christmas';
  return createEventFor(ctx, {
    name:
      args.name ??
      `${translateKey(localeOf(ctx.account.language), `party.category.${category}`)} ${args.date.slice(0, 4)}`,
    category,
    date: args.date,
  });
};

/** The last year of an event: its number and its date. */
const lastYearOf = async (ctx: Ctx, partyId: string) => {
  const [row] = await ctx.db
    .select({ year: partyYears.year, date: partyYears.date })
    .from(partyYears)
    .where(eq(partyYears.partyId, partyId))
    .orderBy(desc(partyYears.year))
    .limit(1);
  return row ?? null;
};

export const TOOL_SPECS = {
  whoami: tool({
    description:
      'The first name and language of the account, and the permissions the assistant was given.',
    input: z.object({}),
    run: async ({ account, assistant }) => ({
      data: {
        firstName: clip(account.firstName, MEMBER_NAME_MAX),
        language: account.language,
        permissions: [
          'read',
          ...(assistant.canWrite ? ['write'] : []),
          ...(assistant.canClaim ? ['claim'] : []),
          ...(assistant.canOrganize ? ['organize'] : []),
        ],
      },
      what: { key: 'read', tool: 'whoami' },
    }),
  }),

  list_my_lists: tool({
    description:
      'The gift lists the account holds, of this year and before: id, title, date, who sees each (draft: nobody yet, members: the members of the events listed, link: anyone with the link), and its people (id, first name).',
    input: z.object({}),
    run: async (ctx) => {
      const held = await listsHeldBy(ctx.db, ctx.account.id);
      // Only who is on each list; read for this account all the same.
      const people = await peopleOfLists(
        ctx.db,
        held.map((list) => list.id),
        { accountId: ctx.account.id },
      );
      const events = await Promise.all(
        held.map((list) => sharedEventsOf(ctx.db, list.id)),
      );
      return {
        data: {
          lists: held.map((list, at) => ({
            id: list.id,
            title: clip(list.title, LIST_TITLE_MAX),
            date: list.eventDate,
            sharing: {
              state: listStage({
                isPublic: list.sharedAt !== null,
                parties: (events[at] ?? []).length,
              }),
              events: (events[at] ?? []).map((event) => ({
                id: event.id,
                name: clip(event.name, LIST_TITLE_MAX),
              })),
            },
            people: (people.get(list.id) ?? [])
              .filter((person) => !person.member.placeholder)
              .map((person) => ({
                id: person.id,
                firstName: clip(person.member.firstName, MEMBER_NAME_MAX),
              })),
          })),
        },
        what: { key: 'read', tool: 'list_my_lists' },
      };
    },
  }),

  list_lists_shared_with_me: tool({
    description:
      'The lists of other people the account may open through an event it is a member of: id, title, the event, the first name of who holds it.',
    input: z.object({}),
    run: async (ctx) => {
      const { db, account } = ctx;
      const memberOf = db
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
      const rows = await db
        .select({
          list: giftLists,
          eventId: parties.id,
          eventName: parties.name,
        })
        .from(giftListParties)
        .innerJoin(giftLists, eq(giftLists.id, giftListParties.listId))
        .innerJoin(parties, eq(parties.id, giftListParties.partyId))
        .where(
          and(
            eq(parties.fromList, false),
            or(exists(memberOf), exists(organiser)),
          ),
        )
        .orderBy(asc(parties.name), desc(giftLists.createdAt));
      const holders = await holdersOfLists(db, [
        ...new Set(rows.map((row) => row.list.id)),
      ]);
      const mine = new Set(
        (await listsHeldBy(db, account.id)).map((list) => list.id),
      );
      return {
        data: {
          lists: rows
            .filter((row) => !mine.has(row.list.id))
            .map((row) => {
              const holder = first(holders.get(row.list.id) ?? []);
              return {
                id: row.list.id,
                title: clip(row.list.title, LIST_TITLE_MAX),
                event: {
                  id: row.eventId,
                  name: clip(row.eventName, LIST_TITLE_MAX),
                },
                heldBy: holder
                  ? clip(holderView(holder, account.id).name, MEMBER_NAME_MAX)
                  : '',
              };
            }),
        },
        what: { key: 'read', tool: 'list_lists_shared_with_me' },
      };
    },
  }),

  get_list: tool({
    description:
      "One list in full: title, word, date; its people with their profile (first name, age, sizes, tastes); their lines in order, titles and ideas (id, text, link, stars), and the state of each idea: free, taken, open_group or mine. No state on the part that is the account's own.",
    input: z.object({ listId: LIST_ID }),
    run: async (ctx, { listId }) => {
      const { list } = await openList(ctx, listId);
      const doc = await visitorDocument(ctx.db, list, ctx.account.id);
      const note = doc.list.note;
      return {
        data: {
          list: {
            id: list.id,
            title: clip(list.title, LIST_TITLE_MAX),
            word: note.kind === 'text' ? clip(note.text, 500) : null,
            date: list.eventDate,
          },
          people: doc.people.map((person) => {
            const own = person.member.isSelf;
            const ideas = new Map(person.ideas.map((idea) => [idea.id, idea]));
            return {
              id: person.id,
              firstName: clip(person.member.firstName, MEMBER_NAME_MAX),
              mine: own,
              age: person.member.age,
              clothingSize: clip(person.member.clothingSize, MEMBER_FIELD_MAX),
              shoeSize: clip(person.member.shoeSize, MEMBER_FIELD_MAX),
              tastes: {
                lately: clip(person.member.texts.lately ?? null, HINT_TEXT_MAX),
                wouldHelp: clip(
                  person.member.texts.wouldHelp ?? null,
                  HINT_TEXT_MAX,
                ),
                avoid: clip(person.member.texts.avoid ?? null, HINT_TEXT_MAX),
              },
              lines: person.lines.flatMap((lineId) => {
                const idea = ideas.get(lineId);
                return idea
                  ? [
                      {
                        ...lineOf(idea),
                        state: stateOfIdea(idea.view, own, idea.title),
                      },
                    ]
                  : [];
              }),
            };
          }),
        },
        what: { key: 'read', tool: 'get_list', list: list.title },
      };
    },
  }),

  list_my_people: tool({
    description:
      'The people of the account\'s own family: id, first name, age, sizes, and what is written for "right now", "would help" and "avoid or already has".',
    input: z.object({}),
    run: async (ctx) => {
      const family = await familyOf(ctx.db, ctx.account.id);
      return {
        data: {
          people: family.map((member) => ({
            id: member.id,
            firstName: clip(member.firstName, MEMBER_NAME_MAX),
            self: member.isSelf,
            age: member.birthDate
              ? ageOn(member.birthDate, todayOf(ctx))
              : null,
            clothingSize: clip(member.clothingSize, MEMBER_FIELD_MAX),
            shoeSize: clip(member.shoeSize, MEMBER_FIELD_MAX),
            lately: clip(member.texts.lately ?? null, HINT_TEXT_MAX),
            wouldHelp: clip(member.texts.wouldHelp ?? null, HINT_TEXT_MAX),
            avoid: clip(member.texts.avoid ?? null, HINT_TEXT_MAX),
          })),
        },
        what: { key: 'read', tool: 'list_my_people' },
      };
    },
  }),

  list_my_events: tool({
    description:
      'The events the account is in: id, name, category, date, the first names of the members, whether it organises it; their Secret Santas (name, year, budget, drawn or not) and, for an organiser, how many take part and how many opened their envelope, with the id and first name of each member and of each participant (the ids add_participants and remove_participant take). Never an address, never a result.',
    input: z.object({}),
    run: async (ctx) => {
      const { db, account } = ctx;
      const [asMember, asOrganiser] = await Promise.all([
        db
          .select({ id: persons.partyId })
          .from(persons)
          .where(
            and(eq(persons.email, account.email), eq(persons.active, true)),
          ),
        db
          .select({ id: partyOrganisers.partyId })
          .from(partyOrganisers)
          .where(eq(partyOrganisers.accountId, account.id)),
      ]);
      const organised = new Set(asOrganiser.map((row) => row.id));
      const ids = [...new Set([...asMember, ...asOrganiser].map((r) => r.id))];
      const rows = ids.length
        ? await db
            .select()
            .from(parties)
            .where(and(inArray(parties.id, ids), eq(parties.fromList, false)))
            .orderBy(asc(parties.name))
        : [];
      const events = await Promise.all(
        rows.map(async (party) => {
          const [members, years, santas] = await Promise.all([
            db
              .select({ id: persons.id, firstName: persons.firstName })
              .from(persons)
              .where(
                and(eq(persons.partyId, party.id), eq(persons.active, true)),
              )
              .orderBy(asc(persons.firstName)),
            db
              .select({ date: partyYears.date })
              .from(partyYears)
              .where(eq(partyYears.partyId, party.id))
              .orderBy(desc(partyYears.year))
              .limit(1),
            listEditions(db, party.id),
          ]);
          const organises = organised.has(party.id);
          // Who takes part in each Secret Santa, for an organiser: the ids
          // `add_participants` and `remove_participant` take. First names
          // only, never an address.
          const takingPart = organises
            ? await db
                .select({
                  santaId: participations.secretSantaId,
                  id: persons.id,
                  firstName: persons.firstName,
                })
                .from(participations)
                .innerJoin(persons, eq(persons.id, participations.personId))
                .innerJoin(
                  secretSantas,
                  eq(secretSantas.id, participations.secretSantaId),
                )
                .where(eq(secretSantas.partyId, party.id))
                .orderBy(asc(persons.firstName))
            : [];
          const progress = organises
            ? await db
                .select({
                  santaId: participations.secretSantaId,
                  taking: sql<number>`count(*)`,
                  opened: sql<number>`sum(case when ${participations.viewCount} > 0 then 1 else 0 end)`,
                })
                .from(participations)
                .innerJoin(
                  secretSantas,
                  eq(secretSantas.id, participations.secretSantaId),
                )
                .where(eq(secretSantas.partyId, party.id))
                .groupBy(participations.secretSantaId)
            : [];
          return {
            id: party.id,
            name: clip(party.name, LIST_TITLE_MAX),
            category: party.category,
            date: years[0]?.date ?? null,
            members: members.map((m) => clip(m.firstName, MEMBER_NAME_MAX)),
            ...(organises
              ? {
                  people: members.map((m) => ({
                    id: m.id,
                    firstName: clip(m.firstName, MEMBER_NAME_MAX),
                  })),
                }
              : {}),
            organises,
            secretSantas: santas.map((santa) => {
              const rules = (santa.rules ?? {}) as { budget?: unknown };
              const count = progress.find((p) => p.santaId === santa.id);
              return {
                id: santa.id,
                name: clip(santa.label, LIST_TITLE_MAX),
                year: santa.year,
                budget:
                  typeof rules.budget === 'string'
                    ? clip(rules.budget, 200)
                    : null,
                drawn: santa.drawnAt !== null,
                ...(organises
                  ? {
                      participants: Number(count?.taking ?? 0),
                      opened: Number(count?.opened ?? 0),
                      takingPart: takingPart
                        .filter((row) => row.santaId === santa.id)
                        .map((row) => ({
                          id: row.id,
                          firstName: clip(row.firstName, MEMBER_NAME_MAX),
                        })),
                    }
                  : {}),
              };
            }),
          };
        }),
      );
      return {
        data: { events },
        what: { key: 'read', tool: 'list_my_events' },
      };
    },
  }),

  list_my_claims: tool({
    description:
      'What the account ticked as a gift it gives: the list, the person, the idea.',
    input: z.object({}),
    run: async (ctx) => {
      const { db, account } = ctx;
      const rows = await db
        .select({
          listId: giftClaims.listId,
          listTitle: giftLists.title,
          ideaId: giftListIdeas.id,
          idea: giftListIdeas.text,
          person: familyMembers.firstName,
        })
        .from(giftClaims)
        .innerJoin(giftListIdeas, eq(giftListIdeas.id, giftClaims.ideaId))
        .innerJoin(giftLists, eq(giftLists.id, giftClaims.listId))
        .innerJoin(
          giftListPeople,
          eq(giftListPeople.id, giftListIdeas.listPersonId),
        )
        .innerJoin(familyMembers, eq(familyMembers.id, giftListPeople.memberId))
        .where(eq(giftClaims.accountId, account.id))
        .orderBy(desc(giftClaims.createdAt));
      // A list that only the draw opens to me is left out, ticks
      // included: its presence would say who I drew.
      const openable = new Map<string, boolean>();
      for (const listId of new Set(rows.map((row) => row.listId))) {
        openable.set(
          listId,
          await openList(ctx, listId).then(
            () => true,
            () => false,
          ),
        );
      }
      return {
        data: {
          claims: rows
            .filter((row) => openable.get(row.listId))
            .map((row) => ({
              listId: row.listId,
              list: clip(row.listTitle, LIST_TITLE_MAX),
              person: clip(row.person, MEMBER_NAME_MAX),
              ideaId: row.ideaId,
              idea: clip(row.idea, IDEA_TEXT_MAX),
            })),
        },
        what: { key: 'read', tool: 'list_my_claims' },
      };
    },
  }),

  add_line: tool({
    description:
      'Adds an idea (with an optional link and 0 to 3 stars for how much it is wanted) or a title to a person of a list the account holds, after a given line or at the end.',
    input: z.object({
      listId: LIST_ID,
      personId: id.describe(
        'Id of the person of the list the line is for, from get_list or list_my_lists.',
      ),
      kind: z
        .enum(['idea', 'title'])
        .default('idea')
        .describe(
          '"idea" is a gift idea; "title" sorts the ideas under it. Defaults to "idea".',
        ),
      text: z
        .string()
        .trim()
        .max(IDEA_TEXT_MAX)
        .describe(`The text of the line, up to ${IDEA_TEXT_MAX} characters.`),
      link: LINK,
      stars: STARS,
      after: id
        .nullable()
        .optional()
        .describe(
          'Id of the line to put it after. Leave out, or null, to put it at the end.',
        ),
    }),
    run: async (ctx, args) => {
      const list = await heldList(ctx, args.listId);
      const ideaId = await createIdeaFor(
        ctx.db,
        list,
        () => true,
        ctx.account.id,
        {
          listPersonId: args.personId,
          text: args.text,
          url: args.kind === 'title' ? null : (args.link ?? null),
          after: args.after ?? null,
        },
        ctx.dataKey,
      );
      if (args.kind === 'title') {
        const row = await findIdea(ctx.db, list.id, ideaId);
        if (row) await changeIdeaFor(ctx.db, row, { title: true });
      } else if (args.stars) {
        const row = await findIdea(ctx.db, list.id, ideaId);
        if (row) await changeIdeaFor(ctx.db, row, { stars: args.stars });
      }
      return {
        data: { id: ideaId },
        what: {
          key: args.kind === 'title' ? 'addedTitle' : 'added',
          idea: clip(args.text, SHORT),
          list: clip(list.title, SHORT),
        },
      };
    },
  }),

  update_line: tool({
    description:
      'Changes the text, the link and/or the stars (0 to 3) of a line of a list the account holds. Nothing else changes.',
    input: z
      .object({
        listId: LIST_ID,
        lineId: LINE_ID,
        text: z
          .string()
          .trim()
          .max(IDEA_TEXT_MAX)
          .optional()
          .describe(`The new text, up to ${IDEA_TEXT_MAX} characters.`),
        link: LINK,
        stars: STARS,
      })
      .refine(
        (args) =>
          args.text !== undefined ||
          args.link !== undefined ||
          args.stars !== undefined,
        { message: 'text, link or stars is needed' },
      ),
    run: async (ctx, args) => {
      const list = await heldList(ctx, args.listId);
      const idea = await findIdea(ctx.db, list.id, args.lineId);
      if (!idea) throw refuse('not_found');
      await changeIdeaFor(ctx.db, idea, {
        ...(args.text === undefined ? {} : { text: args.text }),
        ...(args.link === undefined ? {} : { url: args.link }),
        ...(args.stars === undefined ? {} : { stars: args.stars }),
      });
      return {
        data: { ok: true },
        what: {
          key: 'changed',
          idea: clip(args.text ?? idea.text, SHORT),
          list: clip(list.title, SHORT),
        },
      };
    },
  }),

  remove_line: tool({
    description:
      'Removes a line of a list the account holds, as the application would. A line somebody gives is refused: remove it in the application, which asks first.',
    input: z.object({ listId: LIST_ID, lineId: LINE_ID }),
    run: async (ctx, args) => {
      const list = await heldList(ctx, args.listId);
      const idea = await findIdea(ctx.db, list.id, args.lineId);
      if (!idea) throw refuse('not_found');
      if ((await claimedIdeas(ctx.db, [idea.id])).size > 0) {
        throw refuse(
          'refused',
          'Someone gives this idea. Remove it in the application, which asks first.',
        );
      }
      await dropIdeaFor(ctx.db, idea);
      return {
        data: { ok: true },
        what: {
          key: 'removed',
          idea: clip(idea.text, SHORT),
          list: clip(list.title, SHORT),
        },
      };
    },
  }),

  update_profile: tool({
    description:
      'Changes what is written for the account or one of its people: "right now", "avoid or already has", and the sizes. Never the name, the birth date, the address or the icon.',
    input: z
      .object({
        personId: id.describe(
          'Id of the person (the account itself or a relative), from list_my_people.',
        ),
        lately: z
          .string()
          .trim()
          .max(HINT_TEXT_MAX)
          .nullable()
          .optional()
          .describe(
            `What is wanted right now, up to ${HINT_TEXT_MAX} characters; null clears it.`,
          ),
        avoid: z
          .string()
          .trim()
          .max(HINT_TEXT_MAX)
          .nullable()
          .optional()
          .describe(
            `What to avoid or what the person already has, up to ${HINT_TEXT_MAX} characters; null clears it.`,
          ),
        clothingSize: z
          .string()
          .trim()
          .max(MEMBER_FIELD_MAX)
          .nullable()
          .optional()
          .describe(
            `The clothing size, up to ${MEMBER_FIELD_MAX} characters; null clears it.`,
          ),
        shoeSize: z
          .string()
          .trim()
          .max(MEMBER_FIELD_MAX)
          .nullable()
          .optional()
          .describe(
            `The shoe size, up to ${MEMBER_FIELD_MAX} characters; null clears it.`,
          ),
      })
      .refine(
        (args) =>
          [args.lately, args.avoid, args.clothingSize, args.shoeSize].some(
            (value) => value !== undefined,
          ),
        { message: 'a field is needed' },
      ),
    run: async (ctx, args) => {
      const row = await findMember(ctx.db, ctx.account.id, args.personId);
      if (!row) throw refuse('not_found');
      const texts = {
        ...row.texts,
        ...(args.lately === undefined ? {} : { lately: args.lately || null }),
        ...(args.avoid === undefined ? {} : { avoid: args.avoid || null }),
      };
      await ctx.db
        .update(familyMembers)
        .set({
          ...(args.lately === undefined && args.avoid === undefined
            ? {}
            : { texts }),
          ...(args.clothingSize === undefined
            ? {}
            : { clothingSize: args.clothingSize || null }),
          ...(args.shoeSize === undefined
            ? {}
            : { shoeSize: args.shoeSize || null }),
        })
        .where(eq(familyMembers.id, row.id));
      return {
        data: { ok: true },
        what: { key: 'profile', name: clip(row.firstName, SHORT) },
      };
    },
  }),

  claim_idea: tool({
    description:
      "Ticks a free idea of someone else's part of a list: \"I give this\", in the account's own name. Never an idea of the account's own part, a taken one, or a gift given by several.",
    input: z.object({ ideaId: IDEA_ID }),
    run: async (ctx, { ideaId }) => {
      const { db, account } = ctx;
      const [found] = await db
        .select({ idea: giftListIdeas, member: familyMembers })
        .from(giftListIdeas)
        .innerJoin(
          giftListPeople,
          eq(giftListPeople.id, giftListIdeas.listPersonId),
        )
        .innerJoin(familyMembers, eq(familyMembers.id, giftListPeople.memberId))
        .where(eq(giftListIdeas.id, ideaId));
      if (!found) throw refuse('not_found');
      const { list, role } = await openList(ctx, found.idea.listId);
      const own =
        (found.member.isSelf
          ? found.member.accountId
          : found.member.linkedAccountId) === account.id;
      if (own) {
        throw refuse('refused', "This is the account's own part.");
      }
      if (found.idea.isTitle) {
        throw refuse('refused', 'A title is never ticked.');
      }
      const claims = (await claimsOfLists(db, [list.id])).filter(
        (claim) => claim.ideaId === ideaId,
      );
      if (claims.length > 0) {
        throw refuse('refused', 'Someone already gives this idea.');
      }
      // No anonymous tick, and none in my name against my own mode.
      if (await ticksAnonymous(db, list.id, account.id)) {
        throw refuse('refused', 'Your anonymous mode is on for this list.');
      }
      await tickIdea(db, list, account.id, {
        ideaId,
        mode: 'alone',
        anonymous: false,
        note: null,
        anonymousMode: false,
      });
      if (role !== 'holder') {
        await recordVisit(db, list.id, account.id);
        await tellTicked(db, { listId: list.id, by: account.id }, ctx.now);
      }
      return {
        data: { ok: true },
        what: {
          key: 'claimed',
          idea: clip(found.idea.text, SHORT),
          list: clip(list.title, SHORT),
        },
      };
    },
  }),

  unclaim_idea: tool({
    description:
      "Takes off the account's own tick of an idea. Never somebody else's.",
    input: z.object({ ideaId: IDEA_ID }),
    run: async (ctx, { ideaId }) => {
      const { db, account } = ctx;
      const [idea] = await db
        .select()
        .from(giftListIdeas)
        .where(eq(giftListIdeas.id, ideaId));
      if (!idea) throw refuse('not_found');
      const { list } = await openList(ctx, idea.listId);
      const [mine] = await db
        .select({ id: giftClaims.id })
        .from(giftClaims)
        .where(
          and(
            eq(giftClaims.ideaId, ideaId),
            eq(giftClaims.accountId, account.id),
          ),
        );
      if (!mine)
        throw refuse('refused', 'The account does not give this idea.');
      await leaveClaim(db, ideaId, account.id);
      return {
        data: { ok: true },
        what: {
          key: 'unclaimed',
          idea: clip(idea.text, SHORT),
          list: clip(list.title, SHORT),
        },
      };
    },
  }),
  create_event: tool({
    description:
      'Creates an event (a Christmas, a birthday, a wedding, something else) that the account organises, from a name, a category and a day. The account is its only member: nobody is invited and nothing is sent. Use it first, to then prepare a Secret Santa in it.',
    input: z.object({
      name: partyNameSchema.describe('The name of the event, as it will read.'),
      category: z
        .enum(PARTY_CATEGORIES)
        .describe(
          'The kind of event: Christmas, a birthday, a wedding, other.',
        ),
      date: isoDaySchema.describe('The day of the event, YYYY-MM-DD.'),
    }),
    run: async (ctx, args) => {
      const party = await createEventFor(ctx, args);
      return {
        data: {
          eventId: party.id,
          name: clip(args.name, LIST_TITLE_MAX),
          category: args.category,
          date: args.date,
        },
        what: { key: 'eventCreated', event: clip(args.name, SHORT) },
      };
    },
  }),

  create_secret_santa: tool({
    description:
      'Creates a Secret Santa in an event the account organises (or, without eventId, creates the event with it, from date and category), being prepared: what is not given takes the starting value of the form (name from the category and the year, the day of the event, the budget of the previous one). The members of the event, or those of the previous Secret Santa, take part at first. Nothing is sent and nothing is drawn: the account does that in the application.',
    input: z.object({
      eventId: id
        .optional()
        .describe(
          'Id of the event the account organises, from list_my_events. Left out, the event is created with the Secret Santa (from category and date).',
        ),
      category: z
        .enum(PARTY_CATEGORIES)
        .optional()
        .describe(
          'Without eventId: the kind of the new event, Christmas by default.',
        ),
      ...santaFields,
    }),
    run: async (ctx, args) => {
      const group = args.eventId
        ? await organisedEvent(ctx, args.eventId)
        : await newEventForSanta(ctx, args);
      const year = await lastYearOf(ctx, group.id);
      const today = todayOf(ctx);
      const date =
        args.date ?? newSecretSantaDate(year, group.usualDate ?? null, today);
      if (!date) {
        throw refuse('refused', 'The event has no day: give one in date.');
      }
      const yearNumber = newSecretSantaYear(date, year, today);
      const label =
        args.name ??
        `${translateKey(localeOf(ctx.account.language), `party.category.${group.category}`)} ${yearNumber}`;
      const { edition, count } = await createSantaFor(ctx.db, {
        account: ctx.account,
        group,
        body: {
          label,
          year: yearNumber,
          eventDate: date,
          budget: args.budget,
          guardianMessage: args.note,
          guess: args.guessWho ? guessOf(args.guessWho, date) : undefined,
        },
        actor: ORGANISER,
        dataKey: ctx.dataKey,
        extraRules:
          args.avoidSame === undefined
            ? undefined
            : ({ excludePreviousYears: args.avoidSame ? 1 : 0 } as RulesPatch),
      });
      return {
        data: {
          secretSantaId: edition.id,
          name: clip(edition.label, LIST_TITLE_MAX),
          year: edition.year,
          date,
          participants: count,
        },
        what: {
          key: 'prepared',
          santa: clip(edition.label, SHORT),
          event: clip(group.name, SHORT),
          count,
        },
      };
    },
  }),

  update_secret_santa: tool({
    description:
      'Changes the settings of a Secret Santa that is not drawn yet, in an event the account organises: name, day, budget, the word for the participants, the guessing game ("Who’s my Santa?" or "Who gives to whom?") and « avoid the same person ». Only what is given changes. Nothing is sent.',
    input: z
      .object({ secretSantaId: SANTA_ID, ...santaFields })
      .refine(
        (args) =>
          [
            args.name,
            args.date,
            args.budget,
            args.note,
            args.guessWho,
            args.avoidSame,
          ].some((value) => value !== undefined),
        { message: 'a field is needed' },
      ),
    run: async (ctx, args) => {
      const { group, edition } = await preparedSanta(ctx, args.secretSantaId);
      const rulesOverride: RulesPatch = {
        ...(args.budget === undefined ? {} : { budget: args.budget }),
        ...(args.note === undefined ? {} : { guardianMessage: args.note }),
        ...(args.avoidSame === undefined
          ? {}
          : { excludePreviousYears: args.avoidSame ? 1 : 0 }),
      };
      const changed = await patchSantaFor(ctx.db, {
        group,
        edition,
        body: {
          ...(args.name === undefined ? {} : { label: args.name }),
          ...(args.date === undefined ? {} : { eventDate: args.date }),
          ...(Object.keys(rulesOverride).length === 0 ? {} : { rulesOverride }),
        },
        actor: ORGANISER,
      });
      if (args.guessWho) {
        const day = args.date ?? unwrap(mergeRules(changed.rules)).eventDate;
        const guess = guessOf(args.guessWho, day);
        await setGuessFor(ctx.db, {
          group,
          edition: changed,
          mode: guess.mode,
          endsAt: guess.mode === 'none' ? null : guess.endsAt,
          timeZone: guess.mode === 'none' ? null : guess.timeZone,
          actor: ORGANISER,
        });
      }
      return {
        data: { ok: true },
        what: {
          key: 'santaChanged',
          santa: clip(args.name ?? edition.label, SHORT),
          event: clip(group.name, SHORT),
        },
      };
    },
  }),

  add_participants: tool({
    description:
      'Adds participants to a Secret Santa that is not drawn yet, in an event the account organises: members of the event by their id (from list_my_events), or new people by a first name and, if wanted, an address. Nobody is written to: emails leave at the draw, in the application, when the account launches it. Never hands back an address.',
    input: z.object({
      secretSantaId: SANTA_ID,
      people: z
        .array(
          z.union([
            z.object({ memberId: MEMBER_ID }),
            z.object({
              // A first name that looks like an address is refused for an AI
              // (the application's own form only refuses a web address).
              firstName: nameSchema
                .refine((name) => !name.includes('@'), 'name_not_address')
                .describe('The first name of a new person (never an address).'),
              email: emailSchema
                .optional()
                .describe(
                  'Their email address, if wanted. It is never handed back.',
                ),
            }),
          ]),
        )
        .min(1)
        .max(30)
        .describe(
          'From 1 to 30 people: members of the event by memberId, or new people by firstName.',
        ),
    }),
    run: async (ctx, args) => {
      const { group, edition } = await preparedSanta(ctx, args.secretSantaId);
      const added: { memberId: string; firstName: string }[] = [];
      // Members of the event first, each as « Choose the participants » does.
      for (const one of args.people) {
        if (!('memberId' in one)) continue;
        const person = await findPerson(ctx.db, group.id, one.memberId);
        if (!person || !person.active) throw refuse('not_found');
        await takePartFor(ctx.db, {
          group,
          edition,
          person,
          actor: ORGANISER,
          dataKey: ctx.dataKey,
        });
        added.push({ memberId: person.id, firstName: person.firstName });
      }
      // Then the new people, all at once so the 30 places are checked once.
      const newcomers = args.people.flatMap((one) =>
        'firstName' in one
          ? [
              {
                firstName: one.firstName,
                email: one.email ?? null,
              },
            ]
          : [],
      );
      for (const newcomer of newcomers) {
        unwrap(
          canUseEmail(
            newcomer.email,
            newcomer.email
              ? await findPersonByGroupEmail(ctx.db, group.id, newcomer.email)
              : null,
          ),
        );
      }
      if (newcomers.length > 0) {
        const ids = await addToSanta(ctx.db, {
          santa: edition,
          newcomers,
          by: {
            role: ORGANISER,
            accountId: ctx.account.id,
            sessionId: ctx.assistant.id,
          },
          dataKey: ctx.dataKey,
          now: ctx.now,
        });
        ids.forEach((personId, at) =>
          added.push({
            memberId: personId,
            firstName: newcomers[at]?.firstName ?? '',
          }),
        );
      }
      const [size] = await ctx.db
        .select({ n: sql<number>`count(*)` })
        .from(participations)
        .where(eq(participations.secretSantaId, edition.id));
      const taking = Number(size?.n ?? 0);
      return {
        data: {
          added: added.map((one) => ({
            memberId: one.memberId,
            firstName: clip(one.firstName, MEMBER_NAME_MAX),
          })),
          participants: taking,
        },
        what: {
          key: 'prepared',
          santa: clip(edition.label, SHORT),
          event: clip(group.name, SHORT),
          count: taking,
        },
      };
    },
  }),

  remove_participant: tool({
    description:
      'Takes a participant out of a Secret Santa that is not drawn yet, in an event the account organises. The person stays a member of the event. Nothing is sent.',
    input: z.object({ secretSantaId: SANTA_ID, memberId: MEMBER_ID }),
    run: async (ctx, args) => {
      const { group, edition } = await preparedSanta(ctx, args.secretSantaId);
      const [row] = await ctx.db
        .select()
        .from(participations)
        .where(
          and(
            eq(participations.secretSantaId, edition.id),
            eq(participations.personId, args.memberId),
          ),
        );
      if (!row) throw refuse('not_found');
      await dropParticipationFor(ctx.db, {
        group,
        edition,
        participation: row,
        actor: ORGANISER,
      });
      return {
        data: { ok: true },
        what: {
          key: 'participantRemoved',
          santa: clip(edition.label, SHORT),
          event: clip(group.name, SHORT),
        },
      };
    },
  }),
} satisfies Record<ToolName, Tool<z.ZodType>>;
