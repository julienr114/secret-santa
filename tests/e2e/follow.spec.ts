import { expect, test, type Page } from '@playwright/test';
import { apiLogin, hydrated } from './helpers';

// « Suivre » (tickets 122, 177, V3ListeSuivre): on a list I may open
// without holding it, one bell at the right of the title opens a panel
// (« Toute la liste », then each person); « Me prévenir » lists what I
// follow, with « Ne plus suivre ». Without an account, the bell asks for
// an address.
test.describe.configure({ mode: 'serial' });

const HOLDER = 'follow-holder@example.com';
const READER = 'follow-reader@example.com';
const state = { token: '' };

test.beforeAll(async ({ playwright, baseURL }) => {
  const api = await playwright.request.newContext({ baseURL });
  await apiLogin(api, HOLDER);
  await api.put('/api/auth/profile', {
    data: { firstName: 'Hugo', avatarEmoji: '🦌', avatarColor: 'plum' },
  });
  const { id } = await (
    await api.post('/api/lists', {
      data: { icon: { emoji: '❄️', color: 'night' }, title: 'Noël à suivre' },
    })
  ).json();
  for (const [firstName, emoji] of [
    ['Léo', '🚀'],
    ['Zoé', '🦄'],
  ] as const) {
    const place = await (
      await api.post(`/api/lists/${id}/people`, {
        data: { newMember: { firstName, avatar: { emoji, color: 'pine' } } },
      })
    ).json();
    await api.post(`/api/lists/${id}/ideas`, {
      data: { listPersonId: place.id, text: `Une idée pour ${firstName}` },
    });
  }
  const { token } = await (
    await api.post(`/api/lists/${id}/share`, { data: {} })
  ).json();
  state.token = token;
  await api.dispose();
});

const bell = (page: Page) => page.getByTestId('follow-bell');

test('the bell of the title opens the choices, each one applies at once', async ({
  page,
}) => {
  await apiLogin(page.request, READER);
  await page.goto(`/l/${state.token}`);
  await hydrated(page);
  await expect(bell(page)).toHaveCount(1);
  // Who holds the list is said, to those who do not.
  await expect(page.getByTestId('visitor-holders')).toHaveText(
    'Tenue par Hugo',
  );
  // The top: the icon of the list at 52 px, on one line with title and bell.
  const tile = await page.getByTestId('list-tile').boundingBox();
  const title = await page.getByRole('heading', { level: 1 }).boundingBox();
  const bellBox = await bell(page).boundingBox();
  // The icon is tilted: its box is larger than its 52 px.
  await expect(page.getByTestId('list-tile')).toHaveCSS('width', '52px');
  const middle = (box: typeof tile) => (box?.y ?? 0) + (box?.height ?? 0) / 2;
  expect(Math.abs(middle(tile) - middle(title))).toBeLessThan(14);
  expect(Math.abs(middle(bellBox) - middle(tile))).toBeLessThan(6);
  await expect(bell(page)).toHaveAttribute('aria-pressed', 'false');
  await expect(bell(page)).toHaveAccessibleName('Suivre cette liste');
  await expect(page.getByTestId('follow-state')).toHaveCount(0);
  await bell(page).click();
  const sheet = page.getByTestId('follow-sheet');
  await expect(sheet).toBeVisible();
  await sheet.getByTestId('follow-person').first().check();
  await expect(bell(page)).toHaveAttribute('aria-pressed', 'true');
  // Behind the open panel, the bell is hidden from the accessibility tree.
  await expect(bell(page)).toHaveAttribute(
    'aria-label',
    'Ce que tu suis sur cette liste',
  );
  await expect(sheet.getByTestId('follow-all')).not.toBeChecked();
  // Kept: read again, still followed.
  await page.reload();
  await hydrated(page);
  await expect(bell(page)).toHaveAttribute('aria-pressed', 'true');
  // The whole list ticks everyone; leaving a person leaves the whole list.
  await bell(page).click();
  await sheet.getByTestId('follow-all').check();
  await expect(sheet.getByTestId('follow-person').last()).toBeChecked();
  await sheet.getByTestId('follow-person').last().uncheck();
  await expect(sheet.getByTestId('follow-all')).not.toBeChecked();
  await expect(sheet.getByTestId('follow-person').first()).toBeChecked();
});

test('« Me prévenir » lists what I follow, and stops it', async ({ page }) => {
  await apiLogin(page.request, READER);
  await page.goto('/compte/me-prevenir#suivis');
  await hydrated(page);
  const following = page.getByTestId('following');
  await expect(following).toContainText('Noël à suivre');
  await expect(following).toContainText('Léo');
  await following
    .getByRole('button', { name: 'Ne plus suivre Noël à suivre' })
    .click();
  await expect(following).toHaveCount(0);
  await page.goto(`/l/${state.token}`);
  await hydrated(page);
  await expect(bell(page)).toHaveAttribute('aria-pressed', 'false');
});

test('who holds the list has no bell', async ({ page }) => {
  await apiLogin(page.request, HOLDER);
  await page.goto(`/l/${state.token}`);
  await hydrated(page);
  await expect(page.getByTestId('visitor-person').first()).toBeVisible();
  await expect(page.getByTestId('follow-bell')).toHaveCount(0);
  await expect(page.getByTestId('visitor-holders')).toHaveCount(0);
});

test('without an account, the bell asks for an address to follow', async ({
  page,
}) => {
  await page.goto(`/l/${state.token}`);
  await hydrated(page);
  await bell(page).click();
  await expect(page).toHaveURL(/\/connexion\?suivre=/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Ton adresse email, pour suivre',
  );
  await expect(page.getByTestId('login-no-name')).toHaveCount(0);
});
