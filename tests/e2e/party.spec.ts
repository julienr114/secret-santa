import { expect, test } from '@playwright/test';
import { addPeople, apiLogin, heading, hydrated } from './helpers';

// The party (V3, tickets 104 and 207): « Pour quelle occasion ? » filled from
// a birthday, the page « Organiser » for its organiser (settings included),
// none for a member, and leaving it from their Secret Santa.
test.describe.configure({ mode: 'serial' });

const ORGANISER = 'orga-fete@example.com';
const MEMBER = 'membre-fete@example.com';
const state = { slug: '' };

test('a birthday party comes filled, and is created with me alone', async ({
  page,
}) => {
  await apiLogin(page.request, ORGANISER);
  // Zoé, one of my people, born on 14 December.
  const created = await page.request.post('/api/family', {
    data: { firstName: 'Zoé', avatar: { emoji: '🦄', color: 'pine' } },
  });
  const { id } = await created.json();
  await page.request.patch(`/api/family/${id}`, {
    data: { birthDate: '2022-12-14' },
  });

  await page.goto(`/e/nouvelle?categorie=birthday&proche=${id}`);
  await hydrated(page);
  await expect(heading(page)).toHaveText('Pour quelle occasion ?');
  await expect(page.getByTestId('category-birthday')).toHaveAttribute(
    'aria-checked',
    'true',
  );
  await expect(page.getByTestId('party-name')).toHaveValue(
    'L’anniversaire de Zoé',
  );
  // The date in one field, the date in full under it (ticket 160).
  await expect(page.getByTestId('party-date-full')).toContainText(
    '14 décembre',
  );
  // Nobody else is asked for (ticket 117): « Continuer » creates it.
  await page.getByRole('button', { name: 'Continuer' }).click();
  await expect(page).toHaveURL(/\/e\/l-anniversaire-de-zoe$/);
  state.slug = 'l-anniversaire-de-zoe';

  // « Organiser » (ticket 207): the small title, the name, the date of its
  // year, the box that creates a Secret Santa, one member.
  await expect(heading(page)).toHaveText('L’anniversaire de Zoé');
  await expect(page.getByText('Organiser', { exact: true })).toBeVisible();
  await expect(page.getByTestId('party-when')).toContainText('14 décembre');
  await expect(page.getByTestId('party-members')).toContainText('1 membre');
  // The event has no link of its own: « Inviter quelqu'un » leads to where
  // someone may be added, here « Membres », which says what to create.
  await expect(page.getByTestId('party-invite')).toContainText(
    'Inviter quelqu’un',
  );
  await expect(page.getByTestId('party-create-santa')).toContainText(
    'Créer un Secret Santa',
  );
  // No lists of its members here: they are on the home.
  await expect(page.getByTestId('party-lists')).toHaveCount(0);
  // The organiser does not leave.
  await expect(page.getByTestId('party-leave')).toHaveCount(0);
});

test('its settings are in the page, « L’occasion »', async ({ page }) => {
  await apiLogin(page.request, ORGANISER);
  await page.goto(`/e/${state.slug}`);
  await hydrated(page);
  // No page of settings apart: the occasion is in « Organiser ».
  const settings = page.getByTestId('party-settings');
  await expect(settings).toContainText('Anniversaire');
  await expect(settings).toContainText(
    'Le 14 décembre · proposée chaque année',
  );
  // Never a line to the settings of a Secret Santa without a Secret Santa.
  await expect(
    page.getByRole('link', { name: /^Les réglages du Secret Santa/ }),
  ).toHaveCount(0);
  await expect(page.getByTestId('notifications')).toHaveCount(0);
  // Once a year no more: the date says so.
  await settings.getByRole('switch').click();
  await expect(settings).toContainText('Le 14 décembre');
  await expect(settings).not.toContainText('proposée chaque année');
  // The old address of the settings leads here.
  await page.goto(`/e/${state.slug}/reglages`);
  await expect(page).toHaveURL(new RegExp(`/e/${state.slug}$`));
});

test('a member has no page of the party: the home, and « Quitter » in their Secret Santa', async ({
  page,
  playwright,
  baseURL,
}) => {
  // The organiser adds a member by their address, to a Secret Santa:
  // nobody comes into an event by itself (ticket 117).
  const organiser = await playwright.request.newContext({ baseURL });
  await apiLogin(organiser, ORGANISER);
  const at = `/api/admin/${state.slug}`;
  const created = await organiser.post(`${at}/editions`, {
    data: { label: 'Les 4 ans', year: 2026, eventDate: '2026-12-14' },
  });
  expect(created.status()).toBe(201);
  await addPeople(organiser, at, (await created.json()).edition.id, [
    { firstName: 'Hugo', email: MEMBER },
  ]);

  // The page « Organiser » is the organiser's: a member goes home.
  await apiLogin(page.request, MEMBER);
  await page.goto(`/e/${state.slug}`);
  await expect(page).toHaveURL(/\/$/);
  await expect(heading(page)).toHaveText(/^Bonjour/);
  const refused = await page.request.get(`/api/parties/${state.slug}`);
  expect(refused.status()).toBe(403);

  // « Quitter » is in the page of their Secret Santa.
  const home = await (await page.request.get('/api/home')).json();
  const draw = home.parties[0].secretSantas[0].mine.to as string;
  await page.goto(draw);
  await hydrated(page);
  await page.getByTestId('party-leave').click();
  const sheet = page.getByRole('dialog', {
    name: 'Quitter « L’anniversaire de Zoé » ?',
  });
  await expect(sheet).toContainText(
    'Les cadeaux que tu as cochés restent prévus.',
  );
  await expect(sheet).toContainText(
    'Tu ne participeras plus à son Secret Santa l’an prochain.',
  );
  await sheet.getByRole('button', { name: 'Quitter l’événement' }).click();
  await expect(page).toHaveURL(/\/$/);

  // Gone: the party no longer opens for them.
  const after = await page.request.get(`/api/parties/${state.slug}/leave`);
  expect(after.status()).toBe(403);
});

test('the old addresses of a group lead to its party', async ({ page }) => {
  await apiLogin(page.request, ORGANISER);
  await page.goto(`/admin/${state.slug}/personnes`);
  await hydrated(page);
  await expect(page).toHaveURL(new RegExp(`/e/${state.slug}/membres$`));
  await expect(heading(page)).toHaveText('Membres');
});
