import { z } from 'zod';
import { useDb } from '#server/database/client';
import { assistantsOf, createAssistant } from '#server/database/assistants';
import { requireSuperAdmin } from '#server/http/auth';
import { nowIso } from '#server/http/context';
import { validatedBody } from '#server/http/validate';
import { TOKEN_PREFIX, MAX_ASSISTANTS } from '#server/utils/assistant';
import { generateToken, hashToken } from '#server/utils/crypto';

// A key to paste (ticket 133, Q-051: B): plugs an assistant to the account
// with the permissions chosen, and gives its token, once. For the
// super-admin only, to try the server (with Claude Code for instance);
// everyone else plugs an AI by the redirection (`/authorize`). « Lire » is
// always there; « Modifier » and « Cocher pour moi » can be left out, and
// « Organiser » is given only when asked for.
const bodySchema = z.object({
  name: z.string().trim().min(1).max(40),
  write: z.boolean(),
  claim: z.boolean(),
  organize: z.boolean().default(false),
});

export default defineEventHandler(async (event) => {
  const user = await requireSuperAdmin(event);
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
      canOrganize: body.organize,
    },
    nowIso(),
  );
  setResponseStatus(event, 201);
  setResponseHeader(event, 'cache-control', 'no-store');
  return { id, token };
});
