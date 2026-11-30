import { expect, test } from '@playwright/test';
import { apiLogin } from './helpers';

// A draft left before its list is read (ticket 195). A list made and left
// with nothing in it goes (docs/spec/v3/listes.md); the page could not say
// whether it was worth keeping before the list arrived, and kept it. Here
// the reading is slowed, so that the page is always left before it comes.
test('a draft left before its list is read is not kept', async ({ page }) => {
  await apiLogin(page.request, 'list-early@example.com');
  await page.route('**/api/lists/*', async (route) => {
    if (route.request().method() === 'GET') {
      await new Promise((resolve) => setTimeout(resolve, 800));
    }
    await route.continue();
  });
  await page.goto('/listes/nouvelle');
  await expect(page).toHaveURL(/nouvelle=1/);
  const draft = new URL(page.url()).pathname.split('/').at(-1);
  await page.getByRole('button', { name: 'Retour' }).click();
  await expect(page).toHaveURL(/^[^?]*\/$/);
  await expect
    .poll(async () => (await page.request.get(`/api/lists/${draft}`)).status())
    .toBe(404);
});
