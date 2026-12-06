import type { H3Event } from 'h3';
import { useDb } from '#server/database/client';
import { findAccountById } from '#server/database/accounts';
import {
  findHolding,
  findIdea,
  findListByToken,
  peopleOfLists,
} from '#server/database/lists';
import { memberWhereShared } from '#server/database/listSharing';
import { drawnOnList, participationOver } from '#server/database/anonymous';
import { findReceiverParticipationId } from '#server/database/draw';
import { findDrawNote } from '#server/database/drawNotes';
import { findHintRequest } from '#server/database/hints';
import { personalPath } from '#server/database/participations';
import { participations, persons, secretSantas } from '#server/database/schema';
import { and, eq } from 'drizzle-orm';
import { dataKeyOf, secretsOf } from '#server/http/context';
import { verifyParticipation } from '#server/utils/anonymous';
import { optionalAccount, requireAccount } from '#server/http/auth';
import { roleOnList, settleArrivals, todayIso } from '#server/http/lists';
import { canWriteIdeas, listArrival } from '#server/utils/listAccess';
import { ownEventOf } from '#server/database/listMembers';
import { countActiveMembers } from '#server/database/people';
import { membersLeft } from '#server/utils/parties';
import { entersByListLink } from '#shared/utils/members';
import type { Db } from '#server/database/client';
import type { GiftListRow } from '#server/database/schema';

/**
 * Whether the link of a list makes a logged-in account, not let in
 * otherwise, a member of its event (ticket 117): shared with all the
 * members of its own event, with a place left there.
 * @param db - The database.
 * @param list - The list.
 * @returns Its event when its link lets in, else null.
 */
export const eventItLetsIn = async (db: Db, list: GiftListRow) => {
  const own = await ownEventOf(db, list);
  if (!own) return null;
  const enters = entersByListLink({
    loggedIn: true,
    ownStage: own.stage,
    member: false,
    placesLeft: membersLeft(await countActiveMembers(db, own.party.id)),
  });
  return enters ? own.party : null;
};

/**
 * The participation a personal link vouched for, in the address of a list
 * (`?p=`, signed): the credential of its own person, never anyone else's.
 * @param event - The request.
 * @returns The participation, or null.
 */
export const vouchedParticipation = async (event: H3Event) => {
  const { p } = getQuery(event);
  return verifyParticipation(
    typeof p === 'string' ? p : null,
    secretsOf(event).dataKey,
  );
};

/**
 * What a list opened from a result knows of the draw it comes from (ticket
 * 218, 224): the page of my Secret Santa, where « Retour » leads, and what
 * « Lui demander des idées » needs. It names nobody: the page of the draw
 * is the one of whoever holds the signed link.
 */
export type DrawLink = {
  /** « /p/<token> »: my page of the Secret Santa. */
  path: string;
  /** Whether the ideas were already asked of the one I give to. */
  requested: boolean;
  /** Whether the one I give to has an address (the request is mailed). */
  receiverHasEmail: boolean;
  /** Whether I have one (the answer is mailed). */
  requesterHasEmail: boolean;
  /** What I noted about them, tied to my draw (ticket 232). */
  note: string | null;
};

/**
 * The draw a list is opened from, by the participation its link vouched
 * for.
 * @param event - The request.
 * @param db - The database.
 * @param participationId - The participation vouched for.
 * @returns What the list knows of the draw, or null.
 */
export const drawLinkOf = async (
  event: H3Event,
  db: Db,
  participationId: string,
): Promise<DrawLink | null> => {
  const [row] = await db
    .select({
      tokenEnc: participations.tokenEnc,
      tokenIv: participations.tokenIv,
      secretSantaId: participations.secretSantaId,
      personId: participations.personId,
      email: persons.email,
    })
    .from(participations)
    .innerJoin(persons, eq(persons.id, participations.personId))
    .innerJoin(secretSantas, eq(secretSantas.id, participations.secretSantaId))
    .where(eq(participations.id, participationId))
    .limit(1);
  if (!row) return null;
  const dataKey = await dataKeyOf(event);
  const receiverId = await findReceiverParticipationId(
    db,
    row.secretSantaId,
    row.personId,
    dataKey,
  );
  const [receiver] = receiverId
    ? await db
        .select({ email: persons.email })
        .from(participations)
        .innerJoin(persons, eq(persons.id, participations.personId))
        .where(and(eq(participations.id, receiverId)))
        .limit(1)
    : [];
  return {
    path: await personalPath(row, dataKey),
    requested: receiverId
      ? Boolean(await findHintRequest(db, receiverId))
      : false,
    receiverHasEmail: Boolean(receiver?.email),
    requesterHasEmail: Boolean(row.email),
    note: await findDrawNote(db, participationId),
  };
};

/**
 * Whether a list is opened from a draw (ticket 218): by the right of the
 * draw (`only`), or by a link of a result, which carries a participation
 * the app signed (`?p=`). Then the mode anonymous is always on, whatever
 * was chosen before, and the ticks follow it.
 * @param event - The request.
 * @param only - The accounts the list is read for, or null.
 * @returns True when the mode is fixed.
 */
export const openedFromDraw = async (
  event: H3Event,
  only: readonly string[] | null,
): Promise<boolean> =>
  only !== null || (await vouchedParticipation(event)) !== null;

/**
 * A list by the token of its link, for whoever may get in (docs/spec/v3/
 * listes.md, « Arriver par le lien »): those who hold it, the members of
 * an event it is shared in (the one who drew a holder is one), everyone
 * once it is public, and whoever the draw gives its part of it (ticket
 * 215, « Le droit du tirage »: by their account or by their personal link
 * `?p=`, with or without an account, member or not). The last reads only
 * the part of those they drew: `only` names their accounts, and what
 * answers must keep to them (null for the others, who read it all). An
 * account its link makes a member of its event gets 403 `list_join`
 * (ticket 117). Anyone else gets the same refusal whether the list exists
 * or not, so that a link says nothing: 401 `list_login` without a session
 * (a list shared with the members shows nothing to someone without an
 * account, ticket 201), 403 `list_not_shared` with one; but a personal
 * link of a Secret Santa that is over, 403 `secret_santa_over`: it says
 * nothing of the list, only of the Secret Santa of its own person.
 * @param event - The request, with the token in its path.
 * @returns The database, the list, and the accounts it is read for (null:
 * all of it).
 */
export const listOfLink = async (event: H3Event) => {
  const db = useDb(event);
  const user = await optionalAccount(event);
  const list = await findListByToken(db, getRouterParam(event, 'token') ?? '');
  const account = user ? await findAccountById(db, user.accountId) : null;
  if (account) await settleArrivals(db, account.id);
  const holder = Boolean(
    list && account && (await findHolding(db, account.id, list.id)),
  );
  const member = Boolean(
    list &&
    account &&
    !holder &&
    (await memberWhereShared(db, list.id, account)),
  );
  const participationId = await vouchedParticipation(event);
  // Only when nothing else opens it: the draws are read for that alone.
  const drawn =
    list && !holder && !member && !list.sharedAt
      ? await drawnOnList(
          db,
          list,
          { email: account?.email ?? null, participationId },
          await dataKeyOf(event),
          todayIso(),
        )
      : [];
  const enters = Boolean(
    list &&
    account &&
    !holder &&
    !member &&
    drawn.length === 0 &&
    !list.sharedAt &&
    (await eventItLetsIn(db, list)),
  );
  const arrival = listArrival({
    loggedIn: Boolean(account),
    holder,
    isPublic: Boolean(list?.sharedAt),
    member,
    drawn: drawn.length > 0,
    enters,
  });
  if (list && arrival === 'open') {
    const whole = Boolean(list.sharedAt) || holder || member;
    return { db, list, only: whole ? null : drawn };
  }
  // Its link lets them into its event: the page asks for it by a POST
  // (`/join`), reading never writes (README 8.3).
  if (arrival === 'join') {
    throw createError({ statusCode: 403, statusMessage: 'list_join' });
  }
  if (
    participationId &&
    (await participationOver(db, participationId, todayIso()))
  ) {
    throw createError({ statusCode: 403, statusMessage: 'secret_santa_over' });
  }
  throw account
    ? createError({ statusCode: 403, statusMessage: 'list_not_shared' })
    : createError({ statusCode: 401, statusMessage: 'list_login' });
};

/**
 * Refuses, as if there were nothing, what a reader of only the part of
 * those they drew asks of another's: a tick, a gift not on the list.
 * @param db - The database.
 * @param list - The list.
 * @param list.id - Its id.
 * @param only - The accounts the list is read for (null: all of it).
 * @param target - A person of the list, or an idea of it.
 * @param target.listPersonId - The person.
 * @param target.ideaId - The idea.
 * @returns Once checked.
 */
export const requireReach = async (
  db: Db,
  list: { id: string },
  only: readonly string[] | null,
  target: { listPersonId?: string; ideaId?: string },
): Promise<void> => {
  if (only === null) return;
  const personId =
    target.listPersonId ??
    (target.ideaId
      ? (await findIdea(db, list.id, target.ideaId))?.listPersonId
      : undefined);
  const people = (await peopleOfLists(db, [list.id], 'all')).get(list.id) ?? [];
  const person = people.find((one) => one.id === personId);
  if (!person?.member.accountId || !only.includes(person.member.accountId)) {
    throw createError({ statusCode: 404, statusMessage: 'not_found' });
  }
};

/**
 * A shared list by its link, for someone logged in who writes ideas on
 * it: what they may write is their own section, when a person of the
 * list is linked to their account (those who hold it, everything).
 * @param event - The request, with the token in its path.
 * @returns The database, the list, and who they may write for.
 */
export const requireLinkWriter = async (event: H3Event) => {
  const user = await requireAccount(event);
  const { db, list } = await listOfLink(event);
  const { role, people } = await roleOnList(db, list, user.accountId);
  const may = (listPersonId: string) => {
    const person = people.find((p) => p.id === listPersonId);
    return Boolean(
      person &&
      canWriteIdeas(
        role,
        { linkedAccountId: person.member.accountId },
        user.accountId,
      ),
    );
  };
  const who = { accountId: user.accountId, holds: role === 'holder' };
  return { db, list, user, may, who };
};
