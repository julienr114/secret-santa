import { expect, test, type APIRequestContext } from '@playwright/test';
import { addPeople, apiLogin, hydrated } from './helpers';

// « J'offre autre chose à Inès » without a list (ticket 232,
// V3ListeTireeGoutsSeuls): a note tied to my draw, which only I read. It
// does not make a list, and a new draw takes it away.
test.describe.configure({ mode: 'serial' });

const SLUG = 'famille-note-tirage';
const ADMIN = `/api/admin/${SLUG}`;
const PEOPLE = ['Agathe', 'Basile', 'Céleste'];
const state: {
  admin?: APIRequestContext;
  editionId: string;
  tokens: Record<string, string>;
  receiverOf: Record<string, string>;
} = { editionId: '', tokens: {}, receiverOf: {} };
const admin = () => {
  if (!state.admin) throw new Error('admin context missing');
  return state.admin;
};
const ok = async (response: Awaited<ReturnType<APIRequestContext['get']>>) => {
  expect(response.ok(), `${response.url()}: ${response.status()}`).toBe(true);
  return response.json();
};
const reveal = async (api: APIRequestContext, token: string) =>
  ok(await api.post(`/api/p/${token}/reveal`));

test.beforeAll(async ({ playwright, baseURL }) => {
  state.admin = await playwright.request.newContext({ baseURL });
  await apiLogin(admin(), 'super-note-tirage@example.com');
  await ok(
    await admin().post('/api/admin/groups', {
      data: { name: 'Famille Note Tirage' },
    }),
  );
  const created = await ok(
    await admin().post(`${ADMIN}/editions`, {
      data: { label: 'Noël note', year: 2026, eventDate: '2026-12-24' },
    }),
  );
  state.editionId = created.edition.id;
  await addPeople(
    admin(),
    ADMIN,
    state.editionId,
    PEOPLE.map((firstName) => ({
      firstName,
      email: `${firstName.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()}-note@example.com`,
    })),
  );
  const { participants } = await ok(
    await admin().get(`${ADMIN}/editions/${state.editionId}`),
  );
  const { messages } = await ok(
    await admin().get(
      `${ADMIN}/editions/${state.editionId}/messages?type=invitation`,
    ),
  );
  state.tokens = Object.fromEntries(
    participants.map((p: { firstName: string; participationId: string }) => [
      p.firstName,
      new URL(messages[p.participationId].link).pathname.split('/').at(-1),
    ]),
  );
  await ok(await admin().post(`${ADMIN}/editions/${state.editionId}/draw`));
  const first = await reveal(admin(), state.tokens.Agathe ?? '');
  state.receiverOf.Agathe = first.receiver.name;
});

test.afterAll(async () => {
  await state.admin?.dispose();
});

test('write, change and take away my note, with no list behind the page', async ({
  page,
}) => {
  const token = state.tokens.Agathe ?? '';
  await page.goto(`/p/${token}/gouts`);
  await hydrated(page);
  await expect(page.getByTestId('draw-note-action')).toContainText(
    `J’offre autre chose à ${state.receiverOf.Agathe}`,
  );
  await expect(page.getByTestId('draw-note-action')).toContainText(
    'Note ici ce que tu lui offres',
  );
  await page.getByTestId('draw-note-action').click();
  await page.getByTestId('draw-note-field').fill('Un livre de cuisine');
  await page.getByTestId('draw-note-field').press('Enter');
  await expect(page.getByTestId('draw-note-text')).toHaveText(
    'Tu offres hors liste de cadeaux : Un livre de cuisine',
  );
  // Kept: the page read again still has it.
  await page.reload();
  await hydrated(page);
  await expect(page.getByTestId('draw-note-text')).toContainText(
    'Un livre de cuisine',
  );
  await page.getByTestId('draw-note-edit').click();
  await page.getByTestId('draw-note-field').fill('Un puzzle');
  await page.getByTestId('draw-note-field').press('Enter');
  await expect(page.getByTestId('draw-note-text')).toContainText('Un puzzle');
  // Only I read it: not the one I drew, not the organiser.
  const others = await Promise.all([
    ...PEOPLE.filter((name) => name !== 'Agathe').map(async (name) =>
      (await page.request.get(`/api/p/${state.tokens[name]}`)).text(),
    ),
    (await admin().get(`${ADMIN}/editions/${state.editionId}`)).text(),
  ]);
  others.forEach((body) => expect(body).not.toContain('Un puzzle'));
  await page.getByTestId('draw-note-remove').click();
  await expect(page.getByTestId('draw-note')).toHaveCount(0);
  await expect(page.getByTestId('draw-note-action')).toBeVisible();
});

test('once they publish a list, my note stays on their page', async ({
  page,
  playwright,
  baseURL,
}) => {
  const token = state.tokens.Agathe ?? '';
  const receiver = state.receiverOf.Agathe ?? '';
  await ok(
    await page.request.put(`/api/p/${token}/note`, {
      data: { text: 'Une écharpe' },
    }),
  );
  // They publish a list with one idea.
  const email =
    receiver === 'Super'
      ? 'super-note-tirage@example.com'
      : `${receiver.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()}-note@example.com`;
  const theirs = await playwright.request.newContext({ baseURL });
  await apiLogin(theirs, email);
  const { id } = await ok(
    await theirs.post('/api/lists', {
      data: { icon: { emoji: '🎁', color: 'pine' }, withMe: true },
    }),
  );
  const doc = await ok(await theirs.get(`/api/lists/${id}`));
  await ok(
    await theirs.post(`/api/lists/${id}/ideas`, {
      data: { listPersonId: doc.people[0].id, text: 'Un carnet' },
    }),
  );
  await ok(
    await theirs.put(`/api/lists/${id}/sharing`, { data: { stage: 'link' } }),
  );
  await theirs.dispose();
  // Their list opens from my page; the note is there, at the same place.
  const opened = await reveal(page.request, token);
  await page.goto(opened.list.path);
  await hydrated(page);
  await expect(page.getByTestId('draw-note-text')).toHaveText(
    'Tu offres hors liste de cadeaux : Une écharpe',
  );
  await expect(page.getByTestId('visitor-person')).toContainText('Un carnet');
  await ok(await page.request.delete(`/api/p/${token}/note`));
});

test('a new draw takes the note away', async ({ page }) => {
  const token = state.tokens.Agathe ?? '';
  await ok(
    await page.request.put(`/api/p/${token}/note`, {
      data: { text: 'Une écharpe' },
    }),
  );
  expect((await reveal(page.request, token)).note).toBe('Une écharpe');
  await ok(
    await admin().post(`${ADMIN}/editions/${state.editionId}/redraw`, {
      data: { reason: 'Test de la note' },
    }),
  );
  await ok(await admin().post(`${ADMIN}/editions/${state.editionId}/draw`));
  expect((await reveal(page.request, token)).note).toBeNull();
});
