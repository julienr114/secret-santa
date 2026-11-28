import { z } from 'zod';
import { useDb } from '#server/database/client';
import { assistantsOf } from '#server/database/assistants';
import { requireAccount } from '#server/http/auth';
import { kvOf, readRecord, writeRecord } from '#server/http/oauth';
import { validatedBody } from '#server/http/validate';
import { MAX_ASSISTANTS } from '#server/utils/assistant';
import { generateToken, hashToken } from '#server/utils/crypto';
import {
  CODE_TTL,
  redirectWith,
  type CodeRecord,
  type RequestRecord,
} from '#server/utils/oauth';

// « Autoriser » or « Refuser » (ticket 133, AssistantAutoriser): the
// person decides, with the permissions they keep. « Lire » is always
// there. The answer is the address to send the AI back to, with its code
// (a single-use code, ten minutes) or with `access_denied`.
const bodySchema = z.object({
  demande: z.string().min(1).max(100),
  decision: z.enum(['allow', 'deny']),
  write: z.boolean(),
  claim: z.boolean(),
  // « Organiser » is off until the person ticks it.
  organize: z.boolean().default(false),
});

export default defineEventHandler(async (event) => {
  const user = await requireAccount(event);
  const body = await validatedBody(event, bodySchema);
  const kv = kvOf(event);
  const key = `request:${body.demande}`;
  const record = await readRecord<RequestRecord>(kv, key);
  if (!record) {
    throw createError({ statusCode: 404, statusMessage: 'request_gone' });
  }
  // One answer per request: a second tap, or a replay, finds it gone.
  await kv.delete(key);
  setResponseHeader(event, 'cache-control', 'no-store');
  if (body.decision === 'deny') {
    return {
      redirectTo: redirectWith(record.redirectUri, {
        error: 'access_denied',
        state: record.state,
      }),
    };
  }
  if (
    (await assistantsOf(useDb(event), user.accountId)).length >= MAX_ASSISTANTS
  ) {
    throw createError({ statusCode: 409, statusMessage: 'limit_assistants' });
  }
  const code = generateToken();
  const grant: CodeRecord = {
    clientId: record.clientId,
    redirectUri: record.redirectUri,
    challenge: record.challenge,
    accountId: user.accountId,
    name: record.clientName,
    write: body.write,
    claim: body.claim,
    organize: body.organize,
  };
  await writeRecord(kv, `code:${await hashToken(code)}`, grant, CODE_TTL);
  return {
    redirectTo: redirectWith(record.redirectUri, {
      code,
      state: record.state,
    }),
  };
});
