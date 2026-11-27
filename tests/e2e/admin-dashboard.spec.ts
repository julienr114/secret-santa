import {
  expect,
  test,
  type APIRequestContext,
  type Page,
} from '@playwright/test';
import { apiLogin, hydrated, heading } from './helpers';

// « Administration » (ticket 127, V3Admin): who uses the app, what waits and
// what is only to watch, the caps, the switches, what runs by itself and
// the version online. The tiles go where the spec says: « comptes » to the
// accounts, « événements » to the events, « emails envoyés » down to the
// caps, « listes » nowhere. Nothing here names a person.
test.describe.configure({ mode: 'serial' });

const SUPER = 'super-dashboard@example.com';
const state: { api?: APIRequestContext } = {};

// One login for the whole file: an address may only ask for a few links an
// hour, so the pages take the cookies of this one.
test.beforeAll(async ({ playwright, baseURL }) => {
  state.api = await playwright.request.newContext({ baseURL });
  await apiLogin(state.api, SUPER);
});

test.afterAll(async () => {
  await state.api?.dispose();
});

/** Opens the administration as the super-admin. */
const openAdmin = async (page: Page) => {
  await page.context().addCookies((await state.api!.storageState()).cookies);
  await page.goto('/admin');
  await hydrated(page);
};

test('the page has its blocks, in the order of the mockup', async ({
  page,
}) => {
  await openAdmin(page);
  await expect(heading(page)).toHaveText('Administration');
  const titles = page.locator('main h2');
  await expect(titles).toHaveText([
    'Qui s’en sert',
    'À traiter et à surveiller',
    'Les plafonds',
    'En cas d’urgence',
    'Ce qui tourne tout seul',
    'Outils',
  ]);
  // The old gauge of capacity and the « Tout voir » block are gone.
  await expect(page.getByTestId('capacity')).toHaveCount(0);
  await expect(page.locator('main')).not.toContainText('Tout voir');
});

test('the four tiles lead where they should', async ({ page }) => {
  await openAdmin(page);
  await expect(page.getByTestId('tile-accounts')).toContainText('comptes');
  await expect(page.getByTestId('tile-accounts')).toHaveAttribute(
    'href',
    '/admin/comptes',
  );
  await expect(page.getByTestId('tile-events')).toContainText('événement');
  await expect(page.getByTestId('tile-events')).toHaveAttribute(
    'href',
    '/admin/groupes',
  );
  // « listes » leads nowhere: no link, no arrow.
  await expect(page.getByTestId('tile-lists')).toContainText('liste');
  await expect(page.getByTestId('tile-lists')).not.toHaveAttribute('href');
  await expect(page.getByTestId('tile-lists').locator('svg')).toHaveCount(0);
  // « emails envoyés » goes down to the caps.
  await expect(page.getByTestId('tile-emails')).toContainText('email');
  await expect(page.getByTestId('tile-emails')).toHaveAttribute(
    'href',
    /#plafonds$/,
  );
});

test('the period changes the line under the tiles, not the big number', async ({
  page,
}) => {
  await openAdmin(page);
  // The big number alone: the line under it moves while other accounts sign up.
  const big = page.getByTestId('tile-accounts').locator('span span').first();
  const total = await big.textContent();
  await expect(page.getByTestId('usage')).toContainText('les 7 derniers jours');
  await page.getByTestId('period').getByText('12 mois').click();
  await expect(page.getByTestId('usage')).toContainText('les 12 derniers mois');
  await expect(big).toHaveText(total ?? '');
  await page.getByTestId('period').getByText('30 jours').click();
  await expect(page.getByTestId('usage')).toContainText(
    'les 30 derniers jours',
  );
});

test('what runs by itself says it has not run yet, and the version', async ({
  page,
}) => {
  await openAdmin(page);
  const tasks = page.getByTestId('tasks');
  for (const name of [
    'Résumé du matin',
    'Rappels avant le jour J',
    'Devine qui',
    'Comptes inactifs',
  ]) {
    await expect(tasks).toContainText(name);
  }
  // No scheduled run in the tests: a task that never ran is not red.
  await expect(page.getByTestId('job-reminders')).toHaveAttribute(
    'data-state',
    'never',
  );
  await expect(page.getByTestId('job-reminders')).toContainText(
    'Pas encore passé',
  );
  await expect(page.getByTestId('version')).toContainText('Version en ligne');
});

test('without the token of Cloudflare, its own dashboard is the way', async ({
  page,
}) => {
  await openAdmin(page);
  await expect(page.getByTestId('cap-requestsDay')).toHaveCount(0);
  await expect(page.getByTestId('cap-spendMonth')).toHaveCount(0);
  await expect(
    page.getByTestId('cap-cloudflare').getByRole('link'),
  ).toHaveAttribute('href', 'https://dash.cloudflare.com/');
});

test('the dashboard answers a super-admin only, with no person in it', async ({
  playwright,
  baseURL,
}) => {
  const anonymous = await playwright.request.newContext({ baseURL });
  expect((await anonymous.get('/api/admin/dashboard')).status()).toBe(401);
  expect((await anonymous.get('/api/admin/badge')).status()).toBe(401);
  await anonymous.dispose();
  const answer = await state.api!.get('/api/admin/dashboard?periode=30d');
  expect(answer.status()).toBe(200);
  const body = await answer.text();
  expect(JSON.parse(body).period).toBe('30d');
  // Numbers and words of the app, never an address.
  expect(body).not.toContain('@');
});
