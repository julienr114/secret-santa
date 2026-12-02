import { claimPerson } from '#server/database/lists';
import { requireHeldList } from '#server/http/lists';

// « Oui, c'est moi » (ticket 203): a person of the list who has my first
// name and is not linked to an account is me; they are linked to my
// account, and nothing is added.
export default defineEventHandler(async (event) => {
  const { db, user, list } = await requireHeldList(event);
  const result = await claimPerson(
    db,
    list.id,
    getRouterParam(event, 'pid') ?? '',
    user.accountId,
  );
  if (result === 'claimed') return { ok: true };
  throw createError({
    statusCode: result === 'not_found' ? 404 : 409,
    statusMessage: result === 'not_found' ? 'person_not_found' : result,
  });
});
