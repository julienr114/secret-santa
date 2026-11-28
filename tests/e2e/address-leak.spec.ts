import { expect, test, type APIRequestContext } from '@playwright/test';
import { apiLogin } from './helpers';

// Ticket 182: an account without a first name is shown as « Quelqu'un »,
// never as the start of its address. Each of these answers is read by
// someone else than the account itself.
test.describe.configure({ mode: 'serial' });

const NAMELESS = 'fuite-teneur@example.com';
const TICKER = 'fuite-coche@example.com';
const READER = 'fuite-lecteur@example.com';
const SOMEONE = 'Quelqu’un';
const state = { id: '', token: '', ideaId: '' };

const as = async (
  playwright: {
    request: { newContext: (o: object) => Promise<APIRequestContext> };
  },
  baseURL: string | undefined,
  email: string,
  firstName?: string,
) => {
  const api = await playwright.request.newContext({ baseURL });
  await apiLogin(api, email);
  if (firstName) {
    await api.put('/api/auth/profile', {
      data: { firstName, avatarEmoji: '🦌', avatarColor: 'plum' },
    });
  }
  return api;
};

test.beforeAll(async ({ playwright, baseURL }) => {
  // No first name for this one: nothing is ever set on its profile.
  const holder = await as(playwright, baseURL, NAMELESS);
  const { id } = await (
    await holder.post('/api/lists', {
      data: { icon: { emoji: '❄️', color: 'night' }, title: 'Liste sans nom' },
    })
  ).json();
  const place = await (
    await holder.post(`/api/lists/${id}/people`, {
      data: {
        newMember: { firstName: 'Léo', avatar: { emoji: '🚀', color: 'pine' } },
      },
    })
  ).json();
  const idea = await (
    await holder.post(`/api/lists/${id}/ideas`, {
      data: { listPersonId: place.id, text: 'Une idée' },
    })
  ).json();
  const { token } = await (
    await holder.post(`/api/lists/${id}/share`, { data: {} })
  ).json();
  Object.assign(state, { id, token, ideaId: idea.id });
  await holder.dispose();
});

test('the page of a list by its link names no address', async ({
  playwright,
  baseURL,
}) => {
  const reader = await as(playwright, baseURL, READER, 'Lola');
  const answer = await reader.get(`/api/l/${state.token}`);
  const body = await answer.text();
  expect(body).not.toContain('fuite-teneur');
  expect(JSON.parse(body).holder.name).toBe(SOMEONE);
  await reader.dispose();
});

test('an invitation to hold a list names no address', async ({
  playwright,
  baseURL,
}) => {
  const holder = await as(playwright, baseURL, NAMELESS);
  const invited = await holder.post(`/api/lists/${state.id}/holders`, {
    data: { email: READER },
  });
  const { devLink } = await invited.json();
  expect(devLink).toBeTruthy();
  const reader = await as(playwright, baseURL, READER, 'Lola');
  const answer = await reader.get(
    `/api/invitations/${new URL(devLink).pathname.split('/').at(-1)}`,
  );
  const body = await answer.text();
  expect(body).not.toContain('fuite-teneur');
  expect(JSON.parse(body).by).toBe(SOMEONE);
  await holder.dispose();
  await reader.dispose();
});

test('the live ticket of a list names no address', async ({
  playwright,
  baseURL,
}) => {
  const holder = await as(playwright, baseURL, NAMELESS);
  const answer = await (await holder.post(`/api/l/${state.token}/live`)).json();
  // The ticket is read by the room, which tells the others who is there.
  if (answer.live) {
    const payload = Buffer.from(
      String(answer.ticket).split('.')[0] ?? '',
      'base64url',
    ).toString();
    expect(payload).not.toContain('fuite-teneur');
    expect(JSON.parse(payload).name).toBe(SOMEONE);
  }
  await holder.dispose();
});

test('a tick by an account without a name names no address', async ({
  playwright,
  baseURL,
}) => {
  const ticker = await as(playwright, baseURL, TICKER);
  const ticked = await ticker.post(`/api/l/${state.token}/claims`, {
    data: { ideaId: state.ideaId, anonymous: false },
  });
  expect(ticked.status()).toBeLessThan(300);
  // Read by the one who holds the list, and by anyone with the link.
  const holder = await as(playwright, baseURL, NAMELESS);
  const document = await (await holder.get(`/api/lists/${state.id}`)).text();
  expect(document).not.toContain('fuite-coche');
  const visitor = await as(playwright, baseURL, READER, 'Lola');
  const page = await (await visitor.get(`/api/l/${state.token}`)).text();
  expect(page).not.toContain('fuite-coche');
  await ticker.dispose();
  await holder.dispose();
  await visitor.dispose();
});
