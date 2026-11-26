import { z } from 'zod';
import { useDb } from '#server/database/client';
import {
  blockingPartiesOf,
  deleteAccount,
} from '#server/database/personalData';
import { findAccountById } from '#server/database/accounts';
import { requireAccount } from '#server/http/auth';
import { validatedBody } from '#server/http/validate';

// « Supprimer mon compte » (ticket 131, CompteDonnees): the address, the
// lists and what was ticked are erased; the events keep a first name and
// nothing else, so that no draw and no history of the others changes. An
// account that alone organises an event with other members cannot go
// before someone else takes over, or the event is deleted.
const bodySchema = z.object({ confirm: z.literal(true) });

export default defineEventHandler(async (event) => {
  const user = await requireAccount(event);
  await validatedBody(event, bodySchema);
  const db = useDb(event);
  const account = await findAccountById(db, user.accountId);
  if (!account)
    throw createError({ statusCode: 404, statusMessage: 'not_found' });
  const blocking = await blockingPartiesOf(db, account.id, account.email);
  if (blocking.length > 0) {
    throw createError({
      statusCode: 409,
      statusMessage: 'last_organiser',
      data: { statusMessage: 'last_organiser', parties: blocking },
    });
  }
  await deleteAccount(db, account);
  await clearUserSession(event);
  return { ok: true };
});
