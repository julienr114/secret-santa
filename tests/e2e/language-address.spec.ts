import { expect, test } from '@playwright/test';
import { apiLogin, hydrated } from './helpers';

// The language is in the address (ticket 189): French at the root, `/en/…`
// and `/de/…` for the others. The page says it (`<html lang>`, its texts,
// its title), its links keep it, the choice of the language keeps the page,
// and the old ways (`?lang=`, the cookie, the browser at the root) lead to
// the address that says it.
const lang = (page: import('@playwright/test').Page) =>
  page.locator('html').getAttribute('lang');

test('each public page answers in the language of its address', async ({
  page,
}) => {
  await page.goto('/en');
  await hydrated(page);
  expect(await lang(page)).toBe('en');
  await expect(page.getByTestId('landing')).toContainText(
    'The surprise, without the duplicates.',
  );
  await page.goto('/de/ia');
  await hydrated(page);
  expect(await lang(page)).toBe('de');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('KI');
  await page.goto('/en/login');
  await hydrated(page);
  expect(await lang(page)).toBe('en');
  await expect(page.getByRole('heading', { level: 1 })).not.toContainText(
    'Ton adresse',
  );
  await page.goto('/ia');
  await hydrated(page);
  expect(await lang(page)).toBe('fr');
});

test('its links keep the language, as they are written and as they lead', async ({
  page,
}) => {
  await page.goto('/de');
  await hydrated(page);
  const hrefs = await page
    .locator('a[href^="/"]')
    .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href')));
  expect(hrefs.length).toBeGreaterThan(3);
  for (const href of hrefs) {
    // A page of the app: with its language. A file or an API: as it is.
    if (/^\/(landing|emoji|_nuxt|api|llms|icon|favicon)/.test(href ?? '')) {
      continue;
    }
    expect(href, `${href}`).toMatch(/^\/de(\/|\?|$)/);
  }
  await page.getByTestId('landing-login-top').click();
  await expect(page).toHaveURL(/\/de\/login$/);
});

test('a page tells its versions to the engines, with the default one', async ({
  page,
}) => {
  await page.goto('/en/ia');
  await hydrated(page);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    /\/en\/ia$/,
  );
  const alternates = await page
    .locator('link[rel="alternate"][hreflang]')
    .evaluateAll((nodes) =>
      nodes.map((node) => [
        node.getAttribute('hreflang'),
        new URL(node.getAttribute('href') ?? '').pathname,
      ]),
    );
  expect(alternates).toEqual([
    ['fr', '/ia'],
    ['en', '/en/ia'],
    ['de', '/de/ia'],
    ['x-default', '/ia'],
  ]);
  await expect(
    page.locator('meta[property="og:image"]').first(),
  ).toHaveAttribute('content', /\/landing\/og-en\.png$/);
  await expect(page).toHaveTitle(/Connect your AI/);
});

test('the choice of the language keeps the page', async ({ page }) => {
  await page.goto('/en/ia');
  await hydrated(page);
  await page.getByRole('button', { name: /language/i }).click();
  await page.getByRole('menuitemcheckbox', { name: 'Deutsch' }).click();
  await expect(page).toHaveURL(/\/de\/ia$/);
  // The attribute follows the address a moment after it: it is waited for.
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await page.getByRole('button', { name: /Sprache/i }).click();
  await page.getByRole('menuitemcheckbox', { name: 'Français' }).click();
  await expect(page).toHaveURL(/\/ia$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  // Kept: the root now opens in French, whatever the browser says.
  await page.goto('/');
  await expect(page).toHaveURL(/\/$/);
});

test('?lang= goes for good to the address that says the language, and keeps the choice', async ({
  request,
}) => {
  const response = await request.get('/ia?lang=de', { maxRedirects: 0 });
  expect(response.status()).toBe(301);
  expect(response.headers().location).toBe('/de/ia');
  expect(response.headers()['set-cookie']).toContain('i18n_redirected=de');
  const back = await request.get('/de/ia?lang=fr', { maxRedirects: 0 });
  expect(back.status()).toBe(301);
  expect(back.headers().location).toBe('/ia');
  // A language that does not exist is only dropped.
  const odd = await request.get('/ia?lang=es', { maxRedirects: 0 });
  expect(odd.status()).toBe(301);
  expect(odd.headers().location).toBe('/ia');
});

test('the cookie of the old choice, on an address without language, leads to the one that says it', async ({
  playwright,
  baseURL,
}) => {
  const german = await playwright.request.newContext({
    baseURL,
    extraHTTPHeaders: { cookie: 'locale=de' },
  });
  const moved = await german.get('/ia/outils?x=1', { maxRedirects: 0 });
  expect(moved.status()).toBe(302);
  expect(moved.headers().location).toBe('/de/ia/outils?x=1');
  // It is used once: the old cookie goes, and the module's one is set.
  expect(moved.headers()['set-cookie']).toContain('i18n_redirected=de');
  expect(moved.headers()['set-cookie']).toMatch(/locale=;/);
  // An address that has its language, an API or a file stay as they are.
  expect((await german.get('/en/ia', { maxRedirects: 0 })).status()).toBe(200);
  expect((await german.get('/api/health', { maxRedirects: 0 })).status()).toBe(
    200,
  );
  expect((await german.get('/llms.txt', { maxRedirects: 0 })).status()).toBe(
    200,
  );
  await german.dispose();
  // A robot has no cookie: it reads French.
  const robot = await playwright.request.newContext({ baseURL });
  expect((await robot.get('/ia', { maxRedirects: 0 })).status()).toBe(200);
  await robot.dispose();
});

test('the browser’s language is read once, at the root, when nothing was chosen', async ({
  browser,
}) => {
  const context = await browser.newContext({ locale: 'de-DE' });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page).toHaveURL(/\/de$/);
  // Not on another page.
  await page.goto('/ia');
  await expect(page).toHaveURL(/\/ia$/);
  await context.close();
});

test('an email leaves with an address in the language of its reader', async ({
  playwright,
  baseURL,
}) => {
  const api = await playwright.request.newContext({ baseURL });
  const email = 'langue-adresse@example.com';
  await apiLogin(api, email);
  await api.put('/api/auth/profile', { data: { language: 'de' } });
  const link = await api.post('/api/auth/link', { data: { email } });
  const body = await link.json();
  expect(body.devLink, JSON.stringify(body)).toMatch(/\/de\/login\//);
  await api.dispose();
});
