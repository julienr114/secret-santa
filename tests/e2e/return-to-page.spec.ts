import { expect, test, type Page } from '@playwright/test';
import { apiLogin, heading, hydrated } from './helpers';

// Ticket 197 (Q-068): after the login or « Comment tu t'appelles ? », one
// goes back to the page one wanted, and only to a page of the app. The rule
// of the address is tested on its own (`shared/utils/safeNext.test.ts`);
// here, the whole way: a page that needs an account, the login, the first
// name, the page.
test.describe.configure({ mode: 'serial' });

const KNOWN = 'retour-connu@example.com';
const NEWCOMER = 'retour-nouveau@example.com';
const STRANGER = 'retour-etranger@example.com';

test.beforeAll(async ({ playwright, baseURL }) => {
  const api = await playwright.request.newContext({ baseURL });
  await apiLogin(api, KNOWN, 'Zoé');
  await api.dispose();
});

/** Asks for the link of an address, and uses it. */
const logIn = async (page: Page, email: string) => {
  await page.getByLabel('Adresse email').fill(email);
  await page.getByRole('button', { name: 'Recevoir mon lien' }).click();
  await page.getByRole('link', { name: /Mode développement/ }).click();
  // The page of the link must be alive before the button is touched.
  await hydrated(page);
  await page.getByRole('button', { name: 'Se connecter' }).click();
};

// The query of an address read apart: `/prenom?next=/compte` also ends with
// `/compte`, and a test that took it for the page passed too early (ticket
// 195).
const ON_COMPTE = /^[^?]*\/compte$/;
const ON_HOME = /^[^?]*\/$/;

test('a page that needs an account, without one: the login, then the page', async ({
  page,
}) => {
  await page.goto('/compte');
  await expect(page).toHaveURL(/\/login\?next=(%2F|\/)compte/);
  await hydrated(page);
  await logIn(page, KNOWN);
  await expect(page).toHaveURL(ON_COMPTE);
  await expect(page.getByTestId('profile')).toBeVisible();
});

test('a new address: the login, its first name, then the page asked for', async ({
  page,
}) => {
  await page.goto('/compte');
  await expect(page).toHaveURL(/\/login\?next=(%2F|\/)compte/);
  await hydrated(page);
  await logIn(page, NEWCOMER);
  await expect(page).toHaveURL(/\/prenom\?next=(%2F|\/)compte/);
  await page.getByLabel('Ton prénom').fill('Noé');
  await page.getByTestId('first-name-submit').click();
  await expect(page).toHaveURL(ON_COMPTE);
  await expect(page.getByTestId('profile')).toBeVisible();
});

test('the query and the anchor of the page asked for are kept', async ({
  page,
}) => {
  await page.goto('/login?next=%2Fcompte%3Fx%3D1%23emails');
  await hydrated(page);
  await logIn(page, KNOWN);
  await expect(page).toHaveURL(/\/compte\?x=1#emails$/);
  await expect(page.getByTestId('profile')).toBeVisible();
});

test('an address of another site in `next` leads home, never out of the app', async ({
  page,
}) => {
  await page.goto('/login?next=//exemple.com');
  await hydrated(page);
  await logIn(page, KNOWN);
  await expect(page).toHaveURL(ON_HOME);
  await expect(heading(page)).toHaveText('Bonjour Zoé');
});

test('a new address with a hostile `next` gives its first name, then the home', async ({
  page,
}) => {
  await page.goto('/login?next=https://exemple.com/compte');
  await hydrated(page);
  await logIn(page, STRANGER);
  await expect(page).toHaveURL(/\/prenom$/);
  await page.getByLabel('Ton prénom').fill('Ève');
  await page.getByTestId('first-name-submit').click();
  await expect(page).toHaveURL(ON_HOME);
  await expect(heading(page)).toHaveText('Bonjour Ève');
});

test('the login page is never a page to go back to', async ({ page }) => {
  await page.goto('/login?next=%2Flogin');
  await hydrated(page);
  await logIn(page, KNOWN);
  await expect(page).toHaveURL(ON_HOME);
});
