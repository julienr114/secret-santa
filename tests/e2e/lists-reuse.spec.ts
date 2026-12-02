import {
  expect,
  test,
  type APIRequestContext,
  type Browser,
  type BrowserContext,
  type Page,
} from '@playwright/test';
import { addPeople, apiLogin, hydrated } from './helpers';

// Taking up a list held in another occasion (ticket 204; maquettes
// V3TirageReprendre, V3ListeReprendre, V3ListeRepriseFaite,
// V3PartageLienCopie): from my Secret Santa and from an occasion, the panel
// « Quelle liste de cadeaux ? »; taking one up puts it in the occasion too,
// in its state; a list with someone already listed in the occasion is not
// offered; without another list, no panel; « Copier le lien » says which
// occasion whoever opens it joins.
test.describe.configure({ mode: 'serial' });

const YEAR = new Date().getFullYear() + 1;
const SLUG = 'famille-reprise';
const ADMIN = `/api/admin/${SLUG}`;
const NAMES = ['Inès', 'Hugo', 'Jules'];
const emailOf = (firstName: string) =>
  `${firstName
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()}-reuse@example.com`;

const state: {
  admin?: APIRequestContext;
  tokens: Record<string, string>;
  contexts: Record<string, BrowserContext>;
  slugs: Record<string, string>;
  lists: Record<string, string>;
} = { tokens: {}, contexts: {}, slugs: {}, lists: {} };

const ok = async (response: Awaited<ReturnType<APIRequestContext['get']>>) => {
  expect(response.ok(), `${response.url()}: ${response.status()}`).toBe(true);
  return response.json();
};
const as = (firstName: string) => {
  const context = state.contexts[firstName];
  if (!context) throw new Error(`${firstName} is not logged in`);
  return context;
};
const open = async (firstName: string, path: string): Promise<Page> => {
  const page = await as(firstName).newPage();
  await page.goto(path);
  await hydrated(page);
  return page;
};
const login = async (browser: Browser, firstName: string) => {
  const context = await browser.newContext();
  await apiLogin(context.request, emailOf(firstName), firstName);
  await ok(
    await context.request.put('/api/auth/profile', {
      data: { firstName, avatarEmoji: '🦌', avatarColor: 'plum' },
    }),
  );
  return context;
};
/** A party of mine: its address. */
const makeParty = async (api: APIRequestContext, name: string) => {
  const { slug } = await ok(
    await api.post('/api/parties', {
      data: {
        category: 'christmas',
        name,
        date: `${YEAR}-12-25`,
        recurring: false,
        memberIds: [],
      },
    }),
  );
  return slug as string;
};
/** One of my people, by first name, once. */
const person = async (api: APIRequestContext, firstName: string) => {
  const { members } = await ok(await api.get('/api/family'));
  const found = members.find(
    (m: { firstName: string }) => m.firstName === firstName,
  );
  if (found) return found.id as string;
  const { id } = await ok(
    await api.post('/api/family', {
      data: { firstName, avatar: { emoji: '🚀', color: 'frost' } },
    }),
  );
  return id as string;
};
/**
 * A list made for a party, with these people, published for its members
 * unless a draft.
 * @returns Its id.
 */
const makeList = async (
  api: APIRequestContext,
  party: string,
  title: string,
  people: string[],
  draft = false,
  idea?: string,
) => {
  const { id } = await ok(
    await api.post('/api/lists', {
      data: { icon: { emoji: '🎄', color: 'pine' }, party },
    }),
  );
  // Made for an occasion, a list takes its name: its own name comes after.
  await ok(await api.patch(`/api/lists/${id}`, { data: { title } }));
  for (const name of people) {
    const memberId =
      name === 'moi'
        ? (
            (await ok(await api.get('/api/family'))).members as {
              isSelf: boolean;
              id: string;
            }[]
          ).find((m) => m.isSelf)!.id
        : await person(api, name);
    const added = await ok(
      await api.post(`/api/lists/${id}/people`, { data: { memberId } }),
    );
    if (idea && name === people[0]) {
      await ok(
        await api.post(`/api/lists/${id}/ideas`, {
          data: { listPersonId: added.id, text: idea },
        }),
      );
    }
  }
  if (!draft) {
    await ok(
      await api.put(`/api/lists/${id}/sharing`, { data: { stage: 'members' } }),
    );
  }
  return id as string;
};

test.beforeAll(async ({ playwright, baseURL, browser }) => {
  state.admin = await playwright.request.newContext({ baseURL });
  const admin = state.admin;
  await apiLogin(admin, 'super-reuse@example.com');
  await ok(
    await admin.post('/api/admin/groups', {
      data: { name: 'Famille Reprise' },
    }),
  );
  const created = await ok(
    await admin.post(`${ADMIN}/editions`, {
      data: {
        label: 'Noël de la reprise',
        year: YEAR,
        eventDate: `${YEAR}-12-24`,
      },
    }),
  );
  const editionId = created.edition.id;
  await addPeople(
    admin,
    ADMIN,
    editionId,
    NAMES.map((firstName) => ({ firstName, email: emailOf(firstName) })),
  );
  const { participants } = await ok(
    await admin.get(`${ADMIN}/editions/${editionId}`),
  );
  const { messages } = await ok(
    await admin.get(`${ADMIN}/editions/${editionId}/messages?type=invitation`),
  );
  state.tokens = Object.fromEntries(
    participants.map((p: { firstName: string; participationId: string }) => [
      p.firstName,
      new URL(messages[p.participationId].link).pathname.split('/').at(-1),
    ]),
  );
  await ok(await admin.post(`${ADMIN}/editions/${editionId}/draw`));
  for (const firstName of NAMES) {
    state.contexts[firstName] = await login(browser, firstName);
  }
  // Inès holds lists in other occasions.
  const ines = as('Inès').request;
  for (const [key, name] of [
    ['mamie', 'Chez Mamie'],
    ['papi', 'Chez Papi'],
    ['tonton', 'Chez Tonton'],
  ] as const) {
    state.slugs[key] = await makeParty(ines, name);
  }
  // Hers, with Léo, published; Léo and Zoé, without her, published; four
  // others, published; a draft.
  state.lists.mamie = await makeList(
    ines,
    state.slugs.mamie!,
    'Noël de Mamie',
    ['moi', 'Léo'],
  );
  state.lists.papi = await makeList(
    ines,
    state.slugs.papi!,
    'Noël de Papi',
    ['Léo', 'Zoé'],
    false,
    'Un circuit de billes',
  );
  state.lists.four = await makeList(ines, state.slugs.mamie!, 'Les quatre', [
    'Théo',
    'Rose',
    'Max',
    'Lou',
  ]);
  state.lists.draft = await makeList(
    ines,
    state.slugs.papi!,
    'Un brouillon',
    ['Nina'],
    true,
  );
  // Hugo holds one in an occasion of his own.
  const hugo = as('Hugo').request;
  state.slugs.hugo = await makeParty(hugo, 'Chez Hugo');
  state.lists.hugo = await makeList(
    hugo,
    state.slugs.hugo,
    'La liste de Hugo',
    ['moi'],
  );
});

test.afterAll(async () => {
  await state.admin?.dispose();
  await Promise.all(
    Object.values(state.contexts).map((context) => context.close()),
  );
});

test('from my Secret Santa, the panel offers the lists where I figure, and touching one puts it in the occasion too', async () => {
  const ines = as('Inès').request;
  const choice = await ok(
    await ines.get(`/api/p/${state.tokens['Inès']}/list`),
  );
  // Hers, where she figures: not the lists she holds without being on them,
  // nor a draft.
  expect(choice.list).toBeNull();
  expect(choice.reusable.map((one: { id: string }) => one.id)).toEqual([
    state.lists.mamie,
  ]);

  const page = await open('Inès', `/p/${state.tokens['Inès']}`);
  const tile = page
    .getByTestId('tile')
    .filter({ hasText: 'Ma liste de cadeaux' });
  // With a list to take up, the tile opens the panel instead of leading on.
  await expect(tile).toHaveJSProperty('tagName', 'BUTTON');
  await tile.click();
  const panel = page.getByRole('dialog', { name: 'Quelle liste de cadeaux ?' });
  await expect(panel).toContainText('Reprendre une liste de cadeaux');
  const rows = panel.getByTestId('reuse-list');
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText('Noël de Mamie');
  await expect(rows.first()).toContainText('Pour Léo et moi · Chez Mamie');
  await expect(panel.getByTestId('reuse-create')).toHaveText(
    'Créer une nouvelle liste de cadeaux',
  );
  // Touching is enough: no « Continuer ».
  await expect(panel.getByRole('button', { name: 'Continuer' })).toHaveCount(0);
  await rows.first().click();
  await expect(page).toHaveURL(new RegExp(`/listes/${state.lists.mamie}$`));
  await hydrated(page);

  // In the occasion too, in the state it was in.
  const doc = await ok(await ines.get(`/api/lists/${state.lists.mamie}`));
  expect(doc.sharing.stage).toBe('members');
  expect(
    doc.sharing.occasions.map((one: { name: string }) => one.name).toSorted(),
  ).toEqual(['Chez Mamie', 'Famille Reprise']);
  // It is her list for the Secret Santa from now on, no panel.
  expect(
    await ok(await ines.get(`/api/p/${state.tokens['Inès']}/list`)),
  ).toEqual({ list: state.lists.mamie, reusable: [] });
  await page.close();
});

test('« Créer une nouvelle liste de cadeaux » makes a new list for the Secret Santa', async () => {
  const page = await open('Hugo', `/p/${state.tokens['Hugo']}`);
  const tile = page
    .getByTestId('tile')
    .filter({ hasText: 'Ma liste de cadeaux' });
  await expect(tile).toHaveJSProperty('tagName', 'BUTTON');
  await tile.click();
  const panel = page.getByRole('dialog', { name: 'Quelle liste de cadeaux ?' });
  await expect(panel.getByTestId('reuse-list')).toHaveCount(1);
  await panel.getByTestId('reuse-create').click();
  await expect(page).toHaveURL(/\/listes\/[^/?]+\?visite=secret$/);
  await hydrated(page);
  await expect(page.getByTestId('share-stage')).toContainText('Brouillon');
  await expect(page.getByTestId('list-title')).toHaveValue(
    'Idées de cadeaux pour le Secret Santa',
  );
  await page.close();
});

test('from an occasion, the panel offers every list I may take up, 3 icons at most, and the list taken up appears there', async () => {
  const ines = as('Inès').request;
  const slug = state.slugs.tonton!;
  const offered = await ok(
    await ines.get(`/api/parties/${slug}/reusable-lists`),
  );
  expect(offered.map((one: { id: string }) => one.id).toSorted()).toEqual(
    [state.lists.mamie, state.lists.papi, state.lists.four].toSorted(),
  );
  const page = await open('Inès', `/e/${slug}`);
  await page
    .getByRole('button', { name: 'Créer une liste de cadeaux' })
    .click();
  const panel = page.getByRole('dialog', { name: 'Quelle liste de cadeaux ?' });
  const rows = panel.getByTestId('reuse-list');
  await expect(rows).toHaveCount(3);
  // Four people: two icons and « +2 »; two people: two icons.
  const four = rows.filter({ hasText: 'Les quatre' });
  await expect(four).toContainText('+2');
  await expect(four).toContainText('Pour Théo, Rose');
  await expect(rows.filter({ hasText: 'Noël de Papi' })).not.toContainText('+');
  // Taking one up: nothing is said, its row appears.
  await rows.filter({ hasText: 'Noël de Papi' }).click();
  await expect(panel).toHaveCount(0);
  const lists = page.getByTestId('party-list');
  await expect(lists).toHaveCount(1);
  await expect(lists.first()).toContainText('aussi : Chez Papi');
  // In its state: still published, its first occasion unchanged.
  const doc = await ok(await ines.get(`/api/lists/${state.lists.papi}`));
  expect(doc.sharing.stage).toBe('members');
  expect(doc.sharing.madeFor).not.toBeNull();
  expect(
    doc.sharing.occasions.map((one: { name: string }) => one.name).toSorted(),
  ).toEqual(['Chez Papi', 'Chez Tonton']);
  await page.close();
});

test('a list with someone already listed in the occasion is not offered, and it is refused', async () => {
  const ines = as('Inès').request;
  const slug = state.slugs.tonton!;
  // Léo is on the list of Papi, now in the occasion: the list of Mamie,
  // where he is too, is in the way.
  const offered = await ok(
    await ines.get(`/api/parties/${slug}/reusable-lists`),
  );
  expect(offered.map((one: { id: string }) => one.id)).toEqual([
    state.lists.four,
  ]);
  const refused = await ines.post(`/api/parties/${slug}/reused-list`, {
    data: { list: state.lists.mamie },
  });
  expect(refused.status()).toBe(409);
  // The panel has the one list left, and « Créer une nouvelle liste ».
  const page = await open('Inès', `/e/${slug}`);
  await page
    .getByRole('button', { name: 'Créer une liste de cadeaux' })
    .click();
  const panel = page.getByRole('dialog', { name: 'Quelle liste de cadeaux ?' });
  await expect(panel.getByTestId('reuse-list')).toHaveCount(1);
  await expect(panel.getByTestId('reuse-list')).toContainText('Les quatre');
  await expect(panel).not.toContainText('Noël de Mamie');
  await page.close();
  // A draft, or a list that is not mine: never taken.
  for (const list of [state.lists.draft, state.lists.hugo]) {
    const none = await ines.post(`/api/parties/${slug}/reused-list`, {
      data: { list },
    });
    expect(none.status()).toBe(404);
  }
});

test('with no other list, no panel: « Créer une liste de cadeaux » makes a new one', async () => {
  const jules = as('Jules').request;
  expect(
    await ok(await jules.get(`/api/parties/${SLUG}/reusable-lists`)),
  ).toEqual([]);
  const page = await open('Jules', `/e/${SLUG}`);
  await page.getByRole('link', { name: 'Créer une liste de cadeaux' }).click();
  await expect(page).toHaveURL(/\/listes\/[^/?]+/);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.close();
});

test('« Copier le lien » says which occasion whoever opens the link joins: the one the list was made for', async () => {
  // The list of Mamie is in two occasions now; it was made for Chez Mamie.
  const page = await open('Inès', `/listes/${state.lists.mamie}`);
  await page.context().grantPermissions(['clipboard-write']);
  await page.getByTestId('copy-link').click();
  await expect(
    page.getByText('Lien copié. Qui l’ouvre rejoint Chez Mamie.').first(),
  ).toBeVisible();
  await page.close();
});
