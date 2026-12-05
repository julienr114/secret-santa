import { expect, test, type APIRequestContext } from '@playwright/test';
import { addPeople, apiLogin, hydrated } from './helpers';

// The game is chosen once the people are there, not at the creation (ticket
// 237): a card on the page Préparer from four participants, and a row in
// « Lancer le tirage ? » while there is no game.
test.describe.configure({ mode: 'serial' });

const SUPER = 'super-jeu-choisi@example.com';
const SLUG = 'famille-jeu-choisi';
const ADMIN = `/api/admin/${SLUG}`;

const state: { editionId: string } = { editionId: '' };
const ok = async (response: Awaited<ReturnType<APIRequestContext['get']>>) => {
  expect(response.ok(), `${response.url()}: ${response.status()}`).toBe(true);
  return response.json();
};
const guessMode = async (api: APIRequestContext) =>
  (await ok(await api.get(`${ADMIN}/editions/${state.editionId}`))).guess.mode;

test('the creation no longer holds the game; the page Préparer shows it from four people', async ({
  page,
}) => {
  const api = page.request;
  await apiLogin(api, SUPER);
  await ok(
    await api.post('/api/admin/groups', {
      data: { name: 'Famille Jeu Choisi' },
    }),
  );
  await page.goto(`/secret-santa/nouveau?evenement=${SLUG}`);
  await hydrated(page);
  await expect(page.getByTestId('new-secret-santa')).toBeVisible();
  await expect(page.getByTestId('guess-card')).toHaveCount(0);

  const created = await ok(
    await api.post(`${ADMIN}/editions`, {
      data: { label: 'Noël jeu', year: 2026, eventDate: '2099-12-24' },
    }),
  );
  state.editionId = created.edition.id;
  await addPeople(api, ADMIN, state.editionId, ['Anna', 'Basile']);
  const edition = `/admin/${SLUG}/editions/${state.editionId}`;
  // The organiser and two people: three, no card, not a locked one either.
  await page.goto(edition);
  await hydrated(page);
  await expect(page.getByTestId('participants')).toContainText(
    '3 participants',
  );
  await expect(page.getByTestId('guess-card')).toHaveCount(0);

  await addPeople(api, ADMIN, state.editionId, ['Chloé']);
  await page.goto(edition);
  await hydrated(page);
  const card = page.getByTestId('guess-card');
  await expect(card).toBeVisible();
  await expect(card.getByRole('radio', { name: 'Sans' })).toBeChecked();
  // The choice is saved at the touch.
  await card.getByText('Qui m’offre ?', { exact: true }).click();
  await expect(card.getByTestId('guess-pitch')).toContainText(
    'Chacun essaie de démasquer qui lui offre.',
  );
  await expect.poll(() => guessMode(api)).toBe('santa');
  await page.reload();
  await hydrated(page);
  await expect(
    page
      .getByTestId('guess-card')
      .getByRole('radio', { name: 'Qui m’offre ?' }),
  ).toBeChecked();
});

test('« Lancer le tirage ? » offers the game only while there is none, and draws with the one chosen', async ({
  page,
}) => {
  const api = page.request;
  await apiLogin(api, SUPER);
  const edition = `/admin/${SLUG}/editions/${state.editionId}`;
  await page.goto(edition);
  await hydrated(page);
  // A game already chosen on the page: no row.
  await page.getByRole('button', { name: 'Lancer le tirage' }).click();
  await expect(page.getByTestId('draw-sheet')).toBeVisible();
  await expect(page.getByTestId('notice-game')).toHaveCount(0);
  // It is recalled as a line of the recap, with until when.
  await expect(page.getByTestId('draw-sheet')).toContainText('Le jeu : Qui');
  await expect(page.getByTestId('draw-sheet')).toContainText('Jusqu’au');
  await page.getByRole('button', { name: 'Pas encore' }).click();
  // Back to « Sans »: the row is there, closed.
  await page
    .getByTestId('guess-card')
    .getByText('Sans', { exact: true })
    .click();
  await expect.poll(() => guessMode(api)).toBe('none');
  await page.getByRole('button', { name: 'Lancer le tirage' }).click();
  const row = page.getByTestId('notice-game');
  await expect(row).toContainText('Le jeu');
  await expect(row).toContainText('Sans jeu');
  await expect(row.getByRole('radio')).toHaveCount(0);
  // « Ajouter » opens it in place; the choice is saved at the touch.
  await page.getByTestId('draw-game-add').click();
  await expect(page.getByTestId('draw-game-add')).toHaveCount(0);
  await row.getByText('Qui offre à qui ?', { exact: true }).click();
  await expect(row.getByTestId('guess-pitch')).toContainText(
    'Tout le monde enquête : qui offre à qui ?',
  );
  await expect.poll(() => guessMode(api)).toBe('all');
  // The draw goes with the game chosen.
  await page.getByRole('button', { name: 'Tirer au sort' }).click();
  await expect(page.getByText('Les jeux sont faits').first()).toBeVisible();
  expect(await guessMode(api)).toBe('all');
});

test('« Lancer le tirage ? » fits a small phone, game open and someone not in yet (ticket 240)', async ({
  page,
}) => {
  const api = page.request;
  await apiLogin(api, SUPER);
  // The people of the first Secret Santa are in the event: in a second one
  // with other people they are the ones left out.
  const created = await ok(
    await api.post(`${ADMIN}/editions`, {
      data: { label: 'Noël 2027', year: 2027, eventDate: '2099-12-25' },
    }),
  );
  await addPeople(api, ADMIN, created.edition.id, [
    'Dora',
    'Eli',
    'Fred',
    'Gil',
  ]);
  // Someone of the event is left out of this one: the draw sheet says so.
  const base = `${ADMIN}/editions/${created.edition.id}`;
  const { participants } = await ok(await api.get(base));
  const anna = participants.find(
    (p: { firstName: string }) => p.firstName === 'Anna',
  );
  await ok(await api.delete(`${base}/participants/${anna.participationId}`));
  // No game yet: the row is offered (the new Secret Santa may start from the
  // game of the one before).
  await ok(await api.put(`${base}/guess`, { data: { mode: 'none' } }));
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto(`/admin/${SLUG}/editions/${created.edition.id}`);
  await hydrated(page);
  await page.getByRole('button', { name: 'Lancer le tirage' }).click();
  const sheet = page.getByTestId('draw-sheet');
  // One row for the people and the rules.
  await expect(sheet).toContainText('7 participants · règles respectées');
  await expect(sheet).toContainText(
    'Aucune exclusion · personne ne se tire soi-même',
  );
  await expect(sheet).toContainText(
    'Définitif : la liste se verrouille, et personne ne voit les résultats.',
  );
  await page.getByTestId('draw-game-add').click();
  await expect(sheet).toContainText('ne participe');
  // The title and the action are in sight without scrolling.
  await expect(
    page.getByRole('heading', { name: 'Lancer le tirage ?' }),
  ).toBeInViewport();
  await expect(
    page.getByRole('button', { name: 'Tirer au sort' }),
  ).toBeInViewport();
  await expect(
    page.getByRole('button', { name: 'Pas encore' }),
  ).toBeInViewport();
});
