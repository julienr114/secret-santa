import { z } from 'zod';
import { useDb } from '#server/database/client';
import { assistantsOf, createAssistant } from '#server/database/assistants';
import { requireAccount } from '#server/http/auth';
import { nowIso } from '#server/http/context';
import { validatedBody } from '#server/http/validate';
import { TOKEN_PREFIX, MAX_ASSISTANTS } from '#server/utils/assistant';
import { generateToken, hashToken } from '#server/utils/crypto';

// « Autoriser » (ticket 133, AssistantAutoriser): plugs an assistant to
// the account with the permissions it chose, and gives its token, once.
// « Lire » is always there; « Modifier » and « Cocher pour moi » are the
// two that can be left out.
const bodySchema = z.object({
  name: z.string().trim().min(1).max(40),
  write: z.boolean(),
  claim: z.boolean(),
});

export default defineEventHandler(async (event) => {
  const user = await requireAccount(event);
  const body = await validatedBody(event, bodySchema);
  const db = useDb(event);
  if ((await assistantsOf(db, user.accountId)).length >= MAX_ASSISTANTS) {
    throw createError({ statusCode: 409, statusMessage: 'limit_assistants' });
  }
  const token = `${TOKEN_PREFIX}${generateToken()}`;
  const id = await createAssistant(
    db,
    {
      accountId: user.accountId,
      name: body.name,
      tokenHash: await hashToken(token),
      canWrite: body.write,
      canClaim: body.claim,
    },
    nowIso(),
  );
  setResponseStatus(event, 201);
  setResponseHeader(event, 'cache-control', 'no-store');
  return { id, token };
});
