import { expect, test } from '@playwright/test';
import { apiLogin, heading, hydrated } from './helpers';

// « L'événement », a block of the settings of a Secret Santa (ticket 243,
// V3SantaReglagesEvenement): what the page « Organiser » held, now one
// tap from the Secret Santa.
const CAMILLE = 'camille-evenement@example.com';
const YEAR = new Date().getFullYear() + 1;

test('the settings of a Secret Santa hold those of its event', async ({
  page,
}) => {
  await apiLogin(page.request, CAMILLE);
  const created = await page.request.post('/api/parties', {
    data: {
      category: 'christmas',
      name: 'Famille Evenement',
      date: `${YEAR}-12-25`,
      recurring: true,
    },
  });
  const slug = (await created.json()).slug as string;
  const santa = await page.request.post(`/api/admin/${slug}/editions`, {
    data: { label: `Noël ${YEAR}`, year: YEAR, eventDate: `${YEAR}-12-25` },
  });
  const id = (await santa.json()).edition.id as string;

  await page.goto(`/admin/${slug}/editions/${id}/reglages`);
  await hydrated(page);
  const block = page.getByTestId('event-settings');
  await expect(block).toContainText('Nom de l’événement');
  await expect(block).toContainText('Famille Evenement');
  await expect(block).toContainText('Catégorie');
  await expect(block).toContainText('Revient chaque année');
  await expect(block.getByTestId('setting-event-organisers')).toContainText(
    'Toi',
  );
  // The event renamed from here.
  await page.getByTestId('setting-event-name').click();
  await page.getByTestId('party-name-input').fill('Famille Evenement 2');
  await page.getByTestId('party-name-save').click();
  await expect(block).toContainText('Famille Evenement 2');
  // The organisers have their page.
  await block.getByTestId('setting-event-organisers').click();
  await expect(heading(page)).toHaveText('Organisateurs');
  await expect(page.getByTestId('organizers')).toContainText(CAMILLE);
});
