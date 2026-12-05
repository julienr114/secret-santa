import {
  expect,
  test,
  type APIRequestContext,
  type Page,
} from '@playwright/test';
import {
  addPeople,
  apiLogin,
  heading,
  hydrated,
  loginAsOrganizer,
} from './helpers';

// Signing up to a Secret Santa by its invitation link (ticket 116): the
// link is that of a Secret Santa, not of its event; and keeping a draw
// opened by its personal link in an account (README 22.2). Logging in goes
// through the development link the test server shows on screen.
test.describe.configure({ mode: 'serial' });

const SUPER = 'super-invite@example.com';
const ORGANIZER = 'orga-invite@example.com';
const SLUG = 'famille-invite';
const ADMIN = `/api/admin/${SLUG}`;
const state: {
  api?: APIRequestContext;
  editionId: string;
  childrenId: string;
  code: string;
} = {
  editionId: '',
  childrenId: '',
  code: '',
};

/** Logs the page in from the login form, then follows the screen link. */
const loginOnScreen = async (page: Page, email: string) => {
  await page.getByLabel('Adresse email').fill(email);
  await page.getByRole('button', { name: 'Recevoir mon lien' }).click();
  await expect(page.getByTestId('login-sent')).toContainText(
    `Lien envoyé à ${email}`,
  );
  await page.getByRole('link', { name: /Mode développement/ }).click();
  await page.getByRole('button', { name: 'Se connecter' }).click();
};

/** The first names taking part in a Secret Santa. */
const participantsOf = async (id: string): Promise<string[]> => {
  const { participants } = await (
    await state.api!.get(`${ADMIN}/editions/${id}`)
  ).json();
  return participants.map((p: { firstName: string }) => p.firstName);
};

test.beforeAll(async ({ playwright, baseURL }) => {
  const api = await playwright.request.newContext({ baseURL });
  state.api = api;
  await apiLogin(api, SUPER);
  await api.post('/api/admin/groups', {
    data: {
      slug: SLUG,
      name: 'Famille Invite',
      organizers: [{ firstName: 'Orga', email: ORGANIZER }],
    },
  });
  // Two Secret Santa the same year: each has its own link.
  const adults = await api.post(`${ADMIN}/editions`, {
    data: { label: 'Les adultes', year: 2026, eventDate: '2026-12-25' },
  });
  state.editionId = (await adults.json()).edition.id;
  await addPeople(api, ADMIN, state.editionId, ['Ada', 'Bob']);
  const children = await api.post(`${ADMIN}/editions`, {
    data: { label: 'Les enfants', year: 2026, eventDate: '2026-12-25' },
  });
  state.childrenId = (await children.json()).edition.id;
});

test.afterAll(async () => {
  await state.api?.dispose();
});

test('the link of a Secret Santa is there from its creation, and the organiser can renew it', async ({
  page,
}) => {
  await loginAsOrganizer(page, SLUG, ORGANIZER);
  // The line of the members no longer says « Inviter ».
  await expect(page.getByTestId('party-members-row')).not.toContainText(
    'Inviter',
  );
  await page.goto(`/admin/${SLUG}/editions/${state.editionId}`);
  await hydrated(page);
  await page.getByRole('link', { name: /^Inviter par lien/ }).click();
  await expect(page).toHaveURL(
    new RegExp(`/admin/${SLUG}/editions/${state.editionId}/inviter$`),
  );
  // The message to share, as the guests will read it, is there at once:
  // two Secret Santa this year, so its name between brackets. Nothing to
  // open, close or set.
  const message = page.getByTestId('invite-message');
  await expect(message).toContainText(
    'Je t’invite au Secret Santa « Famille Invite (Les adultes) »',
  );
  await expect(page.getByTestId('invite-settings')).toHaveCount(0);
  await expect(page.getByText('Date limite')).toHaveCount(0);
  const codeOf = async () =>
    ((await message.textContent()) ?? '').trim().split('/').at(-1)!;
  const first = await codeOf();
  expect(first).toMatch(/^[A-Za-z0-9_-]{16}$/);
  // A new link: asked to confirm, then the old one stops working and the
  // message holds the new one.
  await page.getByTestId('invite-renew').click();
  await expect(page.getByTestId('invite-renew-confirm')).toContainText(
    'L’ancien lien ne marchera plus.',
  );
  await page.getByTestId('invite-renew-ok').click();
  await expect(page.getByTestId('invite-renew')).toBeVisible();
  await expect.poll(codeOf).not.toBe(first);
  state.code = await codeOf();
  expect(state.code).toMatch(/^[A-Za-z0-9_-]{16}$/);
  expect((await page.request.get(`/api/invite/${first}`)).status()).toBe(404);
  expect((await page.request.get(`/api/invite/${state.code}`)).status()).toBe(
    200,
  );
  // « Retour » goes back to the screen before (ticket 192): the page the
  // link was asked from, not the parent in the tree.
  await page.getByRole('button', { name: 'Retour' }).click();
  await expect(page).toHaveURL(
    new RegExp(`/admin/${SLUG}/editions/${state.editionId}$`),
  );

  // The old addresses of the link's settings lead to « Inviter »; that of
  // the event's link leads to its members.
  for (const old of ['invitation', 'invitation/date', 'invitation/mot']) {
    await page.goto(`/admin/${SLUG}/editions/${state.editionId}/${old}`);
    await expect(page).toHaveURL(
      new RegExp(`/admin/${SLUG}/editions/${state.editionId}/inviter$`),
    );
  }
  await page.goto(`/e/${SLUG}/invitation`);
  await expect(page).toHaveURL(new RegExp(`/e/${SLUG}/membres$`));
});

test('someone with the link signs up to that Secret Santa, not to the other', async ({
  page,
  playwright,
  baseURL,
}) => {
  await page.goto(`/rejoindre/${state.code}`);
  await hydrated(page);
  await expect(page.getByText('On t’invite au Secret Santa')).toBeVisible();
  await expect(heading(page)).toHaveText('Famille Invite (Les adultes)');
  // Ada, Bob and the organiser take part already.
  await expect(
    page.getByText('🎄 Noël · le 25 décembre 2026 · 3 inscrits'),
  ).toBeVisible();
  await expect(page.getByTestId('invite-words')).toHaveCount(0);
  await loginOnScreen(page, 'zoe-invite@example.com');
  // A new address: its first name first (ticket 180), then back on the
  // invitation the link came from.
  await expect(page).toHaveURL(/\/prenom\?next=/);
  await page.getByLabel('Ton prénom').fill('Zoé');
  await page.getByRole('button', { name: 'Continuer' }).click();
  await expect(page).toHaveURL(new RegExp(`/rejoindre/${state.code}$`));
  await expect(page.getByTestId('invite-account')).toContainText(
    'Connecté avec zoe-invite@example.com',
  );
  // The name the event will show is the account's, already written: it
  // can still be changed here, but it is not asked again.
  await expect(page.getByLabel('Prénom')).toHaveValue('Zoé');
  await page.getByRole('button', { name: 'Participer' }).click();
  // In this Secret Santa, and so in its event: her draw is one tap away.
  const joined = page.getByTestId('invite-joined');
  await expect(joined).toContainText('Bienvenue dans Famille Invite');
  await expect(joined).toContainText('Tu participes à Les adultes.');
  await expect(
    joined.getByRole('link', { name: 'Voir mon tirage' }),
  ).toBeVisible();

  const { persons } = await (await state.api!.get(`${ADMIN}/persons`)).json();
  const zoe = persons.find((p: { firstName: string }) => p.firstName === 'Zoé');
  expect(zoe.email).toBe('zoe-invite@example.com');
  expect(await participantsOf(state.editionId)).toContain('Zoé');
  expect(await participantsOf(state.childrenId)).not.toContain('Zoé');
  // The event reads it in the journal.
  const { entries } = await (
    await state.api!.get(`${ADMIN}/journal?locale=fr`)
  ).json();
  expect(entries.map((e: { text: string }) => e.text)).toContain(
    'Zoé est de la partie',
  );
  // The organiser reads it in « Quoi de neuf », with the Secret Santa.
  const organiser = await playwright.request.newContext({ baseURL });
  await apiLogin(organiser, ORGANIZER);
  const { lines } = await (await organiser.get('/api/news')).json();
  const news = lines.find((line: { kind: string }) => line.kind === 'joined');
  expect(news).toMatchObject({ name: 'Zoé', detail: 'Les adultes' });
  await organiser.dispose();

  // Coming back to the link: already in.
  await page.reload();
  await hydrated(page);
  await expect(page.getByTestId('invite-joined')).toContainText(
    'Tu participes à Les adultes.',
  );
});

test('the follow-up says who signed up by the link, and the export keeps it (ticket 246)', async ({
  page,
}) => {
  // Zoé came by the link; Ada and Bob were added by the organiser.
  const { participants } = await (
    await state.api!.get(`${ADMIN}/editions/${state.editionId}`)
  ).json();
  const howOf = (name: string) =>
    participants.find((p: { firstName: string }) => p.firstName === name)
      ?.joinedBy;
  expect(howOf('Zoé')).toBe('link');
  expect(howOf('Ada')).toBe('organiser');
  expect(howOf('Bob')).toBe('organiser');
  await apiLogin(page.request, SUPER);
  await page.goto(`/admin/${SLUG}/editions/${state.editionId}`);
  await hydrated(page);
  const row = (name: string) =>
    page.getByTestId('participants').getByRole('listitem').filter({
      hasText: name,
    });
  await expect(row('Zoé')).toContainText('Inscription par le lien');
  await expect(row('Ada')).not.toContainText('Inscription par le lien');
  // « Télécharger mes données »: the way I came in is mine.
  await apiLogin(page.request, 'zoe-invite@example.com');
  const exported = JSON.parse(
    await (await page.request.get('/api/auth/data')).text(),
  );
  expect(
    exported.myEvents.map((e: { joinedBy: string | null }) => e.joinedBy),
  ).toContain('link');
});

test('a member who signs up to the other Secret Santa takes no place', async ({
  page,
}) => {
  const { invite } = await (
    await state.api!.get(`${ADMIN}/editions/${state.childrenId}`)
  ).json();
  const inviteCode = invite.code;
  expect(inviteCode).toMatch(/^[A-Za-z0-9_-]{16}$/);
  await apiLogin(page.request, 'zoe-invite@example.com');
  const signed = await page.request.post(`/api/invite/${inviteCode}/join`, {
    data: { firstName: 'Zoé' },
  });
  expect(signed.status()).toBe(201);
  expect(await participantsOf(state.childrenId)).toContain('Zoé');
});

test('a participant keeps a draw opened by its personal link in an account', async ({
  page,
}) => {
  const { participants } = await (
    await state.api!.get(`${ADMIN}/editions/${state.editionId}`)
  ).json();
  const ada = participants.find(
    (p: { firstName: string }) => p.firstName === 'Ada',
  );
  const { messages } = await (
    await state.api!.get(
      `${ADMIN}/editions/${state.editionId}/messages?type=invitation`,
    )
  ).json();
  const personal = new URL(messages[ada.participationId].link).pathname;

  await page.goto(personal);
  await hydrated(page);
  // Without an account: what an account adds, and a way to sign in.
  await expect(page.getByTestId('unlock')).toContainText(
    'Débloque encore plus avec un compte',
  );
  await expect(page.getByTestId('unlock-sign-in')).toBeVisible();
  // Signed in, back on the draw: add it to the account.
  await apiLogin(page.request, 'ada-invite@example.com');
  await page.goto(personal);
  await hydrated(page);
  const card = page.getByTestId('account-invite');
  await card.getByRole('button', { name: 'Ajouter à mon compte' }).click();
  await expect(
    page.getByText('Secret Santa ajouté à ton compte').first(),
  ).toBeVisible();
  await expect(card).toHaveCount(0);
  await page.goto('/');
  await hydrated(page);
  await expect(page.getByTestId('home-panel')).toContainText('Famille Invite');
});

test('an unknown link says it does not work any more', async ({ page }) => {
  const unknown = await page.request.get('/api/invite/AAAAAAAAAAAAAAAA');
  expect(unknown.status()).toBe(404);
  await page.goto('/rejoindre/AAAAAAAAAAAAAAAA');
  await hydrated(page);
  await expect(page.getByTestId('invite-closed')).toContainText(
    'Ce lien d’invitation ne marche plus',
  );
});

test('after the draw, the link signs nobody up', async ({ page }) => {
  const draw = await state.api!.post(
    `${ADMIN}/editions/${state.editionId}/draw`,
  );
  expect(draw.ok()).toBe(true);
  await apiLogin(page.request, 'max-invite@example.com');
  const refused = await page.request.post(`/api/invite/${state.code}/join`, {
    data: { firstName: 'Max' },
  });
  expect(refused.status()).toBe(409);
  expect(await participantsOf(state.editionId)).not.toContain('Max');
  const { persons } = await (await state.api!.get(`${ADMIN}/persons`)).json();
  expect(
    persons.some((p: { firstName: string }) => p.firstName === 'Max'),
  ).toBe(false);
  await page.goto(`/rejoindre/${state.code}`);
  await hydrated(page);
  const closed = page.getByTestId('invite-closed');
  await expect(closed).toContainText('Le tirage a déjà eu lieu');
  await expect(closed).toContainText(
    'Préviens l’organisateur de Famille Invite.',
  );
  // Nothing renews the link any more, and « Inviter » says so, with no
  // message and no gesture.
  const renew = await state.api!.post(
    `${ADMIN}/editions/${state.editionId}/invite`,
  );
  expect(renew.status()).toBe(409);
  await loginAsOrganizer(page, SLUG, ORGANIZER);
  await page.goto(`/admin/${SLUG}/editions/${state.editionId}/inviter`);
  await hydrated(page);
  await expect(page.getByTestId('invite-after-draw')).toContainText(
    'Le tirage a déjà eu lieu : plus personne ne peut s’inscrire.',
  );
  await expect(page.getByTestId('invite-message')).toHaveCount(0);
  await expect(page.getByTestId('invite-renew')).toHaveCount(0);
});
