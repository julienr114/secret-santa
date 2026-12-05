import { expect, test } from '@playwright/test';
import { addPeople, apiLogin, hydrated } from './helpers';

// The button at the bottom of a screen is on the page's own background
// (ticket 247): no white band, no line, a short fade above it. Seen at
// 375 × 667 on « Créer », « Inviter » and « Ajouter des participants ».
test.describe.configure({ mode: 'serial' });

const SUPER = 'super-pied@example.com';
const SLUG = 'pied-collant';
const ADMIN = `/api/admin/${SLUG}`;

/** What paints the band of the sticky footer, and its line. */
const paintOf = (page: import('@playwright/test').Page) =>
  page.getByTestId('sticky-footer').evaluate((el) => {
    const style = getComputedStyle(el);
    return {
      image: style.borderImageSource,
      backgroundColor: style.backgroundColor,
      topWidth: style.borderTopWidth,
      shadow: style.boxShadow,
    };
  });

test('the button of a long screen is on the page, not on a white band', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await apiLogin(page.request, SUPER);
  await page.request.post('/api/admin/groups', {
    data: { slug: SLUG, name: 'Pied Collant' },
  });
  const created = await page.request.post(`${ADMIN}/editions`, {
    data: { label: 'Noël pied', year: 2026, eventDate: '2026-12-24' },
  });
  const id = (await created.json()).edition.id as string;
  await addPeople(
    page.request,
    ADMIN,
    id,
    Array.from({ length: 12 }, (_, i) => `Pers${String.fromCharCode(97 + i)}`),
  );
  for (const path of [
    '/secret-santa/nouveau',
    `/admin/${SLUG}/editions/${id}/inviter`,
    `/admin/${SLUG}/editions/${id}/ajouter`,
  ]) {
    await page.goto(path);
    await hydrated(page);
    const paint = await paintOf(page);
    // Transparent at the top, the page's colour below; nothing white.
    expect(paint.image).toContain('linear-gradient');
    expect(paint.image).toContain('rgba(0, 0, 0, 0)');
    expect(paint.image).not.toContain('rgb(255, 255, 255)');
    expect(paint.backgroundColor).toBe('rgba(0, 0, 0, 0)');
    expect(paint.topWidth).toBe('0px');
    expect(paint.shadow).toBe('none');
    // The button is still in reach.
    await expect(
      page.getByTestId('sticky-footer').getByRole('button').first(),
    ).toBeInViewport();
  }
});
