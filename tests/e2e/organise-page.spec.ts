import { expect, test, type Page } from '@playwright/test';
import { addPeople, apiLogin, heading, hydrated } from './helpers';

// « Organiser » (ticket 207, V3Organiser, V3OrganiserSansSecret): the page of
// an occasion, for its organiser alone. The organiser arrives by the yellow
// box of the home and by the follow-up of a Secret Santa; a member has no
// such page and leaves the occasion from the settings of their gift list.
test.describe.configure({ mode: 'serial' });

const CAMILLE = 'camille-organiser@example.com';
const HUGO = 'hugo-organiser@example.com';
const YEAR = new Date().getFullYear() + 1;

const state = { santa: '', slug: '', empty: '', listId: '' };

const back = (page: Page) =>
  page.getByRole('banner').getByRole('button', { name: 'Retour' });

test.beforeAll(async ({ playwright, baseURL }) => {
  const camille = await playwright.request.newContext({ baseURL });
  await apiLogin(camille, CAMILLE);
  const party = async (name: string) => {
    const created = await camille.post('/api/parties', {
      data: {
        category: 'christmas',
        name,
        date: `${YEAR}-12-25`,
        recurring: true,
      },
    });
    expect(created.ok()).toBe(true);
    return (await created.json()).slug as string;
  };
  state.slug = await party('Famille Organiser');
  state.empty = await party('Chez Mamie Organiser');
  // A Secret Santa, drawn: « Tiré le … », its follow-up.
  const at = `/api/admin/${state.slug}`;
  const created = await camille.post(`${at}/editions`, {
    data: { label: `Noël ${YEAR}`, year: YEAR, eventDate: `${YEAR}-12-25` },
  });
  expect(created.status()).toBe(201);
  state.santa = (await created.json()).edition.id;
  await addPeople(camille, at, state.santa, [
    { firstName: 'Hugo', email: HUGO },
    'Inès',
    'Louis',
  ]);
  expect((await camille.post(`${at}/editions/${state.santa}/draw`)).ok()).toBe(
    true,
  );
  await camille.dispose();
});

test('the organiser reaches « Organiser » from the follow-up of a Secret Santa, and finds its card', async ({
  page,
}) => {
  await apiLogin(page.request, CAMILLE);
  // Opened by its address, the follow-up has no screen before: « Retour »
  // leads to its occasion.
  await page.goto(`/admin/${state.slug}/editions/${state.santa}`);
  await hydrated(page);
  await back(page).click();
  await expect(page).toHaveURL(new RegExp(`/e/${state.slug}$`));
  await expect(heading(page)).toHaveText('Famille Organiser');
  await expect(page.getByText('Organiser', { exact: true })).toBeVisible();
  await expect(page.getByTestId('party-when')).toContainText('25 décembre');
  // « Le Secret Santa 2027 », when it was drawn, its tiles, its settings.
  const card = page.getByTestId('party-santa');
  await expect(card).toContainText(`Le Secret Santa ${YEAR}`);
  await expect(page.getByTestId('party-santa-drawn')).toContainText('Tiré le');
  const tile = card.getByTestId('party-tile-organise');
  await expect(tile).toContainText('Le suivi');
  await expect(tile).toContainText(/0 sur \d+ ont vu/);
  await expect(card.getByTestId('party-tile-game')).toHaveCount(0);
  // One Secret Santa a year in an event: another one is another event.
  await expect(page.getByTestId('party-another-santa')).toHaveCount(0);
  await tile.click();
  await expect(page).toHaveURL(
    new RegExp(`/admin/${state.slug}/editions/${state.santa}$`),
  );
  await page.goto(`/e/${state.slug}`);
  await hydrated(page);
  await page.getByTestId('party-santa-settings').click();
  await expect(page).toHaveURL(/\/reglages$/);
});

test('the organiser reaches it from the yellow box of the home; without a Secret Santa it offers to create one', async ({
  page,
}) => {
  await apiLogin(page.request, CAMILLE);
  await page.goto('/');
  await hydrated(page);
  await page
    .getByTestId('home-organised')
    .filter({ hasText: 'Chez Mamie Organiser' })
    .click();
  await expect(page).toHaveURL(new RegExp(`/e/${state.empty}$`));
  await expect(heading(page)).toHaveText('Chez Mamie Organiser');
  const create = page.getByTestId('party-create-santa');
  await expect(create).toContainText('Créer un Secret Santa');
  await expect(create).toContainText('Chacun tire au sort à qui il offre');
  await expect(page.getByTestId('party-santa')).toHaveCount(0);
  // The members, the occasion, deleting: an empty event may go (ticket 241).
  await expect(page.getByTestId('party-members-row')).toContainText('1 membre');
  await expect(page.getByTestId('party-settings')).toContainText('Noël');
  await expect(page.getByTestId('party-delete')).toContainText(
    'Il n’a ni Secret Santa ni liste',
  );
  await create.click();
  await expect(page).toHaveURL(
    new RegExp(`/secret-santa/nouveau\\?evenement=${state.empty}$`),
  );
});

test('a member does not open it, and leaves the occasion from the settings of their gift list', async ({
  page,
}) => {
  await apiLogin(page.request, HUGO);
  await page.goto(`/e/${state.slug}`);
  await expect(page).toHaveURL(/\/$/);
  expect((await page.request.get(`/api/parties/${state.slug}`)).status()).toBe(
    403,
  );
  // Nothing on his home leads to it.
  await hydrated(page);
  await expect(page.locator('main a[href^="/e/"]')).toHaveCount(0);

  // A list of his, made for the occasion.
  const made = await page.request.post('/api/lists', {
    data: { icon: { emoji: '🎄', color: 'pine' }, party: state.slug },
  });
  expect(made.ok()).toBe(true);
  state.listId = (await made.json()).id;
  // Published for the members: it is in the occasion, so it leaves with him.
  expect(
    (
      await page.request.put(`/api/lists/${state.listId}/sharing`, {
        data: { stage: 'members' },
      })
    ).ok(),
  ).toBe(true);
  await page.goto(`/listes/${state.listId}/reglages`);
  await hydrated(page);
  await page.getByTestId('party-leave').click();
  const sheet = page.getByRole('dialog', {
    name: 'Quitter « Famille Organiser » ?',
  });
  await expect(sheet).toContainText('Toi seul la verras');
  await expect(sheet).toContainText(
    'Les cadeaux que tu as cochés restent prévus.',
  );
  await sheet.getByRole('button', { name: 'Quitter l’événement' }).click();
  await expect(page).toHaveURL(/\/$/);
  expect(
    (await page.request.get(`/api/parties/${state.slug}/leave`)).status(),
  ).toBe(403);
});
