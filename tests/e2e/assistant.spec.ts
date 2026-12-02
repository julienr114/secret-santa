import { createHash } from 'node:crypto';
import { expect, test, type APIRequestContext } from '@playwright/test';
import { apiLogin, hydrated } from './helpers';

// « Brancher ton IA ? » (ticket 133, AssistantAutoriser, CompteAssistants).
// The super-admin plugs an AI by a key to paste, to try the server: its
// three permissions, its key on `/mcp` to add an idea, « Débrancher ».
// Everyone else is sent by their AI through the authorisation by
// redirection (OAuth: registration, PKCE, code, token).
test.describe.configure({ mode: 'serial' });

const OWNER = 'super-assistants@example.com';
const MEMBER = 'assistant-member@example.com';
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
    'Essayer avec une clé',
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
  // On connecting, the server presents itself (ticket 183): a title, the
  // instructions, and for each tool when to use it and its annotations.
  const init = await rpc(api, token, 'initialize', {
    protocolVersion: '2025-06-18',
  });
  expect(init.body.result.serverInfo.title).toBe('Under the Tree');
  expect(init.body.result.instructions).toContain('whoami');
  const addLine = listed.body.result.tools.find(
    (tool: { name: string }) => tool.name === 'add_line',
  );
  expect(addLine.description).toContain('Use when');
  expect(addLine.annotations.readOnlyHint).toBe(false);
  expect(addLine.inputSchema.properties.listId.description).toContain(
    'list_my_lists',
  );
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
    'A ajouté « Un vélo 16 pouces » à la liste de cadeaux « Noël à brancher »',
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

/** A verifier of PKCE, and the challenge that goes with it. */
const pkce = () => {
  const verifier = createHash('sha256')
    .update(`verifier-${Math.random()}`)
    .digest('base64url');
  const challenge = createHash('sha256').update(verifier).digest('base64url');
  return { verifier, challenge };
};
const REDIRECT = 'http://localhost:6274/oauth/callback';

/** An AI registers itself and asks to be authorised: where it sends the person. */
const ask = async (
  api: APIRequestContext,
  options: { challenge: string; name?: string; state?: string },
) => {
  const registered = await api.post('/register', {
    data: {
      client_name: options.name ?? 'Mon IA de test',
      redirect_uris: [REDIRECT],
      token_endpoint_auth_method: 'none',
      grant_types: ['authorization_code'],
    },
  });
  expect(registered.status()).toBe(201);
  const client = await registered.json();
  const query = new URLSearchParams({
    response_type: 'code',
    client_id: client.client_id,
    redirect_uri: REDIRECT,
    code_challenge: options.challenge,
    code_challenge_method: 'S256',
    state: options.state ?? 'etat-1',
  });
  const sent = await api.get(`/authorize?${query}`, { maxRedirects: 0 });
  return { clientId: client.client_id as string, sent };
};

const trade = (
  api: APIRequestContext,
  fields: { code: string; verifier: string; clientId: string },
) =>
  api.post('/token', {
    form: {
      grant_type: 'authorization_code',
      code: fields.code,
      redirect_uri: REDIRECT,
      client_id: fields.clientId,
      code_verifier: fields.verifier,
    },
  });

test('the server says how to be authorised, to an AI that has no token', async ({
  page,
  baseURL,
}) => {
  const none = await page.request.post('/mcp', {
    data: { jsonrpc: '2.0', id: 1, method: 'ping' },
  });
  expect(none.status()).toBe(401);
  expect(none.headers()['www-authenticate']).toContain(
    `resource_metadata="${baseURL}/.well-known/oauth-protected-resource"`,
  );
  const resource = await (
    await page.request.get('/.well-known/oauth-protected-resource')
  ).json();
  expect(resource).toMatchObject({
    resource: `${baseURL}/mcp`,
    authorization_servers: [baseURL],
  });
  const server = await (
    await page.request.get('/.well-known/oauth-authorization-server')
  ).json();
  expect(server).toMatchObject({
    authorization_endpoint: `${baseURL}/authorize`,
    token_endpoint: `${baseURL}/token`,
    registration_endpoint: `${baseURL}/register`,
    code_challenge_methods_supported: ['S256'],
  });
});

test('an AI is plugged by the redirection, with the permissions kept, and cut by « Débrancher »', async ({
  page,
}) => {
  const { verifier, challenge } = pkce();
  const { clientId, sent } = await ask(page.request, { challenge });
  expect(sent.status()).toBe(302);
  const there = sent.headers().location ?? '';
  expect(there).toMatch(/\/compte\/assistants\/autoriser\?demande=/);

  // Not logged in: the person logs in, and comes back to the request.
  await page.goto(there);
  await expect(page).toHaveURL(/\/login\?next=/);
  await apiLogin(page.request, MEMBER);
  await page.goto(there);
  await hydrated(page);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Brancher ton IA ?',
  );
  await expect(page.getByTestId('assistant-asks')).toContainText(
    '« Mon IA de test » demande à accéder à ton compte',
  );
  await expect(page.getByTestId('assistant-place')).toContainText(
    'localhost:6274',
  );
  await expect(page.getByTestId('assistant-perm-read')).toBeDisabled();
  await expect(page.getByTestId('assistant-perm-write')).toBeChecked();
  // « Organiser » is the only one off at the start (ticket 184).
  await expect(page.getByTestId('assistant-perm-organize')).not.toBeChecked();
  await page.getByTestId('assistant-perm-write').uncheck();

  // « Autoriser » sends the AI back to its address, with its code.
  await page.route('http://localhost:6274/**', (route) =>
    route.fulfill({ status: 200, body: 'the AI' }),
  );
  await page.getByTestId('assistant-allow').click();
  await page.waitForURL(/localhost:6274\/oauth\/callback\?code=/);
  const back = new URL(page.url());
  expect(back.searchParams.get('state')).toBe('etat-1');
  const code = back.searchParams.get('code') ?? '';

  // A wrong verifier burns the code; the right one cannot use it after.
  const wrong = await trade(page.request, {
    code,
    verifier: pkce().verifier,
    clientId,
  });
  expect(wrong.status()).toBe(400);
  expect((await wrong.json()).error).toBe('invalid_grant');
  const burnt = await trade(page.request, { code, verifier, clientId });
  expect(burnt.status()).toBe(400);
});

test('the code is traded once for a token that opens the tools of what was kept', async ({
  page,
}) => {
  const { verifier, challenge } = pkce();
  const { clientId, sent } = await ask(page.request, {
    challenge,
    name: 'Une IA qui écrit',
  });
  await apiLogin(page.request, MEMBER);
  await page.goto(sent.headers().location ?? '');
  await hydrated(page);
  await page.getByTestId('assistant-perm-write').uncheck();
  await page.route('http://localhost:6274/**', (route) =>
    route.fulfill({ status: 200, body: 'the AI' }),
  );
  await page.getByTestId('assistant-allow').click();
  await page.waitForURL(/localhost:6274\/oauth\/callback\?code=/);
  const code = new URL(page.url()).searchParams.get('code') ?? '';

  // Another address, or another AI, does not get the token.
  const other = await page.request.post('/token', {
    form: {
      grant_type: 'authorization_code',
      code,
      redirect_uri: 'http://localhost:1/other',
      client_id: clientId,
      code_verifier: verifier,
    },
  });
  expect(other.status()).toBe(400);
  // That try burnt it: a new request, a new code.
  const again = await ask(page.request, {
    challenge,
    name: 'Une IA qui écrit',
  });
  await page.goto(again.sent.headers().location ?? '');
  await hydrated(page);
  await page.getByTestId('assistant-perm-write').uncheck();
  await page.getByTestId('assistant-allow').click();
  await page.waitForURL(/localhost:6274\/oauth\/callback\?code=/);
  const second = new URL(page.url()).searchParams.get('code') ?? '';
  const traded = await trade(page.request, {
    code: second,
    verifier,
    clientId: again.clientId,
  });
  expect(traded.status()).toBe(200);
  const { access_token: token, token_type: type } = await traded.json();
  expect(type).toBe('Bearer');
  expect(token).toMatch(/^utt_/);

  // The token opens the tools of what was kept, not « Modifier ».
  const listed = await rpc(page.request, token, 'tools/list');
  const names = listed.body.result.tools.map(
    (tool: { name: string }) => tool.name,
  );
  expect(names).toContain('get_list');
  expect(names).not.toContain('add_line');
  // « Organiser » was not ticked: none of its five tools.
  expect(names).not.toContain('create_event');
  const whoami = await rpc(page.request, token, 'tools/call', {
    name: 'whoami',
    arguments: {},
  });
  expect(whoami.body.result.isError).toBeUndefined();

  // It is on « Mes IA », and « Débrancher » cuts it at once.
  await page.unroute('http://localhost:6274/**');
  await page.goto('/compte/assistants');
  await hydrated(page);
  await expect(page.getByTestId('assistant').first()).toContainText(
    'Une IA qui écrit',
  );
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Mes IA');
  await expect(page.getByTestId('assistant-plug')).toHaveCount(0);
  await expect(page.getByTestId('assistant-address')).toContainText('/mcp');
  await expect(page.getByTestId('assistant')).toHaveCount(1);
  await page.getByTestId('assistant-unplug').click();
  await expect(page.getByTestId('assistants-none')).toBeVisible();
  const after = await rpc(page.request, token, 'tools/list');
  expect(after.status).toBe(401);
});

test('with « Organiser » ticked, the AI prepares a Secret Santa: nothing is drawn, nobody is written to', async ({
  page,
}) => {
  const { verifier, challenge } = pkce();
  const { clientId, sent } = await ask(page.request, {
    challenge,
    name: 'Une IA qui organise',
  });
  await apiLogin(page.request, MEMBER);
  await page.goto(sent.headers().location ?? '');
  await hydrated(page);
  await expect(
    page.getByText(
      'Préparer un événement et son Secret Santa, sans rien envoyer',
    ),
  ).toBeVisible();
  await page.getByTestId('assistant-perm-organize').check();
  await page.route('http://localhost:6274/**', (route) =>
    route.fulfill({ status: 200, body: 'the AI' }),
  );
  await page.getByTestId('assistant-allow').click();
  await page.waitForURL(/localhost:6274\/oauth\/callback\?code=/);
  const code = new URL(page.url()).searchParams.get('code') ?? '';
  const traded = await trade(page.request, { code, verifier, clientId });
  const { access_token: token } = await traded.json();

  const names = (
    await rpc(page.request, token, 'tools/list')
  ).body.result.tools.map((tool: { name: string }) => tool.name);
  for (const name of [
    'create_event',
    'create_secret_santa',
    'update_secret_santa',
    'add_participants',
    'remove_participant',
  ]) {
    expect(names).toContain(name);
  }
  const call = async (name: string, args: unknown) =>
    (await rpc(page.request, token, 'tools/call', { name, arguments: args }))
      .body.result;
  const event = await call('create_event', {
    name: 'Chez Mamie IA',
    category: 'christmas',
    date: '2099-12-25',
  });
  expect(event.isError).toBeUndefined();
  const santa = await call('create_secret_santa', {
    eventId: event.structuredContent.eventId,
    budget: '25 €',
  });
  expect(santa.structuredContent).toMatchObject({
    name: 'Noël 2099',
    participants: 1,
  });
  const added = await call('add_participants', {
    secretSantaId: santa.structuredContent.secretSantaId,
    people: [
      { firstName: 'Léa', email: 'lea-ia@example.com' },
      { firstName: 'Hugo' },
    ],
  });
  expect(added.structuredContent.participants).toBe(3);
  expect(JSON.stringify(added)).not.toContain('lea-ia@example.com');

  // The account finds it in the application, in preparation: not drawn.
  const mine = await (
    await page.request.get(
      `/api/admin/chez-mamie-ia/editions/${santa.structuredContent.secretSantaId}`,
    )
  ).json();
  expect(mine.edition.status).toBe('preparing');
  expect(mine.participants).toHaveLength(3);
  // « Mes IA » says what it prepared, in a sentence.
  await page.unroute('http://localhost:6274/**');
  await page.goto('/compte/assistants');
  await hydrated(page);
  await expect(page.getByTestId('assistant-calls')).toContainText(
    'A préparé le Secret Santa « Noël 2099 » de « Chez Mamie IA », 3 participants',
  );
  await expect(page.getByTestId('assistant').first()).toContainText(
    'Organiser',
  );
});

test('« Refuser » sends the AI back with a refusal, and an address that was not registered is never followed', async ({
  page,
}) => {
  const { challenge } = pkce();
  const { sent } = await ask(page.request, { challenge, state: 'non-merci' });
  await apiLogin(page.request, MEMBER);
  await page.goto(sent.headers().location ?? '');
  await hydrated(page);
  await page.route('http://localhost:6274/**', (route) =>
    route.fulfill({ status: 200, body: 'the AI' }),
  );
  await page.getByTestId('assistant-refuse').click();
  await page.waitForURL(/localhost:6274\/oauth\/callback\?error=/);
  const back = new URL(page.url());
  expect(back.searchParams.get('error')).toBe('access_denied');
  expect(back.searchParams.get('state')).toBe('non-merci');
  // The request is gone: a second tap on the same page finds nothing.
  await page.unroute('http://localhost:6274/**');
  await page.goto(sent.headers().location ?? '');
  await hydrated(page);
  await expect(page.getByTestId('assistant-gone')).toBeVisible();

  // Not registered: a plain error, never a redirect.
  const registered = await (
    await page.request.post('/register', {
      data: { redirect_uris: [REDIRECT] },
    })
  ).json();
  const stray = await page.request.get(
    `/authorize?${new URLSearchParams({
      response_type: 'code',
      client_id: registered.client_id,
      redirect_uri: 'https://evil.example/cb',
      code_challenge: challenge,
      code_challenge_method: 'S256',
    })}`,
    { maxRedirects: 0 },
  );
  expect(stray.status()).toBe(400);
  // And no registration may carry an address that is not secure.
  const insecure = await page.request.post('/register', {
    data: { redirect_uris: ['http://evil.example/cb'] },
  });
  expect(insecure.status()).toBe(400);
});

test('only the super-admin may make a key to paste', async ({ page }) => {
  await apiLogin(page.request, MEMBER);
  const refused = await page.request.post('/api/assistants', {
    data: { name: 'Une clé', write: true, claim: true },
  });
  expect(refused.status()).toBe(403);
  await page.goto('/compte/assistants/brancher');
  await expect(page).toHaveURL(/\/compte\/assistants$/);
});
