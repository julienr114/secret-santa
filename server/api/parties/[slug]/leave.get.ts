import { loadLeaveFacts } from '#server/database/parties';
import { unwrap } from '#server/http/errors';
import { requireParty } from '#server/http/party';
import { canLeaveParty } from '#server/utils/parties';

// What « Quitter » says before the gesture (ticket 207, V3FeteQuitter): my
// lists here, whether one would be left alone, my Secret Santa. A member
// only, like the gesture itself.
export default defineEventHandler(async (event) => {
  const { db, party, account, role, me } = await requireParty(event);
  unwrap(canLeaveParty(role));
  if (!me) throw createError({ statusCode: 403, statusMessage: 'forbidden' });
  return loadLeaveFacts(db, { party, account, me });
});
