import {
  expect,
  test,
  type APIRequestContext,
  type Page,
} from '@playwright/test';
import { addPeople, apiLogin, hydrated } from './helpers';

// The page of my Secret Santa (ticket 212, docs/spec/v3/secret-santa.md,
// « La page de mon Secret Santa : l'enveloppe »): one test for each mockup
// (V3SantaAvant, V3SantaAvantBrouillon, V3SantaBCache, V3SantaOuverture,
// V3SantaRecto, V3SantaApres, V3SantaSansCompte, V3ChargementSanta), and the
// rule above all: while the envelope is closed, nothing of the page, of what
// the server sends for it, nor of its attributes holds the name of the person
// I give to, nor anything to guess it.
test.describe.configure({ mode: 'serial' });

const SLUG = 'famille-santa';
const ADMIN = `/api/admin/${SLUG}`;
const PAST_SLUG = 'famille-santa-apres';
const PAST_ADMIN = `/api/admin/${PAST_SLUG}`;
const SUPER = 'super-santa@example.com';
const NAMES = ['Léa', 'Inès', 'Tom', 'Zoé'];
const DAY = 24 * 60 * 60 * 1000;
const LEA = 'lea-santa@example.com';
const INES = 'ines-santa@example.com';
const WORD = 'On ouvre les cadeaux après le dessert !';

const state: {
  admin?: APIRequestContext;
  editionId: string;
  tokens: Record<string, string>;
  past: Record<string, string>;
  pastEditionId: string;
} = { editionId: '', tokens: {}, past: {}, pastEditionId: '' };

const admin = () => {
  if (!state.admin) throw new Error('admin context missing');
  return state.admin;
};
const ok = async (response: Awaited<ReturnType<APIRequestContext['get']>>) => {
  expect(response.ok(), `${response.url()}: ${response.status()}`).toBe(true);
  return response.json();
};
const isoIn = (days: number) =>
  new Date(Date.now() + days * DAY).toLocaleDateString('sv-SE');
const dayOf = (iso: string, weekday: boolean) =>
  new Intl.DateTimeFormat('fr', {
    ...(weekday ? { weekday: 'short' } : {}),
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(new Date(`${iso}T12:00:00Z`));
const open = async (page: Page, token: string, path = '') => {
  await page.goto(`/p/${token}${path}`);
  await hydrated(page);
};
const tokensOf = async (base: string, firstNames: string[]) => {
  const { participants } = await ok(await admin().get(base));
  const { messages } = await ok(
    await admin().get(`${base}/messages?type=invitation`),
  );
  return Object.fromEntries(
    firstNames.map((name) => {
      const row = participants.find(
        (p: { firstName: string }) => p.firstName === name,
      );
      return [
        name,
        new URL(messages[row.participationId].link).pathname.split('/p/')[1]!,
      ];
    }),
  );
};
const people = [
  { firstName: 'Léa', email: LEA },
  { firstName: 'Inès', email: INES },
  { firstName: 'Tom' },
  { firstName: 'Zoé' },
];

test.beforeAll(async ({ playwright, baseURL }) => {
  state.admin = await playwright.request.newContext({ baseURL });
  await apiLogin(admin(), SUPER, 'Hugo');
  // The coming party, in 23 days.
  await ok(
    await admin().post('/api/admin/groups', {
      data: { slug: SLUG, name: 'Famille Santa' },
    }),
  );
  const created = await ok(
    await admin().post(`${ADMIN}/editions`, {
      data: {
        label: 'Noël 2026',
        year: 2026,
        eventDate: isoIn(23),
        budget: '30 €',
        guardianMessage: WORD,
      },
    }),
  );
  state.editionId = created.edition.id;
  await addPeople(admin(), ADMIN, state.editionId, people);
  state.tokens = await tokensOf(`${ADMIN}/editions/${state.editionId}`, NAMES);
  // The one two days behind it.
  await ok(
    await admin().post('/api/admin/groups', {
      data: { slug: PAST_SLUG, name: 'Famille Santa Apres' },
    }),
  );
  const past = await ok(
    await admin().post(`${PAST_ADMIN}/editions`, {
      data: {
        label: 'Noël 2025',
        year: 2026,
        eventDate: isoIn(-2),
        budget: '30 €',
        guardianMessage: WORD,
      },
    }),
  );
  state.pastEditionId = past.edition.id;
  await addPeople(admin(), PAST_ADMIN, state.pastEditionId, people);
  state.past = await tokensOf(
    `${PAST_ADMIN}/editions/${state.pastEditionId}`,
    NAMES,
  );
});

test.afterAll(async () => {
  await state.admin?.dispose();
});

test('V3SantaAvant: before the draw, no envelope, a box that says who will let me know', async ({
  browser,
}) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  await open(page, state.tokens.Tom!);
  // The head without an account (ticket 223): « Salut Tom ! », who invites,
  // the day and the delay, the organiser's word, where things stand.
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Salut Tom !',
  );
  const invite = page.getByTestId('welcome-invite');
  await expect(invite).toContainText('Famille Santa');
  await expect(invite).toContainText('dans 23 jours');
  await expect(invite).toContainText(dayOf(isoIn(23), true));
  const note = page.getByTestId('organizer-note');
  // « Le mot de l'organisateur : « … » »: no face, no first name (ticket 225).
  await expect(note).toContainText('Le mot de l’organisateur :');
  await expect(note).toContainText(WORD);
  await expect(note).not.toContainText('Hugo');
  // The timeline: a green check, ✉️ on coral, then 🎄 on a full pale pink.
  const steps = page.getByRole('list', { name: 'Étapes du Secret Santa' });
  await expect(steps.locator('[data-state="done"]')).toContainText(
    'Invitation',
  );
  await expect(steps.locator('[aria-current="step"]')).toHaveText(
    'Tirage · bientôt',
  );
  const todo = steps.locator('[data-state="todo"]');
  await expect(todo).toContainText('Jour J');
  await expect(todo.locator('span').first()).toHaveCSS(
    'background-color',
    'rgb(247, 220, 211)',
  );
  await expect(todo.locator('img')).toHaveAttribute('src', /1f384/);
  // « À qui j'offre »: no envelope.
  await expect(page.getByText('À qui j’offre', { exact: true })).toBeVisible();
  const box = page.getByTestId('welcome-state');
  await expect(box).toContainText('Le tirage n’est pas encore fait');
  await expect(box).toContainText('Hugo te fera signe');
  await expect(page.getByTestId('envelope')).toHaveCount(0);
  // « Pour moi »: nothing about the game before the draw.
  await expect(page.getByText('Pour moi', { exact: true })).toBeVisible();
  await expect(page.getByText('Qui m’offre ?')).toHaveCount(0);
  await context.close();
});

test('V3SantaSansCompte: without an account, « Se connecter » on top, the language at the foot, no game, no journal, no « Quitter »', async ({
  browser,
}) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  await open(page, state.tokens.Tom!);
  await expect(page.getByTestId('sign-in-top')).toHaveText('Se connecter');
  await expect(page.getByTestId('tab-bar')).toHaveCount(0);
  // The top bar has the name and « Se connecter »: no language there.
  await expect(
    page.locator('header').getByRole('button', { name: 'Changer de langue' }),
  ).toHaveCount(0);
  const languages = page.getByTestId('landing-languages');
  await expect(languages).toBeVisible();
  await expect(languages.getByText('Français')).toHaveAttribute(
    'aria-current',
    'true',
  );
  await expect(page.getByTestId('my-list')).toContainText(
    'Rien d’écrit pour l’instant',
  );
  await expect(page.getByTestId('journal-row')).toHaveCount(0);
  await expect(page.getByTestId('party-leave')).toHaveCount(0);
  await expect(page.getByText('Qui m’offre ?')).toHaveCount(0);
  await expect(page.getByTestId('game-tile')).toHaveCount(0);
  await context.close();
});

test('V3SantaAvantBrouillon, then « Rien d’écrit pour l’instant »: my list, in the box of « Pour moi »', async ({
  browser,
}) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  // Logged in, nothing written: the box invites, and a touch makes the list
  // (or opens « Quelle liste de cadeaux ? » over the page), never a redirection
  // to open it.
  await apiLogin(page.request, INES);
  await open(page, state.tokens['Inès']!);
  const mine = page.getByTestId('my-list');
  await expect(mine).toContainText('Ce qui me ferait plaisir');
  await expect(mine).toContainText('Rien d’écrit pour l’instant');
  await expect(mine).toHaveJSProperty('tagName', 'BUTTON');
  await expect(page.getByTestId('journal-row')).toContainText(
    'Tout ce qui s’est passé',
  );
  // A draft: « Brouillon : personne ne le voit encore ».
  await apiLogin(page.request, LEA);
  await ok(await page.request.post(`/api/p/${state.tokens['Léa']}/list`));
  await open(page, state.tokens['Léa']!);
  await expect(page.getByTestId('my-list')).toContainText(
    'Brouillon : personne ne le voit encore',
  );
  await expect(page.getByTestId('my-list')).toHaveAttribute(
    'href',
    `/p/${state.tokens['Léa']}/liste`,
  );
  await expect(page.getByTestId('party-leave')).toContainText(
    'Quitter Famille Santa',
  );
  await context.close();
});

test('V3SantaBCache and V3ChargementSanta: closed, the envelope holds no name, and neither does the page nor what it asked for', async ({
  browser,
}) => {
  await ok(await admin().post(`${ADMIN}/editions/${state.editionId}/draw`));
  const context = await browser.newContext();
  const page = await context.newPage();
  await apiLogin(page.request, LEA);
  // Everything the server sends for the page: the document and the answers
  // of the API, whatever the person given to.
  const sent: { url: string; body: string }[] = [];
  page.on('response', async (response) => {
    const type = response.headers()['content-type'] ?? '';
    if (/json|html/.test(type)) {
      sent.push({ url: response.url(), body: await response.text() });
    }
  });
  // The skeleton first: a grey piece where the envelope will be, whatever
  // the state; no text, nothing to guess from.
  const gate = Promise.withResolvers<undefined>();
  const held = gate.promise;
  const release = () => gate.resolve(undefined);
  await page.route(`**/api/p/${state.tokens['Léa']}`, async (route) => {
    await held;
    await route.continue();
  });
  // Reached from another screen, so that the page is drawn by the browser
  // (a first visit comes with its content).
  await open(page, state.tokens['Léa']!, '/journal');
  await page.evaluate(
    (path) =>
      (
        window as unknown as {
          useNuxtApp: () => { $router: { push: (to: string) => void } };
        }
      )
        .useNuxtApp()
        .$router.push(path),
    `/p/${state.tokens['Léa']}`,
  );
  const skeleton = page.locator('main > [aria-busy="true"]');
  await expect(skeleton).toBeVisible();
  await expect(skeleton).toHaveText('');
  await expect(page.getByTestId('envelope')).toHaveCount(0);
  release();
  await expect(skeleton).toHaveCount(0);

  // The closed envelope (V3SantaBCache).
  const envelope = page.getByTestId('envelope');
  await expect(envelope).toHaveAttribute('data-phase', 'closed');
  await expect(
    page.getByRole('button', { name: 'Ouvrir mon enveloppe' }),
  ).toBeVisible();
  await expect(
    page.getByText('Touche pour ouvrir. Personne d’autre ne la voit.'),
  ).toBeVisible();
  await expect(page.locator('[aria-current="step"]')).toHaveText('Tirage fait');
  await expect(page.getByTestId('receiver')).toHaveCount(0);
  await expect(page.getByTestId('giver-list')).toHaveCount(0);
  await expect(page.getByTestId('draw-budget')).toHaveCount(0);
  // Nothing of the card, of the list of the person, of their tastes or of
  // their face; nor of the three others by name (one of them is the one):
  // not in the page, not in what the server sent for it. (The news of the
  // account, which say that Inès is of the party, are another matter: the
  // whole group reads them.)
  const sources = [
    ['the page', await page.locator('main').innerHTML()],
    ...sent
      .filter(({ url }) => url.endsWith(`/api/p/${state.tokens['Léa']}`))
      .map(({ url, body }) => [url, body] as const),
  ] as const;
  expect(sources.length, 'the page asked for its state').toBeGreaterThan(1);
  for (const name of ['Inès', 'Tom', 'Zoé']) {
    const found = sources
      .filter(([, body]) => body.includes(name))
      .map(([from, body]) => {
        const at = body.indexOf(name);
        return `${from}: …${body.slice(Math.max(0, at - 60), at + 40)}…`;
      });
    expect(found, `« ${name} » is in what the page holds`).toEqual([]);
  }
  // Nothing opened the result: it is not counted.
  const { participants } = await ok(
    await admin().get(`${ADMIN}/editions/${state.editionId}`),
  );
  expect(
    participants.find((p: { firstName: string }) => p.firstName === 'Léa')
      .viewCount,
  ).toBe(0);
  // « Pour moi »: the draft, with the game (« Qui m'offre ? ») not yet on.
  await expect(page.getByTestId('my-list')).toContainText('Brouillon');
  await expect(page.getByTestId('game-tile')).toHaveCount(0);
  await context.close();
});

test('V3SantaOuverture and V3SantaRecto: touching the envelope opens it, the card is laid on it, and it goes back in', async ({
  browser,
}) => {
  await ok(
    await admin().put(`${ADMIN}/editions/${state.editionId}/guess`, {
      data: {
        mode: 'santa',
        endsAt: new Date(Date.now() + 20 * DAY).toISOString(),
        timeZone: 'Europe/Paris',
      },
    }),
  );
  const context = await browser.newContext();
  const page = await context.newPage();
  await apiLogin(page.request, LEA);
  await open(page, state.tokens['Léa']!);
  // « Pour moi »: two half tiles, my list and the game, side by side.
  const mine = page.getByTestId('my-list');
  const game = page.getByTestId('game-tile');
  await expect(mine).toContainText('Brouillon');
  await expect(game).toContainText('Qui m’offre ?');
  await expect(game).toContainText(/Joue avant le \d+ /);
  const [a, b] = [await mine.boundingBox(), await game.boundingBox()];
  expect(Math.abs((a?.y ?? 0) - (b?.y ?? 99))).toBeLessThan(2);
  expect((a?.x ?? 0) + (a?.width ?? 0)).toBeLessThan(b?.x ?? 0);

  const envelope = page.getByTestId('envelope');
  const opening = page.waitForResponse(
    (r) => r.url().endsWith('/reveal') && r.request().method() === 'POST',
  );
  await page.getByRole('button', { name: 'Ouvrir mon enveloppe' }).click();
  await opening;
  await expect(envelope).toHaveAttribute('data-phase', 'opening');
  // Nothing of the result before the end of the opening, but the card is
  // there as soon as it starts to rise: the name is found at the end, in
  // the card, and the focus is on it.
  await expect(envelope).toHaveAttribute('data-phase', 'open', {
    timeout: 5000,
  });
  const receiver = (await page.getByTestId('receiver').innerText()).trim();
  // (the organiser is of the draw too)
  expect(['Inès', 'Tom', 'Zoé', 'Hugo']).toContain(receiver);
  await expect(page.getByTestId('receiver-head')).toBeFocused();
  await expect(page.getByTestId('receiver-head')).toContainText(
    'Tu offres un cadeau à',
  );
  await expect(page.getByTestId('draw-budget')).toHaveText('Budget : 30 €');
  // The tile of the card, and the link to put it back: quiet, the eye crossed
  // out.
  const wish = page.getByTestId('giver-list');
  await expect(wish).toContainText('Ce qui lui ferait plaisir');
  const putBack = page.getByTestId('put-back');
  await expect(putBack).toHaveText('Remettre dans l’enveloppe');
  // The card is posed a little askew.
  await expect(page.locator('.pose')).toHaveCSS(
    'transform',
    /matrix\(0\.999\d+, -0\.026\d+/,
  );

  // Leaving the page puts it back: the name is not kept anywhere.
  await open(page, state.tokens['Léa']!, '/journal');
  await open(page, state.tokens['Léa']!);
  await expect(page.getByTestId('envelope')).toHaveAttribute(
    'data-phase',
    'closed',
  );
  // (the organiser is named in the head, whoever they gave to)
  if (receiver !== 'Hugo') {
    await expect(page.locator('body')).not.toContainText(receiver);
  }

  // Touched again: counted again, and « Remettre dans l'enveloppe » closes it
  // at once, the name leaving the page.
  await page.getByRole('button', { name: 'Ouvrir mon enveloppe' }).click();
  await expect(page.getByTestId('receiver')).toHaveText(receiver);
  await page.getByTestId('put-back').click();
  await expect(page.getByTestId('envelope')).toHaveAttribute(
    'data-phase',
    'closed',
    { timeout: 3000 },
  );
  await expect(page.getByTestId('receiver')).toHaveCount(0);
  if (receiver !== 'Hugo') expect(await page.content()).not.toContain(receiver);

  // Back from a list with the card open (?carte=1): it opens once, and
  // « Remettre » closes it for good.
  await open(page, state.tokens['Léa']!, '?carte=1');
  await expect(page.getByTestId('receiver')).toHaveText(receiver);
  await page.getByTestId('put-back').click();
  await expect(page.getByTestId('envelope')).toHaveAttribute(
    'data-phase',
    'closed',
    { timeout: 3000 },
  );
  // A bound: the card must stay shut, so there is nothing to wait for.
  await page.waitForTimeout(1500);
  await expect(page.getByTestId('envelope')).toHaveAttribute(
    'data-phase',
    'closed',
  );
  await expect(page.getByTestId('receiver')).toHaveCount(0);
  // Opened again by a touch: the opening is played (the flap turns).
  await page.getByRole('button', { name: 'Ouvrir mon enveloppe' }).click();
  await expect(page.getByTestId('envelope')).toHaveAttribute(
    'data-phase',
    'opening',
  );
  await context.close();
});

test('V3SantaOuverture backwards: « Remettre dans l’enveloppe » is the opening played in reverse, in 1 s, and ends on the closed envelope', async ({
  browser,
}) => {
  const context = await browser.newContext({ reducedMotion: 'no-preference' });
  const page = await context.newPage();
  await apiLogin(page.request, LEA);
  await open(page, state.tokens['Léa']!);
  const envelope = page.getByTestId('envelope');
  const closedAt = await envelope.boundingBox();
  const names = async () =>
    page.evaluate(() => {
      const of = (selector: string) => {
        const style = getComputedStyle(document.querySelector(selector)!);
        return `${style.animationName}|${style.animationDuration}|${style.animationDirection}`;
      };
      return ['.rab-f', '.rab-o', '.cachet', '.pose', '.utt-e'].map(of);
    });
  await page.getByRole('button', { name: 'Ouvrir mon enveloppe' }).click();
  await expect(envelope).toHaveAttribute('data-phase', 'opening');
  const forward = await names();
  // The card comes out of the pocket: at 900 ms it rises, still behind the
  // front of the envelope (the pocket, the outline), and in front of its back.
  const rising = await page.evaluate(() => {
    const pose = document.querySelector('.pose')!;
    const animation = pose.getAnimations()[0]!;
    animation.pause();
    animation.currentTime = 900;
    const z = (selector: string) =>
      getComputedStyle(document.querySelector(selector)!).zIndex;
    const out = [z('.utt-back'), z('.pose'), z('.utt-front')];
    animation.play();
    return out;
  });
  expect(rising).toEqual(['0', '1', '2']);
  await expect(envelope).toHaveAttribute('data-phase', 'open', {
    timeout: 5000,
  });
  const receiver = (await page.getByTestId('receiver').innerText()).trim();
  // What is under the card must not jump while it goes back in: sampled at
  // every frame, « Pour moi » and the journal move by a few pixels at most
  // from one frame to the next, and the page only gets shorter.
  await page.evaluate(() => {
    const w = window as unknown as { __frames: number[][]; __stop: boolean };
    w.__frames = [];
    w.__stop = false;
    const top = (id: string) =>
      document.querySelector(`[data-testid="${id}"]`)?.getBoundingClientRect()
        .y ?? -1;
    const tick = () => {
      w.__frames.push([
        top('my-list'),
        top('journal-row'),
        document.documentElement.scrollHeight,
        Math.round(performance.now()),
        Math.round(
          document.querySelector('.utt')?.getBoundingClientRect().height ?? -1,
        ),
        Math.round(window.scrollY),
      ]);
      if (!w.__stop) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  // A touch, as on a phone: no scrolling of the page by the test itself.
  await page.getByTestId('put-back').dispatchEvent('click');
  // The same keyframes, backwards, in 1 s: nothing drawn a second time.
  await expect(envelope).toHaveAttribute('data-phase', 'closing');
  const backward = await names();
  expect(backward.map((one) => one.split('|')[0])).toEqual(
    forward.map((one) => one.split('|')[0]),
  );
  for (const one of backward) {
    expect(one).toMatch(/\|1s(, 1s)*\|reverse(, reverse)*$/);
  }
  // In the middle of it the card is still there, and the name is not gone yet.
  await expect(page.getByTestId('receiver')).toHaveText(receiver);
  await expect(envelope).toHaveAttribute('data-phase', 'closed', {
    timeout: 3000,
  });
  // A last frame or two after the end: nothing to wait for but frames.
  await page.waitForTimeout(150);
  const frames = await page.evaluate(() => {
    const w = window as unknown as { __frames: number[][]; __stop: boolean };
    w.__stop = true;
    return w.__frames;
  });
  expect(frames.length).toBeGreaterThan(5);
  for (const column of [0, 1]) {
    const jumps = frames
      .slice(1)
      .map((frame, i) => Math.abs(frame[column]! - frames[i]![column]!));
    const worst = jumps.indexOf(Math.max(...jumps));
    expect(
      Math.max(...jumps),
      `column ${column}: ${frames.length} ${JSON.stringify(frames.filter((_, i) => i % 3 === 0 || Math.abs(i - worst) < 3))}`,
    ).toBeLessThanOrEqual(30);
  }
  const heights = frames.map((frame) => frame[2]!);
  heights.slice(1).forEach((height, i) => {
    expect(height).toBeLessThanOrEqual(heights[i]! + 1);
  });
  // The end: the closed envelope, where it was, the name out of the page, the
  // focus on the envelope.
  await expect(page.getByTestId('receiver')).toHaveCount(0);
  if (receiver !== 'Hugo') expect(await page.content()).not.toContain(receiver);
  const back = await envelope.boundingBox();
  expect(back?.y).toBeCloseTo(closedAt?.y ?? 0, 0);
  expect(back?.height).toBeCloseTo(closedAt?.height ?? 0, 0);
  await expect(page.getByTestId('envelope-open')).toBeFocused();
  await expect(page.locator('.utt-back')).toHaveCSS('top', '-70px');
  await expect(page.locator('.cachet')).toHaveCSS('opacity', '1');
  await expect(page.locator('.rab-f')).toHaveCSS('transform', 'none');
  await context.close();
});

test('reduced motion: no shaking, no tipping, no turning, a fade only', async ({
  browser,
}) => {
  // With motion, the closed envelope shakes now and then.
  const moving = await browser.newContext({ reducedMotion: 'no-preference' });
  const lively = await moving.newPage();
  await apiLogin(lively.request, LEA);
  await open(lively, state.tokens['Léa']!);
  await expect(lively.locator('.utt-back')).toHaveCSS(
    'animation-name',
    /utt-shake/,
  );
  await expect(lively.locator('.utt-back')).toHaveCSS(
    'animation-duration',
    '4.5s',
  );
  await moving.close();

  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await apiLogin(page.request, LEA);
  await open(page, state.tokens['Léa']!);
  await expect(page.locator('.utt-back')).toHaveCSS('animation-name', 'none');
  await page.getByRole('button', { name: 'Ouvrir mon enveloppe' }).click();
  const envelope = page.getByTestId('envelope');
  await expect(envelope).toHaveAttribute('data-phase', 'opening');
  const card = page.locator('.pose');
  await expect(card).toBeVisible();
  // A fade of 200 ms, not a move: no transform on the card, none on the
  // flap, no sinking of the envelope.
  await expect(card).toHaveCSS('transform', 'none');
  await expect(card).toHaveCSS('animation-name', /utt-fade/);
  await expect(card).toHaveCSS('animation-duration', '0.2s');
  await expect(page.locator('.rab-f')).toHaveCSS('transform', 'none');
  await expect(page.locator('.utt-back')).toHaveCSS('animation-name', 'none');
  await expect(envelope).toHaveAttribute('data-phase', 'open', {
    timeout: 2000,
  });
  await expect(page.getByTestId('receiver-head')).toBeFocused();
  await page.getByTestId('put-back').click();
  await expect(envelope).toHaveAttribute('data-phase', 'closed', {
    timeout: 2000,
  });
  await expect(page.getByTestId('receiver')).toHaveCount(0);
  await expect(page.getByTestId('envelope-open')).toBeFocused();
  await context.close();
});

test('V3SantaSansCompte: without an account the card opens, and its tile leads to the list', async ({
  browser,
}) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  const sent: string[] = [];
  page.on('response', async (response) => {
    if (/json|html/.test(response.headers()['content-type'] ?? '')) {
      sent.push(await response.text());
    }
  });
  await open(page, state.tokens.Tom!);
  // The game is played without an account too (ticket 223).
  await expect(page.getByTestId('game-tile')).toHaveCount(1);
  // Closed, with no account to read anything else: the whole document and
  // every answer hold none of the three others by name.
  for (const name of ['Léa', 'Inès', 'Zoé']) {
    expect([await page.content(), ...sent].join('\n'), name).not.toContain(
      name,
    );
  }
  await page.getByRole('button', { name: 'Ouvrir mon enveloppe' }).click();
  await expect(page.getByTestId('receiver')).toBeVisible();
  await expect(page.getByTestId('giver-list')).toContainText(
    'Ce qui lui ferait plaisir',
  );
  await expect(page.getByTestId('journal-row')).toHaveCount(0);
  await context.close();
});

test('V3SantaApres: after the party, the card stays open without « Remettre dans l’enveloppe »', async ({
  browser,
}) => {
  await ok(
    await admin().post(`${PAST_ADMIN}/editions/${state.pastEditionId}/draw`),
  );
  const context = await browser.newContext();
  const page = await context.newPage();
  // One who never looked still has the envelope to touch.
  await open(page, state.past['Tom']!);
  // Without an account, the party behind: no day, no delay (ticket 223).
  await expect(page.getByTestId('welcome-invite')).toContainText(
    'Famille Santa',
  );
  await expect(page.getByTestId('welcome-invite')).not.toContainText('dans ');
  const steps = page.getByRole('list', { name: 'Étapes du Secret Santa' });
  await expect(steps.locator('[data-state="done"]')).toHaveCount(3);
  await expect(
    page.getByRole('button', { name: 'Ouvrir mon enveloppe' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Ouvrir mon enveloppe' }).click();
  await expect(page.getByTestId('receiver')).toBeVisible();
  await expect(page.getByTestId('put-back')).toHaveCount(0);
  const receiver = (await page.getByTestId('receiver').innerText()).trim();
  // Come back: she has looked, the card is out when the page shows.
  await open(page, state.past['Tom']!);
  await expect(page.getByTestId('receiver')).toHaveText(receiver);
  await expect(page.getByTestId('envelope')).toHaveAttribute(
    'data-phase',
    'open',
  );
  await expect(
    page.getByRole('button', { name: 'Ouvrir mon enveloppe' }),
  ).toHaveCount(0);
  await expect(page.getByTestId('put-back')).toHaveCount(0);
  await expect(page.getByTestId('draw-card')).toContainText(
    'Tu offres un cadeau à',
  );
  await context.close();
});

test('before the draw, the waiting text names the organisers: two, then the first and a count (Q-100)', async ({
  browser,
}) => {
  const slug = 'famille-signes';
  const base = `/api/admin/${slug}`;
  await ok(
    await admin().post('/api/admin/groups', {
      data: { slug, name: 'Famille Signes' },
    }),
  );
  const created = await ok(
    await admin().post(`${base}/editions`, {
      data: {
        label: 'Noël 2026',
        year: 2026,
        eventDate: isoIn(23),
        budget: '30 €',
        guardianMessage: WORD,
      },
    }),
  );
  await addPeople(admin(), base, created.edition.id, [{ firstName: 'Tom' }]);
  const tom = (
    await tokensOf(`${base}/editions/${created.edition.id}`, ['Tom'])
  )['Tom'];
  const context = await browser.newContext();
  const page = await context.newPage();
  const state = page.getByTestId('welcome-state');

  // Hugo organises alone.
  await open(page, tom!);
  await expect(state).toContainText('Hugo te fera signe');
  // A second organiser: both are named.
  await ok(
    await admin().post(`${base}/organizers`, {
      data: { firstName: 'Max', email: 'max-signes@example.com' },
    }),
  );
  await open(page, tom!);
  await expect(state).toContainText('Hugo et Max te feront signe');
  // From three: the first and a count.
  await ok(
    await admin().post(`${base}/organizers`, {
      data: { firstName: 'Eve', email: 'eve-signes@example.com' },
    }),
  );
  await open(page, tom!);
  await expect(state).toContainText('Hugo et 2 autres te feront signe');
  await context.close();
});
