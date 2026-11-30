import { appUrl } from '#server/http/context';
import { sitemapXml } from '#shared/utils/seo';

// `/sitemap.xml` (ticket 187): the three pages made to be found, by their
// canonical address. Never a page that carries a token or an account.
export default defineEventHandler((event) => {
  setResponseHeader(event, 'Content-Type', 'application/xml; charset=utf-8');
  setResponseHeader(event, 'Cache-Control', 'public, max-age=3600');
  return sitemapXml(appUrl(event, ''));
});
