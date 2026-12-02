import { expect, test } from '@playwright/test';
import { apiLogin, hydrated, heading } from './helpers';

// « Brancher ton IA » and its tools (ticket 183, BrancherIA,
// BrancherIAOutils) and `/llms.txt`: public, readable without an account,
// in three languages. The test configuration gives the contact address.
test('the page of the AI opens without an account: the address to copy, and the two ways in', async ({
  page,
  request,
}) => {
  // What a search engine reads: the version without an account.
  const html = await (await request.get('/ia')).text();
  expect(html).toContain('Il te faut un compte');
  expect(html).not.toContain('IA branchées');
  const response = await page.goto('/ia');
  expect(response?.status()).toBe(200);
  await hydrated(page);
  await expect(heading(page)).toHaveText('Brancher ton IA');
  await expect(page.getByTestId('ia-url')).toHaveText(/\/mcp$/);
  await expect(
    page.getByText('Ajoute-la comme connecteur dans ton IA.'),
  ).toBeVisible();
  await page.getByTestId('ia-copy').click();
  await expect(page.getByText('Adresse copiée').first()).toBeVisible();
  // The lines « Protocole » and « Connexion » are in the documentation.
  await expect(page.getByText('Protocole')).toHaveCount(0);
  await expect(page.getByText('OAuth')).toHaveCount(0);
  // No account: the two ways in, which come back here once logged in.
  await expect(page.getByTestId('ia-account')).toContainText(
    'Il te faut un compte. Ton IA passe par lui, avec ta permission.',
  );
  await expect(page.getByTestId('ia-create')).toHaveAttribute(
    'href',
    '/login?mode=signup&next=/ia',
  );
  await expect(page.getByTestId('ia-login')).toHaveAttribute(
    'href',
    '/login?next=/ia',
  );
  await expect(page.getByTestId('ia-plugged')).toHaveCount(0);
  // The language is still chosen from the top of the page.
  await expect(
    page.getByRole('button', { name: 'Changer de langue' }),
  ).toBeVisible();
  // Examples of requests, in bubbles, and the questions asked most.
  const examples = page.getByTestId('ia-examples');
  await expect(examples).toContainText(
    'Ajoute un vélo 16 pouces à la liste de cadeaux de Léo.',
  );
  await expect(examples).toContainText(
    'Organise le Secret Santa de Noël, budget 30 €.',
  );
  // The bubbles are messages sent: on the right, dark violet, white text.
  const bubble = examples.locator('span').first();
  await expect(bubble).toHaveCSS('background-color', 'rgb(95, 55, 166)');
  await expect(bubble).toHaveCSS('color', 'rgb(255, 255, 255)');
  await expect(bubble).toHaveCSS('align-self', 'flow-end');
  await expect(bubble).toHaveCSS('border-bottom-right-radius', '6px');
  const faq = page.getByTestId('ia-faq');
  // The first question names the AIs it works with.
  await expect(faq.locator('span').first()).toHaveText('Avec quelles IA ?');
  await expect(faq).toContainText('Le Chat de Mistral');
  await expect(faq).toContainText('Elle saura à qui j’offre ?');
  await expect(faq).toContainText('Non, jamais. Même pour ton propre tirage.');
  await expect(faq).toContainText('Je peux la débrancher ?');
  // What was said here before is gone.
  for (const gone of [
    'Ce qu’elle peut faire',
    'Ce qu’elle ne pourra jamais faire',
    'Tes données',
  ]) {
    await expect(page.getByText(gone, { exact: true })).toHaveCount(0);
  }
  // The contact address is in the configuration: the question shows.
  await expect(
    page.getByTestId('ia-contact').getByRole('link'),
  ).toHaveAttribute('href', /^mailto:contact@/);
  await expect(page.getByTestId('public-nav')).toBeVisible();
  await expect(page.getByTestId('ia-tools-link')).toContainText(
    'Documentation technique',
  );
  await page.getByTestId('ia-tools-link').click();
  await expect(page).toHaveURL(/\/ia\/outils$/);
});

test('logged in, the page of the AI shows the AIs plugged in, or none, and the way to « Mes IA »', async ({
  page,
  playwright,
  baseURL,
}) => {
  await apiLogin(page.request, 'ia-viewer@example.com');
  await page.goto('/ia');
  await hydrated(page);
  await expect(heading(page)).toHaveText('Brancher ton IA');
  await expect(page.getByTestId('ia-account')).toHaveCount(0);
  const plugged = page.getByTestId('ia-plugged');
  await expect(plugged).toContainText('IA branchées');
  await expect(page.getByTestId('ia-plugged-none')).toHaveText(
    'Aucune IA branchée pour l’instant.',
  );
  await expect(page.getByTestId('ia-manage')).toHaveAttribute(
    'href',
    '/compte/assistants',
  );
  // The top of the page shows the account, as everywhere else.
  await expect(page.getByRole('button', { name: 'Mon compte' })).toBeVisible();
  // The address, the examples and the questions are the same.
  await expect(page.getByTestId('ia-url')).toHaveText(/\/mcp$/);
  await expect(page.getByTestId('ia-faq')).toBeVisible();

  // An AI plugged in (by a key, which the super-admin alone may paste).
  const api = await playwright.request.newContext({ baseURL });
  await apiLogin(api, 'super-ia@example.com');
  const plug = await api.post('/api/assistants', {
    data: { name: 'Mon IA', write: true, claim: false, organize: false },
  });
  expect(plug.ok()).toBe(true);
  await page.context().clearCookies();
  await apiLogin(page.request, 'super-ia@example.com');
  await page.goto('/ia');
  await hydrated(page);
  const one = page.getByTestId('ia-plugged-one');
  await expect(one).toHaveCount(1);
  await expect(one).toContainText('Mon IA');
  await expect(one).toContainText('Lire, modifier · branchée le');
  await expect(page.getByTestId('ia-plugged-none')).toHaveCount(0);
  await api.dispose();
});

test('a login that started on the page of the AI comes back to it', async ({
  page,
}) => {
  await apiLogin(page.request, 'ia-back@example.com');
  await page.goto('/login?next=/ia');
  await expect(page).toHaveURL(/\/ia$/);
  // Any page of the app is a way back (ticket 197), the documentation too.
  await page.goto('/login?next=/ia/outils');
  await expect(page).toHaveURL(/\/ia\/outils$/);
  // Never the login itself.
  await page.goto('/login?next=/login');
  await expect(page).toHaveURL(/^[^?]*\/$/);
});

test('the page of the tools lists the 18, by permission', async ({ page }) => {
  const response = await page.goto('/ia/outils');
  expect(response?.status()).toBe(200);
  await expect(heading(page)).toHaveText('Le serveur MCP');
  await expect(page.getByTestId('ia-eyebrow')).toHaveText(
    'Documentation technique',
  );
  // What the page of the AI no longer says is here: protocol and connection.
  const context = page.getByTestId('ia-context');
  await expect(context).toContainText('Protocole');
  await expect(context).toContainText('MCP, transport HTTP');
  await expect(context).toContainText('OAuth');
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
  // The words: a gift list is a draft, for the members or open by its link; an
  // occasion is `event` in the tools.
  const words = page.getByTestId('ia-words');
  await expect(words).toContainText('Liste de cadeaux');
  await expect(words).toContainText('Occasion');
  await expect(words).toContainText('event dans les outils');
});

test('the pages are in three languages, the names of the tools never translate', async ({
  page,
  context,
  baseURL,
}) => {
  for (const [locale, title, example] of [
    ['en', 'The MCP server', 'Add a balance bike for Zoé'],
    ['de', 'Der MCP-Server', 'Füge ein Laufrad für Zoé hinzu'],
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
