import { expect, test } from '@playwright/test';
import { addPeople, apiLogin, heading, hydrated } from './helpers';

// The name of an event, and its deletion when it is empty (ticket 241,
// evenement-nom-apercu): a « Nom » row opens a sheet; « Supprimer » is a
// single row, only for an event with no Secret Santa and no list.
test.describe.configure({ mode: 'serial' });

const CAMILLE = 'camille-nom@example.com';
const HUGO = 'hugo-nom@example.com';
const YEAR = new Date().getFullYear() + 1;
const state = { full: '', empty: '', alone: '' };

const create = async (
  request: import('@playwright/test').APIRequestContext,
  name: string,
) => {
  const created = await request.post('/api/parties', {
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

test('an organiser renames an event, and the journal says so', async ({
  page,
}) => {
  await apiLogin(page.request, CAMILLE);
  state.full = await create(page.request, 'Chez Mamie Nom');
  // A Secret Santa: this event is not empty, and Hugo is a member of it.
  const at = `/api/admin/${state.full}`;
  const santa = await page.request.post(`${at}/editions`, {
    data: { label: 'Noël', year: YEAR, eventDate: `${YEAR}-12-25` },
  });
  expect(santa.status()).toBe(201);
  await addPeople(page.request, at, (await santa.json()).edition.id, [
    { firstName: 'Hugo', email: HUGO },
  ]);
  await page.goto(`/e/${state.full}`);
  await hydrated(page);
  const row = page.getByTestId('party-name-row');
  await expect(row).toContainText('Chez Mamie Nom');
  await row.click();
  const input = page.getByTestId('party-name-input');
  await expect(input).toHaveValue('Chez Mamie Nom');
  // Empty: « Valider » does nothing.
  await input.fill('  ');
  await expect(page.getByTestId('party-name-save')).toBeDisabled();
  await input.fill('Chez Mamie 2');
  await page.getByTestId('party-name-save').click();
  await expect(heading(page)).toHaveText('Chez Mamie 2');
  await expect(row).toContainText('Chez Mamie 2');
  const journal = await (await page.request.get(`${at}/journal`)).json();
  expect(JSON.stringify(journal.entries)).toContain(
    'L’événement s’appelle maintenant Chez Mamie 2',
  );
  // Not empty: no row to delete, and the route says no.
  await expect(page.getByTestId('party-delete')).toHaveCount(0);
  const refused = await page.request.post(`/api/parties/${state.full}/delete`);
  expect(refused.status()).toBe(409);
});

test('an empty event is deleted by its organiser, and leaves the home', async ({
  page,
}) => {
  await apiLogin(page.request, CAMILLE);
  state.empty = await create(page.request, 'Vide Nom');
  await page.goto(`/e/${state.empty}`);
  await hydrated(page);
  const row = page.getByTestId('party-delete');
  await expect(row).toContainText('Supprimer Vide Nom');
  await expect(row).toContainText('Il n’a ni Secret Santa ni liste');
  await row.click();
  await expect(
    page.getByText('L’événement disparaît de ton accueil.'),
  ).toBeVisible();
  await page.getByTestId('party-delete-confirm').click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByText('Vide Nom')).toHaveCount(0);
  const gone = await page.request.get(`/api/parties/${state.empty}`);
  expect(gone.status()).toBe(403);
});

test('a member who does not organise can neither rename nor delete', async ({
  page,
}) => {
  await apiLogin(page.request, HUGO);
  const renamed = await page.request.patch(`/api/parties/${state.full}`, {
    data: { name: 'Autre nom' },
  });
  expect(renamed.status()).toBe(403);
  const deleted = await page.request.post(`/api/parties/${state.full}/delete`);
  expect(deleted.status()).toBe(403);
  // And the page itself is not theirs: the home.
  await page.goto(`/e/${state.full}`);
  await expect(page).toHaveURL(/\/$/);
});
