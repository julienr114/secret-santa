import { expect, test } from '@playwright/test';
import { apiLogin, hydrated } from './helpers';

// Ticket 248: under the link of an idea, the pills are touched before the
// link. The invisible zone of the link (44 px high) used to lie over the top
// of the pills, so a finger aiming at them opened the site.
const CAMILLE = 'camille-pastilles@example.com';
const SITE = 'https://www.lutin-jouets.fr/billes';

test.use({ viewport: { width: 375, height: 667 }, hasTouch: true });

test('the top of a pill under a link opens the pill, the link still opens its site', async ({
  page,
  context,
}) => {
  await apiLogin(page.request, CAMILLE);
  const party = await page.request.post('/api/parties', {
    data: {
      category: 'christmas',
      name: 'Famille Pastilles',
      date: '2099-12-25',
      recurring: true,
      memberIds: [],
    },
  });
  const { slug } = (await party.json()) as { slug: string };
  const made = await page.request.post('/api/lists', {
    data: { icon: { emoji: '🎄', color: 'pine' }, party: slug },
  });
  const { id } = (await made.json()) as { id: string };
  const person = await page.request.post(`/api/lists/${id}/people`, {
    data: {
      newMember: { firstName: 'Léo', avatar: { emoji: '🚀', color: 'pine' } },
    },
  });
  const { id: listPersonId } = (await person.json()) as { id: string };
  await page.request.post(`/api/lists/${id}/ideas`, {
    data: { listPersonId, text: 'Un circuit de billes', url: SITE },
  });
  // No real site is reached.
  await context.route(/lutin-jouets\.fr/, (route) =>
    route.fulfill({ body: '<title>site</title>', contentType: 'text/html' }),
  );

  await page.goto(`/listes/${id}`);
  await hydrated(page);
  await page.getByTestId('holder-box').first().click();
  const pill = page.getByTestId('idea-mine');
  await expect(pill).toHaveText('Tu l’offres');
  // The note of the first tick is out of the way.
  await page.getByRole('button', { name: 'Compris' }).click();

  // The top edge of the pill: where the zone of the link used to win.
  const box = (await pill.boundingBox())!;
  const opened: string[] = [];
  context.on('page', (popup) => opened.push(popup.url()));
  await page.touchscreen.tap(box.x + box.width / 2, box.y + 1);
  await expect(page.getByTestId('who-sheet')).toBeVisible();
  expect(opened).toHaveLength(0);
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('who-sheet')).toHaveCount(0);

  // The link, touched on itself, opens the site in a new tab.
  const popup = context.waitForEvent('page');
  await page.getByTestId('idea-link').click();
  expect((await popup).url()).toContain('lutin-jouets.fr');
});
