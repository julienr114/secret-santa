import {
  expect,
  test,
  type APIRequestContext,
  type Browser,
  type BrowserContext,
  type Page,
} from '@playwright/test';
import { addPeople, apiLogin, hydrated } from './helpers';

// « Publier ma liste de cadeaux » on the home, in a Secret Santa before the
// draw (ticket 217): with a draft of mine for the occasion, with a gift, and a
// published list held in another occasion (so one I could take up), the tile
// under « Qui veut quoi ? » (« Personne ne voit ta liste ») leads to the list
// and opens its « Publier » panel; it never opens the panel for taking up a
// list (that one is for « Écrire ma liste de cadeaux »). The draft element of
// the carousel opens the list alone, without the panel.
test.describe.configure({ mode: 'serial' });

const YEAR = new Date().getFullYear() + 1;
const SLUG = 'famille-publication';
const ADMIN = `/api/admin/${SLUG}`;
const NAMES = ['Inès', 'Hugo', 'Jules'];
const emailOf = (firstName: string) =>
  `${firstName
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()}-publish@example.com`;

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
  await apiLogin(admin, 'super-publish@example.com');
  await ok(
    await admin.post('/api/admin/groups', {
      data: { name: 'Famille Publication' },
    }),
  );
  const created = await ok(
    await admin.post(`${ADMIN}/editions`, {
      data: {
        label: 'Noël de la publication',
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
  for (const firstName of NAMES) {
    state.contexts[firstName] = await login(browser, firstName);
  }
  // Hugo: a published list in another occasion (one he could take up), and a
  // draft made for this occasion.
  const hugo = as('Hugo').request;
  state.slugs.elsewhere = await makeParty(hugo, 'Chez Mamie');
  state.lists.elsewhere = await makeList(
    hugo,
    state.slugs.elsewhere,
    'Noël de Mamie',
    ['moi'],
  );
  state.lists.draft = await makeList(
    hugo,
    SLUG,
    'Mon brouillon',
    ['moi'],
    true,
    'Un livre',
  );
});

test.afterAll(async () => {
  await state.admin?.dispose();
  await Promise.all(
    Object.values(state.contexts).map((context) => context.close()),
  );
});

test('my draft in the carousel opens the list alone, nothing opens by itself', async () => {
  const page = await open('Hugo', '/');
  const card = page
    .getByTestId('home-santa')
    .filter({ hasText: 'Famille Publication' });
  const mine = card.getByTestId('home-mine');
  await expect(mine).toContainText('Brouillon');
  await mine.click();
  await expect(page).toHaveURL(new RegExp(`/listes/${state.lists.draft}$`));
  await hydrated(page);
  await expect(page.getByRole('dialog', { name: /^Publier/ })).toHaveCount(0);
  await page.close();
});

test('the tile « Publier ma liste de cadeaux » of a draft leads to the list and opens its panel, not the panel for taking up a list', async () => {
  const page = await open('Hugo', '/');
  const card = page
    .getByTestId('home-santa')
    .filter({ hasText: 'Famille Publication' });
  const tile = card.getByTestId('home-publish');
  await expect(tile).toContainText('Personne ne voit ta liste');
  await expect(tile).toContainText('Publier ma liste de cadeaux');
  await tile.click();
  await expect(page).toHaveURL(new RegExp(`/listes/${state.lists.draft}`));
  await hydrated(page);
  // The address forgets the request: back or reload does not reopen it.
  await expect(page).not.toHaveURL(/publier/);
  await expect(
    page.getByRole('dialog', { name: 'Quelle liste de cadeaux ?' }),
  ).toHaveCount(0);
  await expect(page.getByRole('dialog', { name: /^Publier/ })).toBeVisible();
  await page.close();
});

test('the tile of my Secret Santa leads to the draft I hold, without the panel for taking up a list', async () => {
  const hugo = as('Hugo').request;
  const choice = await ok(
    await hugo.get(`/api/p/${state.tokens['Hugo']}/list`),
  );
  expect(choice.list).toBe(state.lists.draft);
  expect(choice.reusable).toEqual([]);
  const page = await open('Hugo', `/p/${state.tokens['Hugo']}`);
  const tile = page.getByTestId('my-list');
  await expect(tile).toContainText('Ce qui me ferait plaisir');
  await expect(tile).not.toHaveJSProperty('tagName', 'BUTTON');
  await page.close();
});
