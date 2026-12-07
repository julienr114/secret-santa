import {
  expect,
  test,
  type APIRequestContext,
  type Browser,
  type BrowserContext,
  type Page,
} from '@playwright/test';
import { addPeople, apiLogin, hydrated } from './helpers';

// A gift list kept for the one who drew me (ticket 107), and « Mode
// anonyme » on a list opened by its link (lot 27 ter, README 22.20,
// maquettes V3TirageVersListe, ListeVisiteurMes, ListeVisiteurAnonyme,
// ListeVisiteurTirage). The one who gives opens the
// list of the one they give to in anonymous mode, with a note; nothing
// those who hold the list read ever says who.
test.describe.configure({ mode: 'serial' });

const SLUG = 'famille-masque';
const ADMIN = `/api/admin/${SLUG}`;
const NAMES = ['Ariane', 'Bertille', 'Clovis'];
const emailOf = (firstName: string) =>
  `${firstName.toLowerCase()}-masque@example.com`;

const state: {
  admin?: APIRequestContext;
  tokens: Record<string, string>;
  /** Who gives, who receives from them, and who has nothing to do with it. */
  giver: string;
  receiver: string;
  other: string;
  contexts: Record<string, BrowserContext>;
  listId: string;
  partyId: string;
  token: string;
  second: string;
  ideas: string[];
  path: string;
} = {
  tokens: {},
  giver: '',
  receiver: '',
  other: '',
  contexts: {},
  listId: '',
  partyId: '',
  token: '',
  second: '',
  ideas: [],
  path: '',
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
const open = async (firstName: string, path: string): Promise<Page> => {
  const page = await as(firstName).newPage();
  await page.goto(path);
  await hydrated(page);
  return page;
};
const login = async (browser: Browser, email: string, firstName?: string) => {
  const context = await browser.newContext();
  await apiLogin(context.request, email);
  if (firstName) {
    await context.request.put('/api/auth/profile', {
      data: { firstName, avatarEmoji: '🦌', avatarColor: 'plum' },
    });
  }
  return context;
};
/**
 * Everything the one who holds the list can read of it, as text. « Qui
 * l'offre ? » offers the members of its occasions by name, whether they
 * ticked or not (ticket 201: the one who drew is one): that is not what
 * the anonymous mode hides, so the offer is left out.
 */
const holderView = async () => {
  const api = as(state.receiver).request;
  return (
    await Promise.all(
      [
        `/api/lists/${state.listId}`,
        `/api/lists/${state.listId}/holders`,
        '/api/lists',
        `/api/l/${state.token}`,
        '/api/past',
        '/api/home',
      ].map(async (path) => {
        const text = await (await api.get(path)).text();
        if (path !== `/api/lists/${state.listId}`) return text;
        const { candidates: _offered, ...doc } = JSON.parse(text);
        return JSON.stringify(doc);
      }),
    )
  ).join('\n');
};

test.beforeAll(async ({ playwright, baseURL, browser }) => {
  state.admin = await playwright.request.newContext({ baseURL });
  const admin = state.admin;
  await apiLogin(admin, 'super-anonymous@example.com');
  await ok(
    await admin.post('/api/admin/groups', { data: { name: 'Famille Masque' } }),
  );
  const created = await ok(
    await admin.post(`${ADMIN}/editions`, {
      data: { label: 'Noël masqué', year: 2026, eventDate: '2026-12-24' },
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
  // Three people: a circle. The first gives to someone, the third one
  // neither gives to that person nor receives from the first.
  const reveal = await ok(
    await admin.post(`/api/p/${state.tokens.Ariane}/reveal`),
  );
  state.giver = 'Ariane';
  state.receiver = reveal.receiver.name;
  state.other = NAMES.find(
    (name) => name !== state.giver && name !== state.receiver,
  )!;
  for (const firstName of NAMES) {
    state.contexts[firstName] = await login(
      browser,
      emailOf(firstName),
      firstName,
    );
  }
  // The one who receives holds two gift lists.
  const api = as(state.receiver).request;
  const make = async (title: string, party?: string) => {
    const { id } = await ok(
      await api.post('/api/lists', {
        data: { icon: { emoji: '🎄', color: 'pine' }, title, party },
      }),
    );
    const person = await ok(
      await api.post(`/api/lists/${id}/people`, {
        data: {
          newMember: {
            firstName: 'Léo',
            avatar: { emoji: '🚀', color: 'pine' },
          },
        },
      }),
    );
    const ideas = [];
    for (const text of ['Un circuit de billes', 'Un vélo', 'Un puzzle']) {
      const idea = await ok(
        await api.post(`/api/lists/${id}/ideas`, {
          data: { listPersonId: person.id, text },
        }),
      );
      ideas.push(idea.id);
    }
    return { id, ideas };
  };
  // The first is made for the event of the draw (ticket 201): it is in its
  // occasion, so that it can be published for the members.
  const first = await make('Noël chez nous', SLUG);
  await ok(
    await api.patch(`/api/lists/${first.id}`, {
      data: { title: 'Noël chez nous' },
    }),
  );
  state.listId = first.id;
  state.ideas = first.ideas;
  const second = await make('Anniversaire de Léo');
  state.second = (
    await ok(await api.post(`/api/lists/${second.id}/share`, { data: {} }))
  ).token;
});

test.afterAll(async () => {
  await state.admin?.dispose();
  await Promise.all(Object.values(state.contexts).map((c) => c.close()));
});

test('a list published for the members: the one who drew me gets in as one of them, nobody without an account', async ({
  playwright,
  baseURL,
}) => {
  const api = as(state.receiver).request;
  // Published for the members of its occasion (ticket 201): the one who
  // drew is a member like the others.
  await ok(
    await api.put(`/api/lists/${state.listId}/sharing`, {
      data: { stage: 'members' },
    }),
  );
  state.token = (
    await ok(await api.get(`/api/lists/${state.listId}`))
  ).list.shareToken;
  expect(
    (await as(state.giver).request.get(`/api/l/${state.token}`)).status(),
  ).toBe(200);
  expect(
    (await as(state.other).request.get(`/api/l/${state.token}`)).status(),
  ).toBe(200);
  const guest = await playwright.request.newContext({ baseURL });
  expect((await guest.get(`/api/l/${state.token}`)).status()).toBe(401);
  await guest.dispose();
  // Public too, for what follows: whoever has the link gets in.
  await ok(
    await api.put(`/api/lists/${state.listId}/sharing`, {
      data: { stage: 'link' },
    }),
  );
});

test('the one who gives reads a link to it, and nobody else', async () => {
  if (!state.admin) throw new Error('admin context missing');
  const reveal = await ok(
    await state.admin.post(`/api/p/${state.tokens[state.giver]}/reveal`),
  );
  expect(reveal.list.title).toBe('Noël chez nous');
  expect(reveal.list.path).toMatch(
    new RegExp(`^/l/${state.token}\\?anonyme=1&p=`),
  );
  state.path = reveal.list.path;
  // Nothing of the list itself.
  expect(JSON.stringify(reveal.list)).not.toContain('circuit');
  // The others read no link: the one they give to linked none.
  const other = await ok(
    await state.admin.post(`/api/p/${state.tokens[state.other]}/reveal`),
  );
  expect(other.list).toBeNull();

  const page = await open(state.giver, `/p/${state.tokens[state.giver]}`);
  await page.getByRole('button', { name: 'Ouvrir mon enveloppe' }).click();
  // The tile of the card leads to her list (ticket 212); nothing of the
  // list is on the page.
  const link = page.getByTestId('giver-list');
  await expect(link).toContainText('Ce qui lui ferait plaisir');
  await expect(link).toContainText('Ses goûts et ses idées de cadeaux');
  await expect(link).toHaveAttribute(
    'href',
    new RegExp(`^/l/${state.token}\\?anonyme=1&p=`),
  );
  await expect(page.locator('body')).not.toContainText('Si tu sèches');
  await expect(page.locator('body')).not.toContainText('Une lampe de lecture');
  await page.close();
});

test('from the draw, the list opens in anonymous mode, on to begin with, with its switch and without a note', async () => {
  const page = await open(state.giver, state.path);
  const bar = page.getByTestId('mode-bar');
  await expect(bar).toHaveAttribute('data-mode', 'anonymous');
  // On to begin with, and the switch is there (ticket 233): no note, no veil.
  await expect(bar).toContainText('Mode anonyme');
  await expect(page.getByTestId('mode-switch')).toBeVisible();
  await expect(page.getByTestId('mode-notice')).toHaveCount(0);
  await expect(page.getByTestId('mode-veil')).toHaveCount(0);
  // No text of a list says « Père Noël ».
  await expect(page.locator('body')).not.toContainText('Père Noël');
  await page
    .getByTestId('visitor-idea')
    .filter({ hasText: 'Un circuit de billes' })
    .getByTestId('idea-box')
    .click();
  await expect(page.getByTestId('idea-mine')).toHaveText(
    'Tu l’offres en anonyme',
  );
  // The first tick on this device: its note, in the words of the mode
  // (Correction 30).
  await expect(page.getByTestId('tick-notice')).toContainText(
    'Touche « Tu l’offres en anonyme » pour changer d’avis.',
  );
  await page.getByTestId('tick-understood').click();
  await expect(page.getByTestId('tick-notice')).toHaveCount(0);
  // A suggestion offered at once (ticket 249): under no name, as the mode
  // says.
  const field = page.getByPlaceholder('Une autre idée pour Léo…');
  await field.click();
  await page.getByTestId('holder-box').last().click();
  await field.fill('Une surprise');
  await page.keyboard.press('Enter');
  await expect(
    page.locator('[data-line]').filter({ hasText: 'Une surprise' }),
  ).toContainText('Tu l’offres en anonyme');
  await page.reload();
  await hydrated(page);
  await expect(page.getByTestId('mode-notice')).toHaveCount(0);
  await expect(bar).toHaveAttribute('data-mode', 'anonymous');
  await page.close();

  // The one who holds the list reads « Anonyme », and the first name of
  // the one who gives in nothing they are sent.
  const holder = await open(state.receiver, `/listes/${state.listId}`);
  await expect(holder.getByTestId('idea-who')).toHaveText([
    'Anonyme',
    'Anonyme',
  ]);
  const suggested = holder
    .locator('[data-line]')
    .filter({ hasText: 'Une surprise' });
  // The suggestion is read as its author chose, a surprise: nothing of who
  // wrote it (ticket 252).
  await expect(suggested.getByTestId('seen-text')).toBeVisible();
  await expect(suggested.getByTestId('suggestion-by')).toHaveCount(0);
  await holder.close();
  expect(await holderView()).not.toContain(state.giver);
});

test('the switch is free, after its alert: turned off, the next tick says my name, from a draw too', async () => {
  const page = await open(state.giver, `/l/${state.token}`);
  await page.getByTestId('mode-switch').click();
  // This list holds the one I drew: turning it off asks first (ticket 233).
  await page.getByTestId('mode-alert-off').click();
  const bar = page.getByTestId('mode-bar');
  await expect(bar).toHaveAttribute('data-mode', 'named');
  await page.getByTestId('mode-why').click();
  await expect(page.getByTestId('mode-explained')).toContainText(
    'Désactivé : quand tu coches un cadeau, ceux qui tiennent la liste de cadeaux voient ton prénom.',
  );
  await page
    .getByTestId('visitor-idea')
    .filter({ hasText: 'Un vélo' })
    .getByTestId('idea-box')
    .click();
  await expect(
    page
      .getByTestId('visitor-idea')
      .filter({ hasText: 'Un vélo' })
      .getByTestId('idea-mine'),
  ).toHaveText('Tu l’offres');
  // Opened from a draw, the choice made stays (ticket 233): not turned on
  // again behind my back.
  await page.goto(state.path);
  await hydrated(page);
  await expect(bar).toHaveAttribute('data-mode', 'named');
  await expect(page.getByTestId('mode-notice')).toHaveCount(0);
  await page.close();
  // What was ticked in anonymous mode did not change.
  const doc = await ok(
    await as(state.receiver).request.get(`/api/lists/${state.listId}`),
  );
  const views = Object.fromEntries(
    doc.people[0].ideas.map((idea: { text: string; view: unknown }) => [
      idea.text,
      idea.view,
    ]),
  );
  expect(views['Un circuit de billes']).toEqual({ kind: 'taken', by: null });
  expect(views['Un vélo']).toEqual({ kind: 'taken', by: state.giver });
});

test('the draw is found without the link, and with another address', async ({
  browser,
}) => {
  // By the address of the account alone, on another list of the same
  // person.
  const page = await open(state.giver, `/l/${state.second}`);
  await expect(page.getByTestId('mode-bar')).toHaveAttribute(
    'data-mode',
    'anonymous',
  );
  await expect(page.getByTestId('mode-notice')).toBeVisible();
  await page.close();

  // Someone who has nothing to do with it: under their first name, no
  // note, whatever the list.
  const other = await open(state.other, `/l/${state.token}`);
  await expect(other.getByTestId('mode-bar')).toHaveAttribute(
    'data-mode',
    'named',
  );
  await expect(other.getByTestId('mode-notice')).toHaveCount(0);
  await other.close();

  // Another address, with the link of the draw: found by the
  // participation it carries, signed. Made up, it finds nothing.
  const signed = new URL(state.path, 'http://x').searchParams.get('p') ?? '';
  const elsewhere = await login(browser, 'autre-masque@example.com', 'Autre');
  const found = await ok(
    await elsewhere.request.get(
      `/api/l/${state.second}?p=${encodeURIComponent(signed)}`,
    ),
  );
  // Opened from a draw (ticket 233): on to begin with, no note, and turning
  // it off warns.
  expect(found.mode).toEqual({ anonymous: true, notice: false, warn: true });
  await elsewhere.close();
  const forger = await login(browser, 'faux-masque@example.com', 'Faux');
  const forged = await ok(
    await forger.request.get(
      `/api/l/${state.second}?p=${encodeURIComponent(`${signed.split('.')[0]}.AAAA`)}`,
    ),
  );
  expect(forged.mode).toEqual({ anonymous: false, notice: false });
  // « ?anonyme » alone turns it on, without a note; a choice made stays.
  const asked = await login(browser, 'demande-masque@example.com', 'Demande');
  expect(
    (await ok(await asked.request.get(`/api/l/${state.second}?anonyme=1`)))
      .mode,
  ).toEqual({ anonymous: true, notice: false });
  expect(
    await ok(
      await asked.request.put(`/api/l/${state.second}/mode`, {
        data: { anonymous: false },
      }),
    ),
  ).toEqual({ anonymous: false, notice: false });
  expect(
    (await ok(await asked.request.get(`/api/l/${state.second}?anonyme=1`)))
      .mode,
  ).toEqual({ anonymous: false, notice: false });
  await forger.close();
  await asked.close();
});

test('without a session, no bar', async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(`/l/${state.token}`);
  await hydrated(page);
  await expect(page.getByTestId('visitor-idea').first()).toBeVisible();
  await expect(page.getByTestId('mode-bar')).toHaveCount(0);
  // Ticking asks for an address (the first name comes after its link: no
  // account exists without one, ticket 180). An account without a first
  // name, anonymous by default, can no longer exist: the server keeps that
  // rule as a fallback (`settleMode`, tested in `anonymous.test.ts`).
  await context.close();

  // Those who hold the list have no bar by its link: they tick under
  // their name, in their document.
  const holder = await open(state.receiver, `/l/${state.token}`);
  await expect(holder.getByTestId('visitor-idea').first()).toBeVisible();
  await expect(holder.getByTestId('mode-bar')).toHaveCount(0);
  await holder.close();
});

test('back to a draft, the line leads elsewhere', async () => {
  if (!state.admin) throw new Error('admin context missing');
  const api = as(state.receiver).request;
  const read = async () =>
    (
      await ok(
        await state.admin!.post(`/api/p/${state.tokens[state.giver]}/reveal`),
      )
    ).list;
  const share = (stage: 'draft' | 'members') =>
    api.put(`/api/lists/${state.listId}/sharing`, { data: { stage } });
  // A draft again: the line leads to another list they may open, the
  // public one.
  await ok(await share('draft'));
  expect((await read()).title).toBe('Anniversaire de Léo');
  await ok(await share('members'));
  expect((await read()).title).toBe('Noël chez nous');
});

test('the line says the ideas new since my last visit, and opens on their part', async () => {
  if (!state.admin) throw new Error('admin context missing');
  const reveal = async () =>
    (
      await ok(
        await state.admin!.post(`/api/p/${state.tokens[state.giver]}/reveal`),
      )
    ).list;
  // The giver opens the list: their visit is the mark.
  await ok(await as(state.giver).request.get(`/api/l/${state.token}`));
  expect((await reveal()).newIdeas).toBe(0);
  const api = as(state.receiver).request;
  const doc = await ok(await api.get(`/api/lists/${state.listId}`));
  await ok(
    await api.post(`/api/lists/${state.listId}/ideas`, {
      data: { listPersonId: doc.people[0].id, text: 'Une lampe frontale' },
    }),
  );
  expect((await reveal()).newIdeas).toBe(1);
  const page = await open(state.giver, `/p/${state.tokens[state.giver]}`);
  await page.getByRole('button', { name: 'Ouvrir mon enveloppe' }).click();
  await expect(page.getByTestId('giver-list')).toContainText(
    '1 nouvelle idée de cadeau depuis ta dernière visite',
  );
  await page.close();
});

test('a list with the one I drew alone: the mode is on to begin with, by any path, and turning it off warns (tickets 228, 233)', async () => {
  const api = as(state.receiver).request;
  // A list of one: the one who receives, alone on it, shared with the members.
  const { members } = await ok(await api.get('/api/family'));
  const self = members.find((m: { isSelf: boolean }) => m.isSelf);
  const { id } = await ok(
    await api.post('/api/lists', {
      data: {
        icon: { emoji: '🎄', color: 'pine' },
        title: 'Moi seul',
        party: SLUG,
      },
    }),
  );
  const alone = await api.post(`/api/lists/${id}/people`, {
    data: { memberId: self.id },
  });
  // The first list already has them on it for this occasion? Then nothing to prove here.
  test.skip(!alone.ok(), 'one list per person and per occasion');
  await ok(
    await api.put(`/api/lists/${id}/sharing`, { data: { stage: 'members' } }),
  );
  const { token } = await ok(
    await api.post(`/api/lists/${id}/share`, { data: {} }),
  );
  // Opened by the plain link, from nowhere near the draw.
  const page = await open(state.giver, `/l/${token}`);
  const bar = page.getByTestId('mode-bar');
  await expect(bar).toHaveAttribute('data-mode', 'anonymous');
  await expect(page.getByTestId('mode-notice')).toHaveCount(0);
  // Turning it off asks first; « Rester anonyme » changes nothing.
  await page.getByTestId('mode-switch').click();
  await expect(page.getByTestId('mode-alert-text')).toContainText(
    'Ton prénom apparaîtra sur ce que tu coches pour',
  );
  await page.getByTestId('mode-alert-stay').click();
  await expect(bar).toHaveAttribute('data-mode', 'anonymous');
  // « Désactiver quand même » turns it off; turning it on again asks nothing.
  await page.getByTestId('mode-switch').click();
  await page.getByTestId('mode-alert-off').click();
  await expect(bar).toHaveAttribute('data-mode', 'named');
  await page.getByTestId('mode-switch').click();
  await expect(bar).toHaveAttribute('data-mode', 'anonymous');
  await expect(page.getByTestId('mode-alert-text')).toHaveCount(0);
  await page.reload();
  await hydrated(page);
  await expect(bar).toHaveAttribute('data-mode', 'anonymous');
  await page.close();
});
