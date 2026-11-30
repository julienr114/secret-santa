import { expect, test, type Page } from '@playwright/test';
import { apiLogin, hydrated } from './helpers';

// Search engines (ticket 187, Q-061 B): the presentation page, `/ia` and
// `/ia/outils` may be indexed, with a title, a description, an address and
// a picture; every other page keeps its `noindex`; `/robots.txt` and
// `/sitemap.xml` say the same.
/** What the page tells the robots, waited for as every read of the page. */
const robotsAre = (page: Page, content: string, message?: string) =>
  expect(page.locator('meta[name="robots"]'), message).toHaveAttribute(
    'content',
    content,
  );
const meta = (page: Page, key: string) =>
  page.locator(`meta[property="${key}"], meta[name="${key}"]`).first();

const OPEN = [
  {
    path: '/',
    title: /Under the Tree/,
    hook: 'La surprise, sans les doublons.',
  },
  { path: '/ia', title: /Brancher ton IA/, hook: 'Branche l’IA' },
  { path: '/ia/outils', title: /Le serveur MCP/, hook: 'outils' },
];

for (const { path, title, hook } of OPEN) {
  test(`${path} may be indexed, with its title, description, address and picture`, async ({
    page,
  }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    // Not hidden by a header either.
    expect(response?.headers()['x-robots-tag']).toBeUndefined();
    await hydrated(page);
    await robotsAre(page, 'index, follow');
    await expect(page).toHaveTitle(title);
    await expect(meta(page, 'description')).toHaveAttribute(
      'content',
      /.{40,}/,
    );
    await expect(meta(page, 'description')).toHaveAttribute(
      'content',
      new RegExp(hook),
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      new RegExp(`${path === '/' ? '/' : path}$`),
    );
    await expect(meta(page, 'og:title')).toHaveAttribute('content', title);
    await expect(meta(page, 'og:url')).toHaveAttribute(
      'content',
      /^https?:\/\//,
    );
    await expect(meta(page, 'og:image')).toHaveAttribute(
      'content',
      /\/landing\/og-fr\.png$/,
    );
    await expect(meta(page, 'twitter:card')).toHaveAttribute(
      'content',
      'summary_large_image',
    );
  });
}

test('the picture of the card is there, in three languages, and light', async ({
  request,
}) => {
  for (const locale of ['fr', 'en', 'de']) {
    const response = await request.get(`/landing/og-${locale}.png`);
    expect(response.status(), locale).toBe(200);
    expect(response.headers()['content-type'], locale).toContain('image/png');
    expect((await response.body()).length, locale).toBeLessThan(150_000);
  }
});

test('every other page keeps its noindex', async ({ page }) => {
  for (const path of [
    '/login',
    '/confidentialite',
    '/regles-d-usage',
    '/a-propos',
    '/mentions-legales',
    '/signaler',
  ]) {
    await page.goto(path);
    await robotsAre(page, 'noindex', path);
  }
});

test('the home of an account is not indexed, only the presentation is', async ({
  page,
}) => {
  await apiLogin(page.request, 'search-engines@example.com');
  await page.goto('/');
  await hydrated(page);
  await robotsAre(page, 'noindex');
});

test('a link by a token is closed in its answer, whatever the page', async ({
  request,
}) => {
  for (const path of ['/p/abc', '/l/abc', '/rejoindre/abc', '/login/abc']) {
    const response = await request.get(path);
    expect(response.headers()['x-robots-tag'], path).toBe('noindex');
  }
});

test('robots.txt opens the three pages, closes the rest and points to the sitemap', async ({
  request,
}) => {
  const response = await request.get('/robots.txt');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('text/plain');
  const text = await response.text();
  expect(text).toContain('Allow: /$');
  expect(text).toContain('Allow: /ia\n');
  expect(text).toContain('Allow: /ia/outils');
  // In the other languages too.
  for (const prefix of ['/en', '/de']) {
    expect(text).toContain(`Allow: ${prefix}$`);
    expect(text).toContain(`Allow: ${prefix}/ia\n`);
    expect(text).toContain(`Allow: ${prefix}/ia/outils`);
  }
  expect(text).toContain('Disallow: /\n');
  expect(text).toMatch(/Sitemap: https?:\/\/[^\s]+\/sitemap\.xml/);
  expect(text).toContain('/llms.txt');
});

test('sitemap.xml has the three pages in three languages, and no address with a token', async ({
  request,
}) => {
  const response = await request.get('/sitemap.xml');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('xml');
  const xml = await response.text();
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  expect(locs).toHaveLength(9);
  expect(locs.map((loc) => new URL(loc!).pathname)).toEqual([
    '/',
    '/en',
    '/de',
    '/ia',
    '/en/ia',
    '/de/ia',
    '/ia/outils',
    '/en/ia/outils',
    '/de/ia/outils',
  ]);
  // Each version points to the three, and French is the default.
  expect(xml).toContain('hreflang="x-default"');
  expect(xml.match(/<xhtml:link /g)).toHaveLength(36);
  for (const closed of [
    '/l/',
    '/p/',
    '/rejoindre',
    '/login',
    '/admin',
    '/compte',
    '/confidentialite',
    '/a-propos',
  ]) {
    expect(xml, closed).not.toContain(closed);
  }
});

test('llms.txt is still served', async ({ request }) => {
  const response = await request.get('/llms.txt');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('text/plain');
});
