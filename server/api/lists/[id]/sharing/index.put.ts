import { z } from 'zod';
import { forgetCarried } from '#server/database/lists';
import { saveStage } from '#server/database/listSharing';
import { nowIso } from '#server/http/context';
import { requireManagedList } from '#server/http/lists';
import { validatedBody } from '#server/http/validate';
import { LIST_STAGES } from '#server/utils/listSharing';

// Who sees a list (docs/spec/v3/listes.md, « Le partage d'une liste, le
// plus simple possible », ticket 201), at each gesture: nobody (a draft),
// the members of the occasions it is in, anyone with the link. Those who
// lose it were told before, on the screen; their ticks stay.
const bodySchema = z.object({ stage: z.enum(LIST_STAGES) });

export default defineEventHandler(async (event) => {
  const { db, list } = await requireManagedList(event, 'share');
  const { stage } = await validatedBody(event, bodySchema);
  // The administrator stopped its public link (ticket 132): « Quiconque a
  // le lien » stays closed until they reopen it.
  if (stage === 'link' && list.publicStoppedAt) {
    throw createError({ statusCode: 409, statusMessage: 'public_stopped' });
  }
  const saved = await saveStage(db, list, stage, nowIso());
  if (saved === 'no_occasion') {
    throw createError({ statusCode: 409, statusMessage: 'no_occasion' });
  }
  // Shared for the first time: the marks of a list taken up again go
  // (lot 27).
  if (stage !== 'draft') await forgetCarried(db, list.id);
  return { ok: true };
});
