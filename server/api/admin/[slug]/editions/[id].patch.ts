import { findEdition, publicEdition } from '#server/database/editions';
import { requireGroupAccess } from '#server/http/auth';
import { notFound } from '#server/http/errors';
import { patchSantaFor } from '#server/http/santaOps';
import { validatedBody } from '#server/http/validate';
import { editionPatchSchema } from '#server/utils/editions';

// Label, rule overrides and the day of the party. Status changes have
// their own routes. The work is `patchSantaFor`, which the tools of an AI
// with « Organiser » call too.
export default defineEventHandler(async (event) => {
  const { user, group, db } = await requireGroupAccess(event);
  const edition = await findEdition(db, group.id, getRouterParam(event, 'id'));
  if (!edition) throw notFound('edition_not_found');
  const body = await validatedBody(event, editionPatchSchema);
  return {
    edition: publicEdition(
      await patchSantaFor(db, { group, edition, body, actor: user.role }),
    ),
  };
});
