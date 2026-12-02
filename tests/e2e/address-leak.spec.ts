import { expect, test, type APIRequestContext } from '@playwright/test';
import { apiLogin } from './helpers';

// Tickets 182 and 180: the start of an address is never shown as a name
// (an account is born with its first name, and where it would be missing
// the screen says « Quelqu'un »). Each of these answers is read by someone
// else than the account itself; the holder is named, and the address is
// found nowhere in what the others read.
test.describe.configure({ mode: 'serial' });

const NAMELESS = 'fuite-teneur@example.com'; // named « Gabi » below
const TICKER = 'fuite-coche@example.com';
const READER = 'fuite-lecteur@example.com';
const HOLDER_NAME = 'Gabi';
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
  await apiLogin(api, email, firstName);
  return api;
};

test.beforeAll(async ({ playwright, baseURL }) => {
  const holder = await as(playwright, baseURL, NAMELESS, HOLDER_NAME);
  const { id } = await (
    await holder.post('/api/lists', {
      data: {
        icon: { emoji: '❄️', color: 'night' },
        title: 'Liste de cadeaux sans nom',
      },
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
      data: { listPersonId: place.id, text: 'Une idée de cadeau' },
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
  expect(JSON.parse(body).holder.name).toBe(HOLDER_NAME);
  await reader.dispose();
});

test('an invitation to hold a list names no address', async ({
  playwright,
  baseURL,
}) => {
  const holder = await as(playwright, baseURL, NAMELESS, HOLDER_NAME);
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
  expect(JSON.parse(body).by).toBe(HOLDER_NAME);
  await holder.dispose();
  await reader.dispose();
});

test('the live ticket of a list names no address', async ({
  playwright,
  baseURL,
}) => {
  const holder = await as(playwright, baseURL, NAMELESS, HOLDER_NAME);
  const answer = await (await holder.post(`/api/l/${state.token}/live`)).json();
  // The ticket is read by the room, which tells the others who is there.
  if (answer.live) {
    const payload = Buffer.from(
      String(answer.ticket).split('.')[0] ?? '',
      'base64url',
    ).toString();
    expect(payload).not.toContain('fuite-teneur');
    expect(JSON.parse(payload).name).toBe(HOLDER_NAME);
  }
  await holder.dispose();
});

test('a tick by an account names no address', async ({
  playwright,
  baseURL,
}) => {
  const ticker = await as(playwright, baseURL, TICKER);
  const ticked = await ticker.post(`/api/l/${state.token}/claims`, {
    data: { ideaId: state.ideaId, anonymous: false },
  });
  expect(ticked.status()).toBeLessThan(300);
  // Read by the one who holds the list, and by anyone with the link.
  const holder = await as(playwright, baseURL, NAMELESS, HOLDER_NAME);
  const document = await (await holder.get(`/api/lists/${state.id}`)).text();
  expect(document).not.toContain('fuite-coche');
  const visitor = await as(playwright, baseURL, READER, 'Lola');
  const page = await (await visitor.get(`/api/l/${state.token}`)).text();
  expect(page).not.toContain('fuite-coche');
  await ticker.dispose();
  await holder.dispose();
  await visitor.dispose();
});
