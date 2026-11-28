import { publicEdition } from '#server/database/editions';
import { findAccountById } from '#server/database/accounts';
import { requireGroupAccess } from '#server/http/auth';
import { dataKeyOf } from '#server/http/context';
import { createSantaFor } from '#server/http/santaOps';
import { validatedBody } from '#server/http/validate';
import { editionInputSchema } from '#server/utils/editions';

// Creates an edition, ready to prepare: links work at once. Its participants start as those of the previous
// edition who are still active (README 4.2), or every active person for a
// first edition. Each gets a personal link right away. No request to
// anyone: an account organises up to its limit of Secret Santa in progress
// (3 by default, docs/spec/v3/secret-santa.md), and a party may have
// several in the same year. While the super-admin pauses new Secret
// Santa, none is created (docs/spec/v3/administration.md). The work is
// `createSantaFor`, which the tools of an AI with « Organiser » call too.
export default defineEventHandler(async (event) => {
  const { user, group, db } = await requireGroupAccess(event);
  const body = await validatedBody(event, editionInputSchema);
  const dataKey = await dataKeyOf(event);
  const account = await findAccountById(db, user.accountId);
  if (!account) {
    throw createError({ statusCode: 401, statusMessage: 'unauthorized' });
  }
  const { edition, count } = await createSantaFor(db, {
    account,
    group,
    body,
    actor: user.role,
    dataKey,
  });
  setResponseStatus(event, 201);
  return { edition: publicEdition(edition, count) };
});
