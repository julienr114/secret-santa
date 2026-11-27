import type { H3Event } from 'h3';
import { useDb } from '#server/database/client';
import { findAssistantByToken } from '#server/database/assistants';
import { answer } from '#server/assistant/mcp';
import { dataKeyOf, nowIso, secretsOf } from '#server/http/context';
import { hashToken } from '#server/utils/crypto';
import { bearerOf } from '#server/utils/assistant';
import { challengeHeader } from '#server/utils/oauth';
import {
  RATE_LIMITERS,
  withinRate,
  type RateLimitBinding,
} from '#server/utils/rateLimit';

// The MCP endpoint (ticket 133, docs/spec/v3/assistant.md): stateless,
// Streamable HTTP, a POST for each message. The token of an assistant
// plugged by its owner, never the cookie of a session. The origin guard
// of every write (`server/middleware/origin.ts`) already refuses a
// browser sending from another site.
const unauthorised = (event: H3Event) => {
  // Tells the AI where to find out how to be authorised (RFC 9728).
  setResponseHeader(
    event,
    'www-authenticate',
    challengeHeader(secretsOf(event).baseUrl),
  );
  return createError({ statusCode: 401, statusMessage: 'unauthorized' });
};

export default defineEventHandler(async (event) => {
  if (event.method !== 'POST') {
    setResponseHeader(event, 'allow', 'POST');
    throw createError({ statusCode: 405, statusMessage: 'method_not_allowed' });
  }
  const token = bearerOf(getRequestHeader(event, 'authorization'));
  if (!token) throw unauthorised(event);
  const db = useDb(event);
  const found = await findAssistantByToken(db, await hashToken(token));
  if (!found || found.account.disabledAt) throw unauthorised(event);
  // The rate of a person, by assistant (the bindings of wrangler.toml).
  if (secretsOf(event).rateLimits) {
    const env = (event.context.cloudflare?.env ?? {}) as Record<
      string,
      RateLimitBinding | undefined
    >;
    if (
      !(await withinRate(
        env[RATE_LIMITERS.write],
        `assistant:${found.assistant.id}`,
      ))
    ) {
      throw createError({
        statusCode: 429,
        statusMessage: 'too_many_requests',
      });
    }
  }
  const body = await readBody(event);
  const base = {
    db,
    account: found.account,
    assistant: found.assistant,
    dataKey: await dataKeyOf(event),
  };
  const now = nowIso();
  const messages: unknown[] = Array.isArray(body) ? body : [body];
  const replies = (
    await Promise.all(messages.map((message) => answer(base, message, now)))
  ).filter((reply) => reply !== null);
  // Only notifications: nothing to say.
  if (replies.length === 0) {
    setResponseStatus(event, 202);
    return '';
  }
  setResponseHeader(event, 'cache-control', 'no-store');
  return Array.isArray(body) ? replies : replies[0];
});
