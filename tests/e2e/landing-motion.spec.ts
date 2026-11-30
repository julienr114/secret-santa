import { expect, test } from '@playwright/test';
import { hydrated } from './helpers';

// The small animations of the landing page (Julien, 30 November 2026):
// on a large screen the phones turn into place as one scrolls, stop at 55 %
// of the window's height, and come back if one scrolls up; the bubbles of
// the AI come one after another once the section is seen, and stay.

const phoneOf = (page: import('@playwright/test').Page) =>
  page.getByTestId('landing-ideas').locator('[data-progress]').first();

/** Scrolls so that the top of the phone sits at a share of the window. */
const scrollPhoneTo = (page: import('@playwright/test').Page, share: number) =>
  page.evaluate((at) => {
    const phone = document.querySelector(
      '[data-testid="landing-ideas"] [data-progress]',
    );
    if (!phone) return;
    window.scrollTo(
      0,
      phone.getBoundingClientRect().top +
        window.scrollY -
        window.innerHeight * at,
    );
  }, share);

test('on a large screen a phone turns into place as one scrolls, and comes back', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await hydrated(page);
  const phone = phoneOf(page);
  // Below the fold: it has not come yet, turned, lower and fainter.
  await expect(phone).toHaveAttribute('data-progress', '0.00');
  await expect(phone.locator('div').first()).toHaveCSS('opacity', '0.5');
  // At 30 % of the window it is in place: the drawn pose, and it stops.
  await scrollPhoneTo(page, 0.3);
  await expect(phone).toHaveAttribute('data-progress', '1.00');
  await expect(phone.locator('div').first()).toHaveCSS('opacity', '1');
  await scrollPhoneTo(page, 0.1);
  await expect(phone).toHaveAttribute('data-progress', '1.00');
  // Scrolling up gives it back.
  await scrollPhoneTo(page, 0.8);
  await expect(phone).not.toHaveAttribute('data-progress', '1.00');
  await scrollPhoneTo(page, 1.2);
  await expect(phone).toHaveAttribute('data-progress', '0.00');
});

test('with « reduce motion », the phones are in place from the start', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await hydrated(page);
  await expect(phoneOf(page)).toHaveAttribute('data-progress', '1.00');
});

test('the bubbles of the AI come one after another when seen, and stay', async ({
  page,
}) => {
  await page.goto('/');
  await hydrated(page);
  const bubbles = page.getByTestId('landing-ai-bubbles');
  // The text is in the page for everyone, seen or not.
  await expect(bubbles).toContainText(
    'Ajoute un vélo 16 pouces à la liste de Léo.',
  );
  await expect(bubbles).toHaveAttribute('data-revealed', '0');
  await bubbles.scrollIntoViewIfNeeded();
  await expect(bubbles).toHaveAttribute('data-revealed', '3');
  await expect(bubbles.locator('p').first()).toHaveCSS('opacity', '1');
  // They stay once come, even far away.
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(bubbles).toHaveAttribute('data-revealed', '3');
});

test('with « reduce motion », the bubbles are all there at once', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await hydrated(page);
  await expect(page.getByTestId('landing-ai-bubbles')).toHaveAttribute(
    'data-revealed',
    '3',
  );
});
