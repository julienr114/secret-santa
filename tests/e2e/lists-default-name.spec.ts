import { expect, test, type APIRequestContext } from '@playwright/test';
import { apiLogin, hydrated, listNameIs } from './helpers';

// The name of a list follows its people until someone writes it by hand
// (docs/spec/v3/listes.md, « Le nom par défaut d'une liste suit ses
// personnes », ticket 221): « Camille », « Camille et Léo », « Camille,
// Léo et Zoé », then « Camille, Léo et 2 autres ».
test.describe.configure({ mode: 'serial' });

const state: { api?: APIRequestContext; listId: string } = { listId: '' };
const api = () => {
  if (!state.api) throw new Error('not logged in');
  return state.api;
};
const nameOf = async (id = state.listId) =>
  (await (await api().get(`/api/lists/${id}`)).json()).list.title as string;
const add = async (firstName: string) =>
  (
    await (
      await api().post(`/api/lists/${state.listId}/people`, {
        data: {
          newMember: { firstName, avatar: { emoji: '🚀', color: 'frost' } },
        },
      })
    ).json()
  ).id as string;

test.beforeAll(async ({ playwright, baseURL }) => {
  state.api = await playwright.request.newContext({ baseURL });
  await apiLogin(state.api, 'default-name@example.com');
  await state.api.put('/api/auth/profile', {
    data: { firstName: 'Camille', avatarEmoji: '🦌', avatarColor: 'plum' },
  });
});

test.afterAll(async () => {
  await state.api?.dispose();
});

test('a new list is named after me, then after each person added', async () => {
  const made = await api().post('/api/lists', {
    data: { icon: { emoji: '🎄', color: 'pine' }, withMe: true },
  });
  state.listId = (await made.json()).id;
  expect(await nameOf()).toBe('Camille');
  await add('Léo');
  expect(await nameOf()).toBe('Camille et Léo');
  await add('Zoé');
  expect(await nameOf()).toBe('Camille, Léo et Zoé');
  const max = await add('Max');
  expect(await nameOf()).toBe('Camille, Léo et 2 autres');
  // Someone taken off, or renamed: the name follows.
  await api().delete(`/api/lists/${state.listId}/people/${max}`);
  expect(await nameOf()).toBe('Camille, Léo et Zoé');
  const doc = await (await api().get(`/api/lists/${state.listId}`)).json();
  const zoe = doc.people.find(
    (p: { member: { firstName: string } }) => p.member.firstName === 'Zoé',
  );
  await api().patch(`/api/family/${zoe.member.id}`, {
    data: { firstName: 'Zoéline' },
  });
  expect(await nameOf()).toBe('Camille, Léo et Zoéline');
});

test('a name written by hand stays; erased, the list is named after its people again', async () => {
  await api().patch(`/api/lists/${state.listId}`, { data: { title: 'Noël' } });
  await add('Ana');
  expect(await nameOf()).toBe('Noël');
  await api().patch(`/api/lists/${state.listId}`, { data: { title: '' } });
  expect(await nameOf()).toBe('Camille, Léo et 2 autres');
});

test('a list without people keeps the name it was given, and one made without people is not named after anyone', async () => {
  const named = await (
    await api().post('/api/lists', {
      data: { icon: { emoji: '💍', color: 'pine' }, title: 'Le mariage' },
    })
  ).json();
  expect(await nameOf(named.id)).toBe('Le mariage');
  // A new list, then made « sans personne »: it takes no one's name.
  const wedding = await (
    await api().post('/api/lists', {
      data: { icon: { emoji: '💍', color: 'pine' }, withMe: true },
    })
  ).json();
  expect(await nameOf(wedding.id)).toBe('Camille');
  await api().post(`/api/lists/${wedding.id}/single`);
  expect(await nameOf(wedding.id)).toBe('');
});

test('adding a second person says the new name, and « Renommer » leads to it', async ({
  browser,
}) => {
  const context = await browser.newContext();
  await apiLogin(context.request, 'default-name-ui@example.com');
  await context.request.put('/api/auth/profile', {
    data: { firstName: 'Camille', avatarEmoji: '🦌', avatarColor: 'plum' },
  });
  const page = await context.newPage();
  await page.goto('/listes/nouvelle');
  await expect(page).toHaveURL(/\/listes\/[^/?]+/);
  await hydrated(page);
  // I am on it from the start; nothing is said of a rename yet.
  await expect(page.getByTestId('list-person')).toHaveCount(1);
  await listNameIs(page, 'Camille');
  await expect(page.getByTestId('list-renamed')).toHaveCount(0);
  await page.getByRole('button', { name: 'Quelqu’un d’autre' }).click();
  await page.getByLabel('Prénom').fill('Léo');
  await page.getByRole('button', { name: 'Ajouter' }).click();
  await expect(page.getByTestId('list-renamed')).toContainText(
    'Léo est sur la liste. Elle s’appelle maintenant « Camille et Léo ».',
  );
  await expect(page.getByTestId('list-title')).toHaveValue('Camille et Léo');
  // « Renommer » opens the name, in the settings.
  await page.getByTestId('list-rename').click();
  await expect(page.getByTestId('settings-name-field')).toBeVisible();
  await context.close();
});
