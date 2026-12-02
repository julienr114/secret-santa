import { expect, test, type Page } from '@playwright/test';
import { hydrated } from './helpers';

// The small animations of the landing page (Julien, 30 November 2026,
// tickets 194 and 199): on a large screen the phones turn into place as one
// scrolls, turn the other way as they leave by the top, float with the
// scroll (the two at the top of the page too) and come back if one scrolls
// up; the AI chats in a loop while it is seen, and the three exchanges are
// written in the page for everyone. The loop itself (the turn that clears
// and starts again) is proved by the Vitest of `chatState`.

const IDEAS = '[data-testid="landing-ideas"] [data-progress]';
const phoneOf = (page: Page) => page.locator(IDEAS).first();
/** The very first phone of the page: the duo at the top. */
const duoOf = (page: Page) => page.locator('[data-progress]').first();
/** The chat that is on the screen: the other is hidden by the layout. */
const chatOf = (page: Page) =>
  page.locator('[data-testid="landing-ai-chat"]:visible');

/** Scrolls so that the top of the phone sits at a share of the window. */
const scrollPhoneTo = (page: Page, share: number) =>
  page.evaluate(
    ([selector, at]) => {
      const phone = document.querySelector(String(selector));
      if (!phone) return;
      window.scrollTo(
        0,
        phone.getBoundingClientRect().top +
          window.scrollY -
          window.innerHeight * Number(at),
      );
    },
    [IDEAS, share] as const,
  );

test('on a large screen a phone turns into place, turns away as it leaves, and comes back', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await hydrated(page);
  const phone = phoneOf(page);
  // Below the fold: it has not come yet, turned, lower and fainter.
  await expect(phone).toHaveAttribute('data-progress', '0.00');
  await expect(phone).toHaveAttribute('data-exit', '0.00');
  // At 30 % of the window it is in place: the drawn pose, and it stops.
  await scrollPhoneTo(page, 0.3);
  await expect(phone).toHaveAttribute('data-progress', '1.00');
  await expect(phone).toHaveAttribute('data-exit', '0.00');
  // Near the top it turns the other way, and fades.
  await scrollPhoneTo(page, -0.2);
  await expect(phone).toHaveAttribute('data-progress', '1.00');
  await expect(phone).not.toHaveAttribute('data-exit', '0.00');
  await expect(phone.locator('div').first()).not.toHaveCSS('opacity', '1');
  // Scrolling up gives everything back.
  await scrollPhoneTo(page, 0.3);
  await expect(phone).toHaveAttribute('data-exit', '0.00');
  await scrollPhoneTo(page, 1.2);
  await expect(phone).toHaveAttribute('data-progress', '0.00');
});

test('the two phones at the top of the page float with the scroll', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await hydrated(page);
  const duo = duoOf(page);
  await expect(duo).toHaveAttribute('data-progress', '1.00');
  const before = await duo.getAttribute('data-rise');
  await page.evaluate(() => window.scrollTo(0, 200));
  await expect(duo).not.toHaveAttribute('data-rise', String(before));
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(duo).toHaveAttribute('data-rise', String(before));
});

test('with « reduce motion », the phones are in place and still', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await hydrated(page);
  await expect(phoneOf(page)).toHaveAttribute('data-progress', '1.00');
  await expect(phoneOf(page)).toHaveAttribute('data-exit', '0.00');
  await expect(phoneOf(page)).toHaveAttribute('data-rise', '0.0');
});

test('the AI types a request, sends it, answers, and goes on, once it is seen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await hydrated(page);
  const chat = chatOf(page);
  // The three exchanges are in the page, apart from the animation.
  await expect(page.getByTestId('landing-ai-text')).toContainText(
    'Ajoute un vélo 16 pouces à la liste de cadeaux de Léo.',
  );
  await expect(page.getByTestId('landing-ai-text')).toContainText(
    'Le tirage reste à toi.',
  );
  await chat.scrollIntoViewIfNeeded();
  await expect(chat).toHaveAttribute('data-running', 'true');
  // The field fills, letter by letter.
  await expect(chat).toHaveAttribute('data-step', 'typing');
  await expect(chat).not.toHaveAttribute('data-typed', '0');
  await expect(chat.getByTestId('landing-ai-field')).not.toHaveText('');
  // The request goes, three dots, then the answer.
  await expect(chat).toHaveAttribute('data-step', 'sent', { timeout: 10_000 });
  await expect(chat.getByTestId('landing-ai-ask')).toHaveCount(1);
  await expect(chat).toHaveAttribute('data-step', 'dots');
  await expect(chat.getByTestId('landing-ai-dots')).toBeVisible();
  await expect(chat).toHaveAttribute('data-step', 'reply');
  await expect(chat.getByTestId('landing-ai-answer')).toContainText(
    'C’est ajouté à la liste de cadeaux de Léo.',
  );
  // Then the next request.
  await expect(chat).toHaveAttribute('data-exchange', '1', {
    timeout: 15_000,
  });
});

test('with « reduce motion », the three exchanges are there at once, without a loop', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await hydrated(page);
  const chat = chatOf(page);
  await expect(chat).toHaveAttribute('data-step', 'posed');
  await expect(chat.getByTestId('landing-ai-ask')).toHaveCount(3);
  await expect(chat.getByTestId('landing-ai-answer')).toHaveCount(3);
  await expect(chat).toHaveAttribute('data-running', 'false');
  // The requests are messages sent: on the right, dark violet, white text.
  const bubble = chat.getByTestId('landing-ai-ask').first();
  await expect(bubble).toHaveCSS('background-color', 'rgb(95, 55, 166)');
  await expect(bubble).toHaveCSS('color', 'rgb(255, 255, 255)');
  await expect(bubble).toHaveCSS('align-self', 'flow-end');
});
