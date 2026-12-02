import { expect, test } from '@playwright/test';
import { apiLogin, hydrated, typeDate } from './helpers';
import { emojiImagePath } from '../../shared/utils/emojiImage';

const SPARKLES = `img[src="${emojiImagePath('✨')}"]`;

// An event « Autre » has its emoji (ticket 176): ✨, as its tile at
// the creation and in the occasion of its page « Organiser » (not on the home, ticket 205).
const ME = 'autre-emoji@example.com';

test('an event « Autre » shows ✨ on its page', async ({ page }) => {
  await apiLogin(page.request, ME);
  await page.goto('/e/nouvelle');
  await hydrated(page);
  await page.getByTestId('category-other').click();
  await page.getByTestId('party-name').fill('Pot de départ');
  const year = new Date().getFullYear();
  await typeDate(page, 'party-date', `1412${year + 1}`);
  await page.getByTestId('party-create').click();
  await expect(page).toHaveURL(/\/e\/[^/]+/);
  await expect(
    page.getByTestId('party-category-row').locator(SPARKLES),
  ).toBeVisible();
  // The home no longer draws the tile of an event (ticket 205).
  await page.goto('/');
  await hydrated(page);
  await expect(
    page.getByTestId('home-panel').filter({ hasText: 'Pot de départ' }),
  ).toBeVisible();
});
