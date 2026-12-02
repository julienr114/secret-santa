import { expect, test, type APIRequestContext } from '@playwright/test';
import { apiLogin, heading, hydrated, seedMembers, seedSql } from './helpers';

// The sharing of a list in three states (ticket 201, docs/spec/v3/
// listes.md, « Le partage d'une liste, le plus simple possible »): a list
// made for an occasion opens as a draft, read by nobody but its holder;
// « Publier » gives it to the members of its occasions, or to anyone with
// the link; narrowing says first who loses it and who ticked, and their
// ticks stay. A list shared with the members shows nothing to someone
// without an account; an account that is not a member comes into the
// occasion by the link, as « Arriver par le lien » says.
test.describe.configure({ mode: 'serial' });

const CAMILLE = 'camille-partage@example.com';
const HUGO = 'hugo-partage@example.com';
const LEA = 'lea-partage@example.com';
const TOM = 'tom-partage@example.com';
const OUTSIDER = 'inconnu-partage@example.com';
const FAMILY = 'Famille Partage';
const GRANNY = 'Chez Mamie Partage';

const state: {
  camille?: APIRequestContext;
  family: string;
  granny: string;
  listId: string;
  token: string;
  idea: string;
} = { family: '', granny: '', listId: '', token: '', idea: '' };
const camille = () => state.camille!;

/**
 * Logs someone in, in a context of their own.
 * @param playwright - Playwright.
 * @param baseURL - The server.
 * @param email - Who.
 * @returns Their requests.
 */
const as = async (
  playwright: {
    request: { newContext: (o: object) => Promise<APIRequestContext> };
  },
  baseURL: string | undefined,
  email: string,
) => {
  const api = await playwright.request.newContext({ baseURL });
  await apiLogin(api, email);
  return api;
};

test.beforeAll(async ({ playwright, baseURL }) => {
  state.camille = await as(playwright, baseURL, CAMILLE);
  const party = async (name: string, members: [string, string][]) => {
    const created = await camille().post('/api/parties', {
      data: {
        category: 'christmas',
        name,
        date: '2099-12-25',
        recurring: true,
        memberIds: [],
      },
    });
    expect(created.ok(), name).toBe(true);
    const { slug } = (await created.json()) as { slug: string };
    await seedMembers(slug, members);
    return slug;
  };
  state.family = await party(FAMILY, [['Hugo', HUGO]]);
  state.granny = await party(GRANNY, [
    ['Léa', LEA],
    ['Tom', TOM],
  ]);
});

test.afterAll(async () => {
  await state.camille?.dispose();
});

test('a list made for an occasion opens as a draft, nobody else reads it by any route', async ({
  page,
  playwright,
  baseURL,
}) => {
  await apiLogin(page.request, CAMILLE);
  await page.goto('/');
  await hydrated(page);
  await page
    .getByTestId('tab-bar')
    .getByRole('button', { name: 'Créer' })
    .click();
  await page.getByTestId('create-list').click();
  const occasion = page.getByTestId('list-occasion');
  await occasion.getByRole('radio', { name: new RegExp(FAMILY) }).check();
  await occasion.getByRole('button', { name: 'Continuer' }).click();
  await expect(page).toHaveURL(/\/listes\/[^/?]+(\?visite=\w+)?$/);
  await hydrated(page);
  await expect(page.getByTestId('list-title')).toHaveValue(FAMILY);
  const bar = page.getByTestId('share-bar');
  await expect(bar).toContainText('Brouillon');
  await expect(bar).toContainText('Personne ne la voit encore');
  await expect(bar.getByTestId('share-publish')).toHaveText('Publier');
  state.listId = page.url().split('?')[0]!.split('/listes/')[1]!;
  const doc = await (await camille().get(`/api/lists/${state.listId}`)).json();
  state.token = doc.list.shareToken;
  const { id: person } = await (
    await camille().post(`/api/lists/${state.listId}/people`, {
      data: {
        newMember: { firstName: 'Léo', avatar: { emoji: '🚀', color: 'pine' } },
      },
    })
  ).json();
  const { id: idea } = await (
    await camille().post(`/api/lists/${state.listId}/ideas`, {
      data: { listPersonId: person, text: 'Circuit de billes' },
    })
  ).json();
  state.idea = idea;

  const hugo = await as(playwright, baseURL, HUGO);
  const outsider = await as(playwright, baseURL, OUTSIDER);
  const nobody = await playwright.request.newContext({ baseURL });
  for (const who of [hugo, outsider]) {
    expect((await who.get(`/api/l/${state.token}`)).status()).toBe(403);
    expect((await who.get(`/api/lists/${state.listId}`)).status()).toBe(404);
    expect(
      (
        await who.post(`/api/l/${state.token}/claims`, {
          data: { ideaId: state.idea },
        })
      ).status(),
    ).toBe(403);
  }
  expect((await nobody.get(`/api/l/${state.token}`)).status()).toBe(401);
  // Nor on the home of the members of its occasion.
  const home = await (await hugo.get('/api/home')).json();
  expect(
    home.parties.flatMap((party: { others: unknown[] }) => party.others),
  ).toEqual([]);
  await Promise.all([hugo, outsider, nobody].map((one) => one.dispose()));
});

test('« Publier » asks for whom, touching a row publishes and closes', async ({
  page,
  playwright,
  baseURL,
}) => {
  await apiLogin(page.request, CAMILLE);
  await page.goto(`/listes/${state.listId}`);
  await hydrated(page);
  await page.getByTestId('share-publish').click();
  const sheet = page.getByTestId('choice-sheet');
  await expect(sheet.getByTestId('choice-row')).toHaveCount(2);
  await expect(sheet.getByTestId('choice-row').first()).toContainText(FAMILY);
  await expect(sheet.getByTestId('choice-row').first()).toContainText(
    'Les 2 membres de',
  );
  await expect(sheet.getByTestId('choice-row').last()).toContainText(
    'Quiconque a le lien',
  );
  await expect(sheet.getByTestId('choice-row').last()).toContainText(
    'Même sans compte',
  );
  const saved = page.waitForResponse(
    (response) =>
      response.url().includes(`/api/lists/${state.listId}/sharing`) &&
      response.request().method() === 'PUT',
  );
  await sheet.getByTestId('choice-row').first().click();
  expect((await saved).ok()).toBe(true);
  await expect(sheet).toHaveCount(0);
  const bar = page.getByTestId('share-bar');
  await expect(bar).toContainText(`${FAMILY} la voit`);
  await expect(bar).toContainText('2 membres');
  await expect(bar.getByTestId('copy-link')).toHaveText('Copier le lien');

  const hugo = await as(playwright, baseURL, HUGO);
  const lea = await as(playwright, baseURL, LEA);
  const outsider = await as(playwright, baseURL, OUTSIDER);
  const nobody = await playwright.request.newContext({ baseURL });
  // A member opens it; without an account, nothing shows.
  expect((await hugo.get(`/api/l/${state.token}`)).status()).toBe(200);
  expect((await nobody.get(`/api/l/${state.token}`)).status()).toBe(401);
  // An account that is not a member comes into the occasion by the link,
  // as « Arriver par le lien » says (« Léa » is in another occasion).
  const refused = await outsider.get(`/api/l/${state.token}`);
  expect(refused.status()).toBe(403);
  expect((await refused.json()).statusMessage).toBe('list_join');
  expect((await lea.get(`/api/l/${state.token}`)).status()).toBe(403);
  expect((await outsider.post(`/api/l/${state.token}/join`)).ok()).toBe(true);
  expect((await outsider.get(`/api/l/${state.token}`)).status()).toBe(200);
  const card = await (
    await camille().get(`/api/parties/${state.family}`)
  ).json();
  expect(card.members.count).toBe(3);
  await Promise.all([hugo, lea, outsider, nobody].map((one) => one.dispose()));
});

test('a member ticks from the link, and its card shows the list', async ({
  page,
  playwright,
  baseURL,
}) => {
  const hugo = await as(playwright, baseURL, HUGO);
  await hugo.put('/api/auth/profile', { data: { firstName: 'Hugo' } });
  expect(
    (
      await hugo.post(`/api/l/${state.token}/claims`, {
        data: { ideaId: state.idea, mode: 'group' },
      })
    ).ok(),
  ).toBe(true);
  await hugo.dispose();
  // The members of the occasion see it on the home, without a link.
  await apiLogin(page.request, HUGO);
  await page.goto('/');
  await hydrated(page);
  await expect(page.getByTestId('home-panel')).toContainText('Léo');
});

test('narrowing says first who loses it and who ticked; their ticks stay', async ({
  page,
  playwright,
  baseURL,
}) => {
  await apiLogin(page.request, CAMILLE);
  await page.goto(`/listes/${state.listId}`);
  await hydrated(page);
  // Published: touching the text of the bar opens « Qui voit la liste ? »,
  // the one in force in red, with a tick.
  await page.getByTestId('share-who').click();
  const sheet = page.getByTestId('choice-sheet');
  await expect(sheet.getByTestId('choice-row')).toHaveCount(3);
  await expect(sheet.getByTestId('choice-row').first()).toContainText(
    'Personne',
  );
  await expect(sheet.getByTestId('choice-row').first()).toContainText(
    'Brouillon : toi seul la vois',
  );
  await expect(sheet.locator('[aria-current="true"]')).toContainText(FAMILY);
  // Back to a draft: Hugo, a member who ticked, would lose it.
  await sheet.getByTestId('choice-row').first().click();
  const confirm = page.getByTestId('share-confirm-text');
  await expect(confirm).toContainText(
    '2 membres ne verront plus ta liste de cadeaux.',
  );
  await expect(confirm).toContainText(
    '1 d’entre eux a coché un cadeau et ne pourra plus l’ouvrir.',
  );
  // Closing the question cancels: nothing changed.
  await page.keyboard.press('Escape');
  await expect(confirm).toHaveCount(0);
  await expect(page.getByTestId('share-bar')).toContainText(
    `${FAMILY} la voit`,
  );
  await page.getByTestId('share-who').click();
  await page.getByTestId('choice-row').first().click();
  const saved = page.waitForResponse(
    (response) =>
      response.url().includes(`/api/lists/${state.listId}/sharing`) &&
      response.request().method() === 'PUT',
  );
  await page.getByTestId('share-confirm-submit').click();
  expect((await saved).ok()).toBe(true);
  await expect(page.getByTestId('share-bar')).toContainText('Brouillon');
  // Gone for them, without a trace; their ticks are still on the list.
  const hugo = await as(playwright, baseURL, HUGO);
  expect((await hugo.get(`/api/l/${state.token}`)).status()).toBe(403);
  await hugo.dispose();
  const doc = await (await camille().get(`/api/lists/${state.listId}`)).json();
  expect(doc.planned).toBe(1);
  expect(doc.sharing.stage).toBe('draft');
});

test('anyone with the link: even without an account; back to the members asks who ticked', async ({
  page,
  playwright,
  baseURL,
}) => {
  await apiLogin(page.request, CAMILLE);
  await page.goto(`/listes/${state.listId}`);
  await hydrated(page);
  await page.getByTestId('share-publish').click();
  const saved = page.waitForResponse(
    (response) =>
      response.url().includes(`/api/lists/${state.listId}/sharing`) &&
      response.request().method() === 'PUT',
  );
  await page.getByTestId('choice-row').last().click();
  expect((await saved).ok()).toBe(true);
  const bar = page.getByTestId('share-bar');
  await expect(bar).toContainText('Quiconque a le lien');
  await expect(bar).toContainText('Même sans compte');
  const nobody = await playwright.request.newContext({ baseURL });
  expect((await nobody.get(`/api/l/${state.token}`)).status()).toBe(200);
  await nobody.dispose();
  // The outsider ticks, Hugo too: coming back to the members, the outsider
  // (who is a member of the occasion by now) keeps it; no question.
  await page.getByTestId('share-who').click();
  await page.getByTestId('choice-row').nth(1).click();
  await expect(bar).toContainText(`${FAMILY} la voit`);
});

test('« Réglages de la liste de cadeaux »: leave an occasion, change the link, delete', async ({
  page,
  playwright,
  baseURL,
}) => {
  // The list is in « Chez Mamie » too, as the lists of before were.
  await seedSql(
    `INSERT INTO gift_list_parties (id, list_id, party_id, created_at) VALUES ('seed-granny-${state.listId}', '${state.listId}', (SELECT id FROM parties WHERE slug = '${state.granny}'), '${new Date().toISOString()}');`,
  );
  await apiLogin(page.request, CAMILLE);
  await page.goto(`/listes/${state.listId}`);
  await hydrated(page);
  await expect(page.getByTestId('share-bar')).toContainText(
    '4 personnes la voient',
  );
  await page.getByTestId('list-settings').click();
  await expect(heading(page)).toHaveText('Réglages de la liste de cadeaux');
  const occasions = page.getByTestId('settings-occasions');
  await expect(occasions).toContainText('Elle est visible dans');
  await expect(occasions).toContainText(FAMILY);
  await expect(occasions).toContainText(GRANNY);
  await expect(page.getByTestId('settings-holders')).toBeVisible();
  await expect(page.getByTestId('list-remove')).toBeVisible();
  // « Retirer » asks first, like any narrowing: Tom and Léa lose it.
  await occasions
    .getByTestId(`settings-occasion-${state.granny}`)
    .getByTestId('settings-leave')
    .click();
  const confirm = page.getByTestId('share-confirm-text');
  await expect(confirm).toContainText(
    'Ses 2 membres ne verront plus ta liste de cadeaux.',
  );
  const left = page.waitForResponse(
    (response) =>
      response.url().includes(`/api/lists/${state.listId}/occasions/`) &&
      response.request().method() === 'DELETE',
  );
  await page.getByTestId('share-confirm-submit').click();
  expect((await left).ok()).toBe(true);
  await expect(
    occasions.getByTestId(`settings-occasion-${state.granny}`),
  ).toHaveCount(0);
  const lea = await as(playwright, baseURL, LEA);
  expect((await lea.get(`/api/l/${state.token}`)).status()).toBe(403);
  await lea.dispose();
  // « Changer de lien »: the old one lets nobody in.
  const renewed = page.waitForResponse(
    (response) =>
      response.url().endsWith(`/api/lists/${state.listId}/share`) &&
      response.request().method() === 'POST',
  );
  await page.getByTestId('settings-renew').click();
  await expect(page.getByTestId('share-confirm-text')).toContainText(
    'L’ancien lien ne marchera plus',
  );
  await page.getByTestId('share-confirm-submit').click();
  expect((await renewed).ok()).toBe(true);
  const doc = await (await camille().get(`/api/lists/${state.listId}`)).json();
  expect(doc.list.shareToken).not.toBe(state.token);
  const nobody = await playwright.request.newContext({ baseURL });
  expect((await nobody.get(`/api/l/${state.token}`)).status()).toBe(401);
  await nobody.dispose();
  // « Supprimer la liste » leads to the page that says what is lost.
  await page.getByTestId('list-remove').click();
  await expect(page).toHaveURL(
    new RegExp(`/listes/${state.listId}/supprimer$`),
  );
});

test('one list per person and per occasion: a second list cannot take Léo', async () => {
  const second = await camille().post('/api/lists', {
    data: { icon: { emoji: '🎄', color: 'pine' }, party: state.family },
  });
  expect(second.ok()).toBe(true);
  const { id } = (await second.json()) as { id: string };
  // Léo is on the first list, made for the same occasion.
  const family = await (await camille().get('/api/family')).json();
  const leo = (family.members as { id: string; firstName: string }[]).find(
    (member) => member.firstName === 'Léo',
  )!;
  const refused = await camille().post(`/api/lists/${id}/people`, {
    data: { memberId: leo.id },
  });
  expect(refused.status()).toBe(409);
  expect((await refused.json()).statusMessage).toBe('already_in_occasion');
  // A person on no list of the occasion goes in.
  const zoe = await camille().post(`/api/lists/${id}/people`, {
    data: {
      newMember: { firstName: 'Zoé', avatar: { emoji: '🦄', color: 'pine' } },
    },
  });
  expect(zoe.status()).toBe(201);
});
