import { and, eq } from 'drizzle-orm';
import { participations } from '#server/database/schema';
import { requireEdition } from '#server/http/edition';
import { notFound } from '#server/http/errors';
import { dropParticipationFor } from '#server/http/santaOps';

// Takes a participant out of this Secret Santa. The work is
// `dropParticipationFor`, which the tools of an AI with « Organiser » call
// too.
export default defineEventHandler(async (event) => {
  const { user, group, db, edition } = await requireEdition(event);
  const id = getRouterParam(event, 'participationId') ?? '';
  const [row] = await db
    .select()
    .from(participations)
    .where(
      and(
        eq(participations.id, id),
        eq(participations.secretSantaId, edition.id),
      ),
    )
    .limit(1);
  if (!row) throw notFound('participation_not_found');
  await dropParticipationFor(db, {
    group,
    edition,
    participation: row,
    actor: user.role,
  });
  return { ok: true };
});
