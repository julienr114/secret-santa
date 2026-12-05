import { tellWrongLink } from '#server/database/newsEvents';
import { nowIso } from '#server/http/context';
import { requirePersonalLink } from '#server/http/personal';

// « Pas toi ? » (ticket 231, V3SantaPasToi): someone who is not the person
// of this personal link says so. The organisers get a news that leads to
// the follow-up, where « Renvoyer son lien » is; once per link and per day.
// The one who warns learns nothing: not who the organisers are, nor
// anything of the draw.
export default defineEventHandler(async (event) => {
  const { db, participation, edition, person, group } =
    await requirePersonalLink(event);
  await tellWrongLink(
    db,
    {
      partyId: group.id,
      secretSantaId: edition.id,
      participationId: participation.id,
      name: person.firstName,
    },
    nowIso(),
  );
  return { told: true };
});
