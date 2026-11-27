import { newId } from '#server/http/context';
import {
  kvOf,
  oauthError,
  oauthHeaders,
  writeRecord,
} from '#server/http/oauth';
import {
  CLIENT_TTL,
  clientNameOf,
  registrationSchema,
  type ClientRecord,
} from '#server/utils/oauth';

// An AI registers itself (RFC 7591, ticket 133): a public client, with the
// addresses it may be sent back to. It is kept a few weeks, and forgotten
// if it never comes back. Nothing here is a secret; nothing opens by it.
export default defineEventHandler(async (event) => {
  const kv = kvOf(event);
  const parsed = registrationSchema.safeParse(await readBody(event));
  if (!parsed.success) {
    return oauthError(
      event,
      'invalid_client_metadata',
      'A public client with secure redirect addresses is expected.',
    );
  }
  const client: ClientRecord = {
    name: clientNameOf(parsed.data.client_name),
    redirectUris: [...new Set(parsed.data.redirect_uris)],
  };
  const id = newId();
  await writeRecord(kv, `client:${id}`, client, CLIENT_TTL);
  oauthHeaders(event);
  setResponseStatus(event, 201);
  return {
    client_id: id,
    client_name: client.name || undefined,
    redirect_uris: client.redirectUris,
    token_endpoint_auth_method: 'none',
    grant_types: ['authorization_code'],
    response_types: ['code'],
  };
});
