import {
  expect,
  test,
  type APIRequestContext,
  type Browser,
  type BrowserContext,
} from '@playwright/test';
import { addPeople, apiLogin, hydrated, seedSql } from './helpers';

// The right of the draw (ticket 215, docs/spec/v3/listes.md, « Le droit du
// tirage »): the one who drew a person reads the part of that person in
// their published gift list, by their account or by their personal link
// (`?p=`), member of the occasion or not, until the Secret Santa is over;
// and nothing else. Alice has no account: she reads, and ticks by an
// account made on the way. The refusals matter as much: a link gives its
// own person's part only, a draft stays closed, nothing opens once it is
// over. Serial: each test goes on from the one before.
test.describe.configure({ mode: 'serial' });

const SLUG = 'famille-delacoux';
const ADMIN = `/api/admin/${SLUG}`;
// The organiser is in the draw too: someone gives to them as to the others.
const SUPER = 'super-draw-right@example.com';
const ACCOUNTS = ['Inès', 'Hugo', 'Jules', 'Super'];
const emailOf = (firstName: string) =>
  `${firstName
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()}-delacoux@example.com`;
const DAY_MS = 24 * 60 * 60 * 1000;
const dayFrom = (days: number) =>
  new Date(Date.now() + days * DAY_MS).toISOString().slice(0, 10);

type Reveal = {
  receiver: { name: string };
  list: { title: string; path: string } | null;
};
const state: {
  admin?: APIRequestContext;
  tokens: Record<string, string>;
  contexts: Record<string, BrowserContext>;
  /** Who each one gives to. */
  gives: Record<string, string>;
  /** The address of the list of each account. */
  lists: Record<string, { id: string; token: string }>;
  alicePath: string;
  /** The one Alice gives to, and her part. */
  alicesPerson: string;
  /** An account the occasion no longer counts as active, and their person. */
  left: string;
} = {
  tokens: {},
  contexts: {},
  gives: {},
  lists: {},
  alicePath: '',
  alicesPerson: '',
  left: '',
};

const ok = async (response: Awaited<ReturnType<APIRequestContext['get']>>) => {
  expect(response.ok(), `${response.url()}: ${response.status()}`).toBe(true);
  return response.json();
};
const as = (firstName: string) => {
  const context = state.contexts[firstName];
  if (!context) throw new Error(`${firstName} is not logged in`);
  return context;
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
/** « Liste de X »: X on it, one idea, published for the members. */
const publishedListOf = async (api: APIRequestContext, firstName: string) => {
  const { id } = await ok(
    await api.post('/api/lists', {
      data: {
        icon: { emoji: '🎄', color: 'pine' },
        title: `Liste de ${firstName}`,
        eventDate: dayFrom(21),
        party: SLUG,
      },
    }),
  );
  const { members } = await ok(await api.get('/api/family'));
  const self = members.find((m: { isSelf: boolean }) => m.isSelf);
  const person = await ok(
    await api.post(`/api/lists/${id}/people`, { data: { memberId: self.id } }),
  );
  await ok(
    await api.post(`/api/lists/${id}/ideas`, {
      data: { listPersonId: person.id, text: `Idée de ${firstName}` },
    }),
  );
  await ok(
    await api.put(`/api/lists/${id}/sharing`, { data: { stage: 'members' } }),
  );
  const doc = await ok(await api.get(`/api/lists/${id}`));
  return { id: id as string, token: doc.list.shareToken as string };
};
const setStage = async (
  firstName: string,
  stage: 'draft' | 'members',
): Promise<void> => {
  await ok(
    await as(firstName).request.put(
      `/api/lists/${state.lists[firstName]!.id}/sharing`,
      { data: { stage } },
    ),
  );
};
/** What the server answers to a reading of a list, with a session or not. */
const reading = (
  api: APIRequestContext,
  firstName: string,
  query = '',
): Promise<Awaited<ReturnType<APIRequestContext['get']>>> =>
  api.get(`/api/l/${state.lists[firstName]!.token}${query}`);
const alicesQuery = () => state.alicePath.slice(state.alicePath.indexOf('?'));

test.beforeAll(async ({ playwright, baseURL, browser }) => {
  state.admin = await playwright.request.newContext({ baseURL });
  const admin = state.admin;
  await apiLogin(admin, SUPER);
  await ok(
    await admin.post('/api/admin/groups', {
      data: { name: 'Famille Delacoux' },
    }),
  );
  const created = await ok(
    await admin.post(`${ADMIN}/editions`, {
      data: { label: 'Noël des Delacoux', year: 2026, eventDate: dayFrom(21) },
    }),
  );
  const editionId = created.edition.id;
  await addPeople(admin, ADMIN, editionId, [
    { firstName: 'Alice' },
    ...ACCOUNTS.filter((firstName) => firstName !== 'Super').map(
      (firstName) => ({ firstName, email: emailOf(firstName) }),
    ),
  ]);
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
  for (const firstName of ACCOUNTS) {
    if (firstName === 'Super') {
      state.contexts[firstName] = await browser.newContext();
      await apiLogin(state.contexts[firstName].request, SUPER);
    } else {
      state.contexts[firstName] = await login(browser, firstName);
    }
    state.lists[firstName] = await publishedListOf(
      state.contexts[firstName].request,
      firstName,
    );
  }
  for (const firstName of ['Alice', ...ACCOUNTS]) {
    const reveal: Reveal = await ok(
      await admin.post(`/api/p/${state.tokens[firstName]}/reveal`),
    );
    state.gives[firstName] = reveal.receiver.name;
    if (firstName === 'Alice') state.alicePath = reveal.list?.path ?? '';
  }
  state.alicesPerson = state.gives['Alice']!;
  // One of the accounts that gives to someone with a list, to be left.
  state.left =
    ACCOUNTS.filter((firstName) => firstName !== 'Super').find(
      (firstName) => state.gives[firstName] !== 'Alice',
    ) ?? '';
});

test.afterAll(async () => {
  await state.admin?.dispose();
  await Promise.all(
    Object.values(state.contexts).map((context) => context.close()),
  );
});

test('the card of someone without an account links to the part of the one they drew', () => {
  // Alice gives to an account with a list: the card points at it.
  expect(ACCOUNTS).toContain(state.alicesPerson);
  expect(state.alicePath).toMatch(/^\/l\/[^?]+\?anonyme=1&p=.+&personne=/);
});

test('someone without an account reads the part of the one they drew, and nothing else of the list', async ({
  playwright,
  baseURL,
}) => {
  const nobody = await playwright.request.newContext({ baseURL });
  const list = state.lists[state.alicesPerson]!;
  // The list holds the one they drew only.
  const part = await ok(
    await nobody.get(`/api/l/${list.token}${alicesQuery()}`),
  );
  expect(part.viaDraw).toBe(true);
  expect(
    part.people.map(
      (p: { member: { firstName: string } }) => p.member.firstName,
    ),
  ).toEqual([state.alicesPerson]);
  expect(part.mode).toEqual({ anonymous: true, notice: false, warn: true });
  expect(part.loggedIn).toBe(false);
  // Without the link, the same list says nothing.
  expect((await nobody.get(`/api/l/${list.token}`)).status()).toBe(401);
  await nobody.dispose();
});

test('a link gives its own person’s part only: the lists of the others stay closed', async ({
  playwright,
  baseURL,
}) => {
  const nobody = await playwright.request.newContext({ baseURL });
  const others = ACCOUNTS.filter((name) => name !== state.alicesPerson);
  expect(others).toHaveLength(3);
  for (const other of others) {
    // Alice drew someone else: nothing of the part of this one opens.
    expect((await reading(nobody, other, alicesQuery())).status()).toBe(401);
  }
  // A link altered is no link.
  const forged = alicesQuery().replace(
    /p=([^&]+)/,
    (_all, p: string) => `p=${p.slice(0, -2)}xx`,
  );
  expect((await reading(nobody, state.alicesPerson, forged)).status()).toBe(
    401,
  );
  // The link of someone else's participation opens their part, not Alice's.
  const reveal: Reveal = await ok(
    await state.admin!.post(`/api/p/${state.tokens['Hugo']}/reveal`),
  );
  const hugos = reveal.list?.path ?? '';
  const hugosQuery = hugos.slice(hugos.indexOf('?'));
  if (reveal.list && state.gives['Hugo'] !== state.alicesPerson) {
    expect(
      (await reading(nobody, state.alicesPerson, hugosQuery)).status(),
    ).toBe(401);
  }
  // Nothing else opens by the link: no home, no lists.
  expect((await nobody.get('/api/home')).status()).toBe(401);
  expect((await nobody.get('/api/lists')).status()).toBe(401);
  await nobody.dispose();
});

test('the screens without an account: « Se connecter » on top, no bar at the bottom, the part alone', async ({
  browser,
}) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(`/p/${state.tokens['Alice']}`);
  await hydrated(page);
  await expect(page.getByTestId('sign-in-top')).toHaveText('Se connecter');
  await expect(page.getByTestId('tab-bar')).toHaveCount(0);
  await page.getByRole('button', { name: 'Ouvrir mon enveloppe' }).click();
  const link = page.getByTestId('giver-list');
  await expect(link).toContainText('Ce qui lui ferait plaisir');
  await link.click();
  await expect(page).toHaveURL(/\/l\/[^?]+\?anonyme=1&p=/);
  await hydrated(page);
  // The list: « Se connecter », no bar, the mode on and fixed, one part,
  // no « Toute la liste de cadeaux ».
  await expect(page.getByTestId('sign-in-top')).toHaveText('Se connecter');
  await expect(page.getByTestId('tab-bar')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Retour' })).toBeVisible();
  await expect(page.getByTestId('mode-bar')).toHaveAttribute(
    'data-mode',
    'anonymous',
  );
  // On to begin with, with its switch and its alert, by her name (ticket 233).
  await page.getByTestId('mode-switch').click();
  await expect(page.getByTestId('mode-alert-text')).toContainText(
    `Ton prénom apparaîtra sur ce que tu coches pour ${state.alicesPerson}.`,
  );
  await page.getByTestId('mode-alert-stay').click();
  await expect(page.getByTestId('mode-bar')).toHaveAttribute(
    'data-mode',
    'anonymous',
  );
  await expect(page.getByTestId('list-filter')).toHaveCount(0);
  await expect(page.getByText('Toute la liste de cadeaux')).toHaveCount(0);
  // The page starts from them, and never offers the rest of the list.
  await expect(page.getByTestId('draw-person')).toHaveText(state.alicesPerson);
  await expect(page.getByTestId('see-whole')).toHaveCount(0);
  await expect(page.getByTestId('visitor-person')).toHaveCount(1);
  await expect(page.getByTestId('visitor-person')).toContainText(
    `Idée de ${state.alicesPerson}`,
  );
  for (const other of ACCOUNTS.filter((name) => name !== state.alicesPerson)) {
    await expect(page.locator('body')).not.toContainText(`Idée de ${other}`);
  }
  await expect(page.locator('body')).not.toContainText(/tu as tiré/i);
  // « Retour » leads to my page of the Secret Santa, the card open, even with
  // nothing before in the history (ticket 224): a new tab on the list.
  const fresh = await context.newPage();
  await fresh.goto(page.url());
  await hydrated(fresh);
  await fresh.getByRole('button', { name: 'Retour' }).click();
  await expect(fresh).toHaveURL(
    new RegExp(`/p/${state.tokens['Alice']}(\\?carte=1)?$`),
  );
  await expect(fresh.getByTestId('draw-card')).toBeVisible();
  await fresh.close();
  // Touching a box asks for an account, and the list is still there.
  await page.getByTestId('idea-box').first().click();
  await expect(page).toHaveURL(/\/connexion\?cocher=.+&anonyme=1&p=/);
  await hydrated(page);
  await expect(page.getByText('Ton adresse email, pour cocher')).toBeVisible();
  await context.close();
});

test('she ticks once she has an account, by her link, and only for the one she drew', async ({
  browser,
}) => {
  // An account made on the way, with an address the Secret Santa does not
  // know: only her link says whom she gives to.
  const context = await browser.newContext();
  await apiLogin(context.request, 'alice-delacoux-new@example.com');
  const list = state.lists[state.alicesPerson]!;
  const doc = await ok(
    await context.request.get(`/api/l/${list.token}${alicesQuery()}`),
  );
  expect(doc.viaDraw).toBe(true);
  expect(doc.loggedIn).toBe(true);
  const idea = doc.people[0].ideas[0].id as string;
  // Without the link, the account has no right on this list.
  expect(
    (
      await context.request.post(`/api/l/${list.token}/claims`, {
        data: { ideaId: idea },
      })
    ).status(),
  ).toBe(403);
  // The page of the list ticks what was waiting once logged in, by the
  // link it carries (`?cocher=`).
  const page = await context.newPage();
  await page.goto(
    `/l/${list.token}${alicesQuery()}&cocher=${encodeURIComponent(idea)}`,
  );
  await hydrated(page);
  await expect(page.getByTestId('idea-mine')).toHaveText(
    'Tu l’offres en anonyme',
  );
  await expect(page.getByTestId('mode-switch')).toBeVisible();
  // Another list stays closed to her (logged in, so 403, not 401): her link
  // is Alice's draw, not a key to the others.
  const other = ACCOUNTS.find((name) => name !== state.alicesPerson)!;
  const otherDoc = await ok(
    await as(other).request.get(`/api/l/${state.lists[other]!.token}`),
  );
  expect(
    (
      await context.request.post(
        `/api/l/${state.lists[other]!.token}/claims${alicesQuery()}`,
        { data: { ideaId: otherDoc.people[0].ideas[0].id } },
      )
    ).status(),
  ).toBe(403);
  // Nor is another list's person reached through this list's link.
  expect(
    (
      await context.request.post(
        `/api/l/${list.token}/suggestions${alicesQuery()}`,
        {
          data: { listPersonId: 'not-a-person', text: 'Un cadeau' },
        },
      )
    ).status(),
  ).toBe(404);
  // The ones who hold the list see who gives: not her name (anonymous).
  const holder = await ok(
    await as(state.alicesPerson).request.get(`/api/lists/${list.id}`),
  );
  expect(JSON.stringify(holder)).not.toContain('Alice');
  await context.close();
});

test('a draft stays closed, for the right of the draw too', async ({
  playwright,
  baseURL,
}) => {
  const nobody = await playwright.request.newContext({ baseURL });
  const person = state.alicesPerson;
  await setStage(person, 'draft');
  expect((await reading(nobody, person, alicesQuery())).status()).toBe(401);
  await setStage(person, 'members');
  expect((await reading(nobody, person, alicesQuery())).status()).toBe(200);
  await nobody.dispose();
});

test('a participant the occasion no longer counts keeps the part of the one they drew, and no more', async () => {
  const name = state.left;
  const drawn = state.gives[name]!;
  expect(drawn).not.toBe('Alice');
  await seedSql(
    `UPDATE persons SET active = 0 WHERE first_name = '${name}' AND party_id = (SELECT id FROM parties WHERE slug = '${SLUG}');`,
  );
  const api = as(name).request;
  // Their draw still gives it, by their address, without the link.
  const part = await ok(await reading(api, drawn, '?anonyme=1'));
  expect(part.viaDraw).toBe(true);
  expect(part.people).toHaveLength(1);
  expect(part.people[0].member.firstName).toBe(drawn);
  // The lists of the others are no longer theirs to read.
  const others = ACCOUNTS.filter((one) => one !== name && one !== drawn);
  for (const other of others) {
    expect((await reading(api, other)).status()).toBe(403);
  }
  // Nor is their own list closed to them: they hold it.
  expect((await reading(api, name)).status()).toBe(200);
});

test('after the end of the Secret Santa, the link opens nothing: « Ce Secret Santa est fini »', async ({
  browser,
  playwright,
  baseURL,
}) => {
  // The day, and 14 days after, are the last ones. An event that comes
  // back has its next day this very year here (« Après la date » shows the
  // year again): this one is made not to.
  await seedSql(
    `UPDATE parties SET recurring = 0 WHERE slug = '${SLUG}'; UPDATE party_years SET date = '${dayFrom(-14)}' WHERE party_id = (SELECT id FROM parties WHERE slug = '${SLUG}');`,
  );
  const nobody = await playwright.request.newContext({ baseURL });
  const person = state.alicesPerson;
  expect((await reading(nobody, person, alicesQuery())).status()).toBe(200);
  await seedSql(
    `UPDATE party_years SET date = '${dayFrom(-15)}' WHERE party_id = (SELECT id FROM parties WHERE slug = '${SLUG}');`,
  );
  const refused = await reading(nobody, person, alicesQuery());
  expect(refused.status()).toBe(403);
  expect(refused.statusText()).toBe('secret_santa_over');
  expect(JSON.stringify(await refused.json())).not.toContain(
    `Liste de ${person}`,
  );
  // No link: nothing said, not even that.
  expect((await reading(nobody, person)).status()).toBe(401);
  // An account that drew someone loses it too (the one left before).
  expect(
    (
      await reading(
        as(state.left).request,
        state.gives[state.left]!,
        '?anonyme=1',
      )
    ).status(),
  ).toBe(403);
  await nobody.dispose();
  // The page says it, with « Se connecter ».
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(state.alicePath);
  await hydrated(page);
  await expect(page.getByTestId('list-over')).toContainText(
    'Ce Secret Santa est fini',
  );
  await expect(page.getByTestId('list-over')).toContainText(
    'Le lien n’ouvre plus la liste de cadeaux.',
  );
  await expect(page.getByTestId('sign-in-top')).toHaveText('Se connecter');
  await expect(page.getByTestId('tab-bar')).toHaveCount(0);
  await expect(page.locator('body')).not.toContainText(`Liste de ${person}`);
  await context.close();
});
