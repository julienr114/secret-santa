import { and, eq } from 'drizzle-orm';
import type { Db } from './client';
import { familyMembers, giftListPeople, type PartyRow } from './schema';
import { createList, ensureSelf } from './lists';
import { listsInTheWayOf, occasionDate } from './listSharing';
import { newId, nowIso } from '#server/http/context';
import { listIconOfParty } from '#server/utils/lists';
import { partyEmoji } from '#shared/utils/categories';

// My list for a Secret Santa is mine in its event (docs/spec/v3/listes.md,
// « Depuis mon Secret Santa », ticket 201): a list I hold where I figure.
// The one who drew me sees it as a member of the event. Me on a list: my
// « Moi », or a person of someone else's family linked to my account.

/**
 * My « Moi », made from my profile if needed.
 * @param db - The database.
 * @param accountId - My account.
 * @returns Its id, or null before I have a first name.
 */
const selfOf = async (db: Db, accountId: string): Promise<string | null> => {
  await ensureSelf(db, accountId);
  const [self] = await db
    .select({ id: familyMembers.id })
    .from(familyMembers)
    .where(
      and(
        eq(familyMembers.accountId, accountId),
        eq(familyMembers.isSelf, true),
      ),
    )
    .limit(1);
  return self?.id ?? null;
};

/**
 * A new list from my Secret Santa (V3ListeSecretNouvelle): made for its
 * event, a draft like any new list, with its date and icon, and me on it
 * already, first.
 * Without the ideas of my last list: « Repartir d'une liste » offers
 * them (Q-032).
 * @param db - The database.
 * @param accountId - My account.
 * @param party - The event of the draw.
 * @param title - Its name, « Idées pour le Secret Santa » (ticket 148:
 * `drawListTitle`).
 * @returns The list, and my place on it (null before I have a first name);
 * null when I am already on another list of the event this year (« Une
 * seule liste par personne et par occasion »).
 */
export const newListForDraw = async (
  db: Db,
  accountId: string,
  party: PartyRow,
  title: string,
): Promise<{ id: string; selfPersonId: string | null } | null> => {
  const self = await selfOf(db, accountId);
  const eventDate = await occasionDate(db, party);
  if (self) {
    const [mine] = await db
      .select({ accountId: familyMembers.accountId })
      .from(familyMembers)
      .where(eq(familyMembers.id, self))
      .limit(1);
    const inTheWay = await listsInTheWayOf(
      db,
      { id: '', partyId: party.id, eventDate, createdAt: nowIso() },
      { person: { memberId: self, accountId: mine?.accountId ?? accountId } },
    );
    if (inTheWay.length > 0) return null;
  }
  const id = await createList(db, accountId, {
    icon: listIconOfParty(
      { emoji: partyEmoji(party), color: party.iconColor },
      (n) => crypto.getRandomValues(new Uint32Array(1))[0]! % n,
    ),
    title,
    eventDate,
    partyId: party.id,
  });
  if (!self) return { id, selfPersonId: null };
  const selfPersonId = newId();
  await db
    .insert(giftListPeople)
    .values({ id: selfPersonId, listId: id, memberId: self, position: 0 });
  return { id, selfPersonId };
};
