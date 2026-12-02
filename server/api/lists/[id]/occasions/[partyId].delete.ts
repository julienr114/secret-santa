import { leaveOccasion, occasionsOf } from '#server/database/listSharing';
import { nowIso } from '#server/http/context';
import { notFound } from '#server/http/errors';
import { requireManagedList } from '#server/http/lists';

// « Retirer » an occasion, in « Réglages de la liste » (docs/spec/v3/
// listes.md, ticket 201): its members no longer see the list. Those who
// lose it were told before, on the screen; their ticks stay. Its ideas
// stay too.
export default defineEventHandler(async (event) => {
  const { db, list } = await requireManagedList(event, 'share');
  const partyId = getRouterParam(event, 'partyId') ?? '';
  const occasions = await occasionsOf(db, list);
  if (!occasions.some((one) => one.id === partyId)) throw notFound();
  await leaveOccasion(db, list, partyId, nowIso());
  return { ok: true };
});
