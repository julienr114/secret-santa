import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { claimedIdeas, peopleOfLists } from '#server/database/lists';
import { giftListIdeas, giftListPeople } from '#server/database/schema';
import { requireAccount } from '#server/http/auth';
import { requireHeldList } from '#server/http/lists';
import { validatedBody } from '#server/http/validate';
import {
  ideasChangingPerson,
  orderWrites,
  withHidden,
} from '#shared/utils/reorder';

// The order of a list (lot 24 ter, README 22.20): its people, each with
// their lines, as those who hold it dragged them. The whole order comes
// at once; only what moved is written. The screen sends the lines it
// shows: those a suggestion not yet offered keeps from the person it is for
// (ticket 249) are put back under the line they followed, and stay with
// their person. When the list is no longer the one the screen had (a line
// written or deleted meanwhile), nothing moves: the screen reads the list
// again.
const bodySchema = z.object({
  order: z
    .array(
      z.object({
        id: z.string().min(1),
        ideas: z.array(z.string().min(1)).max(500),
      }),
    )
    .max(200),
});

export default defineEventHandler(async (event) => {
  const { db, list } = await requireHeldList(event);
  const { accountId } = await requireAccount(event);
  const { order } = await validatedBody(event, bodySchema);
  const [everything, read] = await Promise.all([
    peopleOfLists(db, [list.id], 'all').then((m) => m.get(list.id) ?? []),
    peopleOfLists(db, [list.id], { accountId }).then(
      (m) => m.get(list.id) ?? [],
    ),
  ]);
  const shown = new Set(read.flatMap((p) => p.ideas.map((i) => i.id)));
  const hidden = new Set(
    everything
      .flatMap((p) => p.ideas.map((i) => i.id))
      .filter((id) => !shown.has(id)),
  );
  // A line the screen could not have shown is not a line of this list.
  if (order.some((section) => section.ideas.some((id) => hidden.has(id)))) {
    throw createError({ statusCode: 409, statusMessage: 'list_changed' });
  }
  const current = everything.map((person) => ({
    id: person.id,
    ideas: person.ideas.map((idea) => idea.id),
  }));
  const whole = order.map((section) => ({
    id: section.id,
    ideas: withHidden(
      current.find((one) => one.id === section.id)?.ideas ?? [],
      hidden,
      section.ideas,
    ),
  }));
  const writes = orderWrites(current, whole);
  if (!writes) {
    throw createError({ statusCode: 409, statusMessage: 'list_changed' });
  }
  const suggested = new Set(
    everything.flatMap((p) =>
      p.ideas.filter((i) => i.suggestion !== null).map((i) => i.id),
    ),
  );
  const away = ideasChangingPerson(current, writes);
  // A suggestion is for its person: it never goes to another.
  if (away.some((id) => suggested.has(id) || hidden.has(id))) {
    throw createError({ statusCode: 409, statusMessage: 'idea_claimed' });
  }
  if (away.length > 0 && (await claimedIdeas(db, away)).size > 0) {
    throw createError({ statusCode: 409, statusMessage: 'idea_claimed' });
  }
  const [first, ...rest] = [
    ...writes.people.map(({ id, position }) =>
      db
        .update(giftListPeople)
        .set({ position })
        .where(eq(giftListPeople.id, id)),
    ),
    ...writes.ideas.map(({ id, listPersonId, position }) =>
      db
        .update(giftListIdeas)
        .set({ listPersonId, position })
        .where(eq(giftListIdeas.id, id)),
    ),
  ];
  if (first) await db.batch([first, ...rest]);
  return { ok: true };
});
