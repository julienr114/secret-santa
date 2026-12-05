import { eq } from 'drizzle-orm';
import { participations, persons } from '#server/database/schema';
import { findHintRequest, insertHintRequest } from '#server/database/hints';
import { findReceiverParticipationId } from '#server/database/draw';
import { santaNameForSubject } from '#server/database/editions';
import { tellAsked } from '#server/database/newsEvents';
import { requirePersonalLink } from '#server/http/personal';
import { emailParticipant, resultHelp } from '#server/http/hints';
import { dataKeyOf, nowIso } from '#server/http/context';
import { notFound, unwrap } from '#server/http/errors';
import { buildHintsRequestEmail, canRequestHints } from '#server/utils/hints';

// « Lui demander des idées » (README 22.11): once per draw, sent at once.
// Anonymous, always, even once the draw is revealed (ticket 110): no
// journal line, nothing for the organiser, and the email does not say who
// asks. Who asked is not stored either: when the hints arrive, the giver
// is found again from the draw.
export default defineEventHandler(async (event) => {
  const { db, participation, edition, person, group } =
    await requirePersonalLink(event);
  // One asks for the person one discovered, or that the reveal shows.
  if (participation.viewCount === 0 && !edition.revealedAt) {
    throw createError({ statusCode: 409, statusMessage: 'result_not_seen' });
  }
  const dataKey = await dataKeyOf(event);
  const receiverParticipationId = await findReceiverParticipationId(
    db,
    edition.id,
    person.id,
    dataKey,
  );
  if (!receiverParticipationId) throw notFound('result_not_found');
  // What the page decides on, by the same function: the ideas of theirs
  // that I see (ticket 229).
  const [receiver] = await db
    .select({ email: persons.email })
    .from(participations)
    .innerJoin(persons, eq(persons.id, participations.personId))
    .where(eq(participations.id, receiverParticipationId))
    .limit(1);
  const help = await resultHelp(event, db, {
    receiver: {
      participationId: receiverParticipationId,
      email: receiver?.email ?? null,
    },
    partyId: group.id,
    giverParticipationId: participation.id,
    giverEmail: person.email,
  });
  unwrap(
    canRequestHints({
      status: edition.status,
      // No setting any more (ticket 107): everything is available.
      mode: 'full',
      ideasSeen: help.ideasSeen > 0,
      alreadyRequested: Boolean(
        await findHintRequest(db, receiverParticipationId),
      ),
    }),
  );
  await insertHintRequest(db, {
    receiverParticipationId,
    editionId: edition.id,
  });
  // « Quelqu'un te demande des idées », in the app too (ticket 120).
  await tellAsked(
    db,
    {
      participationId: receiverParticipationId,
      secretSantaId: edition.id,
      partyId: group.id,
      draft: help.draft !== null,
    },
    nowIso(),
  );
  const santaName = await santaNameForSubject(db, edition);
  const emailed = await emailParticipant(
    event,
    db,
    receiverParticipationId,
    (data, locale) =>
      buildHintsRequestEmail(
        {
          ...data,
          editionLabel: edition.label,
          groupName: group.name,
          santaName,
          draft: help.draft !== null,
        },
        locale,
      ),
    '/liste',
  );
  return { requested: true, emailed };
});
