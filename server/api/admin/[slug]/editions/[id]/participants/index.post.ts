import { z } from 'zod';
import { findPerson } from '#server/database/people';
import { requireEdition } from '#server/http/edition';
import { dataKeyOf } from '#server/http/context';
import { notFound } from '#server/http/errors';
import { takePartFor } from '#server/http/santaOps';
import { validatedBody } from '#server/http/validate';

const bodySchema = z.object({ personId: z.string().min(1) });

// A member of the event takes part in this Secret Santa. The work is
// `takePartFor`, which the tools of an AI with « Organiser » call too.
export default defineEventHandler(async (event) => {
  const { user, group, db, edition } = await requireEdition(event);
  const { personId } = await validatedBody(event, bodySchema);
  const person = await findPerson(db, group.id, personId);
  if (!person || !person.active) throw notFound('person_not_found');
  const participationId = await takePartFor(db, {
    group,
    edition,
    person,
    actor: user.role,
    dataKey: await dataKeyOf(event),
  });
  setResponseStatus(event, 201);
  return { participationId };
});
