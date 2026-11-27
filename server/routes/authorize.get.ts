import { kvOf, readRecord, writeRecord } from '#server/http/oauth';
import { generateToken } from '#server/utils/crypto';
import {
  REQUEST_TTL,
  authorizeSchema,
  clientNameOf,
  type ClientRecord,
  type RequestRecord,
} from '#server/utils/oauth';

// Where an AI sends the person (RFC 6749, ticket 133): the request is
// checked against what the AI registered, kept for a quarter of an hour,
// and the person goes on to « Brancher ton IA ? », after logging in as
// usual. An address that was not registered is never sent anywhere: the
// answer is a plain error, not a redirect.
const bad = (reason: string) =>
  createError({ statusCode: 400, statusMessage: reason });

export default defineEventHandler(async (event) => {
  const kv = kvOf(event);
  const parsed = authorizeSchema.safeParse(getQuery(event));
  if (!parsed.success) throw bad('invalid_request');
  const ask = parsed.data;
  const client = await readRecord<ClientRecord>(kv, `client:${ask.client_id}`);
  if (!client?.redirectUris.includes(ask.redirect_uri)) {
    throw bad('invalid_client');
  }
  const id = generateToken();
  const record: RequestRecord = {
    clientId: ask.client_id,
    clientName: clientNameOf(client.name),
    redirectUri: ask.redirect_uri,
    challenge: ask.code_challenge,
    state: ask.state ?? null,
  };
  await writeRecord(kv, `request:${id}`, record, REQUEST_TTL);
  setResponseHeader(event, 'cache-control', 'no-store');
  return sendRedirect(
    event,
    `/compte/assistants/autoriser?demande=${encodeURIComponent(id)}`,
    302,
  );
});
