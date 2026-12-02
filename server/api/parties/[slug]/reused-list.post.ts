import { z } from 'zod';
import { reuseList } from '#server/database/listReuse';
import { nowIso } from '#server/http/context';
import { notFound } from '#server/http/errors';
import { requireParty } from '#server/http/party';
import { validatedBody } from '#server/http/validate';

// « Reprendre une liste de cadeaux », from an occasion (ticket 204): a
// list I hold in another occasion is in this one too, in the state it
// was in. One list per person and per occasion: 409 `already_in_occasion`
// when one of its people already has a list here.
const bodySchema = z.object({ list: z.string().min(1).max(40) });

export default defineEventHandler(async (event) => {
  const { db, party, account } = await requireParty(event);
  const { list } = await validatedBody(event, bodySchema);
  const verdict = await reuseList(db, account.id, party, list, nowIso(), false);
  if (verdict === 'in_the_way') {
    throw createError({
      statusCode: 409,
      statusMessage: 'already_in_occasion',
    });
  }
  if (verdict !== 'ok' && verdict !== 'here') throw notFound();
  return { id: list };
});
