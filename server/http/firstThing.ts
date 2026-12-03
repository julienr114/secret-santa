import { and, eq } from 'drizzle-orm';
import type { H3Event } from 'h3';
import {
  addPersonToList,
  createIdea,
  ensureSelf,
  findList,
} from '#server/database/lists';
import { newListForDraw } from '#server/database/drawLists';
import { santaNameForSubject } from '#server/database/editions';
import { myListFor } from '#server/database/listSharing';
import { familyMembers } from '#server/database/schema';
import { dataKeyOf, nowIso } from '#server/http/context';
import { tellNewIdeas } from '#server/database/newsEvents';
import type { PersonalContext } from '#server/http/personal';
import { drawListTitle } from '#server/utils/lists';
import { localeOf } from '#shared/i18n';

/**
 * The first thing written from my Secret Santa: the list for the event is
 * made (a draft, with me on it, first) and the idea goes on it; a taste
 * (« En ce moment ») goes on my « Moi » card. Nothing is made before.
 * @param event - The request.
 * @param context - The personal link.
 * @param account - Whose list it is.
 * @param account.id - The account.
 * @param written - What was written.
 * @param written.text - The idea, or empty.
 * @param written.lately - The taste, or empty.
 * @returns The list.
 */
export const writeFirstThing = async (
  event: H3Event,
  context: PersonalContext,
  account: { id: string },
  written: { text: string; lately: string },
) => {
  const { db, person, group, edition } = context;
  const { text, lately } = written;
  const now = nowIso();
  await ensureSelf(db, account.id);
  const [self] = await db
    .select({ id: familyMembers.id, texts: familyMembers.texts })
    .from(familyMembers)
    .where(
      and(
        eq(familyMembers.accountId, account.id),
        eq(familyMembers.isSelf, true),
      ),
    )
    .limit(1);
  // A new list, with me on it already, first (ticket 136).
  const made = { selfPersonId: null as string | null };
  const listId = await myListFor(db, account.id, group, async () => {
    const list = await newListForDraw(
      db,
      account.id,
      group,
      drawListTitle(
        localeOf(person.language),
        await santaNameForSubject(db, edition),
      ),
    );
    // Already on another list of the event this year (ticket 201).
    if (!list) {
      throw createError({
        statusCode: 409,
        statusMessage: 'already_in_occasion',
      });
    }
    made.selfPersonId = list.selfPersonId;
    return list.id;
  });
  const list = await findList(db, listId);
  const listPersonId =
    made.selfPersonId ??
    (list && self ? await addPersonToList(db, list, self.id) : null);
  if (listPersonId && text) {
    await createIdea(db, listId, listPersonId, { text, url: null }, null);
    await tellNewIdeas(
      db,
      { listId, listPersonId, by: account.id, dataKey: await dataKeyOf(event) },
      now,
    );
  }
  // Their tastes are theirs, the same on every list: on the « Moi » card.
  if (self && lately) {
    await db
      .update(familyMembers)
      .set({ texts: { ...(self.texts ?? {}), lately } })
      .where(eq(familyMembers.id, self.id));
  }
  return listId;
};
