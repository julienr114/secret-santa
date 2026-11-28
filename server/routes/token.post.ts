import { useDb } from '#server/database/client';
import { assistantsOf, createAssistant } from '#server/database/assistants';
import { nowIso } from '#server/http/context';
import { kvOf, oauthError, oauthHeaders, readRecord } from '#server/http/oauth';
import { TOKEN_PREFIX, MAX_ASSISTANTS } from '#server/utils/assistant';
import { generateToken, hashToken } from '#server/utils/crypto';
import {
  tokenSchema,
  verifierMatches,
  type CodeRecord,
} from '#server/utils/oauth';

// The AI trades its code for the token of its assistant (RFC 6749 and
// 7636, ticket 133). The code lives once, for ten minutes, and is bound
// to the AI, to its address and to the PKCE verifier. The token is the
// one of an assistant plugged by its owner: kept as its hash, shown here
// once, and cut at once by « Débrancher ». It has no end date: the person
// decides when it ends, and no refresh token is kept to steal.
export default defineEventHandler(async (event) => {
  const kv = kvOf(event);
  const parsed = tokenSchema.safeParse(await readBody(event));
  if (!parsed.success) {
    return oauthError(
      event,
      'invalid_request',
      'An authorization code trade with a PKCE verifier is expected.',
    );
  }
  const trade = parsed.data;
  const codeHash = await hashToken(trade.code);
  const key = `code:${codeHash}`;
  const record = await readRecord<CodeRecord>(kv, key);
  // Once only: gone before it is checked, so a wrong try burns it too.
  await kv.delete(key);
  if (
    !record ||
    record.clientId !== trade.client_id ||
    record.redirectUri !== trade.redirect_uri ||
    !(await verifierMatches(trade.code_verifier, record.challenge))
  ) {
    return oauthError(event, 'invalid_grant', 'This code does not work.');
  }
  const db = useDb(event);
  if ((await assistantsOf(db, record.accountId)).length >= MAX_ASSISTANTS) {
    return oauthError(
      event,
      'access_denied',
      'This account has too many assistants plugged.',
    );
  }
  const token = `${TOKEN_PREFIX}${generateToken()}`;
  await createAssistant(
    db,
    {
      accountId: record.accountId,
      name: record.name,
      tokenHash: await hashToken(token),
      canWrite: record.write,
      canClaim: record.claim,
      canOrganize: record.organize ?? false,
    },
    nowIso(),
  );
  oauthHeaders(event);
  setResponseHeader(event, 'pragma', 'no-cache');
  return { access_token: token, token_type: 'Bearer' };
});
