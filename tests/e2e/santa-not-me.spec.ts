import { expect, test, type APIRequestContext } from '@playwright/test';
import { addPeople, apiLogin, hydrated } from './helpers';

// « Pas toi ? » (ticket 231, V3SantaPasToi): whoever opens the link of
// someone else says so; the organisers get a news, once per link and per
// day, that leads to the follow-up.
test.describe.configure({ mode: 'serial' });

const SLUG = 'famille-pas-toi';
const ADMIN = `/api/admin/${SLUG}`;
const state: {
  admin?: APIRequestContext;
  editionId: string;
  token: string;
} = { editionId: '', token: '' };
const admin = () => {
  if (!state.admin) throw new Error('admin context missing');
  return state.admin;
};
const ok = async (response: Awaited<ReturnType<APIRequestContext['get']>>) => {
  expect(response.ok(), `${response.url()}: ${response.status()}`).toBe(true);
  return response.json();
};
/** The lines « Quelqu'un d'autre que … » of the organiser's news. */
const warnings = async () => {
  const page = await ok(await admin().get('/api/news'));
  return (
    page.lines as { kind: string; name: string; to: string; count: number }[]
  ).filter((line) => line.kind === 'wrong_link');
};

test.beforeAll(async ({ playwright, baseURL }) => {
  state.admin = await playwright.request.newContext({ baseURL });
  await apiLogin(admin(), 'super-pas-toi@example.com');
  await ok(
    await admin().post('/api/admin/groups', {
      data: { name: 'Famille Pas Toi' },
    }),
  );
  const created = await ok(
    await admin().post(`${ADMIN}/editions`, {
      data: { label: 'Noël pas toi', year: 2026, eventDate: '2026-12-24' },
    }),
  );
  state.editionId = created.edition.id;
  await addPeople(admin(), ADMIN, state.editionId, [
    { firstName: 'Agathe', email: 'agathe-pas-toi@example.com' },
    { firstName: 'Basile', email: 'basile-pas-toi@example.com' },
  ]);
  const { participants } = await ok(
    await admin().get(`${ADMIN}/editions/${state.editionId}`),
  );
  const { messages } = await ok(
    await admin().get(
      `${ADMIN}/editions/${state.editionId}/messages?type=invitation`,
    ),
  );
  const agathe = participants.find(
    (p: { firstName: string }) => p.firstName === 'Agathe',
  );
  state.token = new URL(messages[agathe.participationId].link).pathname
    .split('/')
    .at(-1) as string;
});

test.afterAll(async () => {
  await state.admin?.dispose();
});

test('« Pas toi ? » warns the organisers once, and tells the visitor nothing of them', async ({
  page,
}) => {
  await page.goto(`/p/${state.token}`);
  await hydrated(page);
  await expect(page.getByTestId('welcome')).toContainText('Salut Agathe !');
  await page.getByTestId('not-me').click();
  await expect(
    page.getByRole('heading', { name: /Ce lien est celui d.Agathe/ }),
  ).toBeVisible();
  await expect(page.locator('body')).toContainText('N’ouvre pas l’enveloppe');
  // « C'est bien moi » closes and tells no one.
  await page.getByTestId('not-me-itsme').click();
  expect(await warnings()).toHaveLength(0);
  await page.getByTestId('not-me').click();
  await page.getByTestId('not-me-warn').click();
  await expect(page.locator('body')).toContainText('C’est fait');
  // The organiser reads it, and it leads to the follow-up.
  const lines = await warnings();
  expect(lines).toHaveLength(1);
  expect(lines[0]?.name).toBe('Agathe');
  expect(lines[0]?.to).toBe(`/admin/${SLUG}/editions/${state.editionId}`);
  // Once per link and per day: asking again adds nothing.
  await ok(await page.request.post(`/api/p/${state.token}/not-me`));
  expect(await warnings()).toHaveLength(1);
  expect((await warnings())[0]?.count).toBe(1);
});
