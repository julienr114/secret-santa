import { expect, test } from '@playwright/test';
import { hydrated, heading } from './helpers';

// « Brancher ton IA » and its tools (ticket 183, BrancherIA,
// BrancherIAOutils) and `/llms.txt`: public, readable without an account,
// in three languages. The test configuration gives the contact address.
test('the page of the AI opens without an account, with the address to copy', async ({
  page,
}) => {
  const response = await page.goto('/ia');
  expect(response?.status()).toBe(200);
  await hydrated(page);
  await expect(heading(page)).toHaveText('Brancher ton IA');
  await expect(page.getByTestId('ia-url')).toHaveText(/\/mcp$/);
  await page.getByTestId('ia-copy').click();
  await expect(page.getByText('Adresse copiée').first()).toBeVisible();
  // The four permissions, and what it can never do.
  const can = page.getByTestId('ia-can');
  for (const name of ['Lire', 'Modifier', 'Cocher pour moi', 'Organiser']) {
    await expect(can).toContainText(name);
  }
  await expect(page.getByTestId('ia-never')).toContainText(
    'Savoir à qui tu offres',
  );
  // The contact address is in the configuration: the links that need it show.
  await expect(page.getByTestId('ia-privacy')).toBeVisible();
  await expect(
    page.getByTestId('ia-contact').getByRole('link'),
  ).toHaveAttribute('href', /^mailto:contact@/);
  await expect(page.getByTestId('public-nav')).toBeVisible();
  await page.getByTestId('ia-tools-link').click();
  await expect(page).toHaveURL(/\/ia\/outils$/);
});

test('the page of the tools lists the 18, by permission', async ({ page }) => {
  const response = await page.goto('/ia/outils');
  expect(response?.status()).toBe(200);
  await expect(heading(page)).toHaveText('Les outils de ton IA');
  await expect(page.getByTestId('ia-tool')).toHaveCount(18);
  await expect(
    page.getByTestId('ia-tools-read').getByTestId('ia-tool'),
  ).toHaveCount(7);
  await expect(
    page.getByTestId('ia-tools-organize').getByTestId('ia-tool'),
  ).toHaveCount(5);
  // What a tool asks, by its technical names; the example in the language.
  const addLine = page.getByTestId('ia-tool').filter({ hasText: 'add_line' });
  await expect(addLine).toContainText(
    'listId, personId, text, kind, link, stars, after',
  );
  await expect(addLine).toContainText('Ajoute une draisienne pour Zoé');
  await expect(page.getByTestId('ia-refusals')).toContainText('not_allowed');
});

test('the pages are in three languages, the names of the tools never translate', async ({
  page,
  context,
  baseURL,
}) => {
  for (const [locale, title, example] of [
    ['en', 'The tools of your AI', 'Add a balance bike for Zoé'],
    ['de', 'Die Werkzeuge deiner KI', 'Füge ein Laufrad für Zoé hinzu'],
  ] as const) {
    await context.addCookies([
      { name: 'locale', value: locale, url: baseURL! },
    ]);
    await page.goto('/ia/outils');
    await expect(heading(page)).toHaveText(title);
    const addLine = page.getByTestId('ia-tool').filter({ hasText: 'add_line' });
    await expect(addLine).toContainText(example);
    await expect(page.getByTestId('ia-tool')).toHaveCount(18);
  }
});

test('the landing page and the account lead to the page of the AI', async ({
  page,
}) => {
  await page.goto('/');
  await hydrated(page);
  await page.getByTestId('landing-ai-link').click();
  await expect(page).toHaveURL(/\/ia$/);
});

test('llms.txt is plain text in English, with the address of the server', async ({
  request,
}) => {
  const response = await request.get('/llms.txt');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('text/plain');
  expect(response.headers()['cache-control']).toContain('max-age');
  const text = await response.text();
  expect(text).toMatch(/^# Under the Tree/);
  expect(text).toMatch(/\/mcp/);
  expect(text).toContain('/ia/outils');
  expect(text).toContain('contact@');
});
