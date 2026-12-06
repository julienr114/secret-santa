import {
  expect,
  test,
  type APIRequestContext,
  type Page,
} from '@playwright/test';
import { apiLogin, hydrated } from './helpers';

// « Une idée pour quelqu'un d'autre » (ticket 249): what the API says to
// each one of a suggestion, in every case of the rules 5, 6 and 7 of
// docs/spec/v3/listes.md. Inès holds her own list, and is its person: she
// never reads a suggestion before someone offers it, never the words of a
// surprise, never a first name she was not given. Lou writes it, Marc and
// Nina offer it.
test.describe.configure({ mode: 'serial' });

const INES = 'ines-suggestions@example.com';
const LOU = 'lou-suggestions@example.com';
const MARC = 'marc-suggestions@example.com';
const NINA = 'nina-suggestions@example.com';
const SECRET = 'Un cours de poterie pour deux';

type Api = APIRequestContext;
const state: {
  ines?: Api;
  lou?: Api;
  marc?: Api;
  nina?: Api;
  anonymous?: Api;
  listId: string;
  token: string;
  personId: string;
  ideaId: string;
  suggestionId: string;
} = { listId: '', token: '', personId: '', ideaId: '', suggestionId: '' };

const api = (who: 'ines' | 'lou' | 'marc' | 'nina' | 'anonymous'): Api => {
  const context = state[who];
  if (!context) throw new Error(`${who} is not logged in`);
  return context;
};
const ok = async (response: Awaited<ReturnType<Api['get']>>) => {
  expect(response.ok(), `${response.url()}: ${response.status()}`).toBe(true);
  return response.json();
};
/** Everything Inès is given of the list, as text: her document and the link. */
const readByInes = async () =>
  (
    await Promise.all(
      [`/api/lists/${state.listId}`, `/api/l/${state.token}`].map(
        async (path) => (await api('ines').get(path)).text(),
      ),
    )
  ).join('\n');
const suggestionOf = async (who: 'lou' | 'marc') => {
  const doc = await ok(await api(who).get(`/api/l/${state.token}`));
  return doc.people[0].ideas.find(
    (idea: { id: string }) => idea.id === state.suggestionId,
  );
};

test.beforeAll(async ({ playwright, baseURL }) => {
  const login = async (email: string) => {
    const context = await playwright.request.newContext({ baseURL });
    await apiLogin(context, email);
    return context;
  };
  state.ines = await login(INES);
  state.lou = await login(LOU);
  state.marc = await login(MARC);
  state.nina = await login(NINA);
  state.anonymous = await playwright.request.newContext({ baseURL });
  const ines = api('ines');
  const made = await ok(
    await ines.post('/api/lists', {
      data: { icon: { emoji: '🎄', color: 'pine' }, title: 'Noël d’Inès' },
    }),
  );
  state.listId = made.id;
  const { members } = await ok(await ines.get('/api/family'));
  const self = members.find((m: { isSelf: boolean }) => m.isSelf);
  const person = await ok(
    await ines.post(`/api/lists/${state.listId}/people`, {
      data: { memberId: self.id },
    }),
  );
  state.personId = person.id;
  state.ideaId = (
    await ok(
      await ines.post(`/api/lists/${state.listId}/ideas`, {
        data: { listPersonId: state.personId, text: 'Un couteau de cuisine' },
      }),
    )
  ).id;
  state.token = (
    await ok(await ines.post(`/api/lists/${state.listId}/share`, { data: {} }))
  ).token;
});

test.afterAll(async () => {
  await Promise.all(
    [state.ines, state.lou, state.marc, state.nina, state.anonymous].map(
      (context) => context?.dispose(),
    ),
  );
});

test('a suggestion is written by someone else, never by the person', async () => {
  // The person writes an idea of the list, not a suggestion.
  const own = await api('ines').post(`/api/l/${state.token}/suggestions`, {
    data: { listPersonId: state.personId, text: 'Pour moi' },
  });
  expect(own.status()).toBe(403);
  // Without an account, nothing is written.
  const nobody = await api('anonymous').post(
    `/api/l/${state.token}/suggestions`,
    { data: { listPersonId: state.personId, text: SECRET } },
  );
  expect(nobody.status()).toBe(401);
  const written = await api('lou').post(`/api/l/${state.token}/suggestions`, {
    data: { listPersonId: state.personId, text: SECRET, ticked: false },
  });
  expect(written.status()).toBe(201);
  state.suggestionId = (await written.json()).id;
});

test('Inès reads nothing of it, nor does anyone without a session', async () => {
  const read = await readByInes();
  expect(read).toContain('Un couteau de cuisine');
  for (const secret of [SECRET, 'Lou', 'lou-suggestions']) {
    expect(read).not.toContain(secret);
  }
  const doc = await ok(await api('ines').get(`/api/l/${state.token}`));
  expect(doc.people[0].ideas).toHaveLength(1);
  // No session: the link reads the idea of the list, not the suggestion.
  const guest = await (
    await api('anonymous').get(`/api/l/${state.token}`)
  ).text();
  expect(guest).toContain('Un couteau de cuisine');
  expect(guest).not.toContain(SECRET);
  expect(guest).not.toContain('Lou');
});

test('the others read it, with who added it', async () => {
  const seenByNina = await ok(await api('nina').get(`/api/l/${state.token}`));
  const idea = seenByNina.people[0].ideas.find(
    (one: { id: string }) => one.id === state.suggestionId,
  );
  expect(idea.text).toBe(SECRET);
  expect(idea.suggestion).toMatchObject({ by: 'Lou', mine: false });
  // Nina may offer it, nothing more.
  expect(idea.can).toEqual(['tick']);
  const mine = await suggestionOf('lou');
  expect(mine.suggestion).toMatchObject({ by: null, mine: true });
  expect(mine.can).toEqual(expect.arrayContaining(['edit', 'delete', 'tick']));
});

test('Inès cannot reach it: not to change it, nor to take it off, nor to offer it', async () => {
  const route = `/api/l/${state.token}/ideas/${state.suggestionId}`;
  const ines = api('ines');
  expect((await ines.patch(route, { data: { text: 'Mien' } })).status()).toBe(
    404,
  );
  expect((await ines.delete(route)).status()).toBe(404);
  expect(
    (
      await ines.post(`/api/lists/${state.listId}/claims`, {
        data: { ideaId: state.suggestionId },
      })
    ).status(),
  ).toBe(404);
  expect(
    (
      await ines.post(`/api/l/${state.token}/claims`, {
        data: { ideaId: state.suggestionId },
      })
    ).status(),
  ).toBe(404);
  expect(await readByInes()).not.toContain(SECRET);
  // Nobody but its author changes the words; Nina cannot take it off.
  expect(
    (await api('nina').patch(route, { data: { text: 'Volé' } })).status(),
  ).toBe(403);
  expect((await api('nina').delete(route)).status()).toBe(403);
});

test('offered, it is a surprise: no words, no name, a line she may only move', async () => {
  await ok(
    await api('marc').post(`/api/l/${state.token}/claims`, {
      data: { ideaId: state.suggestionId },
    }),
  );
  const read = await readByInes();
  for (const secret of [SECRET, 'Lou', 'Marc', 'marc-suggestions']) {
    expect(read).not.toContain(secret);
  }
  const doc = await ok(await api('ines').get(`/api/l/${state.token}`));
  const line = doc.people[0].ideas.find(
    (one: { id: string }) => one.id === state.suggestionId,
  );
  expect(line.seen).toEqual({ kind: 'surprise', count: 1 });
  expect(line.text).toBe('');
  expect(line.url).toBeNull();
  expect(line.suggestion).toBeNull();
  expect(line.can).toEqual(['insertBelow', 'up', 'down']);
  // She still cannot change it, take it off, or untick it.
  const route = `/api/l/${state.token}/ideas/${state.suggestionId}`;
  expect(
    (await api('ines').patch(route, { data: { text: 'Mien' } })).status(),
  ).toBe(403);
  expect((await api('ines').delete(route)).status()).toBe(403);
  // Marc, who offers it, may not take it off; Lou may no longer, now that
  // another offers it, but still changes his words.
  expect((await api('marc').delete(route)).status()).toBe(403);
  expect((await api('lou').delete(route)).status()).toBe(403);
  expect(
    (await api('lou').patch(route, { data: { text: `${SECRET} !` } })).ok(),
  ).toBe(true);
  await ok(await api('lou').patch(route, { data: { text: SECRET } }));
});

test('the gift shows its words, without a name; the gift and the name gives his', async () => {
  const claim = `/api/l/${state.token}/claims/${state.suggestionId}`;
  await ok(await api('marc').patch(claim, { data: { whatTheySee: 'gift' } }));
  const gift = await readByInes();
  expect(gift).toContain(SECRET);
  for (const name of ['Lou', 'Marc']) expect(gift).not.toContain(name);
  await ok(
    await api('marc').patch(claim, { data: { whatTheySee: 'gift_and_name' } }),
  );
  const named = await readByInes();
  expect(named).toContain('Marc');
  expect(named).not.toContain('Lou');
  const doc = await ok(await api('ines').get(`/api/l/${state.token}`));
  const line = doc.people[0].ideas.find(
    (one: { id: string }) => one.id === state.suggestionId,
  );
  expect(line.seen).toEqual({ kind: 'gift_and_name', names: ['Marc'] });
});

test('the most discreet choice wins when several offer it', async () => {
  // Marc gives it with others; Nina joins, with the default: a surprise.
  await ok(
    await api('marc').patch(
      `/api/l/${state.token}/claims/${state.suggestionId}`,
      { data: { mode: 'group' } },
    ),
  );
  await ok(
    await api('nina').post(`/api/l/${state.token}/claims`, {
      data: { ideaId: state.suggestionId, mode: 'group' },
    }),
  );
  const read = await readByInes();
  for (const secret of [SECRET, 'Marc', 'Nina']) {
    expect(read).not.toContain(secret);
  }
  const doc = await ok(await api('ines').get(`/api/l/${state.token}`));
  expect(
    doc.people[0].ideas.find(
      (one: { id: string }) => one.id === state.suggestionId,
    ).seen,
  ).toEqual({ kind: 'surprise', count: 2 });
  // The name is closed to who gives in anonymous mode.
  const refused = await api('nina').patch(
    `/api/l/${state.token}/claims/${state.suggestionId}`,
    { data: { anonymous: true, whatTheySee: 'gift_and_name' } },
  );
  expect(refused.status()).toBe(403);
});

test('the export of her data, and the news, say nothing of it either', async () => {
  const exported = JSON.stringify(
    await ok(await api('ines').get('/api/auth/data')),
  );
  for (const secret of [SECRET, 'Lou', 'Marc', 'Nina']) {
    expect(exported).not.toContain(secret);
  }
  // Lou's own export keeps what he wrote for others.
  const lou = JSON.stringify(await ok(await api('lou').get('/api/auth/data')));
  expect(lou).toContain(SECRET);
  // The news of Inès: no new idea, nobody ticked.
  const news = await (await api('ines').get('/api/news')).text();
  expect(news).not.toContain(SECRET);
  expect(news).not.toContain('Lou');
  expect(news).not.toContain('Marc');
});

test('the order she saves keeps the hidden line where it was', async () => {
  // A second suggestion, not offered, then her order without it.
  const second = await ok(
    await api('lou').post(`/api/l/${state.token}/suggestions`, {
      data: { listPersonId: state.personId, text: 'Un autre secret' },
    }),
  );
  const doc = await ok(await api('ines').get(`/api/lists/${state.listId}`));
  expect(JSON.stringify(doc)).not.toContain('Un autre secret');
  const lines = doc.people[0].lines as string[];
  const reversed = [...lines].reverse();
  await ok(
    await api('ines').put(`/api/lists/${state.listId}/order`, {
      data: { order: [{ id: state.personId, ideas: reversed }] },
    }),
  );
  const lou = await ok(await api('lou').get(`/api/l/${state.token}`));
  expect(lou.people[0].ideas.map((one: { id: string }) => one.id)).toContain(
    second.id,
  );
});

test('her page: a surprise line only once offered, never the words', async ({
  page,
}) => {
  await apiLogin(page.request, INES);
  await page.goto(`/listes/${state.listId}`);
  await hydrated(page);
  await expect(page.locator('body')).not.toContainText(SECRET);
  await expect(page.locator('body')).not.toContainText('Un autre secret');
  await expect(page.getByTestId('seen-text').first()).toHaveText(
    'Quelqu’un te prépare quelque chose',
  );
  await expect(page.locator('body')).not.toContainText('Lou');
  await expectNoNote(page);
});

/** Nothing on her page tells who wrote or who offers. */
const expectNoNote = async (page: Page) => {
  await expect(page.getByTestId('suggestion-note')).toHaveCount(0);
};
