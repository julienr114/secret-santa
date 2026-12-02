import {
  expect,
  test,
  type APIRequestContext,
  type Page,
} from '@playwright/test';
import { apiLogin, hydrated, typeDate } from './helpers';

// Every place that creates a gift list for an occasion offers the panel
// « Quelle liste de cadeaux ? » over the page it is on (ticket 216): the home
// (box of an occasion), « Créer » > « Une liste de cadeaux », the creation of an
// occasion for a list, the page of the members of an occasion. A published
// list held elsewhere is offered, a draft is not, a list with someone
// already listed in the occasion is not either; the address never changes
// while the panel opens. With nothing to take up, the list is made at once.
// (From my Secret Santa: home-panels.spec.ts and lists-reuse.spec.ts.)

const YEAR = new Date().getFullYear() + 1;
const DATE = `${YEAR}-12-25`;

const ok = async (response: Awaited<ReturnType<APIRequestContext['get']>>) => {
  expect(response.ok(), `${response.url()}: ${response.status()}`).toBe(true);
  return response.json();
};
const party = async (api: APIRequestContext, name: string) =>
  (
    await ok(
      await api.post('/api/parties', {
        data: {
          category: 'christmas',
          name,
          date: DATE,
          recurring: false,
          memberIds: [],
        },
      }),
    )
  ).slug as string;
const person = async (api: APIRequestContext, firstName: string) => {
  const { members } = await ok(await api.get('/api/family'));
  const found = (members as { firstName: string; id: string }[]).find(
    (m) => m.firstName === firstName,
  );
  if (found) return found.id;
  return (
    await ok(
      await api.post('/api/family', {
        data: { firstName, avatar: { emoji: '🚀', color: 'frost' } },
      }),
    )
  ).id as string;
};
/** A list made for a party, with these people, published unless a draft. */
const list = async (
  api: APIRequestContext,
  slug: string,
  title: string,
  people: string[],
  draft = false,
) => {
  const { id } = await ok(
    await api.post('/api/lists', {
      data: { icon: { emoji: '🎄', color: 'pine' }, party: slug },
    }),
  );
  await ok(await api.patch(`/api/lists/${id}`, { data: { title } }));
  for (const name of people) {
    await ok(
      await api.post(`/api/lists/${id}/people`, {
        data: { memberId: await person(api, name) },
      }),
    );
  }
  if (!draft) {
    await ok(
      await api.put(`/api/lists/${id}/sharing`, { data: { stage: 'members' } }),
    );
  }
  return id as string;
};

/**
 * The world of a test: an origin with a published list (Léo) and a draft
 * (Zoé), a party that already has a list of Léo (the conflict), and a
 * target with nothing.
 */
const world = async (page: Page, tag: string) => {
  const email = `entries-${tag}@example.com`;
  await apiLogin(page.request, email, 'Hugo');
  const api = page.request;
  const origin = await party(api, 'Origine');
  await list(api, origin, 'Liste publiée', ['Léo']);
  await list(api, origin, 'Brouillon', ['Zoé'], true);
  const taken = await party(api, 'Prise');
  await list(api, taken, 'Déjà là', ['Léo']);
  const target = await party(api, 'Cible');
  return { api, origin, taken, target };
};

const sheetIn = (page: Page) => page.getByTestId('reuse-sheet');
/** The panel is open over the page, with the published lists only. */
const expectOffered = async (page: Page) => {
  await expect(sheetIn(page)).toBeVisible();
  // The two published lists, held in two other occasions.
  await expect(sheetIn(page).getByTestId('reuse-list')).toHaveCount(2);
  await expect(sheetIn(page)).toContainText('Liste publiée');
  await expect(sheetIn(page)).toContainText('Déjà là');
  await expect(sheetIn(page)).not.toContainText('Brouillon');
};

test('the home: the box of an occasion without my list opens the panel in place', async ({
  page,
}) => {
  await world(page, 'home');
  await page.goto('/');
  await hydrated(page);
  const box = page.getByTestId('home-write');
  await expect(box).toHaveCount(1);
  await box.click();
  await expectOffered(page);
  await expect(page).toHaveURL(/\/$/);
});

test('« Créer » > « Une liste de cadeaux »: the panel opens over the page for the occasion chosen', async ({
  page,
}) => {
  await world(page, 'create');
  await page.goto('/');
  await hydrated(page);
  const choose = async (name: string) => {
    await page
      .getByTestId('tab-bar')
      .getByRole('button', { name: 'Créer' })
      .click();
    await page
      .getByRole('dialog', { name: 'Créer' })
      .getByTestId('create-list')
      .click();
    const occasion = page.getByRole('dialog', {
      name: 'Pour quelle occasion ?',
    });
    await occasion.getByRole('radio', { name: new RegExp(name) }).check();
    await occasion.getByRole('button', { name: 'Continuer' }).click();
  };
  // The list of Léo is already in « Prise »: nothing to take up there.
  await choose('Cible');
  await expectOffered(page);
  await expect(page).toHaveURL(/\/$/);
  // « Créer une nouvelle liste de cadeaux » makes one for the occasion.
  await sheetIn(page)
    .getByRole('button', { name: /nouvelle liste/ })
    .click();
  await expect(page).toHaveURL(/\/listes\/[^/?]+/);
});

test('« Créer » > « Une liste de cadeaux »: a list that is in the way is not offered, the list is made at once', async ({
  page,
}) => {
  await world(page, 'conflict');
  await page.goto('/');
  await hydrated(page);
  await page
    .getByTestId('tab-bar')
    .getByRole('button', { name: 'Créer' })
    .click();
  await page
    .getByRole('dialog', { name: 'Créer' })
    .getByTestId('create-list')
    .click();
  const occasion = page.getByRole('dialog', { name: 'Pour quelle occasion ?' });
  await occasion.getByRole('radio', { name: /Prise/ }).check();
  await occasion.getByRole('button', { name: 'Continuer' }).click();
  await expect(page).toHaveURL(/\/listes\/[^/?]+/);
});

test('the page of the members of an occasion: « Créer une liste de cadeaux » opens the panel in place', async ({
  page,
}) => {
  const { target } = await world(page, 'members');
  await page.goto(`/e/${target}/membres`);
  await hydrated(page);
  const url = page.url();
  await page.getByTestId('members-create-list').click();
  await expectOffered(page);
  await expect(page).toHaveURL(url);
  // Touching the row puts the list in the occasion and opens it.
  await sheetIn(page).getByTestId('reuse-list').first().click();
  await expect(page).toHaveURL(/\/listes\/[^/?]+/);
});

test('a new occasion made for a list: the panel opens when the occasion is created, the page stays', async ({
  page,
}) => {
  await world(page, 'new');
  await page.goto('/e/nouvelle?pour=liste');
  await hydrated(page);
  await page.getByTestId('category-other').click();
  await page.getByTestId('party-name').fill('Pot de départ');
  await typeDate(page, 'party-date', `1412${YEAR}`);
  await page.getByTestId('party-create').click();
  await expect(sheetIn(page)).toBeVisible();
  await expect(sheetIn(page)).toContainText('Liste publiée');
  await expect(sheetIn(page)).not.toContainText('Brouillon');
  await expect(page).toHaveURL(/\/e\/nouvelle/);
});
