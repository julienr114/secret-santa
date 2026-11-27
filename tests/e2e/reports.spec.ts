import { expect, test, type APIRequestContext } from '@playwright/test';
import { apiLogin, hydrated, heading } from './helpers';

// « Signaler » (ticket 132, Signaler, SignalerEnvoye, AdminSignalements,
// AdminSignalement, V3ListeLienArrete(Repliee)): a page opened by a link is
// reported without an account; it reaches the super-admin, who stops the
// public link of the list: the address no longer opens it for those who are
// not in an event it is shared in; the holder reads why in the bar of the
// list, where « Tout le monde » is shut; the decision can be taken back.
// The contact address is in the configuration: the rules of use and
// security.txt are published (without it they answer 404).
test.describe.configure({ mode: 'serial' });

const SUPER = 'super-reports@example.com';
const HOLDER = 'holder-reports@example.com';
const REASON = 'La liste donne le prénom et l’âge d’un enfant sans accord.';
const state: { id: string; token: string; api?: APIRequestContext } = {
  id: '',
  token: '',
};

test.beforeAll(async ({ playwright, baseURL }) => {
  const api = await playwright.request.newContext({ baseURL });
  await apiLogin(api, HOLDER);
  const made = await api.post('/api/lists', {
    data: { icon: { emoji: '❄️', color: 'night' }, title: 'Noël à signaler' },
  });
  state.id = ((await made.json()) as { id: string }).id;
  const place = await (
    await api.post(`/api/lists/${state.id}/people`, {
      data: {
        newMember: {
          firstName: 'Léo',
          avatar: { emoji: '🚀', color: 'pine' },
        },
      },
    })
  ).json();
  await api.post(`/api/lists/${state.id}/ideas`, {
    data: { listPersonId: place.id, text: 'Un circuit de billes' },
  });
  const shared = await api.post(`/api/lists/${state.id}/share`, { data: {} });
  state.token = ((await shared.json()) as { token: string }).token;
  state.api = api;
});

test('a visitor reports the page without an account', async ({ page }) => {
  await page.goto(`/l/${state.token}`);
  await hydrated(page);
  await page.getByTestId('report-link').click();
  await expect(page).toHaveURL(/\/signaler\?via=list/);
  await expect(heading(page)).toHaveText('Signaler cette page');
  await expect(page.locator('main')).toContainText('Noël à signaler');
  await page
    .getByRole('radio', { name: /Des informations sur moi ou sur un enfant/ })
    .check();
  await page.locator('#report-message').fill('Le prénom de mon fils.');
  await page.getByTestId('report-submit').click();
  await expect(page.getByTestId('report-sent')).toContainText(
    'Signalement reçu',
  );
  // No address left: no acknowledgement promised.
  await expect(page.getByTestId('report-sent')).not.toContainText(
    'accusé de réception',
  );
});

test('a link that leads nowhere, or a bad address, is refused', async ({
  request,
}) => {
  const unknown = await request.post('/api/report', {
    data: { via: 'list', token: 'nope', reason: 'other' },
  });
  expect(unknown.status()).toBe(404);
  const bad = await request.post('/api/report', {
    data: {
      via: 'list',
      token: state.token,
      reason: 'other',
      email: 'https://spam.example',
    },
  });
  expect(bad.status()).toBe(400);
});

test('the report reaches the super-admin, who stops the public link', async ({
  page,
}) => {
  await apiLogin(page.request, SUPER);
  await page.goto('/admin');
  await hydrated(page);
  await expect(page.getByTestId('watch-reports')).toBeVisible();
  // The badge of the « Admin » tab counts what waits for a decision
  // (ticket 127): the one report, and nothing else.
  await expect(page.getByTestId('admin-count')).toHaveText('1');
  await page.getByTestId('watch-reports').click();
  await expect(page).toHaveURL(/\/admin\/signalements$/);
  const line = page
    .getByTestId('reports-open')
    .getByTestId('report-line')
    .filter({ hasText: 'Noël à signaler' });
  await expect(line).toBeVisible();
  await line.click();
  await expect(page.getByTestId('report-what')).toContainText(
    'Des informations sur moi ou sur un enfant',
  );
  await expect(page.getByTestId('report-what')).toContainText(
    'Le prénom de mon fils.',
  );
  await page
    .getByRole('radio', { name: 'Arrêter le lien public de cette liste' })
    .check();
  const send = page.getByTestId('report-decide');
  await expect(send).toBeDisabled();
  await page.locator('#report-reason').fill(REASON);
  await send.click();
  await expect(page).toHaveURL(/\/admin\/signalements$/);
  await expect(
    page
      .getByTestId('reports-done')
      .getByTestId('report-line')
      .filter({ hasText: 'Noël à signaler' }),
  ).toContainText('Lien arrêté');
  // Decided: nothing waits any more, the badge is gone.
  await page.goto('/admin');
  await hydrated(page);
  await expect(page.getByTestId('tab-bar')).toBeVisible();
  await expect(page.getByTestId('admin-count')).toHaveCount(0);
});

test('the address no longer opens the list for a stranger', async ({
  request,
}) => {
  const opened = await request.get(`/api/l/${state.token}`);
  expect(opened.status()).toBe(401);
});

test('the holder reads why in the bar, and « Tout le monde » is shut', async ({
  page,
}) => {
  await apiLogin(page.request, HOLDER);
  await page.goto(`/listes/${state.id}`);
  await hydrated(page);
  await expect(page.getByTestId('share-stage')).toContainText(
    'Lien public arrêté',
  );
  await expect(page.getByTestId('share-open')).toHaveText('Pourquoi ?');
  await page.getByTestId('share-open').click();
  await expect(page.getByTestId('share-stopped')).toContainText(
    'Arrêté par l’administrateur',
  );
  await expect(page.getByTestId('share-stopped-why')).toHaveText(REASON);
  await expect(
    page.getByTestId('sharing-choice').getByRole('radio').last(),
  ).toBeDisabled();
  // The list is still there, and its holder cannot open it to everyone.
  const again = await page.request.put(`/api/lists/${state.id}/sharing`, {
    data: { parties: [], givers: [], isPublic: true },
  });
  expect(again.status()).toBe(409);
});

test('the line of « Quoi de neuf » opens the bar on why', async ({ page }) => {
  await apiLogin(page.request, HOLDER);
  await page.goto(`/listes/${state.id}?pourquoi=1`);
  await hydrated(page);
  await expect(page.getByTestId('share-stopped')).toBeVisible();
});

test('the decision can be taken back', async ({ page }) => {
  await apiLogin(page.request, SUPER);
  await page.goto('/admin/signalements');
  await hydrated(page);
  await page
    .getByTestId('reports-done')
    .getByTestId('report-line')
    .filter({ hasText: 'Noël à signaler' })
    .click();
  await page.getByTestId('report-reopen').click();
  await expect(page.getByTestId('report-decisions')).toBeVisible();
  const opened = await page.request.get('/api/admin/reports');
  expect(opened.ok()).toBe(true);
  await apiLogin(page.request, HOLDER);
  const again = await page.request.put(`/api/lists/${state.id}/sharing`, {
    data: { parties: [], givers: [], isPublic: true },
  });
  expect(again.ok()).toBe(true);
});

test('with the contact address, the rules and security.txt are published', async ({
  page,
  request,
}) => {
  await page.goto('/regles-d-usage');
  await hydrated(page);
  await expect(heading(page)).toHaveText('Les règles d’usage');
  await expect(page.getByTestId('usage-not')).toBeVisible();
  await expect(page.getByTestId('usage-age')).toContainText('15 ans');
  const security = await request.get('/.well-known/security.txt');
  expect(security.status()).toBe(200);
  expect(await security.text()).toContain('Contact: mailto:contact@');
});

test('the account creation says the rules are accepted', async ({ page }) => {
  await page.goto('/login?mode=signup');
  await hydrated(page);
  await expect(page.getByTestId('login-rules')).toContainText(
    'les règles d’usage',
  );
});
