import {
  expect,
  test,
  type APIRequestContext,
  type Page,
} from '@playwright/test';
import { addPeople, apiLogin, heading, hydrated } from './helpers';

// « Retour » leads back where one comes from (ticket 114,
// docs/spec/v3/navigation.md): a list opened from the home, an event or
// « Quoi de neuf » goes back there, even after a detour through one of its
// own pages; opened from a link, it goes home; without a session, my page
// of a Secret Santa has no « Retour »; `/listes` typed leads home.
test.describe.configure({ mode: 'serial' });

const CAMILLE = 'camille-retour@example.com';
const HUGO = 'hugo-retour@example.com';

const state: {
  slug: string;
  token: string;
  shareToken: string;
  listId: string;
} = { slug: '', token: '', shareToken: '', listId: '' };

const ok = async (response: Awaited<ReturnType<APIRequestContext['get']>>) => {
  expect(response.ok(), `${response.url()}: ${response.status()}`).toBe(true);
  return response.json();
};

test.beforeAll(async ({ playwright, baseURL }) => {
  const hugo = await playwright.request.newContext({ baseURL });
  await apiLogin(hugo, HUGO);
  await ok(
    await hugo.put('/api/auth/profile', { data: { firstName: 'Hugo' } }),
  );
  await hugo.dispose();
  const camille = await playwright.request.newContext({ baseURL });
  await apiLogin(camille, CAMILLE);
  await ok(
    await camille.put('/api/auth/profile', { data: { firstName: 'Camille' } }),
  );
  const year = new Date().getFullYear() + 1;
  const { slug } = await ok(
    await camille.post('/api/parties', {
      data: {
        category: 'christmas',
        name: 'Famille Retour',
        date: `${year}-12-25`,
        recurring: true,
        memberIds: [],
      },
    }),
  );
  state.slug = slug;
  const at = `/api/admin/${slug}`;
  const { edition } = await ok(
    await camille.post(`${at}/editions`, {
      data: { label: `Noël ${year}`, year, eventDate: `${year}-12-25` },
    }),
  );
  const base = `${at}/editions/${edition.id}`;
  await addPeople(camille, at, edition.id, [
    { firstName: 'Hugo', email: HUGO },
    'Inès',
    'Louis',
  ]);
  const { participants } = await ok(await camille.get(base));
  const { messages } = await ok(
    await camille.get(`${base}/messages?type=invitation`),
  );
  const hugoThere = participants.find(
    (p: { firstName: string }) => p.firstName === 'Hugo',
  );
  state.token = new URL(
    messages[hugoThere.participationId].link,
  ).pathname.split('/p/')[1]!;
  // Camille's list for Léo, shared with the event, with an idea: a line
  // of « Quoi de neuf » for Hugo.
  const { id: listId } = await ok(
    await camille.post('/api/lists', {
      data: { icon: { emoji: '🎄', color: 'pine' }, party: slug },
    }),
  );
  const { options } = await ok(
    await camille.get(`/api/lists/${listId}/sharing`),
  );
  await ok(
    await camille.put(`/api/lists/${listId}/sharing`, {
      data: {
        isPublic: false,
        parties: options
          .filter((option: { slug: string }) => option.slug === slug)
          .map((option: { id: string }) => option.id),
      },
    }),
  );
  const list = await ok(await camille.get(`/api/lists/${listId}`));
  state.shareToken = list.list.shareToken;
  state.listId = listId;
  const { id: person } = await ok(
    await camille.post(`/api/lists/${listId}/people`, {
      data: {
        newMember: { firstName: 'Léo', avatar: { emoji: '🚀', color: 'pine' } },
      },
    }),
  );
  await ok(
    await camille.post(`/api/lists/${listId}/ideas`, {
      data: { listPersonId: person, text: 'Un télescope' },
    }),
  );
  await camille.dispose();
});

/** « Retour », in the bar at the top. */
const back = (page: Page) =>
  page.getByRole('banner').getByRole('button', { name: 'Retour' });

test('home → a list → « Retour »: the home', async ({ page }) => {
  await apiLogin(page.request, HUGO);
  await page.goto('/');
  await hydrated(page);
  await page
    .getByTestId('home-party')
    .filter({ hasText: 'Famille Retour' })
    .getByTestId('home-list')
    .click();
  await expect(page).toHaveURL(new RegExp(`/l/${state.shareToken}`));
  await back(page).click();
  await expect(heading(page)).toHaveText('Bonjour Hugo');
});

test('an event → a list → a page of the list → the list → « Retour »: the event', async ({
  page,
}) => {
  await apiLogin(page.request, CAMILLE);
  await page.goto(`/e/${state.slug}`);
  await hydrated(page);
  await page.getByTestId('party-list').first().click();
  await expect(page).toHaveURL(new RegExp(`/listes/${state.listId}$`));
  // A detour through the page of Léo, written from the list.
  const leo = page.getByTestId('list-person').filter({ hasText: 'Léo' });
  await leo.getByTestId('person-menu').click();
  await page.getByRole('menuitem', { name: 'Sa fiche et ses goûts' }).click();
  await expect(heading(page)).toHaveText('Léo');
  await back(page).click();
  await expect(page).toHaveURL(new RegExp(`/listes/${state.listId}$`));
  await back(page).click();
  await expect(page).toHaveURL(new RegExp(`/e/${state.slug}$`));
  await expect(heading(page)).toHaveText('Famille Retour');
});

test('« Quoi de neuf » → a list → « Retour »: « Quoi de neuf »', async ({
  page,
}) => {
  await apiLogin(page.request, HUGO);
  await page.goto('/quoi-de-neuf');
  await hydrated(page);
  await page
    .getByTestId('news-line')
    .filter({ hasText: 'Camille a ajouté des idées à sa liste' })
    .click();
  await expect(page).toHaveURL(new RegExp(`/l/${state.shareToken}`));
  await back(page).click();
  await expect(page).toHaveURL(/\/quoi-de-neuf$/);
  await expect(heading(page)).toHaveText('Quoi de neuf');
});

test('the link of an email → a list → « Retour »: the home', async ({
  page,
}) => {
  await apiLogin(page.request, HUGO);
  await page.goto(`/l/${state.shareToken}`);
  await hydrated(page);
  await back(page).click();
  await expect(heading(page)).toHaveText('Bonjour Hugo');
  // The same for the one who holds it.
  await apiLogin(page.request, CAMILLE);
  await page.goto(`/listes/${state.listId}`);
  await hydrated(page);
  await back(page).click();
  await expect(heading(page)).toHaveText('Bonjour Camille');
});

test('without a session, my page of a Secret Santa has no « Retour »', async ({
  page,
}) => {
  await page.goto(`/p/${state.token}`);
  await hydrated(page);
  await expect(page.getByTestId('tab-bar')).toHaveCount(0);
  await expect(page.getByText('Hugo').first()).toBeVisible();
  await expect(back(page)).toHaveCount(0);
});

test('`/listes` typed by hand: the home', async ({ page }) => {
  await apiLogin(page.request, HUGO);
  await page.goto('/listes');
  await hydrated(page);
  await expect(page).toHaveURL(/\/$/);
  await expect(heading(page)).toHaveText('Bonjour Hugo');
});

// « Retour » like an app (ticket 192, docs/decisions/2026-11-30-retour-comme-
// une-app.md): the button and the gesture of the phone always lead to the
// same place, the screen before.
const LEAVES = [
  ['« Retour »', (page: Page) => back(page).click()],
  ['the gesture of the phone', (page: Page) => page.goBack()],
] as const;

// One login for both ways of leaving: an address is sent only so many
// links an hour.
test('a page of input validated is left behind, and the screens before come back in order, by « Retour » and by the gesture', async ({
  page,
}) => {
  await apiLogin(page.request, CAMILLE);
  for (const [how, leave] of LEAVES) {
    await page.goto(`/e/${state.slug}`);
    await hydrated(page);
    await page.getByTestId('party-list').first().click();
    await expect(page).toHaveURL(new RegExp(`/listes/${state.listId}$`));
    const leo = page.getByTestId('list-person').filter({ hasText: 'Léo' });
    await leo.getByTestId('person-menu').click();
    await page.getByRole('menuitem', { name: 'Sa fiche et ses goûts' }).click();
    await expect(heading(page), how).toHaveText('Léo');
    await page.locator('a[href*="/taille"]').first().click();
    await page.getByTestId('member-field').fill('6 ans');
    await page.getByRole('button', { name: 'Valider' }).click();
    // « Valider » goes back to the page of Léo, the input page is no more.
    await expect(heading(page), how).toHaveText('Léo');
    await expect(page).not.toHaveURL(/\/taille/);
    await leave(page);
    await expect(page, how).toHaveURL(new RegExp(`/listes/${state.listId}$`));
    await leave(page);
    await expect(page, how).toHaveURL(new RegExp(`/e/${state.slug}$`));
  }
});

test('a list opened by an address typed leads to its default parent, which replaces it', async ({
  page,
}) => {
  await apiLogin(page.request, CAMILLE);
  await page.goto('/quoi-de-neuf');
  await hydrated(page);
  await page.goto(`/listes/${state.listId}`);
  await hydrated(page);
  // Nothing before it in the visit: « Retour » opens the default parent.
  await back(page).click();
  await expect(heading(page)).toHaveText('Bonjour Camille');
  // The gesture does not lead back to the list that was left.
  await page.goBack();
  await expect(page).not.toHaveURL(new RegExp(`/listes/${state.listId}`));
});

test('the tabs do not pile up in the history', async ({ page }) => {
  await apiLogin(page.request, 'back-tabs@example.com');
  await page.goto('/');
  await hydrated(page);
  const bar = page.getByTestId('tab-bar');
  await bar.getByRole('link', { name: 'Quoi de neuf' }).click();
  await expect(page).toHaveURL(/\/quoi-de-neuf$/);
  await bar.getByRole('link', { name: 'Accueil' }).click();
  await expect(page).toHaveURL(/\/$/);
  // « Quoi de neuf » is not in the way of the gesture of the phone.
  await page.goBack();
  await expect(page).not.toHaveURL(/\/quoi-de-neuf/);
});

test('touching the tab one is on goes back to the top of its page', async ({
  page,
}) => {
  await apiLogin(page.request, 'back-top@example.com');
  await page.goto('/');
  await hydrated(page);
  await page.evaluate(() => window.scrollTo(0, 400));
  const bar = page.getByTestId('tab-bar');
  await bar.getByRole('link', { name: 'Accueil' }).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(page).toHaveURL(/\/$/);
});

test('making a list for an event: the list is the screen, and the gesture of the phone goes back to the home', async ({
  page,
}) => {
  await apiLogin(page.request, 'back-new@example.com');
  const year = new Date().getFullYear() + 1;
  await page.request.post('/api/parties', {
    data: {
      category: 'christmas',
      name: 'Fête Retour',
      date: `${year}-12-25`,
      recurring: true,
      memberIds: [],
    },
  });
  await page.goto('/');
  await hydrated(page);
  await page
    .getByTestId('tab-bar')
    .getByRole('button', { name: 'Créer' })
    .click();
  const sheet = page.getByRole('dialog', { name: 'Créer' });
  await sheet.getByTestId('create-list').click();
  // The sheet keeps its place and changes its title: « Pour quelle occasion ? ».
  await page
    .getByRole('dialog', { name: 'Pour quelle occasion ?' })
    .getByRole('button', { name: 'Continuer' })
    .click();
  await expect(page).toHaveURL(/\/listes\/[^/?]+/);
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('dialog')).toHaveCount(0);
});
