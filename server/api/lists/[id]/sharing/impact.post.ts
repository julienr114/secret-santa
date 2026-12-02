import { z } from 'zod';
import { holdersOfLists } from '#server/database/lists';
import {
  audienceOf,
  claimersOf,
  membersOf,
  occasionsOf,
  sharedEventsOf,
} from '#server/database/listSharing';
import { notFound } from '#server/http/errors';
import { requireManagedList } from '#server/http/lists';
import { validatedBody } from '#server/http/validate';
import {
  LIST_STAGES,
  losingClaimers,
  losingMembers,
} from '#server/utils/listSharing';

// Before a narrower sharing (« Resserrer le partage », ticket 106): how
// many members of the occasions left, and how many people who ticked a
// gift, would no longer open the list. Counts, never who. Asked for a
// state (`stage`), or for the list to leave an occasion (`leave`).
const bodySchema = z
  .object({
    stage: z.enum(LIST_STAGES).optional(),
    leave: z.string().min(1).max(40).optional(),
  })
  .refine((body) => (body.stage === undefined) !== (body.leave === undefined));

export default defineEventHandler(async (event) => {
  const { db, list } = await requireManagedList(event, 'share');
  const body = await validatedBody(event, bodySchema);
  const [occasions, shared] = await Promise.all([
    occasionsOf(db, list),
    sharedEventsOf(db, list.id),
  ]);
  const sharedIds = shared.map((row) => row.id);
  if (body.leave && !occasions.some((one) => one.id === body.leave)) {
    throw notFound();
  }
  const isPublic = list.sharedAt !== null;
  // Where the list stays shared, and whether anyone with the link opens it.
  const staying =
    body.leave !== undefined
      ? { ids: sharedIds.filter((id) => id !== body.leave), isPublic }
      : {
          ids: body.stage === 'members' ? occasions.map((one) => one.id) : [],
          isPublic: body.stage === 'link',
        };
  const [claimers, holders, before, after] = await Promise.all([
    claimersOf(db, list.id),
    holdersOfLists(db, [list.id]),
    audienceOf(db, sharedIds, isPublic),
    audienceOf(db, staying.ids, staying.isPublic),
  ]);
  const holding = holders.get(list.id) ?? [];
  const left = sharedIds.filter((id) => !staying.ids.includes(id));
  return {
    members: losingMembers(
      await membersOf(db, left),
      holding.map((holder) => holder.email),
      after,
    ),
    claimers: losingClaimers(
      claimers,
      holding.map((holder) => holder.accountId),
      before,
      after,
    ),
  };
});
