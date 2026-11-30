import { appUrl } from '#server/http/context';
import { robotsTxt } from '#shared/utils/seo';

// `/robots.txt` (ticket 187): the three pages made to be found are open,
// the rest is closed. Public, plain text, kept an hour.
export default defineEventHandler((event) => {
  setResponseHeader(event, 'Content-Type', 'text/plain; charset=utf-8');
  setResponseHeader(event, 'Cache-Control', 'public, max-age=3600');
  return robotsTxt(appUrl(event, ''));
});
