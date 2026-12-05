import { expect, test } from '@playwright/test';
import { apiLogin, hydrated, openListSettings } from './helpers';

// Une liste d'une seule personne, côté créateur (ticket 221,
// V3ListeSeule, V3ListeReglages): je suis le titre, « le 25 décembre »
// dessous ; pas de haut de liste à part. Le nom, l'icône et la date se
// changent dans les réglages, qu'ouvre le menu « ⋯ » ; « Renommer » ouvre le nom.
test('alone on my list, I am the title; its name, icon and date are in the settings', async ({
  page,
}) => {
  await apiLogin(page.request, 'own-solo@example.com', 'Camille');
  const { id } = await (
    await page.request.post('/api/lists', {
      data: {
        icon: { emoji: '🎄', color: 'pine' },
        withMe: true,
        eventDate: '2026-12-25',
      },
    })
  ).json();
  await page.goto(`/listes/${id}`);
  await hydrated(page);
  // One head only: me, my name once, the day under it; no name of the list,
  // no wheel.
  await expect(page.getByTestId('list-person')).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'Camille' })).toHaveCount(1);
  await expect(page.getByTestId('person-head-line')).toHaveText(
    'Le 25 décembre',
  );
  await expect(page.getByTestId('list-title')).toHaveCount(0);
  await expect(page.getByTestId('list-settings')).toHaveCount(0);

  // The settings, by the « ⋯ » of my name, start with the three rows.
  await openListSettings(page);
  await expect(page.getByTestId('settings-name')).toContainText('Camille');
  await expect(page.getByTestId('settings-date')).toContainText('25 décembre');
  await expect(page.getByTestId('settings-icon')).toBeVisible();
  await page.getByTestId('settings-name').click();
  await page.getByTestId('settings-name-field').fill('Mes envies');
  await page.getByTestId('settings-name-save').click();
  await expect(page.getByTestId('settings-name')).toContainText('Mes envies');
  expect(
    (await (await page.request.get(`/api/lists/${id}`)).json()).list.title,
  ).toBe('Mes envies');
  // The date opens its page.
  await page.getByTestId('settings-date').click();
  await expect(page).toHaveURL(new RegExp(`/listes/${id}/date$`));

  // Someone added: the head of a list comes back, and « Renommer » opens
  // the name in the settings.
  await page.goto(`/listes/${id}`);
  await hydrated(page);
  await page.getByRole('button', { name: 'Quelqu’un d’autre' }).click();
  await page.getByLabel('Prénom').fill('Léo');
  await page.getByRole('button', { name: 'Ajouter' }).click();
  await expect(page.getByTestId('list-title')).toBeVisible();
  await expect(page.getByTestId('person-head-line')).toHaveCount(0);
  await page.goto(`/listes/${id}/reglages?nom=1`);
  await expect(page.getByTestId('settings-name-field')).toHaveValue(
    'Mes envies',
  );
});
