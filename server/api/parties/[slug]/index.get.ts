import { loadPartyPage } from '#server/database/parties';
import { dataKeyOf } from '#server/http/context';
import { requireParty } from '#server/http/party';

// The page « Organiser » of a party (ticket 207): its organisers only. A
// member has no page of the occasion; the home tells what concerns them.
export default defineEventHandler(async (event) => {
  const { db, party, account, me } = await requireParty(event, 'organiser');
  return loadPartyPage(db, {
    party,
    account,
    me,
    dataKey: await dataKeyOf(event),
  });
});
