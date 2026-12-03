import { expect, test } from '@playwright/test';
import { apiLogin, heading, hydrated } from './helpers';

// Ticket 180 (V3Prenom): no account without a first name. An address with
// no account proves itself by its link, then gives its first name on
// « Comment tu t'appelles ? »: the account is born there, and the page
// asked for opens. Before, there is only a proved address in the session.
test.describe.configure({ mode: 'serial' });

const HOLDER = 'prenom-teneur@example.com';
const KNOWN = 'prenom-connu@example.com';
const NEWCOMER = 'prenom-nouveau@example.com';
const state = { token: '' };

test.beforeAll(async ({ playwright, baseURL }) => {
  const api = await playwright.request.newContext({ baseURL });
  await apiLogin(api, HOLDER, 'Hugo');
  const { id } = await (
    await api.post('/api/lists', {
      data: { icon: { emoji: '❄️', color: 'night' }, title: 'Noël à nommer' },
    })
  ).json();
  const place = await (
    await api.post(`/api/lists/${id}/people`, {
      data: {
        newMember: { firstName: 'Léo', avatar: { emoji: '🚀', color: 'pine' } },
      },
    })
  ).json();
  await api.post(`/api/lists/${id}/ideas`, {
    data: { listPersonId: place.id, text: 'Une idée de cadeau' },
  });
  const { token } = await (
    await api.post(`/api/lists/${id}/share`, { data: {} })
  ).json();
  expect(token, 'the list is shared').toBeTruthy();
  state.token = token;
  const known = await playwright.request.newContext({ baseURL });
  await apiLogin(known, KNOWN, 'Zoé');
  await known.dispose();
  await api.dispose();
});

test('the link answers the same for an address with an account and one without', async ({
  playwright,
  baseURL,
}) => {
  const visitor = await playwright.request.newContext({ baseURL });
  const known = await visitor.post('/api/auth/link', {
    data: { email: KNOWN },
  });
  const fresh = await visitor.post('/api/auth/link', {
    data: { email: 'prenom-inconnu@example.com' },
  });
  expect(fresh.status()).toBe(known.status());
  expect(Object.keys(await fresh.json()).toSorted()).toEqual(
    Object.keys(await known.json()).toSorted(),
  );
  await visitor.dispose();
});

test('a proved address has no account until it gives its first name', async ({
  playwright,
  baseURL,
}) => {
  const api = await playwright.request.newContext({ baseURL });
  const { devLink } = await (
    await api.post('/api/auth/link', { data: { email: NEWCOMER } })
  ).json();
  const confirmed = await api.post('/api/auth/confirm', {
    data: { token: new URL(devLink).pathname.split('/').at(-1) },
  });
  expect(confirmed.status()).toBe(200);
  expect(await confirmed.json()).toEqual({ user: null, pending: true });
  // Not logged in: nothing an account may read or write.
  expect((await api.get('/api/auth/sessions')).status()).toBe(401);
  expect((await api.get('/api/admin/groups')).status()).toBe(401);
  // Blank, or an address: refused, and still no account.
  expect(
    (await api.post('/api/auth/name', { data: { firstName: '   ' } })).status(),
  ).toBe(400);
  expect(
    (
      await api.post('/api/auth/name', {
        data: { firstName: 'https://exemple.fr' },
      })
    ).status(),
  ).toBe(400);
  expect((await api.get('/api/auth/sessions')).status()).toBe(401);
  const named = await api.post('/api/auth/name', {
    data: { firstName: 'Nolwenn' },
  });
  expect(named.status()).toBe(200);
  expect((await api.get('/api/auth/sessions')).status()).toBe(200);
  await api.dispose();
});

test('without a proved address, nothing is created', async ({
  playwright,
  baseURL,
}) => {
  const api = await playwright.request.newContext({ baseURL });
  expect(
    (
      await api.post('/api/auth/name', { data: { firstName: 'Zéro' } })
    ).status(),
  ).toBe(401);
  await api.dispose();
});

test('a new address gives its first name, then reaches the list it wanted', async ({
  page,
}) => {
  const email = 'prenom-liste@example.com';
  await page.goto(`/login?next=${encodeURIComponent(`/l/${state.token}`)}`);
  await hydrated(page);
  await page.getByLabel('Adresse email').fill(email);
  await page.getByRole('button', { name: 'Recevoir mon lien' }).click();
  await page.getByRole('link', { name: /Mode développement/ }).click();
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await expect(page).toHaveURL(/\/prenom\?next=/);
  await expect(heading(page)).toHaveText('Comment tu t’appelles ?');
  const submit = page.getByTestId('first-name-submit');
  await expect(submit).toBeDisabled();
  await page.getByLabel('Ton prénom').fill('Lou');
  await submit.click();
  await expect(page).toHaveURL(new RegExp(`/l/${state.token}`));
  // One person on the list: they are the title (ticket 221).
  await expect(page.getByTestId('solo-person')).toHaveText('Léo');
  await page.goto('/compte');
  await hydrated(page);
  await expect(page.getByTestId('profile').getByLabel('Prénom')).toHaveValue(
    'Lou',
  );
});

test('every other page sends a proved address back to its first name', async ({
  page,
}) => {
  await page.goto('/login');
  await hydrated(page);
  await page.getByLabel('Adresse email').fill('prenom-detour@example.com');
  await page.getByRole('button', { name: 'Recevoir mon lien' }).click();
  await page.getByRole('link', { name: /Mode développement/ }).click();
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await expect(page).toHaveURL(/\/prenom$/);
  await page.goto('/compte');
  await expect(page).toHaveURL(/\/prenom\?next=(%2F|\/)compte/);
  await page.getByLabel('Ton prénom').fill('Noé');
  await page.getByTestId('first-name-submit').click();
  // The page asked for opens, named (ticket 197): `next` takes any page of
  // the app. The URL is read without its query: `/prenom?next=/compte` also
  // ends with `/compte`, and a test that took it for the account page passed
  // before the page had moved and failed after (ticket 195).
  await expect(page).toHaveURL(/^[^?]*\/compte$/);
  await expect(page.getByTestId('profile')).toBeVisible();
  await expect(page.getByTestId('profile').getByLabel('Prénom')).toHaveValue(
    'Noé',
  );
});

test('« Créer un compte » gives the first name at once: no second question', async ({
  page,
}) => {
  await page.goto('/login?mode=signup');
  await hydrated(page);
  await page.getByLabel('Prénom').fill('Mila');
  await page.getByLabel('Adresse email').fill('prenom-creer@example.com');
  await page
    .getByRole('button', { name: /Créer mon compte|Recevoir mon lien/ })
    .click();
  await page.getByRole('link', { name: /Mode développement/ }).click();
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await expect(heading(page)).toHaveText('Bonjour Mila');
});

test('an organiser given by address only needs a first name when the address is new', async ({
  playwright,
  baseURL,
}) => {
  const admin = await playwright.request.newContext({ baseURL });
  await apiLogin(admin, 'prenom-chef@example.com', 'Chef');
  const refused = await admin.post('/api/admin/groups', {
    data: { name: 'Sans prénom', organizers: ['prenom-orga-neuf@example.com'] },
  });
  expect(refused.status()).toBe(400);
  expect((await refused.json()).statusMessage).toBe('first_name_required');
  const named = await admin.post('/api/admin/groups', {
    data: {
      name: 'Avec prénom',
      organizers: [
        { firstName: 'Orga', email: 'prenom-orga-neuf@example.com' },
      ],
    },
  });
  expect(named.status()).toBe(201);
  await admin.dispose();
});
