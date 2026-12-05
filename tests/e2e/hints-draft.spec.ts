import { expect, test, type APIRequestContext } from '@playwright/test';
import { addPeople, apiLogin, seedSql } from './helpers';

// « Lui demander des idées » (ticket 229): possible as long as I see no
// idea of a gift of theirs, on a list I may open or left before the V3.
// Their tastes do not count, nor the ideas of a draft nobody sees: the page
// and the server decide by the same function, so the button never fails.
test.describe.configure({ mode: 'serial' });

const SLUG = 'famille-fougere';
const ADMIN = `/api/admin/${SLUG}`;
const ADMIN_EMAIL = 'super-hints-draft@example.com';
const PEOPLE = ['Agathe', 'Basile', 'Céleste'];
// The organiser is a participant too: the draw has four people.
const NAMES = [...PEOPLE, 'Super'];
const emailOf = (name: string) =>
  name === 'Super'
    ? ADMIN_EMAIL
    : `${name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()}-fougere@example.com`;

const state: {
  admin?: APIRequestContext;
  own: Record<string, APIRequestContext>;
  tokens: Record<string, string>;
  participationOf: Record<string, string>;
  receiverOf: Record<string, string>;
} = { own: {}, tokens: {}, participationOf: {}, receiverOf: {} };
const admin = () => {
  if (!state.admin) throw new Error('admin context missing');
  return state.admin;
};
const ok = async (response: Awaited<ReturnType<APIRequestContext['get']>>) => {
  expect(response.ok(), `${response.url()}: ${response.status()}`).toBe(true);
  return response.json();
};
const own = (name: string) => {
  const api = state.own[name];
  if (!api) throw new Error(`${name} is not logged in`);
  return api;
};
/** The one a giver draws, and what they write: tastes, then a list. */
const receiverOf = (giver: string) => state.receiverOf[giver] ?? '';
/** The portrait of before the V3: their answers, none of them a gift. */
const leftPortrait = (name: string) =>
  seedSql(
    `INSERT INTO gift_portraits (participation_id, lately, updated_at) VALUES ('${state.participationOf[name]}', 'Je cours beaucoup.', '${new Date().toISOString()}');`,
  );
const writeTastes = async (name: string) => {
  const { members } = await ok(await own(name).get('/api/family'));
  const self = members.find((m: { isSelf: boolean }) => m.isSelf);
  await ok(
    await own(name).patch(`/api/family/${self.id}`, {
      data: { texts: { lately: 'Je cours beaucoup.' } },
    }),
  );
};
const writeList = async (name: string, stage: 'link' | null) => {
  const api = own(name);
  const { id } = await ok(
    await api.post('/api/lists', {
      data: { icon: { emoji: '🎁', color: 'pine' }, withMe: true },
    }),
  );
  const doc = await ok(await api.get(`/api/lists/${id}`));
  await ok(
    await api.post(`/api/lists/${id}/ideas`, {
      data: { listPersonId: doc.people[0].id, text: 'Un carnet' },
    }),
  );
  if (stage) {
    await ok(await api.put(`/api/lists/${id}/sharing`, { data: { stage } }));
  }
};
const ask = (giver: string) =>
  admin().post(`/api/p/${state.tokens[giver]}/hints/request`);

test.beforeAll(async ({ playwright, baseURL }) => {
  state.admin = await playwright.request.newContext({ baseURL });
  await apiLogin(admin(), ADMIN_EMAIL);
  await ok(
    await admin().post('/api/admin/groups', {
      data: { name: 'Famille Fougère' },
    }),
  );
  const created = await ok(
    await admin().post(`${ADMIN}/editions`, {
      data: { label: 'Noël fougère', year: 2026, eventDate: '2026-12-24' },
    }),
  );
  const editionId = created.edition.id;
  await addPeople(
    admin(),
    ADMIN,
    editionId,
    PEOPLE.map((firstName) => ({ firstName, email: emailOf(firstName) })),
  );
  const { participants } = await ok(
    await admin().get(`${ADMIN}/editions/${editionId}`),
  );
  const { messages } = await ok(
    await admin().get(
      `${ADMIN}/editions/${editionId}/messages?type=invitation`,
    ),
  );
  state.tokens = Object.fromEntries(
    participants.map((p: { firstName: string; participationId: string }) => [
      p.firstName,
      new URL(messages[p.participationId].link).pathname.split('/').at(-1),
    ]),
  );
  state.participationOf = Object.fromEntries(
    participants.map((p: { firstName: string; participationId: string }) => [
      p.firstName,
      p.participationId,
    ]),
  );
  await ok(await admin().post(`${ADMIN}/editions/${editionId}/draw`));
  for (const name of NAMES) {
    const reveal = await ok(
      await playwright.request
        .newContext({ baseURL })
        .then((api) => api.post(`/api/p/${state.tokens[name]}/reveal`)),
    );
    state.receiverOf[name] = reveal.receiver.name;
  }
  for (const name of NAMES) {
    const api = await playwright.request.newContext({ baseURL });
    await apiLogin(api, emailOf(name), name);
    state.own[name] = api;
  }
});

test.afterAll(async () => {
  await state.admin?.dispose();
  await Promise.all(Object.values(state.own).map((api) => api.dispose()));
});

test('their tastes and a draft list do not stop the request', async () => {
  const giver = NAMES[0] ?? '';
  const receiver = receiverOf(giver);
  await leftPortrait(receiver);
  await writeTastes(receiver);
  await writeList(receiver, null);
  expect((await ask(giver)).status()).toBe(200);
});

test('an idea on a list the giver may open stops it, with a clear refusal', async () => {
  const giver = NAMES[1] ?? '';
  const receiver = receiverOf(giver);
  await writeList(receiver, 'link');
  const refused = await ask(giver);
  expect(refused.status()).toBe(409);
});

test('tastes alone do not stop it either', async () => {
  const giver = NAMES[2] ?? '';
  await leftPortrait(receiverOf(giver));
  expect((await ask(giver)).status()).toBe(200);
});
