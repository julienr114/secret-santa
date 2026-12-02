import { expect, test } from '@playwright/test';
import { apiLogin, hydrated } from './helpers';

// The bar of a list (ticket 201, docs/spec/v3/listes.md, « Le partage
// d'une liste, le plus simple possible »; V3PartageBrouillon,
// V3PartageMembres, V3PartageLien): a draft is white with a thick grey
// dashed border and a pencil; published, the bar says who sees the list
// and « Copier le lien »; it stays stuck on top on a small screen; what
// is touched keeps 44 px; there is no bar that unrolls.
const CAMILLE = 'camille-barre@example.com';

test.use({ viewport: { width: 320, height: 568 } });

test('a draft is dashed, the bar stays on top, its rows keep 44 px', async ({
  page,
}) => {
  await apiLogin(page.request, CAMILLE);
  const created = await page.request.post('/api/parties', {
    data: {
      category: 'christmas',
      name: 'Barre',
      date: '2099-12-25',
      recurring: true,
      memberIds: [],
    },
  });
  expect(created.ok()).toBe(true);
  const { slug } = (await created.json()) as { slug: string };
  const made = await page.request.post('/api/lists', {
    data: { icon: { emoji: '🎄', color: 'pine' }, party: slug },
  });
  expect(made.ok()).toBe(true);
  const { id } = (await made.json()) as { id: string };
  // Enough people for the page to scroll under the bar.
  for (const name of ['Léo', 'Zoé', 'Hugo', 'Inès', 'Tom', 'Lou']) {
    expect(
      (
        await page.request.post(`/api/lists/${id}/people`, {
          data: {
            newMember: {
              firstName: name,
              avatar: { emoji: '🚀', color: 'pine' },
            },
          },
        })
      ).ok(),
    ).toBe(true);
  }
  await page.goto(`/listes/${id}`);
  await hydrated(page);

  const card = page.getByTestId('share-card');
  await expect(card).toContainText('Brouillon');
  await expect
    .poll(() =>
      card.evaluate((el) => {
        const style = getComputedStyle(el);
        return { style: style.borderTopStyle, width: style.borderTopWidth };
      }),
    )
    .toEqual({ style: 'dashed', width: '2px' });
  // Nothing to copy while nobody sees it.
  await expect(page.getByTestId('copy-link')).toHaveCount(0);

  // It stays stuck under the top bar when the page scrolls.
  const top = (await card.boundingBox())!.y;
  await page.evaluate(() => window.scrollTo(0, 400));
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(0);
  await expect
    .poll(async () => (await card.boundingBox())!.y)
    .toBeLessThanOrEqual(top);
  await expect(card).toBeInViewport();

  // « Publier » opens two rows, 44 px at least each; touching beside
  // closes the panel and changes nothing.
  await page.getByTestId('share-publish').click();
  const rows = page.getByTestId('choice-row');
  await expect(rows).toHaveCount(2);
  for (const row of await rows.all()) {
    await expect
      .poll(async () => (await row.boundingBox())!.height)
      .toBeGreaterThanOrEqual(44);
  }
  await page.keyboard.press('Escape');
  await expect(rows).toHaveCount(0);
  await expect(card).toContainText('Brouillon');

  // Published for the members: white with a ring, a green icon, the name of
  // the occasion, and « Copier le lien » (no border any more).
  const saved = page.waitForResponse(
    (response) =>
      response.url().includes(`/api/lists/${id}/sharing`) &&
      response.request().method() === 'PUT',
  );
  await page.getByTestId('share-publish').click();
  await rows.first().click();
  expect((await saved).ok()).toBe(true);
  await expect(card).toContainText('Barre la voit');
  await expect(page.getByTestId('copy-link')).toBeVisible();
  await expect
    .poll(() => card.evaluate((el) => getComputedStyle(el).borderTopWidth))
    .toBe('0px');
  // The panel of the three rows, the one in force in red with a tick.
  await page.getByTestId('share-who').click();
  await expect(rows).toHaveCount(3);
  await expect(page.locator('[aria-current="true"]')).toContainText('Barre');
  await expect(page.locator('[aria-current="true"]')).toHaveClass(
    /text-primary-ink/,
  );
});
