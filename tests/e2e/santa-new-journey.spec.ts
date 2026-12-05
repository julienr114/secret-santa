import { expect, test } from '@playwright/test';
import { apiLogin, heading, hydrated } from './helpers';

// The new journey of a Secret Santa (ticket 243): « Créer » in one page,
// the event made with it, then « Inviter », then the follow-up.
test.describe.configure({ mode: 'serial' });

const CAMILLE = 'camille-parcours@example.com';
const YEAR = new Date().getFullYear() + 1;

test('« Créer » makes the event and the Secret Santa together, then « Inviter » opens', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await apiLogin(page.request, CAMILLE);
  await page.goto('/secret-santa/nouveau');
  await hydrated(page);
  await expect(heading(page)).toHaveText('Nouveau Secret Santa');
  // The stepper at « Créer », the six tiles, Noël chosen.
  await expect(page.locator('[aria-current="step"]')).toContainText('Créer');
  await expect(page.getByRole('radio')).toHaveCount(6);
  await expect(page.getByTestId('category-christmas')).toHaveAttribute(
    'aria-checked',
    'true',
  );
  const name = page.getByTestId('new-secret-santa-nom').getByRole('textbox');
  await expect(name).toHaveValue(/^Noël \d{4}$/);
  // Another tile refills the name.
  await page.getByTestId('category-wedding').click();
  await expect(name).toHaveValue(/^Mariage \d{4}$/);
  await page.getByTestId('category-christmas').click();
  await expect(name).toHaveValue(/^Noël \d{4}$/);
  await name.fill('Parcours Neuf');
  await name.press('Enter');
  await expect(
    page.getByText('Le jeu, les exclusions et le reste se règlent ensuite.'),
  ).toBeVisible();
  // « Continuer » stays in reach on a small phone.
  await expect(page.getByTestId('new-secret-santa-submit')).toBeInViewport();
  await page.getByTestId('new-secret-santa-submit').click();

  // « Inviter »: the stepper, the message with the link, the two ways to add.
  await expect(page).toHaveURL(/\/admin\/[^/]+\/editions\/[^/]+\/inviter$/);
  await expect(heading(page)).toHaveText('Invite les participants');
  await expect(page.locator('[aria-current="step"]')).toContainText('Inviter');
  await expect(page.getByTestId('invite-message')).toContainText('/rejoindre/');
  await expect(page.getByTestId('invite-add')).toContainText(
    'Ajouter des participants',
  );
  // No other event of mine to take people from.
  await expect(page.getByTestId('invite-take')).toHaveCount(0);
  await expect(page.getByTestId('invite-settings')).toContainText(
    'Réglages du lien',
  );
  await page.getByTestId('invite-continue').click();
  // The follow-up, with the stepper at « Inviter ».
  await expect(page).toHaveURL(/\/admin\/[^/]+\/editions\/[^/]+$/);
  await expect(page.locator('[aria-current="step"]')).toContainText('Inviter');
  await expect(heading(page)).toHaveText('Parcours Neuf');
});

test('« Inviter » offers to take the people of another event of mine', async ({
  page,
}) => {
  await apiLogin(page.request, CAMILLE);
  const created = await page.request.post('/api/parties', {
    data: {
      category: 'birthday',
      name: 'Autre Fête Parcours',
      date: `${YEAR}-06-01`,
      recurring: false,
    },
  });
  expect(created.ok()).toBe(true);
  await page.goto('/secret-santa/nouveau');
  await hydrated(page);
  await page.getByTestId('new-secret-santa-submit').click();
  await expect(page).toHaveURL(/\/inviter$/);
  const take = page.getByTestId('invite-take');
  await expect(take).toContainText('Reprendre ceux d’un autre événement');
  await expect(take).toContainText('Autre Fête Parcours');
});
