import { expect, test } from '@playwright/test';
import { MIN_PARTICIPANTS } from '../../server/utils/draw';
import { SECRET_SANTA_LIMIT } from '../../server/utils/quota';
import { apiLogin, heading, hydrated } from './helpers';

// Ticket 196: the two buttons of the presentation page say what one comes
// to do (« Organiser un Secret Santa », « Faire ma liste de cadeaux »), the
// account comes with it, and the page asked for opens once it exists. The
// bar at the top keeps « Se connecter ». The card of the Secret Santa says
// its limits, from the code.
const KNOWN = 'landing-known@example.com';

test.beforeAll(async ({ playwright, baseURL }) => {
  const known = await playwright.request.newContext({ baseURL });
  await apiLogin(known, KNOWN, 'Zoé');
  await known.dispose();
});

/** The page asked for at the start, as the login page carries it. */
const nextOf = (url: string) => new URL(url).searchParams.get('next');

test('the buttons of the body say what one comes to do, the bar keeps « Se connecter »', async ({
  page,
}) => {
  await page.goto('/');
  await hydrated(page);
  await expect(page.getByTestId('landing-organise')).toHaveText(
    'Organiser un Secret Santa',
  );
  await expect(page.getByTestId('landing-make-list')).toHaveText(
    'Faire ma liste de cadeaux',
  );
  // Under « Prêt pour Noël ? », the same two.
  const ready = page.getByTestId('landing-ready');
  await expect(ready).toContainText('Prêt pour Noël ?');
  await expect(ready.getByTestId('landing-ready-organise')).toHaveText(
    'Organiser un Secret Santa',
  );
  await expect(ready.getByTestId('landing-ready-make-list')).toHaveText(
    'Faire ma liste de cadeaux',
  );
  // « Créer un compte » and « Se connecter » are no longer in the body.
  await expect(page.getByTestId('landing-create')).toHaveCount(0);
  await expect(page.getByTestId('landing-login')).toHaveCount(0);
  // The bar at the top does not change.
  const bar = page.getByTestId('landing-bar');
  await expect(bar.getByTestId('landing-login-top')).toHaveText('Se connecter');
  await expect(bar.getByTestId('landing-login-top')).toHaveAttribute(
    'href',
    '/login',
  );
  // Both lead to the creation of an account, with the rest in `next`.
  await expect(page.getByTestId('landing-organise')).toHaveAttribute(
    'href',
    /^\/login\?mode=signup&next=/,
  );
  await expect(page.getByTestId('landing-make-list')).toHaveAttribute(
    'href',
    /^\/login\?mode=signup&next=/,
  );
});

test('« Organiser un Secret Santa », without an account: the account, then « Pour quelle occasion ? »', async ({
  page,
}) => {
  await page.goto('/');
  await hydrated(page);
  await page.getByTestId('landing-organise').click();
  await expect
    .poll(() => nextOf(page.url()))
    .toBe('/e/nouvelle?pour=secret-santa');
  await hydrated(page);
  // « Créer un compte » gives the first name at once: no second question.
  await page.getByLabel('Prénom').fill('Mila');
  await page.getByLabel('Adresse email').fill('landing-organise@example.com');
  await page
    .getByRole('button', { name: /Créer mon compte|Recevoir mon lien/ })
    .click();
  await page.getByRole('link', { name: /Mode développement/ }).click();
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await expect(page).toHaveURL(/\/e\/nouvelle\?pour=secret-santa$/);
  await expect(heading(page)).toHaveText('Pour quelle occasion ?');
});

test('« Faire ma liste de cadeaux », with an address that already has an account: the creation of a list', async ({
  page,
}) => {
  await page.goto('/');
  await hydrated(page);
  await page.getByTestId('landing-make-list').click();
  await expect.poll(() => nextOf(page.url())).toBe('/listes/nouvelle');
  await hydrated(page);
  // Known already: its own first name stays (the one typed here is not
  // taken), and no question is asked.
  await page.getByLabel('Prénom').fill('Autre');
  await page.getByLabel('Adresse email').fill(KNOWN);
  await page
    .getByRole('button', { name: /Créer mon compte|Recevoir mon lien/ })
    .click();
  await page.getByRole('link', { name: /Mode développement/ }).click();
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await expect(page).toHaveURL(/\/listes\/[^/]+\?nouvelle=1/);
});

test('a new address that logs in without a first name gives it, and keeps the way to the creation of a list', async ({
  page,
}) => {
  await page.goto(`/login?next=${encodeURIComponent('/listes/nouvelle')}`);
  await hydrated(page);
  await page.getByLabel('Adresse email').fill('landing-detour@example.com');
  await page.getByRole('button', { name: 'Recevoir mon lien' }).click();
  await page.getByRole('link', { name: /Mode développement/ }).click();
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await expect(page).toHaveURL(/\/prenom\?next=/);
  await page.getByLabel('Ton prénom').fill('Noé');
  await page.getByTestId('first-name-submit').click();
  await expect(page).toHaveURL(/\/listes\/[^/]+\?nouvelle=1/);
});

test('already logged in, the link of a button leads straight to its page', async ({
  page,
}) => {
  await apiLogin(page.request, 'landing-connecte@example.com', 'Lou');
  await page.goto(
    `/login?mode=signup&next=${encodeURIComponent('/e/nouvelle?pour=secret-santa')}`,
  );
  await expect(page).toHaveURL(/\/e\/nouvelle\?pour=secret-santa$/);
  await expect(heading(page)).toHaveText('Pour quelle occasion ?');
  await page.goto(
    `/login?mode=signup&next=${encodeURIComponent('/listes/nouvelle')}`,
  );
  await expect(page).toHaveURL(/\/listes\/[^/]+\?nouvelle=1/);
});

test('any page of the app survives a login, but not the way in itself (ticket 197)', async ({
  page,
}) => {
  await apiLogin(page.request, 'landing-limites@example.com', 'Max');
  await page.goto(`/login?next=${encodeURIComponent('/compte')}`);
  // Logged in already: the page asked for opens (it was a narrow list of
  // two pages at the ticket 196, replaced by the rule of the ticket 197).
  await expect(page).toHaveURL(/^[^?]*\/compte$/);
  await page.goto(`/login?next=${encodeURIComponent('/prenom')}`);
  // Never the first-name page, nor the login: the home opens instead.
  await expect(page).toHaveURL(/^[^?]*\/$/);
  await expect(heading(page)).toHaveText('Bonjour Max');
});

test('the card of the Secret Santa says its limits, from the code', async ({
  page,
}) => {
  await page.goto('/');
  await hydrated(page);
  await expect(page.getByTestId('landing-santa')).toContainText(
    `De ${MIN_PARTICIPANTS} à 30 participants, et jusqu’à ${SECRET_SANTA_LIMIT} Secret Santa organisés à la fois.`,
  );
});

test('the phone of a capture shows it whole, with a zone of the colour of its bottom for the home line', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  await hydrated(page);
  const zone = page.getByTestId('phone-home-zone').first();
  await expect(zone).toBeVisible();
  // About 6 % of the width of the screen.
  await expect(zone).toHaveCSS('height', /^1[34]\.?\d*px$/);
  // The first phone shows the home: the white of the tab bar of its capture.
  await expect(zone).toHaveCSS('background-color', 'rgb(255, 255, 255)');
});
