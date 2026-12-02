import {
  expect,
  test,
  type APIRequestContext,
  type Page,
} from '@playwright/test';
import { apiLogin, hydrated, heading } from './helpers';

// « Le super-admin supprime une liste de cadeaux » (ticket 202,
// V3AdminCompteListes, V3AdminListe, V3AdminListeSupprimer,
// V3AdminSignalementSupprimer): the sheet of an account lists its gift
// lists, the page of one gives figures and never whom anybody gives to,
// the deletion asks for a reason and goes for everyone, from the page or as
// a decision on a report; any other account is refused. The email to those
// who held the list cannot leave here (the test server has no email key):
// the Vitest tests cover it. The tests share two lists made once, and run
// in order.
test.describe.configure({ mode: 'serial' });

const SUPER = 'super-admin-lists@example.com';
const HOLDER = 'holder-admin-lists@example.com';
const OTHER = 'other-admin-lists@example.com';
const REASON = 'La liste donne le prénom et l’âge d’un enfant sans accord.';

type Made = { id: string; token: string };
const state: {
  sup?: APIRequestContext;
  holderId: string;
  page: Made;
  report: Made;
  empty: Made;
} = {
  holderId: '',
  page: { id: '', token: '' },
  report: { id: '', token: '' },
  empty: { id: '', token: '' },
};

/** A gift list of the holder, shared by its link, with one gift idea. */
const makeList = async (
  api: APIRequestContext,
  title: string,
  idea: string | null,
): Promise<Made> => {
  const made = await api.post('/api/lists', {
    data: { icon: { emoji: '❄️', color: 'night' }, title },
  });
  const { id } = (await made.json()) as { id: string };
  if (idea) {
    const place = await (
      await api.post(`/api/lists/${id}/people`, {
        data: {
          newMember: {
            firstName: 'Léo',
            avatar: { emoji: '🚀', color: 'pine' },
          },
        },
      })
    ).json();
    await api.post(`/api/lists/${id}/ideas`, {
      data: { listPersonId: place.id, text: idea },
    });
  }
  const shared = await api.post(`/api/lists/${id}/share`, { data: {} });
  const { token } = (await shared.json()) as { token: string };
  return { id, token };
};

/** Logs the page in as the super-admin, with the session made once. */
const asSuper = async (page: Page) => {
  await page.context().addCookies((await state.sup!.storageState()).cookies);
};

test.beforeAll(async ({ playwright, baseURL }) => {
  const holder = await playwright.request.newContext({ baseURL });
  await apiLogin(holder, HOLDER);
  state.page = await makeList(holder, 'Noël à retirer', 'Un circuit de billes');
  state.report = await makeList(holder, 'Noël signalé', 'Un puzzle');
  state.empty = await makeList(holder, 'Noël intact', null);
  const sup = await playwright.request.newContext({ baseURL });
  await apiLogin(sup, SUPER);
  // An address asks for a few login links an hour: one login, shared.
  state.sup = sup;
  const accounts = (await (await sup.get('/api/admin/accounts')).json()) as {
    accounts: { id: string; email: string }[];
  };
  state.holderId =
    accounts.accounts.find((one) => one.email === HOLDER)?.id ?? '';
  expect(state.holderId).not.toBe('');
});

test('a plain account is refused, and so is a visitor', async ({
  playwright,
  baseURL,
}) => {
  const other = await playwright.request.newContext({ baseURL });
  await apiLogin(other, OTHER);
  const reads = [
    `/api/admin/lists/${state.page.id}`,
    `/api/admin/accounts/${state.holderId}/lists`,
  ];
  for (const path of reads) {
    expect((await other.get(path)).status(), path).toBe(403);
  }
  const refused = await other.post(`/api/admin/lists/${state.page.id}/delete`, {
    data: { reason: REASON },
  });
  expect(refused.status()).toBe(403);
  const stranger = await playwright.request.newContext({ baseURL });
  expect(
    (await stranger.get(`/api/admin/lists/${state.page.id}`)).status(),
  ).toBe(401);
  expect(
    (
      await stranger.post(`/api/admin/lists/${state.page.id}/delete`, {
        data: { reason: REASON },
      })
    ).status(),
  ).toBe(401);
  // Nothing was deleted by the refusals.
  const still = await stranger.get(`/api/l/${state.page.token}`);
  expect(still.status()).toBe(200);
});

test('the sheet of the account lists its gift lists, the page gives figures only', async ({
  page,
}) => {
  await asSuper(page);
  await page.goto(`/admin/comptes/${state.holderId}`);
  await hydrated(page);
  const line = page
    .getByTestId('account-list')
    .filter({ hasText: 'Noël à retirer' });
  await expect(line).toContainText('1 idée de cadeau');
  await line.click();
  await expect(page).toHaveURL(new RegExp(`/admin/listes/${state.page.id}$`));
  await expect(heading(page)).toHaveText('Noël à retirer');
  await expect(page.getByTestId('admin-list-holders')).toContainText('Holder');
  await expect(page.getByTestId('admin-list-counts')).toContainText(
    '1 idée de cadeau',
  );
  await expect(page.getByTestId('admin-list-counts')).toContainText(
    '0 déjà cochée',
  );
  // Counts, never what is written on it, nor whom anybody gives to.
  await expect(page.locator('main')).not.toContainText('circuit de billes');
  await expect(page.locator('main')).not.toContainText('Léo');
});

test('the super-admin sees the list as its members do, read only', async ({
  page,
}) => {
  await asSuper(page);
  await page.goto(`/admin/listes/${state.page.id}`);
  await hydrated(page);
  await page.getByTestId('admin-list-view').click();
  await expect(page).toHaveURL(new RegExp(`/l/${state.page.token}$`));
  await expect(page.locator('main')).toContainText('Un circuit de billes');
});

test('the reason is required, then the list goes for everyone', async ({
  page,
}) => {
  await asSuper(page);
  await page.goto(`/admin/listes/${state.page.id}`);
  await hydrated(page);
  await page.getByTestId('admin-list-delete').click();
  const sheet = page.getByRole('dialog');
  await expect(sheet).toContainText('Supprimer « Noël à retirer » ?');
  await expect(sheet).toContainText('Son idée de cadeau sera perdue');
  await expect(sheet).toContainText('Holder recevra un email');
  const confirm = page.getByTestId('list-delete-confirm');
  await expect(confirm).toBeDisabled();
  await sheet.getByRole('textbox').fill(REASON);
  await expect(confirm).toBeEnabled();
  const done = page.waitForResponse(
    (response) =>
      response.url().includes(`/api/admin/lists/${state.page.id}/delete`) &&
      response.request().method() === 'POST',
  );
  await confirm.click();
  expect((await done).status()).toBe(200);
  // Back on the sheet of the account, which no longer shows it.
  await expect(page).toHaveURL(new RegExp(`/admin/comptes/${state.holderId}$`));
  await expect(page.getByTestId('account-lists')).not.toContainText(
    'Noël à retirer',
  );
  await expect(page.getByTestId('account-lists')).toContainText('Noël signalé');
});

test('the list is gone for its link, its holder and the administration', async ({
  playwright,
  baseURL,
}) => {
  const stranger = await playwright.request.newContext({ baseURL });
  expect((await stranger.get(`/api/l/${state.page.token}`)).status()).toBe(401);
  const holder = await playwright.request.newContext({ baseURL });
  await apiLogin(holder, HOLDER);
  expect((await holder.get(`/api/l/${state.page.token}`)).status()).toBe(403);
  expect((await holder.get(`/api/lists/${state.page.id}`)).ok()).toBe(false);
  const sup = state.sup!;
  expect((await sup.get(`/api/admin/lists/${state.page.id}`)).status()).toBe(
    404,
  );
  const again = await sup.post(`/api/admin/lists/${state.page.id}/delete`, {
    data: { reason: REASON },
  });
  expect(again.status()).toBe(404);
  // The holder's other lists are untouched.
  expect((await holder.get(`/api/lists/${state.empty.id}`)).ok()).toBe(true);
});

test('an empty reason is refused, and nothing is deleted', async () => {
  const sup = state.sup!;
  for (const reason of ['', '   ']) {
    const refused = await sup.post(
      `/api/admin/lists/${state.empty.id}/delete`,
      {
        data: { reason },
      },
    );
    expect(refused.status()).toBe(422);
  }
  expect((await sup.get(`/api/admin/lists/${state.empty.id}`)).ok()).toBe(true);
});

test('a report offers « Supprimer la liste de cadeaux » as a fourth decision', async ({
  page,
  request,
}) => {
  const sent = await request.post('/api/report', {
    data: {
      via: 'list',
      token: state.report.token,
      reason: 'privacy',
      message: 'Le prénom de mon fils.',
    },
  });
  expect(sent.ok()).toBe(true);
  await asSuper(page);
  await page.goto('/admin/signalements');
  await hydrated(page);
  await page
    .getByTestId('reports-open')
    .getByTestId('report-line')
    .filter({ hasText: 'Noël signalé' })
    .click();
  const choices = page.getByTestId('report-decisions').getByRole('radio');
  await expect(choices).toHaveCount(4);
  await expect(choices.last()).toHaveAccessibleName(
    'Supprimer la liste de cadeaux',
  );
  await choices.last().check();
  const send = page.getByTestId('report-decide');
  await expect(send).toHaveText('Supprimer la liste de cadeaux et prévenir');
  await expect(send).toBeDisabled();
  await page.locator('#report-reason').fill(REASON);
  await send.click();
  await expect(page).toHaveURL(/\/admin\/signalements$/);
  await expect(
    page
      .getByTestId('reports-done')
      .getByTestId('report-line')
      .filter({ hasText: 'Noël signalé' }),
  ).toContainText('Liste de cadeaux supprimée');
});

test('the reported list is gone, and the decision cannot be taken back', async ({
  page,
  request,
}) => {
  expect((await request.get(`/api/l/${state.report.token}`)).status()).toBe(
    401,
  );
  await asSuper(page);
  await page.goto('/admin/signalements');
  await hydrated(page);
  await page
    .getByTestId('reports-done')
    .getByTestId('report-line')
    .filter({ hasText: 'Noël signalé' })
    .click();
  await expect(page.getByTestId('report-decided')).toBeVisible();
  await expect(page.getByTestId('report-reopen')).toHaveCount(0);
  const list = await page.request.get('/api/admin/reports');
  const { reports } = (await list.json()) as {
    reports: { id: string; label: string }[];
  };
  const id = reports.find((one) => one.label === 'Noël signalé')?.id;
  const reopened = await page.request.post(
    `/api/admin/reports/${id}/decision`,
    { data: { decision: 'reopen' } },
  );
  expect(reopened.status()).toBe(409);
});
