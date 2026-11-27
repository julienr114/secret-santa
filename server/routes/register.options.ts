import { oauthHeaders } from '#server/http/oauth';

// The preflight of an AI that runs in a browser (ticket 133).
export default defineEventHandler((event) => {
  oauthHeaders(event);
  setResponseStatus(event, 204);
  return '';
});
