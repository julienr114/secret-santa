import {
  expect,
  test,
  type APIRequestContext,
  type Page,
} from '@playwright/test';
import { apiLogin, hydrated } from './helpers';

// « Une idée pour quelqu'un d'autre » (tickets 249 and 252): what the API
// says to each one of a suggestion, in every case of the rules 4 to 7 of
// docs/spec/v3/listes.md. Inès holds her own list, and is its person: she
// reads a suggestion as its author chose from the moment it is written (a
// surprise unless he says more), never the words of a surprise, never a
// first name she was not given. Lou writes it, Marc and Nina offer it.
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

const lineOf = (doc: { people: { ideas: { id: string }[] }[] }, id: string) =>
  doc.people[0]?.ideas.find((one) => one.id === id);

test('Inès reads a surprise at once, nothing of its words, and nobody without a session reads it', async () => {
  const read = await readByInes();
  expect(read).toContain('Un couteau de cuisine');
  for (const secret of [SECRET, 'Lou', 'lou-suggestions']) {
    expect(read).not.toContain(secret);
  }
  const doc = await ok(await api('ines').get(`/api/l/${state.token}`));
  expect(doc.people[0].ideas).toHaveLength(2);
  const line = lineOf(doc, state.suggestionId);
  expect(line).toMatchObject({
    text: '',
    url: null,
    suggestion: null,
    seen: { kind: 'surprise', count: 1 },
    seenToPerson: true,
  });
  // No session: one cannot tell who holds the list, so nothing.
  const guest = await (
    await api('anonymous').get(`/api/l/${state.token}`)
  ).text();
  expect(guest).toContain('Un couteau de cuisine');
  expect(guest).not.toContain(SECRET);
  expect(guest).not.toContain('Lou');
});

test('the others read it whole, with who added it and what Inès reads of it', async () => {
  const idea = lineOf(
    await ok(await api('nina').get(`/api/l/${state.token}`)),
    state.suggestionId,
  );
  expect(idea.text).toBe(SECRET);
  expect(idea.suggestion).toMatchObject({
    by: 'Lou',
    mine: false,
    sees: 'surprise',
    theySee: { kind: 'surprise', count: 1 },
  });
  // Nina may offer it, nothing more: the choice is its author's.
  expect(idea.can).toEqual(['tick']);
  const mine = await suggestionOf('lou');
  expect(mine.suggestion).toMatchObject({ by: null, mine: true });
  expect(mine.can).toEqual(['edit', 'delete', 'tick', 'chooseWhatTheySee']);
});

test('Inès reads it and cannot do more than move it: not change it, take it off, offer it, nor choose for Lou', async () => {
  const route = `/api/l/${state.token}/ideas/${state.suggestionId}`;
  const ines = api('ines');
  expect((await ines.patch(route, { data: { text: 'Mien' } })).status()).toBe(
    403,
  );
  expect(
    (await ines.patch(route, { data: { whatTheySee: 'gift' } })).status(),
  ).toBe(403);
  // She does not hold the list apart from being its person: she may take
  // it off, as those who hold the list do (rule 5).
  expect(
    lineOf(
      await ok(await ines.get(`/api/lists/${state.listId}`)),
      state.suggestionId,
    ).can,
  ).toEqual(['insertBelow', 'up', 'down', 'delete']);
  for (const path of [
    `/api/lists/${state.listId}/claims`,
    `/api/l/${state.token}/claims`,
  ]) {
    const refused = await ines.post(path, {
      data: { ideaId: state.suggestionId },
    });
    expect(refused.status()).toBe(403);
  }
  expect(await readByInes()).not.toContain(SECRET);
  // Nobody but its author changes the words or the choice; Nina cannot
  // take it off.
  expect(
    (await api('nina').patch(route, { data: { text: 'Volé' } })).status(),
  ).toBe(403);
  expect(
    (
      await api('nina').patch(route, { data: { whatTheySee: 'gift' } })
    ).status(),
  ).toBe(403);
  expect((await api('nina').delete(route)).status()).toBe(403);
});

test('its author chooses what Inès reads from the start: the idea, then the idea and his name', async () => {
  const route = `/api/l/${state.token}/ideas/${state.suggestionId}`;
  await ok(await api('lou').patch(route, { data: { whatTheySee: 'gift' } }));
  const gift = await readByInes();
  expect(gift).toContain(SECRET);
  expect(gift).not.toContain('Lou');
  await ok(
    await api('lou').patch(route, { data: { whatTheySee: 'gift_and_name' } }),
  );
  const named = await ok(await api('ines').get(`/api/l/${state.token}`));
  expect(lineOf(named, state.suggestionId)).toMatchObject({
    text: SECRET,
    seen: { kind: 'gift', by: 'Lou', offeredBy: [] },
  });
  // An idea of the list has no such choice.
  expect(
    (
      await api('ines').patch(`/api/l/${state.token}/ideas/${state.ideaId}`, {
        data: { whatTheySee: 'gift' },
      })
    ).status(),
  ).toBe(400);
  // Back to the surprise, the default, for what follows.
  await ok(
    await api('lou').patch(route, { data: { whatTheySee: 'surprise' } }),
  );
});

test('offered, nothing more shows of who offers it, and the most discreet choice wins', async () => {
  const route = `/api/l/${state.token}/ideas/${state.suggestionId}`;
  await ok(await api('lou').patch(route, { data: { whatTheySee: 'gift' } }));
  await ok(
    await api('marc').post(`/api/l/${state.token}/claims`, {
      data: { ideaId: state.suggestionId },
    }),
  );
  // Marc's tick is a surprise, Lou's idea is the idea: the surprise wins.
  const read = await readByInes();
  for (const secret of [SECRET, 'Lou', 'Marc', 'marc-suggestions']) {
    expect(read).not.toContain(secret);
  }
  const claim = `/api/l/${state.token}/claims/${state.suggestionId}`;
  await ok(await api('marc').patch(claim, { data: { whatTheySee: 'gift' } }));
  const gift = await readByInes();
  expect(gift).toContain(SECRET);
  for (const name of ['Lou', 'Marc']) expect(gift).not.toContain(name);
  await ok(
    await api('lou').patch(route, { data: { whatTheySee: 'gift_and_name' } }),
  );
  await ok(
    await api('marc').patch(claim, { data: { whatTheySee: 'gift_and_name' } }),
  );
  const named = await ok(await api('ines').get(`/api/l/${state.token}`));
  expect(lineOf(named, state.suggestionId).seen).toEqual({
    kind: 'gift',
    by: 'Lou',
    offeredBy: ['Marc'],
  });
  // Marc, who offers it, may not take it off; nor may Lou now that another
  // offers it, but he still changes his words.
  expect((await api('marc').delete(route)).status()).toBe(403);
  expect((await api('lou').delete(route)).status()).toBe(403);
  await ok(await api('lou').patch(route, { data: { text: `${SECRET} !` } }));
  await ok(await api('lou').patch(route, { data: { text: SECRET } }));
  // Marc gives it with others; Nina joins, with the default: a surprise.
  await ok(await api('marc').patch(claim, { data: { mode: 'group' } }));
  await ok(
    await api('nina').post(`/api/l/${state.token}/claims`, {
      data: { ideaId: state.suggestionId, mode: 'group' },
    }),
  );
  const joined = await readByInes();
  for (const secret of [SECRET, 'Lou', 'Marc', 'Nina']) {
    expect(joined).not.toContain(secret);
  }
  expect(
    lineOf(
      await ok(await api('ines').get(`/api/l/${state.token}`)),
      state.suggestionId,
    ).seen,
  ).toEqual({ kind: 'surprise', count: 3 });
  // The name is closed to who gives in anonymous mode.
  const refused = await api('nina').patch(claim, {
    data: { anonymous: true, whatTheySee: 'gift_and_name' },
  });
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
  const news = await (await api('ines').get('/api/news')).text();
  expect(news).not.toContain(SECRET);
  expect(news).not.toContain('Lou');
  expect(news).not.toContain('Marc');
});

test('the order she saves keeps every line, the surprises too', async () => {
  const second = await ok(
    await api('lou').post(`/api/l/${state.token}/suggestions`, {
      data: { listPersonId: state.personId, text: 'Un autre secret' },
    }),
  );
  const doc = await ok(await api('ines').get(`/api/lists/${state.listId}`));
  expect(JSON.stringify(doc)).not.toContain('Un autre secret');
  const lines = doc.people[0].lines as string[];
  expect(lines).toContain(second.id);
  await ok(
    await api('ines').put(`/api/lists/${state.listId}/order`, {
      data: { order: [{ id: state.personId, ideas: [...lines].reverse() }] },
    }),
  );
  const lou = await ok(await api('lou').get(`/api/l/${state.token}`));
  expect(lou.people[0].ideas.map((one: { id: string }) => one.id)).toEqual(
    [...lines].reverse(),
  );
});

test('her page: a surprise line for each suggestion, never the words', async ({
  page,
}) => {
  await apiLogin(page.request, INES);
  await page.goto(`/listes/${state.listId}`);
  await hydrated(page);
  await expect(page.locator('body')).not.toContainText(SECRET);
  await expect(page.locator('body')).not.toContainText('Un autre secret');
  await expect(page.getByTestId('seen-text').first()).toHaveText(
    'Quelqu’un a une idée de cadeau pour toi',
  );
  await expect(page.getByTestId('seen-text')).toHaveCount(2);
  await expect(page.locator('body')).not.toContainText('Lou');
  await expectNoNote(page);
});

test('one who holds the list without being the person reads it as chosen, and sees who offers it', async ({
  page,
}) => {
  const ines = api('ines');
  // Léo is a child of her family, on her list, linked to no account.
  const { id: childId } = await ok(
    await ines.post('/api/family', {
      data: { firstName: 'Léo', avatar: { emoji: '🚀', color: 'pine' } },
    }),
  );
  const person = await ok(
    await ines.post(`/api/lists/${state.listId}/people`, {
      data: { memberId: childId },
    }),
  );
  const written = await ok(
    await api('lou').post(`/api/l/${state.token}/suggestions`, {
      data: { listPersonId: person.id, text: 'Un vélo rouge' },
    }),
  );
  await ok(
    await api('marc').post(`/api/l/${state.token}/claims`, {
      data: { ideaId: written.id },
    }),
  );
  const doc = await ok(await ines.get(`/api/lists/${state.listId}`));
  const line = doc.people[1].ideas.find(
    (one: { id: string }) => one.id === written.id,
  );
  // She reads a surprise, and, holding the list, who ticked it.
  expect(line).toMatchObject({
    text: '',
    seen: { kind: 'surprise', count: 2 },
    seenToPerson: false,
    view: { kind: 'taken' },
  });
  expect(line.can).toEqual(['insertBelow', 'up', 'down', 'delete']);
  expect(JSON.stringify(doc)).not.toContain('Un vélo rouge');
  await apiLogin(page.request, INES);
  await page.goto(`/listes/${state.listId}`);
  await hydrated(page);
  await expect(page.locator('body')).not.toContainText('Un vélo rouge');
  await expect(
    page.getByText('Quelqu’un a une idée de cadeau pour Léo'),
  ).toBeVisible();
});

/** Nothing on her page tells who wrote or who offers. */
const expectNoNote = async (page: Page) => {
  await expect(page.getByTestId('suggestion-by')).toHaveCount(0);
};

test('the author reads to whom it is hidden: the person if known, then those who hold the list', async () => {
  const doc = await ok(await api('lou').get(`/api/l/${state.token}`));
  const one = lineOf(doc, state.suggestionId).suggestion;
  // Inès is the person and holds the list: named once. Nobody else.
  const holders = (
    await ok(await api('ines').get(`/api/lists/${state.listId}`))
  ).holders.map((holder: { name: string }) => holder.name);
  expect(one.heldBy).toEqual(holders);
  expect(one.hiddenTo).toEqual(holders);
});
