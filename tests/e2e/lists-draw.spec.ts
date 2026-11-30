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
// V3ListeSecret, V3ListeSurligne, V3ListeSurligneTout). A list made from
// my Secret Santa has me on it already, first, and may start from last
// year's (Q-032); a list of this year where I figure is offered instead
// of a new one; the one who drew me reads my part first, and the rest by
// « Toute la liste ».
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
  await expect(page).toHaveURL(/\/listes\/[^/?]+(\?visite=\w+)?$/);
  await hydrated(page);
  state.inesList = page.url().split('?')[0]!.split('/listes/')[1] ?? '';
  await expect(page.getByTestId('share-stage')).toContainText(
    'Seul celui qui t’a tiré la voit',
  );
  // She is on it already, alone, with her Secret Santa under her name.
  const people = page.getByTestId('list-person');
  await expect(people).toHaveCount(1);
  await expect(people.first()).toContainText('Inès');
  await expect(people.first().getByTestId('me-tag')).toHaveText('(moi)');
  // Named for the Secret Santa, not the event (ticket 148).
  await expect(page.getByTestId('list-title')).toHaveValue(
    'Idées pour le Secret Santa',
  );
  // The pill opens her Secret Santa of the year, this one ticked
  // (ticket 155); never who drew her.
  const santa = people.first().getByTestId('person-santa');
  await expect(santa).toContainText('Secret Santa · Famille Lilas');
  await santa.click();
  const sheet = page.getByTestId('link-sheet');
  await expect(sheet).toContainText(
    'Celui qui t’a tiré verra cette liste pour choisir ton cadeau.',
  );
  await expect(
    sheet.getByRole('checkbox', { name: 'Famille Lilas' }),
  ).toBeChecked();
  await expect(sheet.getByRole('link')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(sheet).toHaveCount(0);
  // « Repartir d'une liste », under her, before « Ajouter quelqu'un »:
  // last year's list, where she figures (Q-032).
  const block = page.getByTestId('resume-from');
  const old = block.getByTestId('resume-list').filter({ hasText: 'Noël 2025' });
  await expect(old).toContainText('Léo et moi · 2 idées pas encore offertes');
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
  // The list is read already: no mark of the time of a draft.
  await expect(page.getByTestId('idea-carried')).toHaveCount(0);
  await expect(block).toHaveCount(0);
  // Coming back from the Secret Santa gives the same list, no question.
  const again = await ok(await api.get(`/api/p/${state.tokens['Inès']}/list`));
  expect(again).toEqual({ list: state.inesList, choices: [] });
  await page.close();
});

test('a list of this year where I figure is offered, chosen beforehand', async () => {
  const api = as('Hugo').request;
  const mine = await listWithMe(
    api,
    { title: 'Noël 2026', eventDate: '2026-12-25' },
    'Zoé',
    { mine: [], theirs: ['Poupée en tissu'] },
  );
  // A list he holds without being on it is not offered.
  await ok(
    await api.post('/api/lists', {
      data: {
        icon: { emoji: '🎂', color: 'pine' },
        title: 'Pour Zoé seule',
        eventDate: '2026-12-25',
      },
    }),
  );
  const count = async () => {
    const { coming, past } = await ok(await api.get('/api/lists'));
    return coming.length + past.length;
  };
  const before = await count();
  const page = await open('Hugo', `/p/${state.tokens['Hugo']}/liste`);
  const sheet = page.getByRole('dialog', {
    name: 'Quelle liste pour ton Secret Santa ?',
  });
  await expect(sheet).toBeVisible();
  const rows = sheet.getByTestId('choice-row');
  await expect(rows).toHaveCount(2);
  await expect(
    sheet.getByRole('button', { name: /Noël 2026/ }),
  ).toHaveAttribute('aria-current', 'true');
  await expect(sheet).toContainText('Pour Zoé et moi');
  await expect(sheet).not.toContainText('Pour Zoé seule');
  await expect(
    sheet.getByRole('button', { name: 'Une nouvelle liste' }),
  ).not.toHaveAttribute('aria-current', 'true');
  // Touching the list is enough: it opens.
  await sheet.getByRole('button', { name: /Noël 2026/ }).click();
  // The list chosen opens; nothing is made; the one who drew him sees
  // it on top of what it was.
  await expect(page).toHaveURL(new RegExp(`/listes/${mine}$`));
  await hydrated(page);
  expect(await count()).toBe(before);
  await expect(page.getByTestId('share-stage')).toContainText(
    'Seul celui qui t’a tiré la voit',
  );
  await expect(page.getByTestId('person-santa')).toContainText(
    'Secret Santa · Famille Lilas',
  );
  // From now on, his list for the event: no question.
  expect(
    await ok(await api.get(`/api/p/${state.tokens['Hugo']}/list`)),
  ).toEqual({ list: mine, choices: [] });
  // Nobody may give a list that is not theirs.
  const theirs = await as('Jules').request.post(
    `/api/p/${state.tokens['Jules']}/list`,
    { data: { list: mine } },
  );
  expect(theirs.status()).toBe(404);
  await page.close();
});

test('the one who drew me reads my part first, and the rest by « Toute la liste »', async () => {
  if (!state.admin) throw new Error('admin context missing');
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
  // Her part alone, under the two choices; her name chosen.
  const filter = page.getByTestId('list-filter');
  await expect(filter.getByRole('radio', { name: 'Inès' })).toBeChecked();
  const people = page.getByTestId('visitor-person');
  await expect(people).toHaveCount(1);
  await expect(people.first()).toContainText('Un bon couteau de cuisine');
  await expect(page.locator('body')).not.toContainText('Circuit de billes');
  await expect(page.locator('body')).not.toContainText(/tu as tiré/i);
  // Neither the pill nor « Lier »: they are for those who hold the list.
  await expect(page.getByTestId('person-santa')).toHaveCount(0);
  await expect(page.getByText('Lier à un Secret Santa')).toHaveCount(0);
  // « Toute la liste »: everyone, her first, kept in the address.
  await filter.getByText('Toute la liste').click();
  await expect(page).toHaveURL(/[?&]tout=1/);
  await expect(people).toHaveCount(2);
  await expect(people.nth(0)).toContainText('Inès');
  await expect(people.nth(1)).toContainText('Circuit de billes');
  // « Retour » then « Suivant » find it again.
  await page.goto('/');
  await hydrated(page);
  await page.goBack();
  await hydrated(page);
  await expect(page).toHaveURL(/[?&]tout=1/);
  await expect(people).toHaveCount(2);
  await expect(
    page
      .getByTestId('list-filter')
      .getByRole('radio', { name: 'Toute la liste' }),
  ).toBeChecked();
  // Arrived by another way, the whole list, without the two choices.
  const token = giver.reveal.list.path.split('?')[0];
  await page.goto(token);
  await hydrated(page);
  await expect(page.getByTestId('list-filter')).toHaveCount(0);
  await expect(people).toHaveCount(2);
  await page.close();
});

test('from the list, the link is undone, made again, and moves', async () => {
  const api = as('Inès').request;
  const page = await open('Inès', `/listes/${state.inesList}`);
  const me = page.getByTestId('list-person').first();
  // Unticked from the pill: unlinked at once, the sheet stays open; the
  // pill goes, « Lier à un Secret Santa » comes in the menu of her part;
  // the list and its ideas stay; her Secret Santa asks again.
  await me.getByTestId('person-santa').click();
  const sheet = page.getByTestId('link-sheet');
  const lilas = sheet.getByRole('checkbox', { name: 'Famille Lilas' });
  await lilas.uncheck();
  await expect(page.getByText('Liste déliée', { exact: true })).toBeVisible();
  await expect(lilas).not.toBeChecked();
  await expect(sheet).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(me.getByTestId('person-santa')).toHaveCount(0);
  await expect(me.getByTestId('idea-text')).toHaveText([
    'Un bon couteau de cuisine',
  ]);
  const asked = await ok(await api.get(`/api/p/${state.tokens['Inès']}/list`));
  expect(asked.list).toBeNull();
  expect(asked.choices.map((one: { id: string }) => one.id)).toContain(
    state.inesList,
  );
  // Ticked from the menu: the same sheet, linked at once.
  await me.getByTestId('person-menu').click();
  await page.getByRole('menuitem', { name: 'Lier à un Secret Santa' }).click();
  await expect(sheet).toBeVisible();
  await lilas.check();
  await expect(page.getByText('Liste liée', { exact: true })).toBeVisible();
  await expect(lilas).toBeChecked();
  await page.keyboard.press('Escape');
  await expect(me.getByTestId('person-santa')).toContainText(
    'Secret Santa · Famille Lilas',
  );
  await me.getByTestId('person-menu').click();
  await expect(
    page.getByRole('menuitem', { name: 'Lier à un Secret Santa' }),
  ).toHaveCount(0);
  await page.keyboard.press('Escape');
  expect(
    (await ok(await api.get(`/api/p/${state.tokens['Inès']}/list`))).list,
  ).toBe(state.inesList);

  // A Secret Santa has only one list: linked to another, it moves there.
  const other = await listWithMe(
    api,
    { title: 'Noël à part', eventDate: '2026-12-25' },
    'Lou',
    { mine: [], theirs: [] },
  );
  const doc = await ok(await api.get(`/api/lists/${state.inesList}`));
  const { partyId } = doc.santas[0];
  // Nobody else may link a list that is not theirs.
  const refused = await as('Hugo').request.put(
    `/api/lists/${other}/draw/${partyId}`,
  );
  expect(refused.ok()).toBe(false);
  const moved = await ok(await api.get(`/api/lists/${other}`));
  expect(moved.linkable).toEqual([
    expect.objectContaining({
      partyId,
      name: 'Famille Lilas',
      linkedTo: 'Idées pour le Secret Santa',
    }),
  ]);
  // Ticked there, it moves, and the message says so.
  const there = await open('Inès', `/listes/${other}`);
  await there
    .getByTestId('list-person')
    .filter({ has: there.getByTestId('me-tag') })
    .getByTestId('person-menu')
    .click();
  await there.getByRole('menuitem', { name: 'Lier à un Secret Santa' }).click();
  const row = there
    .getByTestId('link-sheet')
    .getByTestId('link-row')
    .filter({ hasText: 'Famille Lilas' });
  await expect(row).toContainText('Lié à « Idées pour le Secret Santa »');
  await row.getByRole('checkbox').check();
  await expect(
    there.getByText(
      'Liste liée. « Idées pour le Secret Santa » ne l’est plus.',
      { exact: true },
    ),
  ).toBeVisible();
  await there.close();
  expect(
    (await ok(await api.get(`/api/p/${state.tokens['Inès']}/list`))).list,
  ).toBe(other);
  await page.reload();
  await hydrated(page);
  await expect(me.getByTestId('person-santa')).toHaveCount(0);
  state.otherList = other;
  await page.close();
});

test('linked to one Secret Santa, my part offers « Lier à un Secret Santa » for another, in its menu', async () => {
  // A second Secret Santa of the year for Inès, drawn, with no list.
  const admin = state.admin!;
  const slug = 'amis-lilas';
  await ok(
    await admin.post('/api/admin/groups', { data: { name: 'Amis Lilas' } }),
  );
  const created = await ok(
    await admin.post(`/api/admin/${slug}/editions`, {
      data: { label: 'Noël des amis', year: 2026, eventDate: '2026-12-20' },
    }),
  );
  await addPeople(
    admin,
    `/api/admin/${slug}`,
    created.edition.id,
    NAMES.map((firstName) => ({ firstName, email: emailOf(firstName) })),
  );
  await ok(
    await admin.post(`/api/admin/${slug}/editions/${created.edition.id}/draw`),
  );

  const page = await open('Inès', `/listes/${state.otherList}`);
  const me = page
    .getByTestId('list-person')
    .filter({ has: page.getByTestId('me-tag') });
  // Under her name, the pill of « Famille Lilas », nothing more.
  await expect(me.getByTestId('person-santa')).toHaveText([
    /Secret Santa · Famille Lilas/,
  ]);
  await expect(me.getByText('Lier à un Secret Santa')).toHaveCount(0);
  // In the menu, after her card: « Lier à un Secret Santa ».
  await me.getByTestId('person-menu').click();
  const items = page.getByRole('menuitem');
  await expect(items.nth(1)).toHaveText('Lier à un Secret Santa');
  await items.nth(1).click();
  const sheet = page.getByTestId('link-sheet');
  await expect(sheet.getByTestId('link-row')).toHaveText([
    /Famille Lilas/,
    /Amis Lilas/,
  ]);
  await sheet.getByRole('checkbox', { name: 'Amis Lilas' }).check();
  await expect(page.getByText('Liste liée', { exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
  // The sooner first.
  await expect(me.getByTestId('person-santa')).toHaveText([
    /Amis Lilas/,
    /Famille Lilas/,
  ]);
  // Both linked: no more entry.
  await me.getByTestId('person-menu').click();
  await expect(
    page.getByRole('menuitem', { name: 'Lier à un Secret Santa' }),
  ).toHaveCount(0);
  await page.keyboard.press('Escape');
  // Linked to two Secret Santa and nothing else (ticket 157): the bar
  // names both, and has no address; one line each, at its name, the
  // same as the pills; each cross unlinks its own.
  await expect(page.getByTestId('share-stage')).toContainText(
    /(Amis Lilas, Famille Lilas|Famille Lilas, Amis Lilas)/,
  );
  await expect(page.getByTestId('share-stage')).toContainText(
    'Seuls ceux qui t’ont tiré la voient',
  );
  await page.getByTestId('share-open').click();
  const bar = page.getByTestId('sharing-panel');
  await expect(page.getByTestId('share-link')).toHaveCount(0);
  const givers = bar.locator('[data-testid^="sharing-giver-"]');
  await expect(givers).toHaveCount(2);
  await expect(givers.first()).toContainText('Secret Santa · Amis Lilas');
  await expect(givers.first()).toContainText('Celui qui t’a tiré la voit');
  await givers
    .filter({ hasText: 'Amis Lilas' })
    .getByTestId('sharing-remove-giver')
    .click();
  await expect(givers).toHaveCount(1);
  await expect(givers).toContainText('Secret Santa · Famille Lilas');
  // « Ajouter »: a pill at its name for the one just unlinked.
  await bar.getByTestId('sharing-add').click();
  const pill = bar.getByTestId('sharing-add-giver');
  await expect(pill).toHaveText('Secret Santa · Amis Lilas');
  await pill.click();
  await expect(givers).toHaveCount(2);
  await page.close();
});
