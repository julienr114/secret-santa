import { expect, test, type Page } from '@playwright/test';
import { apiLogin, hydrated } from './helpers';

// « Insérer une ligne » (ticket 250): a new idea is written under a line,
// at its place, without dragging it up from the end of the list.
test.describe.configure({ mode: 'serial' });

const HOLDER = 'insert-holder@example.com';
const state = { listId: '' };

test.beforeAll(async ({ playwright, baseURL }) => {
  const api = await playwright.request.newContext({ baseURL });
  await apiLogin(api, HOLDER);
  const { id } = await (
    await api.post('/api/lists', {
      data: { icon: { emoji: '🎄', color: 'pine' }, title: 'Insérer' },
    })
  ).json();
  const place = await (
    await api.post(`/api/lists/${id}/people`, {
      data: {
        newMember: { firstName: 'Léo', avatar: { emoji: '🚀', color: 'pine' } },
      },
    })
  ).json();
  for (const text of ['Un', 'Deux', 'Trois', 'Quatre', 'Cinq']) {
    await api.post(`/api/lists/${id}/ideas`, {
      data: { listPersonId: place.id, text },
    });
  }
  state.listId = id;
  await api.dispose();
});

const texts = (page: Page) =>
  page.getByTestId('list-person').getByTestId('idea-text');

/**
 * Opens the menu of a line, by its text and its handle.
 * @param page - The page.
 * @param text - The text of the line.
 */
const openMenu = async (page: Page, text: string) => {
  await texts(page).filter({ hasText: text }).click();
  await page
    .getByTestId('list-person')
    .locator('[data-drag="idea"]')
    .filter({ has: page.getByTestId('idea-field').and(page.locator(':focus')) })
    .getByTestId('line-handle')
    .click();
};

test('writing under the 2nd of five puts the idea 3rd, and the order stays', async ({
  page,
}) => {
  await apiLogin(page.request, HOLDER);
  await page.goto(`/listes/${state.listId}`);
  await hydrated(page);
  await openMenu(page, 'Deux');
  await page.getByTestId('line-insert').click();
  // The menu closes, an empty line is open under « Deux », the caret in it.
  await expect(page.getByTestId('line-menu')).toHaveCount(0);
  await expect(page.locator('[data-testid="idea-field"]:focus')).toHaveCount(1);
  await page.keyboard.type('Entre deux');
  await page.keyboard.press('Enter');
  await expect(texts(page)).toHaveText([
    'Un',
    'Deux',
    'Entre deux',
    'Trois',
    'Quatre',
    'Cinq',
  ]);
  // The line is closed: only the empty line at the end is left to write.
  await expect(page.getByTestId('idea-field')).toHaveCount(1);
  await page.reload();
  await hydrated(page);
  await expect(texts(page)).toHaveText([
    'Un',
    'Deux',
    'Entre deux',
    'Trois',
    'Quatre',
    'Cinq',
  ]);
});

test('an empty line inserted creates nothing, and Échap cancels', async ({
  page,
}) => {
  await apiLogin(page.request, HOLDER);
  await page.goto(`/listes/${state.listId}`);
  await hydrated(page);
  await openMenu(page, 'Un');
  await page.getByTestId('line-insert').click();
  await expect(page.locator('[data-testid="idea-field"]:focus')).toHaveCount(1);
  await page.keyboard.press('Enter');
  await expect(texts(page)).toHaveCount(6);
  await openMenu(page, 'Cinq');
  await page.getByTestId('line-insert').click();
  await page.keyboard.type('Pas gardé');
  await page.keyboard.press('Escape');
  await expect(texts(page)).toHaveCount(6);
  await expect(texts(page).last()).toHaveText('Cinq');
});
