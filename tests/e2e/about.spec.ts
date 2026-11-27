import { expect, test } from '@playwright/test';
import { apiLogin, hydrated, heading } from './helpers';

// « Qui a fait ça, et pourquoi ? » (ticket 126, APropos): a public page,
// readable without an account. The test configuration gives the contact
// address and none of the profiles or the page of donations: those blocks
// are not shown. The menu of the avatar leads to the page.
test('the page opens without an account', async ({ page }) => {
  const response = await page.goto('/a-propos');
  expect(response?.status()).toBe(200);
  await expect(heading(page)).toHaveText('Salut, moi c’est Julien');
  await expect(page.getByTestId('about-why')).toBeVisible();
  await expect(page.getByTestId('about-work')).toBeVisible();
  // The contact address is in the configuration: the line to write is there.
  const write = page.getByTestId('about-write');
  await expect(write).toBeVisible();
  await expect(write.getByRole('link')).toHaveAttribute(
    'href',
    /^mailto:contact@/,
  );
});

test('a block without its address is not shown', async ({ page }) => {
  await page.goto('/a-propos');
  await expect(page.getByTestId('about-coffee')).toHaveCount(0);
  await expect(page.getByTestId('about-linkedin')).toHaveCount(0);
  await expect(page.getByTestId('about-github')).toHaveCount(0);
  await expect(page.getByText('Parlons-en')).toHaveCount(0);
});

test('the page never points at the code', async ({ page }) => {
  await page.goto('/a-propos');
  const links = await page
    .locator('a[href]')
    .evaluateAll((nodes) =>
      nodes.map((node) => (node as HTMLAnchorElement).href),
    );
  expect(links.filter((href) => /github\.com\/[^/]+\/[^/]/.test(href))).toEqual(
    [],
  );
  const map = await page.request.get('/_nuxt/entry.js.map');
  expect(map.status()).not.toBe(200);
});

test('the menu of the avatar leads to « À propos »', async ({ page }) => {
  await apiLogin(page.request, 'about-reader@example.com');
  await page.goto('/compte');
  await hydrated(page);
  await page.getByRole('button', { name: 'Mon compte' }).first().click();
  await page.getByRole('menuitem', { name: 'À propos' }).click();
  await expect(page).toHaveURL(/\/a-propos$/);
  await expect(heading(page)).toHaveText('Salut, moi c’est Julien');
});
