import { secretsOf } from '#server/http/context';
import { llmsTxt } from '#server/utils/llmsTxt';

// `/llms.txt` (ticket 183): what Under the Tree says of itself to an AI
// that reads the web. Public, in English, plain text, kept an hour.
export default defineEventHandler((event) => {
  const { baseUrl, contactEmail } = secretsOf(event);
  setResponseHeader(event, 'Content-Type', 'text/plain; charset=utf-8');
  setResponseHeader(event, 'Cache-Control', 'public, max-age=3600');
  return llmsTxt({ baseUrl, contactEmail });
});
