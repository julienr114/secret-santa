import { and, eq, exists, inArray, ne, or, sql } from 'drizzle-orm';
import type { Db } from './client';
import {
  accounts,
  familyMembers,
  giftClaims,
  giftGiverClaims,
  giftListFollows,
  giftListGivers,
  giftListHolders,
  giftListIdeas,
  giftListInvites,
  giftListVisits,
  giftLists,
  giftPortraits,
  loginCodes,
  loginLinks,
  news,
  noteDismissals,
  parties,
  participations,
  partyOrganisers,
  persons,
  pushSubscriptions,
  assistantCalls,
  assistants,
  sessions,
  wishes,
  emailReports,
} from './schema';
import { deleteList, peopleOfLists } from './lists';
import type { ListPerson } from './lists';
import { blockingParties } from '#server/utils/personalData';

// « Mes données » (ticket 131, README 22.26): the file of what the
// application keeps about an account, and the deletion of the account.
// A draw result is never read here: not in the file, not anywhere.

/** The persons of events that carry this address. */
const personsOf = (email: string) =>
  sql`lower(${persons.email}) = ${email.toLowerCase()}`;

/**
 * Everything the application keeps about an account, to download: the
 * profile, my people, my lists with their ideas, what I ticked, what I
 * follow, and my place in each event (name, language, my hints). Never a
 * result of a draw, a personal link, nor what another account wrote.
 * @param db - The database.
 * @param accountId - The account.
 * @returns A plain object, ready to be written as JSON.
 */
export const exportOfAccount = async (db: Db, accountId: string) => {
  const [account] = await db
    .select()
    .from(accounts)
    .where(eq(accounts.id, accountId))
    .limit(1);
  if (!account) return null;
  const [people, lists, claims, suggestions, follows, organised, places] =
    await Promise.all([
      db
        .select()
        .from(familyMembers)
        .where(eq(familyMembers.accountId, accountId)),
      db
        .select({ list: giftLists })
        .from(giftLists)
        .leftJoin(giftListHolders, eq(giftListHolders.listId, giftLists.id))
        .where(
          or(
            eq(giftLists.accountId, accountId),
            eq(giftListHolders.accountId, accountId),
          ),
        ),
      db
        .select({
          text: giftListIdeas.text,
          list: giftLists.title,
          mode: giftClaims.mode,
          anonymous: giftClaims.anonymous,
          note: giftClaims.note,
          createdAt: giftClaims.createdAt,
        })
        .from(giftClaims)
        .innerJoin(giftListIdeas, eq(giftListIdeas.id, giftClaims.ideaId))
        .innerJoin(giftLists, eq(giftLists.id, giftClaims.listId))
        .where(eq(giftClaims.accountId, accountId)),
      // What I wrote on the lists of others, to be offered or not (ticket
      // 249), and whether I offer it myself.
      db
        .select({
          text: giftListIdeas.text,
          url: giftListIdeas.url,
          list: giftLists.title,
          anonymous: giftListIdeas.suggestionAnonymous,
          createdAt: giftListIdeas.createdAt,
          offeredByMe: exists(
            db
              .select({ id: giftClaims.id })
              .from(giftClaims)
              .where(
                and(
                  eq(giftClaims.ideaId, giftListIdeas.id),
                  eq(giftClaims.accountId, accountId),
                ),
              ),
          ),
        })
        .from(giftListIdeas)
        .innerJoin(giftLists, eq(giftLists.id, giftListIdeas.listId))
        .where(eq(giftListIdeas.suggestedBy, accountId)),
      db
        .select({ list: giftLists.title, createdAt: giftListFollows.createdAt })
        .from(giftListFollows)
        .innerJoin(giftLists, eq(giftLists.id, giftListFollows.listId))
        .where(eq(giftListFollows.accountId, accountId)),
      db
        .select({ partyId: partyOrganisers.partyId })
        .from(partyOrganisers)
        .where(eq(partyOrganisers.accountId, accountId)),
      db
        .select({
          person: persons,
          party: parties.name,
          participationId: participations.id,
          joinedBy: participations.joinedBy,
        })
        .from(persons)
        .innerJoin(parties, eq(parties.id, persons.partyId))
        .leftJoin(participations, eq(participations.personId, persons.id))
        .where(personsOf(account.email)),
    ]);
  // The assistants plugged to it, and what they did (ticket 133): the
  // permissions and the sentences, never a token.
  const [pluggedAssistants, assistantDeeds] = await Promise.all([
    db.select().from(assistants).where(eq(assistants.accountId, accountId)),
    db
      .select()
      .from(assistantCalls)
      .where(eq(assistantCalls.accountId, accountId)),
  ]);
  const listIds = [...new Set(lists.map((row) => row.list.id))];
  // The lists I hold, as I read them: what a suggestion for me keeps from
  // me is not in my data either, and a surprise says only that it is one.
  const listPeople = listIds.length
    ? await peopleOfLists(db, listIds, { accountId })
    : new Map<string, ListPerson[]>();
  const participationIds = places.flatMap((row) =>
    row.participationId ? [row.participationId] : [],
  );
  const [hints, portraits] = participationIds.length
    ? await Promise.all([
        db
          .select()
          .from(wishes)
          .where(inArray(wishes.participationId, participationIds)),
        db
          .select()
          .from(giftPortraits)
          .where(inArray(giftPortraits.participationId, participationIds)),
      ])
    : [[], []];
  const organisedIds = new Set(organised.map((row) => row.partyId));
  return {
    profile: {
      email: account.email,
      firstName: account.firstName,
      lastName: account.lastName,
      icon: { emoji: account.avatarEmoji, color: account.avatarColor },
      language: account.language,
      emailNews: account.emailNews,
      createdAt: account.createdAt,
      lastLoginAt: account.lastLoginAt,
    },
    myPeople: people.map((member) => ({
      firstName: member.firstName,
      icon: { emoji: member.avatarEmoji, color: member.avatarColor },
      isMe: member.isSelf,
      birthDate: member.birthDate,
      clothingSize: member.clothingSize,
      shoeSize: member.shoeSize,
      answers: member.answers,
      texts: member.texts,
      email: member.email,
    })),
    myEvents: places.map(({ person, party, participationId, joinedBy }) => ({
      event: party,
      firstName: person.firstName,
      lastName: person.lastName,
      language: person.language,
      iOrganise: organisedIds.has(person.partyId),
      // How I came into this Secret Santa: by its link or added by an
      // organiser (ticket 246).
      joinedBy,
      myHints: {
        ideas: hints
          .filter((hint) => hint.participationId === participationId)
          .map((hint) => ({ label: hint.label, url: hint.url })),
        portrait: portraits.find((p) => p.participationId === participationId),
      },
    })),
    myLists: lists.map(({ list }) => ({
      title: list.title,
      date: list.eventDate,
      note: list.note,
      createdAt: list.createdAt,
      people: (listPeople.get(list.id) ?? []).map((person) => ({
        firstName: person.member.firstName,
        ideas: person.ideas.map((idea) => ({
          text: idea.text,
          url: idea.url,
          stars: idea.stars,
          ...(idea.seen ? { offeredAs: idea.seen.kind } : {}),
        })),
      })),
    })),
    whatIGive: claims,
    suggestionsIWrote: suggestions,
    listsIFollow: follows,
    myAssistants: pluggedAssistants.map((assistant) => ({
      name: assistant.name,
      canWrite: assistant.canWrite,
      canClaim: assistant.canClaim,
      canOrganize: assistant.canOrganize,
      pluggedAt: assistant.createdAt,
      lastUsedAt: assistant.lastUsedAt,
      unpluggedAt: assistant.revokedAt,
    })),
    whatMyAssistantsDid: assistantDeeds.map((call) => ({
      at: call.at,
      tool: call.tool,
      result: call.code,
      what: JSON.parse(call.what) as unknown,
    })),
  };
};

/**
 * The events that stop an account from being deleted: those it alone
 * organises, where others are members.
 * @param db - The database.
 * @param accountId - The account.
 * @param email - Its address.
 * @returns Their names.
 */
export const blockingPartiesOf = async (
  db: Db,
  accountId: string,
  email: string,
): Promise<string[]> => {
  const mine = await db
    .select({ id: parties.id, name: parties.name })
    .from(partyOrganisers)
    .innerJoin(parties, eq(parties.id, partyOrganisers.partyId))
    .where(eq(partyOrganisers.accountId, accountId));
  if (mine.length === 0) return [];
  const ids = mine.map((party) => party.id);
  const [organisers, members] = await Promise.all([
    db
      .select({ partyId: partyOrganisers.partyId })
      .from(partyOrganisers)
      .where(
        and(
          inArray(partyOrganisers.partyId, ids),
          ne(partyOrganisers.accountId, accountId),
        ),
      ),
    db
      .select({ partyId: persons.partyId, email: persons.email })
      .from(persons)
      .where(and(inArray(persons.partyId, ids), eq(persons.active, true))),
  ]);
  return blockingParties(
    mine.map((party) => ({
      name: party.name,
      otherOrganisers: organisers.filter((o) => o.partyId === party.id).length,
      otherMembers: members.filter(
        (m) =>
          m.partyId === party.id &&
          (m.email ?? '').toLowerCase() !== email.toLowerCase(),
      ).length,
    })),
  );
};

/**
 * Deletes an account. Its address, its lists, what it ticked and followed,
 * its devices and its news are erased. In the events, what remains is the
 * first name, with no address, no last name and no icon: the draws and the
 * history of the others are not touched. The lists it holds with others
 * lose its name; the lists it owns go with it.
 * @param db - The database.
 * @param account - The account.
 * @param account.id - Its id.
 * @param account.email - Its address.
 * @returns Once done.
 */
export const deleteAccount = async (
  db: Db,
  account: { id: string; email: string },
): Promise<void> => {
  const me = account.id;
  const owned = await db
    .select({ id: giftLists.id })
    .from(giftLists)
    .where(eq(giftLists.accountId, me));
  for (const list of owned) await deleteList(db, list.id, me);
  // What I wrote on the lists of others (ticket 249): gone when nobody else
  // offers it, otherwise it stays, from « quelqu'un ».
  const written = await db
    .select({ id: giftListIdeas.id })
    .from(giftListIdeas)
    .where(eq(giftListIdeas.suggestedBy, me));
  const kept = new Set<string>();
  if (written.length > 0) {
    const ids = written.map((row) => row.id);
    const [byOthers, byOtherGivers] = await Promise.all([
      db
        .select({ id: giftClaims.ideaId })
        .from(giftClaims)
        .where(
          and(inArray(giftClaims.ideaId, ids), ne(giftClaims.accountId, me)),
        ),
      db
        .select({ id: giftGiverClaims.ideaId })
        .from(giftGiverClaims)
        .where(
          and(
            inArray(giftGiverClaims.ideaId, ids),
            ne(giftGiverClaims.notedBy, me),
          ),
        ),
    ]);
    for (const row of [...byOthers, ...byOtherGivers]) kept.add(row.id);
    const dropped = ids.filter((id) => !kept.has(id));
    if (dropped.length > 0) {
      await db.batch([
        db.delete(giftClaims).where(inArray(giftClaims.ideaId, dropped)),
        db
          .delete(giftGiverClaims)
          .where(inArray(giftGiverClaims.ideaId, dropped)),
        db.delete(giftListIdeas).where(inArray(giftListIdeas.id, dropped)),
      ]);
    }
    if (kept.size > 0) {
      await db
        .update(giftListIdeas)
        .set({ suggestedBy: 'gone' })
        .where(inArray(giftListIdeas.id, [...kept]));
    }
  }
  const myGivers = db
    .select({ id: giftListGivers.id })
    .from(giftListGivers)
    .where(eq(giftListGivers.addedBy, me));
  await db.batch([
    // The events keep their first name, nothing else.
    db
      .update(persons)
      .set({
        email: null,
        lastName: null,
        avatarEmoji: null,
        avatarColor: null,
      })
      .where(personsOf(account.email)),
    // The link of the draw goes with the account (ticket 219).
    db
      .update(persons)
      .set({ drawAccountId: null })
      .where(eq(persons.drawAccountId, me)),
    db.delete(partyOrganisers).where(eq(partyOrganisers.accountId, me)),
    db.delete(giftListHolders).where(eq(giftListHolders.accountId, me)),
    db.delete(giftClaims).where(eq(giftClaims.accountId, me)),
    db
      .update(giftClaims)
      .set({ notedBy: null })
      .where(eq(giftClaims.notedBy, me)),
    db.delete(giftGiverClaims).where(eq(giftGiverClaims.notedBy, me)),
    db
      .delete(giftGiverClaims)
      .where(inArray(giftGiverClaims.giverId, myGivers)),
    db.delete(giftListGivers).where(eq(giftListGivers.addedBy, me)),
    db.delete(giftListVisits).where(eq(giftListVisits.accountId, me)),
    db.delete(giftListFollows).where(eq(giftListFollows.accountId, me)),
    db
      .delete(giftListInvites)
      .where(
        or(
          eq(giftListInvites.invitedBy, me),
          sql`lower(${giftListInvites.email}) = ${account.email.toLowerCase()}`,
        ),
      ),
    db.delete(news).where(eq(news.accountId, me)),
    db.delete(noteDismissals).where(eq(noteDismissals.accountId, me)),
    db.delete(pushSubscriptions).where(eq(pushSubscriptions.accountId, me)),
    // The assistants plugged to it (ticket 133): unplugged, and forgotten.
    db.delete(assistantCalls).where(eq(assistantCalls.accountId, me)),
    db.delete(assistants).where(eq(assistants.accountId, me)),
    db.delete(sessions).where(eq(sessions.accountId, me)),
    db.delete(loginLinks).where(eq(loginLinks.accountId, me)),
    db.delete(loginCodes).where(eq(loginCodes.accountId, me)),
    // What others kept of me: their first name for me, never my address.
    db
      .update(familyMembers)
      .set({ linkedAccountId: null, email: null })
      .where(
        or(
          eq(familyMembers.linkedAccountId, me),
          sql`lower(${familyMembers.email}) = ${account.email.toLowerCase()}`,
        ),
      ),
    db
      .update(emailReports)
      .set({ accountId: null })
      .where(eq(emailReports.accountId, me)),
    db
      .update(parties)
      .set({ createdBy: null })
      .where(eq(parties.createdBy, me)),
    db.delete(familyMembers).where(eq(familyMembers.accountId, me)),
    db.delete(accounts).where(eq(accounts.id, me)),
  ]);
};

/**
 * The accounts not seen for three years, oldest first.
 * @param db - The database.
 * @param before - The date they must not have been seen after.
 * @param limit - How many at most.
 * @returns The accounts.
 */
export const inactiveAccounts = (db: Db, before: string, limit: number) =>
  db
    .select()
    .from(accounts)
    .where(
      sql`coalesce(${accounts.lastLoginAt}, ${accounts.createdAt}) < ${before}`,
    )
    .orderBy(sql`coalesce(${accounts.lastLoginAt}, ${accounts.createdAt})`)
    .limit(limit);

/** Notes the day the warning left. */
export const markInactiveWarned = (db: Db, accountId: string, now: string) =>
  db
    .update(accounts)
    .set({ inactiveWarnedAt: now })
    .where(eq(accounts.id, accountId));
