import { and, eq } from 'drizzle-orm';
import type { H3Event } from 'h3';
import { assignments } from '#server/database/schema';
import { listEditionPeople } from '#server/database/participations';
import { resultHelp } from '#server/http/hints';
import type { PersonalContext } from '#server/http/personal';
import { dataKeyOf } from '#server/http/context';
import { notFound } from '#server/http/errors';
import { avatarOf } from '#server/utils/avatars';
import { decrypt } from '#server/utils/crypto';
import { displayName } from '#server/utils/people';

/**
 * What the one who draws reads of their result: the one they give to, the
 * budget, what helps to choose. The only place a result is decrypted for
 * display (README 4.3): the routes that call it count the consultation, or
 * are for someone who already looked.
 * @param event - The request.
 * @param context - The personal link.
 * @returns The result, without its count.
 */
export const readResult = async (event: H3Event, context: PersonalContext) => {
  const { db, participation, edition, person, rules } = context;
  const [assignment] = await db
    .select()
    .from(assignments)
    .where(
      and(
        eq(assignments.secretSantaId, edition.id),
        eq(assignments.giverPersonId, person.id),
      ),
    )
    .limit(1);
  if (!assignment) throw notFound('result_not_found');
  const receiverId = await decrypt(
    { enc: assignment.receiverEnc, iv: assignment.receiverIv },
    await dataKeyOf(event),
  );
  const people = await listEditionPeople(db, edition.id);
  const receiver = people.find(
    (p) => receiverId.ok && p.person.id === receiverId.value,
  );
  if (!receiver) {
    throw createError({ statusCode: 500, statusMessage: 'result_unreadable' });
  }
  // « Pour t'aider à choisir » (ticket 107): their list, their tastes.
  const help = await resultHelp(event, db, {
    receiver: {
      participationId: receiver.participationId,
      email: receiver.person.email,
    },
    partyId: edition.partyId,
    giverParticipationId: participation.id,
    giverEmail: person.email,
  });

  return {
    receiver: {
      name: displayName(
        receiver.person,
        people.map((p) => p.person),
      ),
      avatar: avatarOf(receiver.person),
    },
    budget: rules.budget,
    eventDate: rules.eventDate,
    guardianMessage: rules.guardianMessage,
    // « La liste de cadeaux d'Inès »: a line, nothing of the list.
    list: help.list,
    hints: help.hints,
    note: help.note,
    // For the words under « Lui demander des idées ».
    receiverHasEmail: Boolean(receiver.person.email),
    requesterHasEmail: Boolean(person.email),
  };
};
