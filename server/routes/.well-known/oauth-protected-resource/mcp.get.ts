import { secretsOf } from '#server/http/context';
import { oauthHeaders } from '#server/http/oauth';
import { resourceMetadata } from '#server/utils/oauth';

// What the resource `/mcp` says of itself (RFC 9728, ticket 133): which
// server authorises it.
export default defineEventHandler((event) => {
  oauthHeaders(event);
  return resourceMetadata(secretsOf(event).baseUrl);
});
