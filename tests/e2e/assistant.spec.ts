import { expect, test, type APIRequestContext } from '@playwright/test';
import { apiLogin, hydrated } from './helpers';

// « Brancher un assistant » (ticket 133, AssistantAutoriser,
// CompteAssistants): plug one by the screen with its three permissions,
// use its key on `/mcp` to add an idea, see that without « Modifier » it
// cannot, then « Débrancher » and see its key stop working at once.
test.describe.configure({ mode: 'serial' });

const OWNER = 'assistant-owner@example.com';
const state = { listId: '', personId: '' };

const rpc = async (
  api: APIRequestContext,
  token: string,
  method: string,
  params?: unknown,
) => {
  const response = await api.post('/mcp', {
    headers: { authorization: `Bearer ${token}` },
    data: { jsonrpc: '2.0', id: 1, method, params },
  });
  return {
    status: response.status(),
    body: await response.json().catch(() => null),
  };
};

test.beforeAll(async ({ playwright, baseURL }) => {
  const api = await playwright.request.newContext({ baseURL });
  await apiLogin(api, OWNER);
  const { id } = await (
    await api.post('/api/lists', {
      data: { icon: { emoji: '❄️', color: 'night' }, title: 'Noël à brancher' },
    })
  ).json();
  const place = await (
    await api.post(`/api/lists/${id}/people`, {
      data: {
        newMember: { firstName: 'Léo', avatar: { emoji: '🚀', color: 'pine' } },
      },
    })
  ).json();
  state.listId = id;
  state.personId = place.id;
  await api.dispose();
});

test('plugs an assistant, which adds an idea, and is cut at once when unplugged', async ({
  page,
}) => {
  await apiLogin(page.request, OWNER);
  await page.goto('/compte/assistants');
  await hydrated(page);
  await expect(page.getByTestId('assistants-none')).toBeVisible();
  await page.getByTestId('assistant-plug').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Brancher un assistant ?',
  );
  // « Lire » stays ticked; the two others are ticked at first.
  await expect(page.getByTestId('assistant-perm-read')).toBeDisabled();
  await expect(page.getByTestId('assistant-perm-write')).toBeChecked();
  await expect(page.getByTestId('assistant-perm-claim')).toBeChecked();
  await page.getByTestId('assistant-allow').click();
  const token = (await page
    .getByTestId('assistant-token')
    .textContent())!.trim();
  expect(token).toMatch(/^utt_/);
  await page.getByTestId('assistant-finish').click();
  await expect(page.getByTestId('assistant')).toHaveCount(1);
  await expect(page.getByTestId('assistant')).toContainText(
    'Lire, Modifier et Cocher pour moi',
  );

  // The key opens the tools of the spec, and an idea is added.
  const api = page.request;
  const listed = await rpc(api, token, 'tools/list');
  expect(
    listed.body.result.tools.map((tool: { name: string }) => tool.name),
  ).toContain('add_line');
  const added = await rpc(api, token, 'tools/call', {
    name: 'add_line',
    arguments: {
      listId: state.listId,
      personId: state.personId,
      text: 'Un vélo 16 pouces',
    },
  });
  expect(added.body.result.isError).toBeUndefined();
  const doc = await (await api.get(`/api/lists/${state.listId}`)).json();
  expect(JSON.stringify(doc)).toContain('Un vélo 16 pouces');

  // What it did is told on its page.
  await page.reload();
  await hydrated(page);
  await expect(page.getByTestId('assistant-calls')).toContainText(
    'A ajouté « Un vélo 16 pouces » à la liste « Noël à brancher »',
  );

  // Unplugged, its key stops working at once.
  await page.getByTestId('assistant-unplug').click();
  await expect(page.getByTestId('assistants-none')).toBeVisible();
  const after = await rpc(api, token, 'tools/list');
  expect(after.status).toBe(401);
});

test('without « Modifier », writing is not allowed, and nothing is written', async ({
  page,
}) => {
  await apiLogin(page.request, OWNER);
  await page.goto('/compte/assistants/brancher');
  await hydrated(page);
  await page.getByTestId('assistant-perm-write').uncheck();
  await page.getByTestId('assistant-allow').click();
  const token = (await page
    .getByTestId('assistant-token')
    .textContent())!.trim();
  const api = page.request;
  const listed = await rpc(api, token, 'tools/list');
  expect(
    listed.body.result.tools.map((tool: { name: string }) => tool.name),
  ).not.toContain('add_line');
  const refused = await rpc(api, token, 'tools/call', {
    name: 'add_line',
    arguments: {
      listId: state.listId,
      personId: state.personId,
      text: 'Un truc',
    },
  });
  expect(JSON.parse(refused.body.result.content[0].text)).toEqual({
    error: 'not_allowed',
  });
  const doc = await (await api.get(`/api/lists/${state.listId}`)).json();
  expect(JSON.stringify(doc)).not.toContain('Un truc');
});

test('a key that does not exist, or none, is refused', async ({ page }) => {
  const none = await page.request.post('/mcp', {
    data: { jsonrpc: '2.0', id: 1, method: 'ping' },
  });
  expect(none.status()).toBe(401);
  expect(none.headers()['www-authenticate']).toContain('Bearer');
  const wrong = await rpc(page.request, 'utt_nothing', 'ping');
  expect(wrong.status).toBe(401);
});
