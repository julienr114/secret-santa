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
import { listEditions } from '#server/database/editions';
import { tellTicked } from '#server/database/newsEvents';
import { tickIdea } from '#server/http/claims';
import { changeIdeaFor, createIdeaFor, dropIdeaFor } from '#server/http/ideas';
import { holderView, visitorDocument } from '#server/http/lists';
import { ticksAnonymous } from '#server/http/anonymous';
import {
  clip,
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
        ],
      },
      what: { key: 'read', tool: 'whoami' },
    }),
  }),

  list_my_lists: tool({
    description:
      'The gift lists the account holds, of this year and before: id, title, date, where each is shared, and its people (id, first name).',
    input: z.object({}),
    run: async (ctx) => {
      const held = await listsHeldBy(ctx.db, ctx.account.id);
      const people = await peopleOfLists(
        ctx.db,
        held.map((list) => list.id),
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
              public: list.sharedAt !== null,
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
            eq(giftListParties.visibility, 'party'),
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
    input: z.object({ listId: id }),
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
      'The events the account is in: id, name, category, date, the first names of the members, whether it organises it; their Secret Santas (name, year, budget, drawn or not) and, for an organiser, how many take part and how many opened their envelope. Never a result.',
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
              .select({ firstName: persons.firstName })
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
      listId: id,
      personId: id,
      kind: z.enum(['idea', 'title']).default('idea'),
      text: z.string().trim().max(IDEA_TEXT_MAX),
      link: z
        .url({ protocol: /^https?$/ })
        .max(2000)
        .nullable()
        .optional(),
      stars: z.number().int().min(0).max(3).optional(),
      after: id.nullable().optional(),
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
        listId: id,
        lineId: id,
        text: z.string().trim().max(IDEA_TEXT_MAX).optional(),
        link: z
          .url({ protocol: /^https?$/ })
          .max(2000)
          .nullable()
          .optional(),
        stars: z.number().int().min(0).max(3).optional(),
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
    input: z.object({ listId: id, lineId: id }),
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
        personId: id,
        lately: z.string().trim().max(HINT_TEXT_MAX).nullable().optional(),
        avoid: z.string().trim().max(HINT_TEXT_MAX).nullable().optional(),
        clothingSize: z
          .string()
          .trim()
          .max(MEMBER_FIELD_MAX)
          .nullable()
          .optional(),
        shoeSize: z.string().trim().max(MEMBER_FIELD_MAX).nullable().optional(),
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
    input: z.object({ ideaId: id }),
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
    input: z.object({ ideaId: id }),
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
} satisfies Record<ToolName, Tool<z.ZodType>>;
