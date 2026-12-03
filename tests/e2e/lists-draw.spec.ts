import {
  expect,
  test,
  type APIRequestContext,
  type Browser,
  type BrowserContext,
  type Page,
} from '@playwright/test';
import { addPeople, apiLogin, hydrated } from './helpers';

// What is tied to a Secret Santa is me, in a list (ticket 136, decision of
// 22 November 2026; maquettes V3ListeSecretNouvelle, V3TirageQuelleListe,
// V3ListeSurligne, V3ListeSurligneTout; ticket 201: no more link to a
// Secret Santa). A list made from my Secret Santa is a draft with me on it
// already, first, and may start from last year's (Q-032); the list of this
// year where I figure is the one it opens; once published, the one who drew
// me reads my part first as a member of the event, and the rest by « Toute
// la liste ».
test.describe.configure({ mode: 'serial' });

const SLUG = 'famille-lilas';
const ADMIN = `/api/admin/${SLUG}`;
const NAMES = ['Inès', 'Hugo', 'Jules'];
const emailOf = (firstName: string) =>
  `${firstName
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()}-lilas@example.com`;

const state: {
  admin?: APIRequestContext;
  tokens: Record<string, string>;
  contexts: Record<string, BrowserContext>;
  inesList: string;
  otherList: string;
} = { tokens: {}, contexts: {}, inesList: '', otherList: '' };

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
  await apiLogin(context.request, emailOf(firstName));
  await ok(
    await context.request.put('/api/auth/profile', {
      data: { firstName, avatarEmoji: '🦌', avatarColor: 'plum' },
    }),
  );
  return context;
};
/**
 * A list of mine with « Moi » and someone else, each with their ideas.
 * @returns Its id.
 */
const listWithMe = async (
  api: APIRequestContext,
  data: { title: string; eventDate: string },
  other: string,
  ideas: { mine: string[]; theirs: string[] },
) => {
  const { id } = await ok(
    await api.post('/api/lists', {
      data: { icon: { emoji: '🎄', color: 'pine' }, ...data },
    }),
  );
  const { members } = await ok(await api.get('/api/family'));
  const self = members.find((m: { isSelf: boolean }) => m.isSelf);
  const me = await ok(
    await api.post(`/api/lists/${id}/people`, { data: { memberId: self.id } }),
  );
  const them = await ok(
    await api.post(`/api/lists/${id}/people`, {
      data: {
        newMember: {
          firstName: other,
          avatar: { emoji: '🚀', color: 'frost' },
        },
      },
    }),
  );
  for (const [person, texts] of [
    [me.id, ideas.mine],
    [them.id, ideas.theirs],
  ] as const) {
    for (const text of texts) {
      await ok(
        await api.post(`/api/lists/${id}/ideas`, {
          data: { listPersonId: person, text },
        }),
      );
    }
  }
  return id as string;
};

test.beforeAll(async ({ playwright, baseURL, browser }) => {
  state.admin = await playwright.request.newContext({ baseURL });
  const admin = state.admin;
  await apiLogin(admin, 'super-draw-lists@example.com');
  await ok(
    await admin.post('/api/admin/groups', { data: { name: 'Famille Lilas' } }),
  );
  const created = await ok(
    await admin.post(`${ADMIN}/editions`, {
      data: { label: 'Noël des lilas', year: 2026, eventDate: '2026-12-24' },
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
});

test.afterAll(async () => {
  await state.admin?.dispose();
  await Promise.all(
    Object.values(state.contexts).map((context) => context.close()),
  );
});

test('a list made from my Secret Santa has me on it, first, and starts from last year’s', async () => {
  const api = as('Inès').request;
  // Last year's list: Inès and Léo, an idea each.
  await listWithMe(
    api,
    { title: 'Noël 2025', eventDate: '2025-12-25' },
    'Léo',
    { mine: ['Un bon couteau de cuisine'], theirs: ['Circuit de billes'] },
  );
  // No list of this year where she figures: no question, a new list.
  const page = await open('Inès', `/p/${state.tokens['Inès']}/liste`);
  // Nothing is made by opening it (Q-106): the empty page, then the list.
  await expect(page.getByTestId('my-list-empty')).toBeVisible();
  const made = await page.request.post(`/api/p/${state.tokens['Inès']}/list`);
  await page.goto(`/listes/${(await made.json()).id}`);
  await hydrated(page);
  state.inesList = page.url().split('?')[0]!.split('/listes/')[1] ?? '';
  // A new list is a draft, like any other: nobody sees it before « Publier ».
  await expect(page.getByTestId('share-stage')).toContainText('Brouillon');
  await expect(page.getByTestId('share-stage')).toContainText(
    'Personne ne la voit encore',
  );
  // She is on it already, alone, first.
  const people = page.getByTestId('list-person');
  await expect(people).toHaveCount(1);
  await expect(people.first()).toContainText('Inès');
  await expect(people.first().getByTestId('me-tag')).toHaveText('(moi)');
  // Named for the Secret Santa, not the event (ticket 148).
  await expect(page.getByTestId('list-title')).toHaveValue(
    'Idées de cadeaux pour le Secret Santa',
  );
  // « Repartir d'une liste », under her, before « Ajouter quelqu'un »:
  // last year's list, where she figures (Q-032).
  const block = page.getByTestId('resume-from');
  const old = block.getByTestId('resume-list').filter({ hasText: 'Noël 2025' });
  await expect(old).toContainText(
    'Léo et moi · 2 idées de cadeaux pas encore offertes',
  );
  await old.click();
  // She is there once, first; Léo comes after; her idea under her name.
  await expect(people).toHaveCount(2);
  await expect(people.nth(0)).toContainText('Inès');
  await expect(people.nth(0).getByTestId('idea-text')).toHaveText([
    'Un bon couteau de cuisine',
  ]);
  await expect(people.nth(1)).toContainText('Léo');
  await expect(people.nth(1).getByTestId('idea-text')).toHaveText([
    'Circuit de billes',
  ]);
  // A draft: the ideas taken up carry the mark, for her alone; it goes at
  // the first publishing.
  await expect(page.getByTestId('idea-carried')).toHaveCount(2);
  await expect(block).toHaveCount(0);
  // Coming back from the Secret Santa gives the same list, no question.
  const again = await ok(await api.get(`/api/p/${state.tokens['Inès']}/list`));
  expect(again).toMatchObject({ list: state.inesList, reusable: [] });
  await page.close();
});

test('« Ma liste de cadeaux » opens the list I hold where I figure, in the event, instead of making another', async () => {
  const api = as('Jules').request;
  // A list of this year made for the event, with Jules on it.
  const { id } = await ok(
    await api.post('/api/lists', {
      data: { icon: { emoji: '🎄', color: 'pine' }, party: SLUG },
    }),
  );
  const { members } = await ok(await api.get('/api/family'));
  const self = members.find((m: { isSelf: boolean }) => m.isSelf);
  await ok(
    await api.post(`/api/lists/${id}/people`, { data: { memberId: self.id } }),
  );
  state.otherList = id;
  expect(
    await ok(await api.get(`/api/p/${state.tokens['Jules']}/list`)),
  ).toMatchObject({ list: id, reusable: [] });
  const page = await open('Jules', `/p/${state.tokens['Jules']}/liste`);
  await expect(page).toHaveURL(new RegExp(`/listes/${id}(\\?retour=[^&]+)?$`));
  await page.close();
  // The same one comes back from the Secret Santa, no second list.
  const again = await ok(
    await api.post(`/api/p/${state.tokens['Jules']}/list`, { data: {} }),
  );
  expect(again).toEqual({ id, created: false });
});

test('the one who drew me reads my part first, and the rest by « Toute la liste de cadeaux »', async () => {
  if (!state.admin) throw new Error('admin context missing');
  // Her list is a draft: the one who drew her sees nothing yet. Published
  // for the members of the event, he reads it as one of them (ticket 201).
  const mine = as('Inès').request;
  await ok(
    await mine.put(`/api/lists/${state.inesList}/sharing`, {
      data: { stage: 'members' },
    }),
  );
  // Who gives to Inès.
  const reveals = await Promise.all(
    NAMES.map(async (firstName) => ({
      firstName,
      reveal: await ok(
        await state.admin!.post(`/api/p/${state.tokens[firstName]}/reveal`),
      ),
    })),
  );
  const giver = reveals.find((one) => one.reveal.receiver.name === 'Inès');
  if (!giver) throw new Error('nobody gives to Inès');
  expect(giver.reveal.list.path).toMatch(/[?&]personne=/);
  const page = await open(giver.firstName, giver.reveal.list.path);
  await expect(page.getByTestId('mode-bar')).toHaveAttribute(
    'data-mode',
    'anonymous',
  );
  // Her part alone, the page starts from her (ticket 218): no choice.
  await expect(page.getByTestId('list-filter')).toHaveCount(0);
  await expect(page.getByTestId('mode-bar')).toContainText(
    'Mode anonyme · toujours actif',
  );
  await expect(page.getByTestId('draw-person')).toHaveText('Inès');
  await expect(page.getByTestId('ideas-title')).toHaveText(
    'Ses idées de cadeaux',
  );
  // Inès holds her own list: the reminder keeps the surprise (ticket 228).
  await expect(page.getByTestId('draw-remind')).toHaveText(
    'Inès verra qu’une idée est prise, pas par qui. Pour lui garder la surprise, tu peux ne rien cocher.',
  );
  const people = page.getByTestId('visitor-person');
  await expect(people).toHaveCount(1);
  await expect(people.first()).toContainText('Un bon couteau de cuisine');
  await expect(page.locator('body')).not.toContainText('Circuit de billes');
  await expect(page.locator('body')).not.toContainText(/tu as tiré/i);
  await expect(page.getByRole('button', { name: 'Retour' })).toBeVisible();
  // « Voir toute la liste »: everyone, her first, kept in the address.
  await page.getByTestId('see-whole').click();
  await expect(page).toHaveURL(/[?&]tout=1/);
  await expect(people).toHaveCount(2);
  await expect(people.nth(0)).toContainText('Inès');
  await expect(people.nth(1)).toContainText('Circuit de billes');
  await expect(page.getByTestId('list-filter')).toHaveCount(0);
  await expect(page.getByTestId('mode-bar')).toContainText(
    'Mode anonyme · toujours actif',
  );
  // « Retour » then « Suivant » find it again.
  await page.goto('/');
  await hydrated(page);
  await page.goBack();
  await hydrated(page);
  await expect(page).toHaveURL(/[?&]tout=1/);
  await expect(people).toHaveCount(2);
  // Arrived by another way, the whole list, without the two choices.
  const token = giver.reveal.list.path.split('?')[0];
  await page.goto(token);
  await hydrated(page);
  await expect(page.getByTestId('list-filter')).toHaveCount(0);
  await expect(people).toHaveCount(2);
  await page.close();
});
