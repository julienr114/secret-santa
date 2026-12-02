import { expect, test, type APIRequestContext } from '@playwright/test';
import { apiLogin, heading, hydrated, seedMembers, seedSql } from './helpers';

// One comes into an event by a Secret Santa or by a list, never by the
// event itself (ticket 117, docs/decisions/2026-11-21-on-entre-par-un-
// secret-santa-ou-par-une-liste.md): a list published for the members of
// its event lets someone in by an address or by its link (the screens of
// « Inviter quelqu'un » wait for ticket 204: the API is tried here); a
// draft, an event at 30 let nobody in; a list in two events lets in only
// its own; « Membres » says by where.
test.describe.configure({ mode: 'serial' });

const CAMILLE = 'camille-entree@example.com';
const LOUIS = 'louis-entree@example.com';
const INES = 'ines-entree@example.com';
const ZOE = 'zoe-entree@example.com';
const year = new Date().getFullYear() + 1;

const state: {
  camille?: APIRequestContext;
  slug: string;
  other: string;
  listId: string;
  token: string;
} = { slug: '', other: '', listId: '', token: '' };
const camille = () => state.camille!;

const ok = async (response: Awaited<ReturnType<APIRequestContext['get']>>) => {
  expect(response.ok(), `${response.url()}: ${response.status()}`).toBe(true);
  return response.json();
};

/** An event of Camille's, by its name. */
const newEvent = async (name: string) =>
  (
    await ok(
      await camille().post('/api/parties', {
        data: {
          category: 'christmas',
          name,
          date: `${year}-12-25`,
          recurring: true,
        },
      }),
    )
  ).slug as string;

/** A list of Camille's for an event, with Léo and one idea. */
const newList = async (slug: string) => {
  const { id } = await ok(
    await camille().post('/api/lists', {
      data: { icon: { emoji: '🎄', color: 'pine' }, party: slug },
    }),
  );
  const { id: person } = await ok(
    await camille().post(`/api/lists/${id}/people`, {
      data: {
        newMember: { firstName: 'Léo', avatar: { emoji: '🚀', color: 'pine' } },
      },
    }),
  );
  await ok(
    await camille().post(`/api/lists/${id}/ideas`, {
      data: { listPersonId: person, text: 'Un télescope' },
    }),
  );
  const doc = await ok(await camille().get(`/api/lists/${id}`));
  return { id: id as string, token: doc.list.shareToken as string };
};

/** Publishes a list for the members of its occasions (ticket 201). */
const publish = async (listId: string) =>
  ok(
    await camille().put(`/api/lists/${listId}/sharing`, {
      data: { stage: 'members' },
    }),
  );
/** Back to a draft: the list is in no event's sharing any more. */
const draft = async (listId: string) =>
  ok(
    await camille().put(`/api/lists/${listId}/sharing`, {
      data: { stage: 'draft' },
    }),
  );
/** In another event too, as the lists of before were (no screen does it). */
const alsoIn = async (listId: string, slug: string) =>
  seedSql(
    `INSERT OR IGNORE INTO gift_list_parties (id, list_id, party_id, created_at) VALUES ('seed-${listId}-${slug}', '${listId}', (SELECT id FROM parties WHERE slug = '${slug}'), '${new Date().toISOString()}');`,
  );

/** The members of an event, as its organiser reads them. */
const membersOf = async (slug: string) =>
  (await ok(await camille().get(`/api/admin/${slug}/persons`))) as {
    persons: { id: string; firstName: string; email: string | null }[];
    takingPart: Record<string, string[]>;
  };

test.beforeAll(async ({ playwright, baseURL }) => {
  // Louis has an account: he reads the news of the list.
  const louis = await playwright.request.newContext({ baseURL });
  await apiLogin(louis, LOUIS);
  await louis.dispose();
  state.camille = await playwright.request.newContext({ baseURL });
  await apiLogin(camille(), CAMILLE);
  await ok(
    await camille().put('/api/auth/profile', {
      data: { firstName: 'Camille' },
    }),
  );
  state.slug = await newEvent('Famille Entrée');
  state.other = await newEvent('Chez Mamie Entrée');
  const list = await newList(state.slug);
  state.listId = list.id;
  state.token = list.token;
});

test.afterAll(async () => {
  await state.camille?.dispose();
});

test('no route adds someone to an event by itself', async () => {
  const response = await camille().post(`/api/admin/${state.slug}/persons`, {
    data: { firstName: 'Personne' },
  });
  expect([404, 405]).toContain(response.status());
});

test('a draft lets nobody in', async ({ page }) => {
  await apiLogin(page.request, ZOE);
  await page.goto(`/l/${state.token}`);
  await hydrated(page);
  await expect(page.getByTestId('list-closed')).toBeVisible();
  const { persons } = await membersOf(state.slug);
  expect(persons.map((person) => person.email)).not.toContain(ZOE);
});

test('published for the members, the list lets someone in by an address', async ({
  page,
}) => {
  // In its own event and in another one.
  await publish(state.listId);
  await alsoIn(state.listId, state.other);
  const invited = await camille().post(`/api/lists/${state.listId}/members`, {
    data: { firstName: 'Louis', email: LOUIS },
  });
  expect(invited.ok()).toBe(true);
  // Louis is a member of the list's event, by the list; not of the other.
  const { persons } = await membersOf(state.slug);
  const louis = persons.find((person) => person.email === LOUIS);
  expect(louis).toBeTruthy();
  const other = await membersOf(state.other);
  expect(other.persons.map((person) => person.email)).not.toContain(LOUIS);
  // « Membres » no longer says by where (ticket 158).
  await apiLogin(page.request, CAMILLE);
  await page.goto(`/e/${state.slug}/membres`);
  await hydrated(page);
  await expect(
    page.getByTestId('members').getByRole('link', { name: /Louis/ }),
  ).not.toContainText('La liste de cadeaux');

  // He reads it in « Quoi de neuf », and the list opens for him.
  await apiLogin(page.request, LOUIS);
  await page.goto('/quoi-de-neuf');
  await hydrated(page);
  await expect(
    page
      .getByTestId('news-line')
      .filter({ hasText: 'Camille a partagé sa liste de cadeaux avec toi' }),
  ).toHaveCount(1);
  await page.goto(`/l/${state.token}`);
  await hydrated(page);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('its link lets a logged-in account into its own event only', async ({
  page,
}) => {
  await apiLogin(page.request, INES);
  // A first name of her own: the event takes it, never a guess from her address.
  await page.request.put('/api/auth/profile', { data: { firstName: 'Ines' } });
  await page.goto(`/l/${state.token}`);
  await hydrated(page);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const { persons } = await membersOf(state.slug);
  const ines = persons.find((person) => person.email === INES);
  expect(ines).toBeTruthy();
  // Shared in « Chez Mamie » too: she is not a member there.
  const other = await membersOf(state.other);
  expect(other.persons.map((person) => person.email)).not.toContain(INES);
  // Her home has the event now.
  await page.goto('/');
  await hydrated(page);
  // A panel of its own (its name is on it unless it is Christmas, which
  // is one panel for all the occasions).
  await expect(page.getByTestId('home-panel')).toHaveCount(1);
  await expect(page.getByTestId('home-single')).toHaveCount(1);
});

test('a link of a list shared only in another event lets nobody in', async ({
  page,
}) => {
  // Shared with all of « Chez Mamie », not with its own event.
  await draft(state.listId);
  await alsoIn(state.listId, state.other);
  await apiLogin(page.request, ZOE);
  await page.goto(`/l/${state.token}`);
  await hydrated(page);
  await expect(page.getByTestId('list-closed')).toBeVisible();
  for (const slug of [state.slug, state.other]) {
    const { persons } = await membersOf(slug);
    expect(persons.map((person) => person.email)).not.toContain(ZOE);
  }
});

test('back to a draft, a list lets nobody in, the one who drew included (ticket 201)', async ({
  page,
}) => {
  // Camille takes part in a Secret Santa of her event.
  await ok(
    await camille().post(`/api/admin/${state.slug}/editions`, {
      data: { label: `Noël ${year}`, year, eventDate: `${year}-12-25` },
    }),
  );
  await draft(state.listId);
  await apiLogin(page.request, ZOE);
  await page.goto(`/l/${state.token}`);
  await hydrated(page);
  await expect(page.getByTestId('list-closed')).toBeVisible();
  const { persons } = await membersOf(state.slug);
  expect(persons.map((person) => person.email)).not.toContain(ZOE);
});

test('at 30 members, its link lets nobody else in', async ({ page }) => {
  await publish(state.listId);
  const { persons } = await membersOf(state.slug);
  await seedMembers(
    state.slug,
    Array.from(
      { length: 30 - persons.length },
      (_, index) => `Plein${String(index).padStart(2, '0')}`,
    ),
  );
  expect((await membersOf(state.slug)).persons).toHaveLength(30);
  await apiLogin(page.request, ZOE);
  await page.goto(`/l/${state.token}`);
  await hydrated(page);
  await expect(page.getByTestId('list-closed')).toBeVisible();
  expect((await membersOf(state.slug)).persons).toHaveLength(30);
  // « Inviter quelqu'un » says the event is full.
  const full = await camille().post(`/api/lists/${state.listId}/members`, {
    data: { firstName: 'Trop', email: 'trop-entree@example.com' },
  });
  expect(full.status()).toBe(409);
  await seedSql(
    `DELETE FROM persons WHERE id LIKE 'seed-${state.slug}-Plein%';`,
  );
});

test('« Reprendre ceux d’un autre événement » makes those ticked members of the list’s event', async () => {
  const from = await newEvent('Bureau Entrée');
  const ids = await seedMembers(from, [
    ['Nadia', 'nadia-entree@example.com'],
    ['Karim', 'karim-entree@example.com'],
    'Tom',
  ]);
  await publish(state.listId);
  // Nadia ticked; Karim not; Tom has no address.
  const taken = await camille().post(
    `/api/lists/${state.listId}/members/taken`,
    { data: { personIds: [ids.Nadia] } },
  );
  expect(taken.ok()).toBe(true);
  const { persons } = await membersOf(state.slug);
  const emails = persons.map((person) => person.email);
  expect(emails).toContain('nadia-entree@example.com');
  expect(emails).not.toContain('karim-entree@example.com');
});

test('« Qui reprendre ? » makes those of another event participants', async ({
  page,
}) => {
  const slug = await newEvent('Les cousins Entrée');
  const { edition } = await ok(
    await camille().post(`/api/admin/${slug}/editions`, {
      data: { label: `Noël ${year}`, year, eventDate: `${year}-12-25` },
    }),
  );
  await apiLogin(page.request, CAMILLE);
  await page.goto(`/admin/${slug}/editions/${edition.id}/ajouter`);
  await hydrated(page);
  await page.getByTestId('take-row').click();
  await expect(heading(page)).toHaveText('Qui reprendre ?');
  // Its own event is never offered.
  await expect(page.getByRole('button', { name: /Les cousins/ })).toHaveCount(
    0,
  );
  await page.getByRole('button', { name: /Famille Entrée/ }).click();
  const people = page.getByTestId('take-people');
  await expect(people).toContainText('Louis');
  await expect(people).toContainText('Ines');
  await page.getByRole('checkbox', { name: 'Reprendre Louis' }).uncheck();
  await page.getByTestId('take-submit').click();
  await expect(heading(page)).toHaveText('Choisir les participants');
  const { participants } = await ok(
    await camille().get(`/api/admin/${slug}/editions/${edition.id}`),
  );
  const names = participants.map((p: { firstName: string }) => p.firstName);
  expect(names).toContain('Ines');
  expect(names).not.toContain('Louis');
  const { persons, takingPart } = await membersOf(slug);
  const ines = persons.find((person) => person.email === INES);
  expect(takingPart[ines!.id]).toEqual([edition.id]);
});
