import {
  expect,
  test,
  type APIRequestContext,
  type Page,
} from '@playwright/test';
import { apiLogin, hydrated, seedMembers, seedSql } from './helpers';

// « Devine qui » : donner envie de jouer, et rappeler (README 22.17,
// Correction 15). Last year's figure to beat, the surprise, « Je passe mon
// tour », the card under the result, the count, the settings and the
// message to the group. The test server sends no email.
test.describe.configure({ mode: 'serial' });

const SUPER = 'super-nudges@example.com';
const SLUG = 'famille-relance';
const ADMIN = `/api/admin/${SLUG}`;
const NAMES = ['Ada', 'Ben', 'Cy', 'Dee', 'Eli'];
const DAY = 86_400_000;
const state: {
  admin?: APIRequestContext;
  base: string;
  editionId: string;
  tokens: Record<string, string>;
  ids: Record<string, string>;
} = { base: '', editionId: '', tokens: {}, ids: {} };
const admin = () => state.admin!;
const ok = async (response: Awaited<ReturnType<APIRequestContext['get']>>) => {
  expect(response.ok(), `${response.url()}: ${response.status()}`).toBe(true);
  return response.json();
};
const open = async (page: Page, path: string) => {
  await page.goto(path);
  await hydrated(page);
};
/** Creates an edition with everyone, and reads their links. */
const newEdition = async (label: string, year: number) => {
  const { edition } = await ok(
    await admin().post(`${ADMIN}/editions`, {
      data: { label, year, eventDate: '2099-12-24' },
    }),
  );
  const base = `${ADMIN}/editions/${edition.id}`;
  const { participants } = await ok(await admin().get(base));
  const { messages } = await ok(
    await admin().get(`${base}/messages?type=invitation`),
  );
  const tokens: Record<string, string> = Object.fromEntries(
    participants.map((p: { firstName: string; participationId: string }) => [
      p.firstName,
      new URL(messages[p.participationId].link).pathname.split('/p/')[1]!,
    ]),
  );
  return { base, id: edition.id as string, tokens };
};
const game = (mode: 'santa' | 'all') => ({
  mode,
  endsAt: new Date(Date.now() + 30 * DAY).toISOString(),
  timeZone: 'Europe/Paris',
});

test.beforeAll(async ({ playwright, baseURL }) => {
  state.admin = await playwright.request.newContext({ baseURL });
  await apiLogin(admin(), SUPER);
  await ok(
    await admin().post('/api/admin/groups', {
      data: { name: 'Famille Relance' },
    }),
  );
  // Members of before ticket 117: they are in every Secret Santa below.
  Object.assign(state.ids, await seedMembers(SLUG, NAMES));
  // Last year: the game, two players, Ada found her Santa.
  // Made this year, then moved to last year: nothing is made in a year
  // over (ticket 108).
  const last = await newEdition('Noël 2025', 2026);
  await ok(await admin().post(`${last.base}/draw`));
  await ok(await admin().put(`${last.base}/guess`, { data: game('santa') }));
  // Everyone finds out whom they give to; then each names a Santa.
  const receiverOf: Record<string, string> = {};
  for (const name of NAMES) {
    const { receiver } = await ok(
      await admin().post(`/api/p/${last.tokens[name]}/reveal`),
    );
    receiverOf[name] = receiver.name;
  }
  const santa = (name: string) => NAMES.find((g) => receiverOf[g] === name)!;
  const wrong = (name: string) =>
    NAMES.find((g) => g !== name && g !== santa(name))!;
  await ok(
    await admin().put(`/api/p/${last.tokens.Ada}/guess`, {
      data: { recipientId: state.ids.Ada, giverId: state.ids[santa('Ada')] },
    }),
  );
  await ok(
    await admin().put(`/api/p/${last.tokens.Ben}/guess`, {
      data: { recipientId: state.ids.Ben, giverId: state.ids[wrong('Ben')] },
    }),
  );
  await ok(
    await admin().post(`${last.base}/reveal`, { data: { early: true } }),
  );
  await ok(await admin().post(`${last.base}/close`));
  await seedSql(`
INSERT INTO party_years (id, party_id, year, date, created_at)
  SELECT 'y-relance-2025', party_id, 2025, '2025-12-25', created_at
  FROM secret_santas WHERE id = '${last.id}';
UPDATE secret_santas SET year_id = 'y-relance-2025' WHERE id = '${last.id}';
`);

  // This year: the game is carried over.
  const now = await newEdition('Noël 2026', 2026);
  state.base = now.base;
  state.editionId = now.id;
  state.tokens = now.tokens;
  await ok(await admin().post(`${now.base}/draw`));
  await ok(await admin().put(`${now.base}/guess`, { data: game('santa') }));
});

test.afterAll(async () => {
  await state.admin?.dispose();
});

test('the game page: the surprise, and last year’s figure to beat', async ({
  page,
}) => {
  await open(page, `/p/${state.tokens.Cy}/devine`);
  await expect(page.getByTestId('game-surprise')).toContainText(
    'Une surprise attend tout le monde le jour J.',
  );
  await expect(page.getByTestId('game-challenge')).toHaveText(
    'L’an dernier, 1 personne sur 2 avait deviné son Père Noël. À battre.',
  );
  // Nothing names a prize before the party.
  await expect(page.locator('body')).not.toContainText(/détective|caché/i);

  // Outside a Christmas event, « Père Noël » is said nowhere, the game
  // included (docs/spec/v3/vocabulaire.md, ticket 102).
  await ok(
    await admin().patch(`/api/parties/${SLUG}`, {
      data: { category: 'other' },
    }),
  );
  try {
    await open(page, `/p/${state.tokens.Cy}/devine`);
    await expect(page.getByTestId('game-challenge')).toHaveText(
      'L’an dernier, 1 personne sur 2 avait deviné qui lui offrait. À battre.',
    );
    await expect(page.locator('body')).not.toContainText(/Père Noël/);
    await open(page, `/p/${state.tokens.Cy}`);
    await expect(page.locator('body')).not.toContainText(/Père Noël/);
  } finally {
    await ok(
      await admin().patch(`/api/parties/${SLUG}`, {
        data: { category: 'christmas' },
      }),
    );
  }
});

test('the half tile of the game, then « Je passe mon tour »', async ({
  page,
}) => {
  // Two have played: the count shows.
  for (const name of ['Ada', 'Ben']) {
    await page.request.put(`/api/p/${state.tokens[name]}/guess`, {
      data: {
        recipientId: state.ids[name],
        giverId: state.ids[name === 'Ada' ? 'Ben' : 'Ada'],
      },
    });
  }
  // « Qui m'offre ? » is a half tile of « Pour moi » (ticket 212): the count
  // shows from two players; passing the turn is on the game page.
  await apiLogin(page.request, 'dee-nudges@example.com');
  await open(page, `/p/${state.tokens.Dee}`);
  await expect(page.getByTestId('game-tile')).toContainText('2 sur 5 ont joué');
  await open(page, `/p/${state.tokens.Dee}/devine`);
  await page.getByTestId('game-skip').click();
  await page.getByTestId('game-skip-confirm').click();
  await expect(page.getByTestId('game-skipped')).toBeVisible();
  // Out of the counts and of those to remind.
  const { guess, participants } = await ok(await admin().get(state.base));
  expect(guess).toMatchObject({ players: 2, total: 4, left: 2 });
  expect(
    participants.find((p: { firstName: string }) => p.firstName === 'Dee')
      .skipped,
  ).toBe(true);
  // The tile says it; the game page offers to come back.
  await open(page, `/p/${state.tokens.Dee}`);
  await expect(page.getByTestId('game-tile')).toContainText(
    'Tu passes ton tour',
  );
  await open(page, `/p/${state.tokens.Dee}/devine`);
  await expect(page.getByTestId('game-skipped')).toContainText(
    'Tu passes ton tour',
  );
  await page.getByTestId('game-unskip').click();
  await expect(page.getByTestId('santa-guess')).toBeVisible();
});

test('from the reminder, « Je passe mon tour » is confirmed', async ({
  page,
}) => {
  await open(page, `/p/${state.tokens.Eli}/devine?passer=1`);
  await page.getByTestId('game-skip-confirm').click();
  await expect(page.getByTestId('game-skipped')).toBeVisible();
  // One who played cannot pass their turn.
  const refused = await page.request.post(
    `/api/p/${state.tokens.Ada}/guess/skip`,
    { data: { skip: true } },
  );
  expect(refused.status()).toBe(409);
});

test('the organiser: the settings, and the message to the group', async ({
  page,
}) => {
  await apiLogin(page.request, SUPER);
  await open(page, `/admin/${SLUG}/editions/${state.editionId}/reglages`);
  const switches = page.getByTestId('guess-switches');
  // The row may be tapped before the page settles: tap again until the
  // setting is open.
  await expect(async () => {
    if (!(await switches.isVisible())) {
      await page.getByTestId('setting-guess').click();
    }
    await expect(switches.getByRole('switch')).toHaveCount(1, {
      timeout: 1000,
    });
  }).toPass();
  await switches.getByRole('switch', { name: 'Rappel automatique' }).click();
  await page.getByRole('button', { name: 'Valider' }).click();
  await expect(page.getByTestId('guess-switches')).toHaveCount(0);
  const { guess } = await ok(await admin().get(state.base));
  expect(guess.autoReminder).toBe(false);

  // « Rappeler le jeu »: a page with a switch (Correction 16).
  await open(page, `/admin/${SLUG}/editions/${state.editionId}`);
  await page.getByTestId('game-remind').click();
  await expect(page).toHaveURL(/\/rappel$/);
  // Those left to remind: Cy and Dee, not Eli who passed her turn; none
  // has an address, so nobody is ticked.
  await expect(page.getByTestId('reminder-count')).toHaveText(
    'Pas encore joué · 0 sélectionné sur 2',
  );
  await expect(page.getByText('Eli')).toHaveCount(0);
  await expect(
    page.getByRole('link', { name: "Ajouter l'adresse de Cy" }),
  ).toBeVisible();
  await expect(page.getByTestId('game-remind-send')).toBeDisabled();

  await page.getByTestId('reminder-audience').getByText('À tous').click();
  await expect(page).toHaveURL(/vers=groupe/);
  const message = page.getByTestId('game-group-message');
  await expect(message).toContainText('2 sur 4 ont déjà fait leur pronostic.');
  await expect(message).toContainText(
    'Le principe : chacun essaie de deviner qui lui offre son cadeau',
  );
  await expect(message).toContainText(
    'Chacun retrouve le jeu avec son lien personnel.',
  );
  // No personal link, no name.
  await expect(message).not.toContainText('/p/');
  await expect(message).not.toContainText(/Ada|Ben|Cy|Dee|Eli/);
  // « Personnaliser le message »: a word, kept when coming back.
  await page.getByRole('link', { name: /Personnaliser le message/ }).click();
  await page.getByLabel(/Un mot en plus/).fill('On compte sur vous !');
  await page.getByRole('button', { name: 'Valider' }).click();
  await expect(page).toHaveURL(/vers=groupe/);
  await expect(page.getByTestId('game-group-message')).toContainText(
    'On compte sur vous !',
  );
});
