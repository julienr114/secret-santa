import { expect, test } from '@playwright/test';
import { apiLogin, hydrated, heading } from './helpers';

// « Mes données » (ticket 131, CompteDonnees): the file to download holds
// what the account keeps, and « Supprimer mon compte » wants its word, then
// erases the account and its lists. The contact address is in the
// configuration: « Tes données, en clair » and the line that writes to
// Julien are offered.
test.describe.configure({ mode: 'serial' });

const EMAIL = 'data-owner@example.com';

test('the file holds my profile and my lists', async ({ page }) => {
  await apiLogin(page.request, EMAIL);
  await page.request.post('/api/lists', {
    data: {
      icon: { emoji: '❄️', color: 'night' },
      title: 'Ma liste de cadeaux à moi',
    },
  });
  await page.goto('/compte/donnees');
  await hydrated(page);
  await expect(heading(page)).toHaveText('Mes données');
  // The contact address is in the configuration (contact@…): the page
  // that says what the app knows, and the line to write to Julien, are there.
  await expect(page.getByTestId('data-know')).toBeVisible();
  await expect(page.getByTestId('data-contact')).toBeVisible();
  const file = await page.request.get('/api/auth/data');
  expect(file.headers()['content-disposition']).toContain('attachment');
  const text = await file.text();
  expect(text).toContain(EMAIL);
  expect(text).toContain('Ma liste de cadeaux à moi');
  expect(text).not.toMatch(/token|receiver/i);
});

test('deleting the account wants its word, then erases it', async ({
  page,
}) => {
  await apiLogin(page.request, EMAIL);
  await page.goto('/compte/donnees/supprimer');
  await hydrated(page);
  const confirm = page.getByTestId('delete-confirm');
  await expect(confirm).toBeDisabled();
  await page.getByTestId('delete-word').fill('supprimer');
  await expect(confirm).toBeEnabled();
  await confirm.click();
  await expect(page).toHaveURL(/\/login/);
  const gone = await page.request.get('/api/auth/data');
  expect(gone.status()).toBe(401);
  // The address asks for a new account: nothing of the old one is left.
  await apiLogin(page.request, EMAIL);
  const lists = await (await page.request.get('/api/lists')).json();
  expect(JSON.stringify(lists)).not.toContain('Ma liste de cadeaux à moi');
});

test('with the contact address, the public pages are published', async ({
  page,
}) => {
  for (const path of ['/confidentialite', '/mentions-legales']) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
  }
});
