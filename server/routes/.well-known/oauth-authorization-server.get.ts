import { secretsOf } from '#server/http/context';
import { oauthHeaders } from '#server/http/oauth';
import { serverMetadata } from '#server/utils/oauth';

// What the authorisation server says of itself (RFC 8414, ticket 133).
export default defineEventHandler((event) => {
  oauthHeaders(event);
  return serverMetadata(secretsOf(event).baseUrl);
});
