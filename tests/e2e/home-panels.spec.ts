import {
  expect,
  test,
  type APIRequestContext,
  type Page,
  type PlaywrightWorkerArgs,
} from '@playwright/test';
import { addPeople, apiLogin, hydrated, seedSql } from './helpers';

// The home repensée (tickets 205, 209 and 213; V3AccueilOccasions,
// V3AccueilParticipante, V3AccueilGrandParent, V3AccueilDeuxListes,
// V3AccueilAvantTirage, V3AccueilApresNoel): a section per occasion with its
// label, its title and its countdown, Christmas in one, the card of a Secret
// Santa with its tiles, the boxes, « Qui veut quoi ? » as a carousel of
// heads. Each test is one of the six maquettes, with the world it needs made
// by the API; none reads what another made. The home never holds whom
// someone draws. Ticket 209: « Qui veut quoi ? » first, one rule of ground
// (a pale pink tile in a card, a white box on the page), emojis on a round
// in a gradient, the press that darkens and shrinks. Ticket 213: no tinted
// panel, a verb at the head (« Organiser », « Modifier ma liste de cadeaux »).
// Ticket 217: « Qui veut quoi ? » is in the card of each Secret Santa, after a
// thin rule, my gift list first (a square; dashed when to write or in draft);
// on the ground only for an occasion without a Secret Santa.

/** A day from today, ISO (UTC, like the server). */
const inDays = (days: number) =>
  new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
const today = inDays(0);
/** The Christmas the panel of the season is for. */
const CHRISTMAS =
  today <= `${today.slice(0, 4)}-12-25`
    ? Number(today.slice(0, 4))
    : Number(today.slice(0, 4)) + 1;
const GAME_ENDS = new Date(Date.now() + 10 * 86_400_000).toISOString();

type Who = { api: APIRequestContext; email: string; firstName: string };

const ok = async (response: Awaited<ReturnType<APIRequestContext['get']>>) => {
  expect(response.ok(), `${response.url()}: ${response.status()}`).toBe(true);
  return response.json();
};
const addressOf = (test: string, firstName: string) =>
  `${firstName
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()}-${test}@example.com`;

/** An account, logged in, with a first name and an icon. */
const account = async (
  playwright: PlaywrightWorkerArgs['playwright'],
  baseURL: string | undefined,
  test: string,
  firstName: string,
  emoji = '🦌',
): Promise<Who> => {
  const api = await playwright.request.newContext({ baseURL });
  const email = addressOf(test, firstName);
  await apiLogin(api, email, firstName);
  await ok(
    await api.put('/api/auth/profile', {
      data: { firstName, avatarEmoji: emoji, avatarColor: 'plum' },
    }),
  );
  return { api, email, firstName };
};

/** A party of mine: its address. */
const makeParty = async (
  who: Who,
  data: {
    category: 'christmas' | 'birthday' | 'wedding';
    name: string;
    date: string;
  },
) => {
  const { slug } = await ok(
    await who.api.post('/api/parties', {
      data: { ...data, recurring: false, memberIds: [] },
    }),
  );
  return slug as string;
};

/** One of my people, by first name, once. */
const person = async (who: Who, firstName: string) => {
  const { members } = await ok(await who.api.get('/api/family'));
  const found = (
    members as { firstName: string; id: string; isSelf: boolean }[]
  ).find((m) => (firstName === 'moi' ? m.isSelf : m.firstName === firstName));
  if (found) return found.id;
  const { id } = await ok(
    await who.api.post('/api/family', {
      data: { firstName, avatar: { emoji: '🚀', color: 'frost' } },
    }),
  );
  return id as string;
};

/**
 * A list made for a party, with these people ('moi' is me) and some ideas,
 * published for its members unless a draft.
 * @returns Its id, and its link.
 */
const makeList = async (
  who: Who,
  party: string,
  people: string[],
  options: { ideas?: number; draft?: boolean } = {},
) => {
  const { id } = await ok(
    await who.api.post('/api/lists', {
      data: { icon: { emoji: '🎄', color: 'pine' }, party },
    }),
  );
  const added: string[] = [];
  for (const name of people) {
    const memberId = await person(who, name);
    const made = await ok(
      await who.api.post(`/api/lists/${id}/people`, { data: { memberId } }),
    );
    added.push(made.id as string);
  }
  for (const [index] of Array.from({ length: options.ideas ?? 0 }).entries()) {
    await ok(
      await who.api.post(`/api/lists/${id}/ideas`, {
        data: { listPersonId: added[0], text: `Cadeau ${index + 1}` },
      }),
    );
  }
  if (!options.draft) {
    await ok(
      await who.api.put(`/api/lists/${id}/sharing`, {
        data: { stage: 'members' },
      }),
    );
  }
  const doc = await ok(await who.api.get(`/api/lists/${id}`));
  return { id: id as string, token: doc.list.shareToken as string };
};

/** Comes into the party of a list by its link. */
const join = async (who: Who, token: string) => {
  await ok(await who.api.post(`/api/l/${token}/join`));
};

/** Ticks some of the ideas of a list for me. */
const offer = async (who: Who, token: string, count: number) => {
  const view = await ok(await who.api.get(`/api/l/${token}`));
  const ideas = (view.people as { ideas: { id: string; title: boolean }[] }[])
    .flatMap((one) => one.ideas)
    .filter((idea) => !idea.title)
    .slice(0, count);
  for (const idea of ideas) {
    await ok(
      await who.api.post(`/api/l/${token}/claims`, {
        data: { ideaId: idea.id },
      }),
    );
  }
};

type Santa = {
  id: string;
  base: string;
  tokens: Record<string, string>;
};

/**
 * A Secret Santa of a party I organise: its people (I am one), drawn or
 * not, with « Devine qui » on or not.
 */
const makeSanta = async (
  who: Who,
  slug: string,
  options: {
    date: string;
    people: { firstName: string; email: string }[];
    draw?: boolean;
    game?: boolean;
    /** When the game ends; ten days from now by default. */
    gameEnds?: string;
  },
): Promise<Santa> => {
  const base = `/api/admin/${slug}`;
  const created = await ok(
    await who.api.post(`${base}/editions`, {
      data: {
        label: `Noël ${CHRISTMAS}`,
        year: Number(options.date.slice(0, 4)),
        eventDate: options.date,
      },
    }),
  );
  const id = created.edition.id as string;
  await addPeople(who.api, base, id, options.people);
  const { participants } = await ok(
    await who.api.get(`${base}/editions/${id}`),
  );
  const { messages } = await ok(
    await who.api.get(`${base}/editions/${id}/messages?type=invitation`),
  );
  const tokens = Object.fromEntries(
    (participants as { firstName: string; participationId: string }[]).map(
      (p) => [
        p.firstName,
        new URL(messages[p.participationId].link).pathname.split('/p/')[1]!,
      ],
    ),
  ) as Record<string, string>;
  if (options.draw) {
    await ok(await who.api.post(`${base}/editions/${id}/draw`));
    if (options.game) {
      await ok(
        await who.api.put(`${base}/editions/${id}/guess`, {
          data: {
            mode: 'all',
            endsAt: options.gameEnds ?? GAME_ENDS,
            timeZone: 'Europe/Paris',
          },
        }),
      );
    }
  }
  return { id, base: `${base}/editions/${id}`, tokens };
};

const open = async (page: Page, who: Who) => {
  await apiLogin(page.request, who.email, who.firstName);
  await page.goto('/');
  await hydrated(page);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    `Bonjour ${who.firstName}`,
  );
};

const panel = (page: Page, title: string | RegExp) =>
  page.getByTestId('home-panel').filter({
    has: page.getByRole('heading', { level: 2, name: title }),
  });
const panelTitles = (page: Page) =>
  page.getByTestId('home-panel').getByRole('heading', { level: 2 });
const heads = (scope: ReturnType<Page['locator']>) =>
  scope.getByTestId('home-head');

const PINK = 'rgb(255, 243, 238)';
const PINK_PRESSED = 'rgb(251, 225, 214)';
const WHITE = 'rgb(255, 255, 255)';
type Box = ReturnType<Page['locator']>;
const styleOf = (el: Box) =>
  el.evaluate((node) => {
    const style = getComputedStyle(node);
    return {
      bg: style.backgroundColor,
      image: style.backgroundImage,
      scale: style.scale,
      radius: style.borderRadius,
    };
  });
/** A computed style of a tile, waited for. */
const expectStyle = (
  el: Box,
  key: 'bg' | 'image' | 'scale' | 'radius',
  value: string,
  contains = false,
) =>
  expect
    .poll(async () => (await styleOf(el))[key])
    [contains ? 'toContain' : 'toBe'](value);
/** The round (or the square) of the icon of a tile, and its emoji image. */
const iconOf = (tile: Box) =>
  tile.locator('span.rounded-full[aria-hidden="true"]').first();
/** The two shades of a round: the gradient, as the browser writes it. */
const GRADIENTS = {
  coral: ['rgb(255, 160, 143)', 'rgb(255, 90, 122)'],
  mint: ['rgb(111, 232, 184)', 'rgb(22, 165, 156)'],
  honey: ['rgb(255, 215, 106)', 'rgb(255, 150, 58)'],
  lilac: ['rgb(205, 182, 255)', 'rgb(138, 104, 239)'],
} as const;
/** An icon is an emoji on a round in a vivid gradient, no white edge. */
const expectRound = async (
  tile: Box,
  emoji: string,
  tone: keyof typeof GRADIENTS,
) => {
  const round = iconOf(tile);
  await expect(round.locator('img')).toHaveAttribute(
    'src',
    `/emoji/${emoji}.png`,
  );
  const style = await round.evaluate((node) => {
    const computed = getComputedStyle(node);
    return {
      image: computed.backgroundImage,
      radius: computed.borderRadius,
      shadow: computed.boxShadow,
    };
  });
  for (const shade of GRADIENTS[tone]) expect(style.image).toContain(shade);
  expect(Number.parseFloat(style.radius)).toBeGreaterThan(1000);
  // The shadow is light, with no white ring.
  expect(style.shadow).not.toContain('rgb(255, 255, 255) 0px 0px 0px');
};
/** Pressed: the ground darkens and the tile shrinks to 95 %; released, not. */
const expectPressed = async (
  page: Page,
  tile: Box,
  pressed: string,
  options: { shrinks: boolean },
) => {
  // Away from the tab bar, which covers the foot of the page.
  await tile.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  const box = (await tile.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await expect.poll(async () => (await styleOf(tile)).bg).toBe(pressed);
  await expect
    .poll(async () => (await styleOf(tile)).scale)
    .toBe(options.shrinks ? '0.95' : '1');
  // Away from the tile before letting go: nothing opens.
  await page.mouse.move(2, 2);
  await page.mouse.up();
  await expect.poll(async () => (await styleOf(tile)).scale).not.toBe('0.95');
};

/** A head of « Qui veut quoi ? » has no ground: pressed, it only shrinks. */
const expectHeadShrinks = async (page: Page, head: Box, shrinks: boolean) => {
  await head.evaluate((el) => el.scrollIntoView({ block: 'center' }));
  const box = (await head.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await expect
    .poll(async () => (await styleOf(head)).scale)
    .toBe(shrinks ? '0.95' : '1');
  await page.mouse.move(2, 2);
  await page.mouse.up();
  await expect.poll(async () => (await styleOf(head)).scale).not.toBe('0.95');
};

/** Whom Hugo draws: the only legitimate way, the reveal of his own page. */
const drawnBy = async (api: APIRequestContext, token: string) =>
  (await ok(await api.post(`/api/p/${token}/reveal`))).receiver.name as string;

/** The home never holds the name of the one I drew. */
const neverNames = async (page: Page, who: Who, name: string) => {
  expect(name.length).toBeGreaterThan(0);
  await page.reload();
  await hydrated(page);
  await expect(page.getByTestId('home-panel').first()).toBeVisible();
  const raw = JSON.stringify(await ok(await who.api.get('/api/home')));
  expect(raw).not.toContain(name);
  await expect(page.locator('body')).not.toContainText(name);
};

test('V3AccueilOccasions: Zoé’s birthday, Christmas in one panel, the others in theirs', async ({
  page,
  playwright,
  baseURL,
}) => {
  const id = 'pan-occ';
  const hugo = await account(playwright, baseURL, id, 'Hugo', '🐧');
  const names = ['Mamie', 'Inès', 'Camille', 'Lou', 'Papi', 'Léa', 'Marc'];
  const others: Record<string, Who> = {};
  for (const name of names) {
    others[name] = await account(playwright, baseURL, id, name, '🐈');
  }
  const tonton = await account(playwright, baseURL, id, 'Tonton', '🎸');
  const karim = await account(playwright, baseURL, id, 'Karim', '🌻');
  // Hugo's birthday of Zoé, in twelve days: his list for her, and the box
  // of what he organises.
  const zoeParty = await makeParty(hugo, {
    category: 'birthday',
    name: 'L’anniversaire de Zoé aux panneaux',
    date: inDays(12),
  });
  await makeList(hugo, zoeParty, ['Zoé'], { ideas: 4 });
  // The office: its Secret Santa, drawn, three people with no list.
  const bureau = await makeParty(hugo, {
    category: 'christmas',
    name: 'Bureau, 3e étage',
    date: `${CHRISTMAS}-12-19`,
  });
  const bureauSanta = await makeSanta(hugo, bureau, {
    date: `${CHRISTMAS}-12-19`,
    draw: true,
    people: ['Zéphyrin', 'Wilfrid', 'Ysolde', 'Inès'].map((firstName) => ({
      firstName,
      email: addressOf(id, firstName),
    })),
  });
  // The family: drawn, with the game on, among those who hold lists.
  const famille = await makeParty(hugo, {
    category: 'christmas',
    name: 'Famille Camille',
    date: `${CHRISTMAS}-12-25`,
  });
  const familleSanta = await makeSanta(hugo, famille, {
    date: `${CHRISTMAS}-12-25`,
    draw: true,
    game: true,
    people: names.map((firstName) => ({
      firstName,
      email: addressOf(id, firstName),
    })),
  });
  // Chez Mamie: organised, no Secret Santa; a list of Hugo's there.
  const mamie = await makeParty(hugo, {
    category: 'christmas',
    name: 'Chez Mamie',
    date: `${CHRISTMAS}-12-24`,
  });
  await makeList(hugo, mamie, ['Léo', 'moi'], { ideas: 6 });
  // The lists of the others in the family: seven heads, one offered, one
  // in the office too (shown once).
  const lists: Record<string, { id: string; token: string }> = {};
  for (const name of names) {
    lists[name] = await makeList(others[name]!, famille, ['moi'], {
      ideas: name === 'Lou' ? 0 : name === 'Mamie' ? 2 : 5,
    });
  }
  await ok(
    await others.Inès!.api.post(`/api/parties/${bureau}/reused-list`, {
      data: { list: lists.Inès!.id },
    }),
  );
  await offer(hugo, lists.Mamie!.token, 1);
  // Tonton’s 40 years and a wedding: a single list each.
  const tontonParty = await makeParty(tonton, {
    category: 'birthday',
    name: 'Les 40 ans de Tonton',
    date: inDays(90),
  });
  const tontonList = await makeList(tonton, tontonParty, ['moi'], { ideas: 3 });
  await join(hugo, tontonList.token);
  const wedding = await makeParty(karim, {
    category: 'wedding',
    name: 'Le mariage de Karim',
    date: inDays(200),
  });
  const weddingList = await makeList(karim, wedding, ['moi'], { ideas: 2 });
  await join(hugo, weddingList.token);
  // He passes his turn at « Devine qui »: the tile says the day it ends.
  await ok(
    await hugo.api.post(`/api/p/${familleSanta.tokens.Hugo}/guess/skip`, {
      data: { skip: true },
    }),
  );

  await open(page, hugo);
  // In the order of the dates; Christmas in one panel.
  await expect(panelTitles(page)).toHaveText([
    'L’anniversaire de Zoé aux panneaux',
    `Noël ${CHRISTMAS}`,
    'Les 40 ans de Tonton',
    'Le mariage de Karim',
  ]);

  const birthday = panel(page, 'L’anniversaire de Zoé aux panneaux');
  await expect(birthday.getByTestId('panel-when')).toHaveText('dans 12 jours');
  // No tinted panel (ticket 213): a small label in capitals by type, over
  // the title on the left and the countdown on the right, on the ground of
  // the page; 14 px between the blocks of an occasion, 48 px between two.
  await expect(birthday.getByTestId('panel-label')).toHaveText('Anniversaire');
  await expect(birthday.getByTestId('panel-label')).toHaveCSS(
    'text-transform',
    'uppercase',
  );
  await expect(
    birthday.getByTestId('panel-label').locator('img'),
  ).toHaveAttribute('src', '/emoji/1f382.png');
  await expectStyle(birthday, 'bg', 'rgba(0, 0, 0, 0)');
  const label = (await birthday.getByTestId('panel-label').boundingBox())!;
  const heading = (await birthday
    .getByRole('heading', { level: 2 })
    .boundingBox())!;
  const when = (await birthday.getByTestId('panel-when').boundingBox())!;
  expect(label.y).toBeLessThan(heading.y);
  expect(when.x).toBeGreaterThan(heading.x + heading.width);
  expect(
    Math.abs(when.y + when.height / 2 - (heading.y + heading.height / 2)),
  ).toBeLessThan(12);
  const head = (await birthday
    .getByTestId('panel-label')
    .locator('..')
    .boundingBox())!;
  const first = (await birthday.getByTestId('home-organised').boundingBox())!;
  expect(first.y - (head.y + head.height)).toBeCloseTo(14, 0);
  await expect(birthday.getByTestId('home-mine')).toContainText(
    'Modifier ma liste de cadeaux',
  );
  // Whom it is for, nothing more; its icon is a rounded square.
  await expect(birthday.getByTestId('home-mine')).toContainText('Pour Zoé');
  await expect(birthday.getByTestId('home-mine')).not.toContainText('idées');
  const listIcon = birthday
    .getByTestId('home-mine')
    .getByTestId('home-list-icon');
  await expect(listIcon.locator('img')).toHaveAttribute(
    'src',
    '/emoji/1f382.png',
  );
  await expectStyle(listIcon, 'radius', '18px');
  await expectStyle(listIcon, 'image', 'linear-gradient', true);
  await expectStyle(birthday.getByTestId('home-mine'), 'bg', WHITE);
  // In a white box on the page, the press greys it and shrinks it.
  await expectPressed(
    page,
    birthday.getByTestId('home-mine'),
    'rgb(245, 238, 235)',
    { shrinks: true },
  );
  await expect(birthday.getByTestId('home-organised')).toContainText(
    'Organiser',
  );
  await expect(birthday.getByTestId('home-organised')).toContainText('membre');
  await expect(birthday.getByTestId('home-santa')).toHaveCount(0);

  const noel = panel(page, `Noël ${CHRISTMAS}`);
  const cards = noel.getByTestId('home-santa');
  await expect(cards).toHaveCount(2);
  await expect(noel.getByTestId('panel-label')).toHaveText('Noël');
  await expect(noel.getByTestId('panel-label').locator('img')).toHaveAttribute(
    'src',
    '/emoji/1f384.png',
  );
  const above = (await birthday.boundingBox())!;
  const below = (await noel.boundingBox())!;
  expect(below.y - (above.y + above.height)).toBeCloseTo(48, 0);
  // The office, first by its date: my draw and what I organise, side by
  // side; no launch, the draw is made.
  const office = cards.filter({ hasText: 'Bureau, 3e étage' });
  await expect(office).toContainText('Secret Santa');
  await expect(office.getByTestId('home-tile-draw')).toContainText(
    'À qui j’offre ?',
  );
  await expect(office.getByTestId('home-tile-organise')).toContainText(
    'Organiser',
  );
  await expect(office.getByTestId('home-tile-organise')).toContainText(
    '0 sur 5 ont vu',
  );
  await expect(office.getByTestId('home-launch')).toHaveCount(0);
  // The family: three tiles, the third in a line, under the other two.
  const family = cards.filter({ hasText: 'Famille Camille' });
  await expect(family.getByTestId('home-tile-draw')).toBeVisible();
  const game = family.getByTestId('home-tile-game');
  await expect(game).toContainText('Qui offre à qui ?');
  await expect(game).toContainText(/^Qui offre à qui \?Joue avant le \d+ /);
  await expect(game).toHaveAttribute(
    'href',
    new RegExp(`^/p/${familleSanta.tokens.Hugo}/devine$`),
  );
  const draw = await family.getByTestId('home-tile-draw').boundingBox();
  const follow = await family.getByTestId('home-tile-organise').boundingBox();
  expect(follow!.y).toBeGreaterThan(draw!.y + draw!.height - 1);
  expect(follow!.width).toBeGreaterThan(draw!.width * 1.8);
  // The occasion organised without a Secret Santa: its box, by its name.
  await expect(noel.getByTestId('home-organised')).toContainText(
    'Organiser Chez Mamie',
  );
  await expect(noel.getByTestId('home-organised')).toHaveAttribute(
    'href',
    `/e/${mamie}`,
  );
  await expect(noel.getByTestId('home-mine')).toContainText('Pour Léo et moi');
  // The box of what I organise: white on the panel, 📣 on a yellow round.
  const organised = noel.getByTestId('home-organised');
  await expectStyle(organised, 'bg', WHITE);
  await expectStyle(organised, 'image', 'none');
  await expectRound(organised, '1f4e3', 'honey');
  // « Qui veut quoi ? » is in the card of each Secret Santa, under its tiles
  // after a thin rule (ticket 217), not on the ground of the panel.
  await expect(noel.getByTestId('home-heads')).toHaveCount(2);
  for (const each of [office, family]) {
    const carousel = each.getByTestId('home-heads');
    await expect(carousel).toHaveCount(1);
    const inCard = (await each.boundingBox())!;
    const box = (await carousel.boundingBox())!;
    const tiles = (await each.getByTestId('home-tile-organise').boundingBox())!;
    expect(box.y).toBeGreaterThan(tiles.y + tiles.height);
    expect(box.y + box.height).toBeLessThan(inCard.y + inCard.height);
    await expect(carousel).toHaveCSS('border-top-width', '1px');
    await expect(carousel).toHaveCSS('border-top-color', 'rgb(241, 228, 218)');
  }
  // In a card, a tile is pale pink with no gradient: ✉️ on a coral round, 🕵️
  // on a green one; a third, in a line, is the same pink.
  const drawTile = family.getByTestId('home-tile-draw');
  await expectStyle(drawTile, 'bg', PINK);
  await expectStyle(drawTile, 'image', 'none');
  await expectRound(drawTile, '2709-fe0f', 'coral');
  await expectRound(game, '1f575-fe0f', 'mint');
  await expectRound(family.getByTestId('home-tile-organise'), '1f4e3', 'honey');
  await expectStyle(family.getByTestId('home-tile-organise'), 'bg', PINK);
  // « Qui veut quoi ? »: one offered first, then by first name, once each; a
  // list shown in two occasions (Inès, also in the office) is under the first.
  await expect(noel.getByRole('heading', { level: 3 })).toHaveText([
    'Qui veut quoi ?',
    'Qui veut quoi ?',
  ]);
  await expect(heads(noel)).toHaveCount(names.length);
  await expect(heads(office)).toHaveText([/Inès.*5 cadeaux/]);
  await expect(heads(family)).toHaveCount(names.length - 1);
  await expect(heads(family).first()).toContainText('Mamie');
  await expect(heads(family).first()).toContainText('1 prévu');
  await expect(heads(family).nth(1)).toContainText('Camille');
  await expect(heads(family).filter({ hasText: 'Lou' })).toContainText(
    'Encore vide',
  );
  await expect(heads(noel).filter({ hasText: 'Inès' })).toHaveCount(1);
  // My list heads each carousel: to write in both cards (none held there),
  // not in Chez Mamie, where I hold one (tickets 216 and 217; Q-094).
  await expect(noel.getByTestId('home-write')).toHaveCount(2);
  for (const each of [office, family]) {
    await expect(each.getByTestId('home-write')).toContainText('Ma liste');
    await expect(each.getByTestId('home-write')).toContainText('À écrire');
    const mineAt = (await each.getByTestId('home-write').boundingBox())!;
    const firstAt = (await heads(each).first().boundingBox())!;
    expect(mineAt.x).toBeLessThan(firstAt.x);
  }
  await expect(noel.getByTestId('home-mine')).toHaveCount(1);

  // Their own lists, in a panel each, in a card.
  const tontons = panel(page, 'Les 40 ans de Tonton');
  await expect(tontons.getByTestId('panel-when')).toHaveText(/\d/);
  await expect(tontons.getByTestId('home-single')).toContainText(
    'La liste de cadeaux de Tonton',
  );
  await expect(tontons.getByTestId('home-single')).toContainText(
    '3 idées de cadeaux',
  );
  await expect(tontons.getByTestId('home-heads')).toHaveCount(0);
  const weddings = panel(page, 'Le mariage de Karim');
  await expect(weddings.getByTestId('panel-label')).toHaveText('Mariage');
  await expect(
    weddings.getByTestId('panel-label').locator('img'),
  ).toHaveAttribute('src', '/emoji/1f48d.png');
  await expect(tontons.getByTestId('panel-label')).toHaveText('Anniversaire');
  await expect(weddings.getByTestId('home-single')).toContainText(
    'La liste de cadeaux de Karim',
  );

  expect(bureauSanta.id).toBeTruthy();
  await Promise.all(
    [hugo, tonton, karim, ...Object.values(others)].map((who) =>
      who.api.dispose(),
    ),
  );
});

test('the home never holds whom someone draws, in the page nor in its answer', async ({
  page,
  playwright,
  baseURL,
}) => {
  const id = 'pan-secret';
  const hugo = await account(playwright, baseURL, id, 'Hugo');
  const party = await makeParty(hugo, {
    category: 'christmas',
    name: 'Cercle secret',
    date: `${CHRISTMAS}-12-24`,
  });
  const santa = await makeSanta(hugo, party, {
    date: `${CHRISTMAS}-12-24`,
    draw: true,
    game: true,
    people: ['Zéphyrin', 'Wilfrid', 'Ysolde'].map((firstName) => ({
      firstName,
      email: addressOf(id, firstName),
    })),
  });
  await makeList(hugo, party, ['moi'], { ideas: 1 });
  const drawn = await drawnBy(hugo.api, santa.tokens.Hugo!);
  expect(['Zéphyrin', 'Wilfrid', 'Ysolde']).toContain(drawn);
  await open(page, hugo);
  await expect(page.getByTestId('home-tile-draw')).toContainText(
    'À qui j’offre ?',
  );
  await neverNames(page, hugo, drawn);
  // Nor the page of another's nor a word of the paired names in the link.
  await expect(page.getByTestId('home-tile-draw')).not.toContainText(drawn);
  await hugo.api.dispose();
});

test('« Qui veut quoi ? » defers to the finger and to the arrows, without a bar', async ({
  page,
  playwright,
  baseURL,
}) => {
  const id = 'pan-car';
  const hugo = await account(playwright, baseURL, id, 'Hugo');
  const names = ['Anna', 'Basile', 'Chloé', 'David', 'Emma', 'Fanny', 'Gaël'];
  const party = await makeParty(hugo, {
    category: 'christmas',
    name: 'Famille Carrousel',
    date: `${CHRISTMAS}-12-25`,
  });
  await makeSanta(hugo, party, {
    date: `${CHRISTMAS}-12-25`,
    people: names.map((firstName) => ({
      firstName,
      email: addressOf(id, firstName),
    })),
  });
  const holders: Who[] = [];
  for (const name of names) {
    const who = await account(playwright, baseURL, id, name);
    holders.push(who);
    await makeList(who, party, ['moi'], { ideas: 1 });
  }

  await open(page, hugo);
  const row = page.getByRole('group', { name: 'Qui veut quoi ?' });
  await expect(heads(row)).toHaveCount(names.length);
  // It overflows, and says nothing of a bar.
  await expect
    .poll(() =>
      row.evaluate((el) => ({
        wider: el.scrollWidth > el.clientWidth,
        scroll: getComputedStyle(el).overflowX,
        bar: getComputedStyle(el).scrollbarWidth,
      })),
    )
    .toEqual({ wider: true, scroll: 'auto', bar: 'none' });
  // The arrows go from one head to the next.
  await heads(row).first().focus();
  await page.keyboard.press('ArrowRight');
  await expect(heads(row).nth(1)).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(heads(row).nth(2)).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(heads(row).nth(1)).toBeFocused();
  // Going to the end brings the last head into view.
  await heads(row).last().focus();
  await expect
    .poll(() => row.evaluate((el) => el.scrollLeft))
    .toBeGreaterThan(0);
  // A head opens the list.
  await heads(row).first().click();
  await expect(page).toHaveURL(/\/l\/[^/?]+$/);
  await Promise.all([hugo, ...holders].map((who) => who.api.dispose()));
});

/**
 * « Qu'on voie que ça défile » (ticket 217): what the carousel shows of its
 * elements, measured. 64 px wide at least, 12 px apart, the row goes to the
 * edge of its card or of the screen, the last element shown is cut there, a
 * gradient wipes the last 16 %, each element catches (scroll-snap), no bar.
 */
const expectScrolls = async (
  row: Box,
  edge: () => Promise<number>,
  label: string,
) => {
  const items = row.locator('> a, > button');
  await expect(items.first()).toBeVisible();
  const boxes = await items.evaluateAll((nodes) =>
    nodes.map((node) => {
      const { x, width } = node.getBoundingClientRect();
      return { x, width };
    }),
  );
  const rowBox = (await row.boundingBox())!;
  const right = await edge();
  // The row goes up to the edge of the card or of the screen.
  expect(Math.abs(rowBox.x + rowBox.width - right), label).toBeLessThanOrEqual(
    1,
  );
  for (const [at, one] of boxes.entries()) {
    expect(one.width, `${label} #${at} wide`).toBeGreaterThanOrEqual(63.9);
    const previous = boxes[at - 1];
    if (previous) {
      expect(
        one.x - (previous.x + previous.width),
        `${label} #${at} gap`,
      ).toBeGreaterThan(11.5);
      expect(one.x - (previous.x + previous.width)).toBeLessThan(12.5);
    }
  }
  // One element is cut at the edge: it starts inside, ends beyond.
  const cut = boxes.filter(
    (one) => one.x < right - 1 && one.x + one.width > right + 1,
  );
  expect(cut, `${label}: one is cut at the edge`).toHaveLength(1);
  // About half of it is shown (a fifth to four fifths).
  const share = (right - cut[0]!.x) / cut[0]!.width;
  expect(share, label).toBeGreaterThanOrEqual(0.2);
  expect(share, label).toBeLessThanOrEqual(0.8);
  const style = await row.evaluate((el) => {
    const computed = getComputedStyle(el);
    return {
      mask: computed.maskImage,
      snap: computed.scrollSnapType,
      bar: computed.scrollbarWidth,
      overflow: computed.overflowX,
    };
  });
  expect(style.mask).toContain('linear-gradient');
  expect(style.mask).toContain('84%');
  // At the start, nothing is faded on the left.
  expect(style.mask).not.toContain('16%');
  expect(style.snap).toContain('x');
  expect(style.bar).toBe('none');
  expect(style.overflow).toBe('auto');
  // Scrolled to the end, only the left edge is faded: the last one is whole.
  await row.evaluate((el) => el.scrollTo({ left: el.scrollWidth }));
  await expect
    .poll(() => row.evaluate((el) => getComputedStyle(el).maskImage), label)
    .toMatch(/16%.*100%/);
  await expect
    .poll(() => row.evaluate((el) => getComputedStyle(el).maskImage), label)
    .not.toContain('84%');
  // And what has left is cut at the edge, where the row begins, as on the
  // right.
  await expect
    .poll(
      () =>
        row.evaluate((el) => {
          const edge = el.getBoundingClientRect().left;
          return Array.from(el.children).filter((child) => {
            const box = child.getBoundingClientRect();
            return box.left < edge - 1 && box.right > edge + 1;
          }).length;
        }),
      `${label}: one is cut at the left edge`,
    )
    .toBe(1);
  await row.evaluate((el) => el.scrollTo({ left: 0 }));
};

for (const width of [360, 430]) {
  test(`« Qui veut quoi ? » shows that it scrolls, in a card and on the ground, at ${width} px`, async ({
    page,
    playwright,
    baseURL,
  }) => {
    const id = `pan-edge-${width}`;
    const hugo = await account(playwright, baseURL, id, 'Hugo');
    const names = ['Anna', 'Basile', 'Chloé', 'David', 'Emma', 'Fanny', 'Gaël'];
    // A card: a Secret Santa with seven lists of others.
    const party = await makeParty(hugo, {
      category: 'christmas',
      name: 'Famille Bord',
      date: `${CHRISTMAS}-12-25`,
    });
    await makeSanta(hugo, party, {
      date: `${CHRISTMAS}-12-25`,
      people: names.map((firstName) => ({
        firstName,
        email: addressOf(id, firstName),
      })),
    });
    const holders: Who[] = [];
    for (const name of names) {
      const who = await account(playwright, baseURL, id, name);
      holders.push(who);
      await makeList(who, party, ['moi'], { ideas: 1 });
    }
    // The ground: an occasion without a Secret Santa, my list and six others.
    const bare = await makeParty(hugo, {
      category: 'birthday',
      name: 'Anniversaire sans carte',
      date: inDays(30),
    });
    const mine = await makeList(hugo, bare, ['moi'], { ideas: 3 });
    for (const name of names.slice(0, 6)) {
      const who = await account(playwright, baseURL, id, `${name}2`);
      holders.push(who);
      await join(who, mine.token);
      await makeList(who, bare, ['moi'], { ideas: 1 });
    }

    await page.setViewportSize({ width, height: 800 });
    await open(page, hugo);
    const inCard = panel(page, `Noël ${CHRISTMAS}`)
      .getByTestId('home-santa')
      .first();
    await expectScrolls(
      inCard.getByRole('group', { name: 'Qui veut quoi ?' }),
      async () => {
        const box = (await inCard.boundingBox())!;
        return box.x + box.width;
      },
      `card ${width}`,
    );
    // Up to the edge of the screen, on the ground.
    await expectScrolls(
      panel(page, 'Anniversaire sans carte').getByRole('group', {
        name: 'Qui veut quoi ?',
      }),
      async () => page.evaluate(() => document.documentElement.clientWidth),
      `ground ${width}`,
    );
    await Promise.all([hugo, ...holders].map((who) => who.api.dispose()));
  });
}

test('V3AccueilParticipante: my draw and the game to play, my list to write, the heads', async ({
  page,
  playwright,
  baseURL,
}) => {
  const id = 'pan-part';
  const camille = await account(playwright, baseURL, id, 'Camille');
  const sophie = await account(playwright, baseURL, id, 'Sophie', '🐈');
  const marc = await account(playwright, baseURL, id, 'Marc');
  const julie = await account(playwright, baseURL, id, 'Julie');
  const karim = await account(playwright, baseURL, id, 'Karim');
  const party = await makeParty(camille, {
    category: 'christmas',
    name: 'Bureau, 3e étage',
    date: `${CHRISTMAS}-12-19`,
  });
  const santa = await makeSanta(camille, party, {
    date: `${CHRISTMAS}-12-19`,
    draw: true,
    game: true,
    people: [sophie, marc, julie, karim].map((who) => ({
      firstName: who.firstName,
      email: who.email,
    })),
  });
  await makeList(marc, party, ['moi'], { ideas: 4 });
  await makeList(julie, party, ['moi'], { ideas: 2 });
  await makeList(karim, party, ['moi']);

  await open(page, sophie);
  await expect(panelTitles(page)).toHaveText([`Noël ${CHRISTMAS}`]);
  const card = page.getByTestId('home-santa');
  await expect(card).toHaveCount(1);
  await expect(card.getByTestId('home-tile-draw')).toContainText(
    'À qui j’offre ?',
  );
  await expect(card.getByTestId('home-tile-draw')).toHaveAttribute(
    'href',
    `/p/${santa.tokens.Sophie}`,
  );
  await expect(card.getByTestId('home-tile-game')).toContainText(
    'Qui offre à qui ?',
  );
  await expect(card.getByTestId('home-tile-game')).toContainText(
    /Joue avant le \d+ /,
  );
  // Not its organiser: no yellow tile, no launch, no box of what I organise.
  await expect(card.getByTestId('home-tile-organise')).toHaveCount(0);
  await expect(card.getByTestId('home-launch')).toHaveCount(0);
  await expect(page.getByTestId('home-organised')).toHaveCount(0);
  // My list is still to write: the first element of « Qui veut quoi ? » in
  // the card (ticket 217), a square in dashes with a red « + », « Ma liste »
  // and « À écrire » in red; never two of them. Nothing to take up: a touch
  // makes the list at once.
  const write = card.getByTestId('home-write');
  await expect(write).toContainText('Ma liste');
  await expect(write).toContainText('À écrire');
  await expect(write).toHaveAttribute('aria-label', 'Ma liste de cadeaux');
  await expect(write).toHaveJSProperty('tagName', 'BUTTON');
  await expect(page.getByTestId('home-write')).toHaveCount(1);
  await expect(write.getByText('Ma liste', { exact: true })).toHaveCSS(
    'font-weight',
    '800',
  );
  await expect(write.getByText('À écrire')).toHaveCSS(
    'color',
    'rgb(201, 52, 37)',
  );
  const dashed = write.getByTestId('home-mine-empty');
  await expect(dashed).toHaveCSS('border-top-style', 'dashed');
  await expect(dashed).toHaveCSS('border-top-width', '2px');
  await expect(dashed).toHaveCSS('border-top-color', 'rgb(216, 182, 168)');
  await expect(dashed).toHaveCSS('border-top-left-radius', '15px');
  await expect.poll(async () => (await dashed.boundingBox())!.width).toBe(52);
  await expect(dashed.locator('.iconify, svg').first()).toHaveCSS(
    'color',
    'rgb(217, 58, 43)',
  );
  // The carousel is inside the card, under its tiles, after a thin rule.
  const above = (await card.getByTestId('home-heads').boundingBox())!;
  const tile = (await card.getByTestId('home-tile-game').boundingBox())!;
  expect(above.y).toBeGreaterThan(tile.y + tile.height);
  await expect(
    page.locator('main > section > [data-testid="home-heads"]'),
  ).toHaveCount(0);
  await expectRound(card.getByTestId('home-tile-game'), '1f575-fe0f', 'mint');
  // The game's line is green; pressed, a tile darkens and shrinks, and with
  // reduced motion it darkens alone.
  await expectPressed(page, card.getByTestId('home-tile-game'), PINK_PRESSED, {
    shrinks: true,
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expectPressed(page, card.getByTestId('home-tile-game'), PINK_PRESSED, {
    shrinks: false,
  });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  // The others: Julie, Karim (still empty), Marc, by first name.
  await expect(heads(page)).toHaveText([
    /Julie.*2 cadeaux/,
    /Karim.*Encore vide/,
    /Marc.*4 cadeaux/,
  ]);

  await write.click();
  await expect(page).toHaveURL(/\/listes\/[^/?]+/);
  await Promise.all(
    [camille, sophie, marc, julie, karim].map((who) => who.api.dispose()),
  );
});

test('V3AccueilGrandParent: a list in a card, my list in a box, the lists of the family', async ({
  page,
  playwright,
  baseURL,
}) => {
  const id = 'pan-gp';
  const mamie = await account(playwright, baseURL, id, 'Mamie', '🤶');
  const hugo = await account(playwright, baseURL, id, 'Hugo', '🐧');
  const ines = await account(playwright, baseURL, id, 'Inès', '🐈');
  const papi = await account(playwright, baseURL, id, 'Papi', '🎅');
  const lou = await account(playwright, baseURL, id, 'Lou', '🍭');
  const parent = await account(playwright, baseURL, id, 'Parent');
  // Zoé's birthday: her list, a card of its own; Mamie offers one gift.
  const zoeParty = await makeParty(hugo, {
    category: 'birthday',
    name: 'L’anniversaire de Zoé aux panneaux',
    date: inDays(12),
  });
  const zoe = await makeList(hugo, zoeParty, ['Zoé'], { ideas: 4 });
  await join(mamie, zoe.token);
  await offer(mamie, zoe.token, 1);
  // Christmas: Hugo's list for four of them, Inès, Papi and Lou; and Mamie's.
  const noel = await makeParty(hugo, {
    category: 'christmas',
    name: 'Chez Mamie',
    date: `${CHRISTMAS}-12-24`,
  });
  const hugos = await makeList(hugo, noel, ['moi', 'Léo', 'Zoé', 'Anaïs'], {
    ideas: 6,
  });
  await join(mamie, hugos.token);
  await offer(mamie, hugos.token, 2);
  await makeList(mamie, noel, ['moi'], { ideas: 2 });
  await join(ines, hugos.token);
  await makeList(ines, noel, ['moi'], { ideas: 5 });
  await join(papi, hugos.token);
  await makeList(papi, noel, ['moi'], { ideas: 8 });
  await join(lou, hugos.token);
  await makeList(lou, noel, ['moi']);
  // Léo's birthday, later: his list is still empty.
  const leo = await makeParty(parent, {
    category: 'birthday',
    name: 'Les 6 ans de Léo',
    date: inDays(100),
  });
  const leos = await makeList(parent, leo, ['Léo']);
  await join(mamie, leos.token);

  await open(page, mamie);
  await expect(panelTitles(page)).toHaveText([
    'L’anniversaire de Zoé aux panneaux',
    `Noël ${CHRISTMAS}`,
    'Les 6 ans de Léo',
  ]);
  const birthday = panel(page, 'L’anniversaire de Zoé aux panneaux');
  await expect(birthday.getByTestId('home-single')).toContainText(
    'La liste de cadeaux de Zoé',
  );
  await expect(birthday.getByTestId('home-single')).toContainText(
    '4 idées de cadeaux · Tu offres 1 cadeau',
  );
  const christmas = panel(page, `Noël ${CHRISTMAS}`);
  await expect(christmas.getByTestId('home-santa')).toHaveCount(0);
  // Without a Secret Santa the carousel stays at the top of the section, on
  // the ground, my list first (ticket 217): the icon of the list in a square
  // (the people are round), « Ma liste » and its gifts under it.
  const ground = christmas.getByTestId('home-heads');
  await expect(ground).toHaveCount(1);
  await expect(ground).toHaveCSS('border-top-width', '0px');
  const title = (await christmas
    .getByRole('heading', { level: 2 })
    .boundingBox())!;
  const carousel = (await ground.boundingBox())!;
  expect(carousel.y - (title.y + title.height)).toBeLessThan(40);
  const mineHead = christmas.getByTestId('home-mine');
  await expect(mineHead).toHaveCount(1);
  await expect(mineHead).toContainText('Ma liste');
  await expect(mineHead).toContainText('2 cadeaux');
  await expect(mineHead).toHaveAttribute('aria-label', 'Ma liste de cadeaux');
  await expect(mineHead).toHaveAttribute('data-state', 'published');
  // Pressed, my list and the heads of the others shrink; without motion, not.
  await expectHeadShrinks(page, mineHead, true);
  await expectHeadShrinks(
    page,
    christmas.getByTestId('home-head').first(),
    true,
  );
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expectHeadShrinks(page, mineHead, false);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const square = mineHead.getByTestId('home-list-icon');
  await expect(square.locator('img')).toHaveAttribute(
    'src',
    '/emoji/1f384.png',
  );
  await expect.poll(async () => (await square.boundingBox())!.width).toBe(52);
  await expectStyle(square, 'radius', '15px');
  await expectStyle(square, 'image', 'linear-gradient', true);
  const mineAt = (await mineHead.boundingBox())!;
  expect(mineAt.x).toBeLessThan(
    (await heads(christmas).first().boundingBox())!.x,
  );
  // No box for my list any more: it is in the carousel.
  await expect(christmas.getByTestId('home-write')).toHaveCount(0);
  await expect(christmas.getByTestId('home-organised')).toHaveCount(0);
  // The list of a panel's single list stays in a card, with the round faces.
  await expect(
    birthday.getByTestId('home-single').getByTestId('home-list-icon'),
  ).toHaveCount(0);
  // Hugo's list, for four people, comes first of the others: she offers two.
  await expect(heads(christmas).first()).toContainText('Hugo et 3 autres');
  await expect(heads(christmas).first()).toContainText('2 prévus');
  await expect(heads(christmas).nth(1)).toContainText('Inès');
  await expect(heads(christmas).nth(1)).toContainText('5 cadeaux');
  await expect(heads(christmas).filter({ hasText: 'Lou' })).toContainText(
    'Encore vide',
  );
  const little = panel(page, 'Les 6 ans de Léo');
  await expect(little.getByTestId('home-single')).toContainText(
    'La liste de cadeaux de Léo',
  );
  await expect(little.getByTestId('home-single')).toContainText('Encore vide');
  // Nothing leads to the page of an occasion.
  await expect(page.locator('main a[href^="/e/"]')).toHaveCount(0);
  await Promise.all(
    [mamie, hugo, ines, papi, lou, parent].map((who) => who.api.dispose()),
  );
});

test('ticket 213: the verb at the head of my gift list, and the last days of the game', async ({
  page,
  playwright,
  baseURL,
}) => {
  const id = 'pan-verbs';
  const hugo = await account(playwright, baseURL, id, 'Hugo', '🐧');
  const camille = await account(playwright, baseURL, id, 'Camille');
  // A draft: « Publier »; a list with no gift yet: « Écrire »; each says
  // whom it is for, and the verb says where it stands.
  const draft = await makeParty(hugo, {
    category: 'birthday',
    name: 'Anniversaire du brouillon',
    date: inDays(20),
  });
  await makeList(hugo, draft, ['Zoé'], { ideas: 2, draft: true });
  const empty = await makeParty(hugo, {
    category: 'housewarming',
    name: 'Crémaillère de la liste vide',
    date: inDays(40),
  });
  await makeList(hugo, empty, ['Léo']);
  // The game ends in two days: the tile says how many are left.
  const famille = await makeParty(camille, {
    category: 'christmas',
    name: 'Famille Camille',
    date: `${CHRISTMAS}-12-25`,
  });
  await makeSanta(camille, famille, {
    date: `${CHRISTMAS}-12-25`,
    draw: true,
    game: true,
    gameEnds: new Date(Date.now() + 2 * 86_400_000).toISOString(),
    people: [
      { firstName: hugo.firstName, email: hugo.email },
      ...['Zéphyrin', 'Wilfrid'].map((firstName) => ({
        firstName,
        email: addressOf(id, firstName),
      })),
    ],
  });

  await open(page, hugo);
  const drafts = panel(page, 'Anniversaire du brouillon');
  await expect(drafts.getByTestId('home-mine')).toContainText(
    'Publier ma liste de cadeaux',
  );
  await expect(drafts.getByTestId('home-mine')).toContainText('Pour Zoé');
  const empties = panel(page, 'Crémaillère de la liste vide');
  // The housewarming has its own label and icon (ticket 214).
  await expect(empties.getByTestId('panel-label')).toHaveText('Crémaillère');
  await expect(
    empties.getByTestId('panel-label').locator('img'),
  ).toHaveAttribute('src', '/emoji/1f3e1.png');
  await expect(empties.getByTestId('home-mine')).toContainText(
    'Écrire ma liste de cadeaux',
  );
  await expect(empties.getByTestId('home-mine')).toContainText('Pour Léo');
  await expect(page.getByTestId('home-tile-game')).toContainText(
    'Plus que 2 jours pour jouer',
  );
  await Promise.all([hugo, camille].map((who) => who.api.dispose()));
});

test('V3AccueilDeuxListes: a list of mine in each card, the two draws, the heads', async ({
  page,
  playwright,
  baseURL,
}) => {
  const id = 'pan-two';
  const hugo = await account(playwright, baseURL, id, 'Hugo', '🐧');
  const camille = await account(playwright, baseURL, id, 'Camille');
  const mamie = await account(playwright, baseURL, id, 'Mamie', '🤶');
  const inesA = await account(playwright, baseURL, id, 'Inès', '🐈');
  const bureau = await makeParty(hugo, {
    category: 'christmas',
    name: 'Bureau, 3e étage',
    date: `${CHRISTMAS}-12-19`,
  });
  await makeSanta(hugo, bureau, {
    date: `${CHRISTMAS}-12-19`,
    draw: true,
    people: ['Zéphyrin', 'Wilfrid', 'Ysolde'].map((firstName) => ({
      firstName,
      email: addressOf(id, firstName),
    })),
  });
  // The office list is a draft with two gifts: nobody sees it.
  const draft = await makeList(hugo, bureau, ['moi'], {
    ideas: 2,
    draft: true,
  });
  const famille = await makeParty(camille, {
    category: 'christmas',
    name: 'Famille Camille',
    date: `${CHRISTMAS}-12-25`,
  });
  await makeSanta(camille, famille, {
    date: `${CHRISTMAS}-12-25`,
    draw: true,
    game: true,
    people: [hugo, mamie, inesA].map((who) => ({
      firstName: who.firstName,
      email: who.email,
    })),
  });
  await makeList(hugo, famille, ['Léo', 'Zoé', 'moi'], { ideas: 6 });
  await makeList(mamie, famille, ['moi'], { ideas: 1 });
  await makeList(inesA, famille, ['moi'], { ideas: 5 });

  await open(page, hugo);
  const cards = page.getByTestId('home-santa');
  await expect(cards).toHaveCount(2);
  const office = cards.filter({ hasText: 'Bureau, 3e étage' });
  const family = cards.filter({ hasText: 'Famille Camille' });
  // Each card has its own list of mine at the head of its carousel, and
  // never two side by side (ticket 217).
  await expect(page.getByTestId('home-mine')).toHaveCount(2);
  await expect(page.getByTestId('home-write')).toHaveCount(0);
  // The family one is published: the square of its icon, its gifts.
  const mineFamily = family.getByTestId('home-mine');
  await expect(mineFamily).toContainText('Ma liste');
  await expect(mineFamily).toContainText('cadeaux');
  await expect(mineFamily).toHaveAttribute('aria-label', 'Ma liste de cadeaux');
  const icon = mineFamily.getByTestId('home-list-icon');
  await expect.poll(async () => (await icon.boundingBox())!.width).toBe(52);
  await expectStyle(icon, 'radius', '15px');
  await expect(family.getByTestId('home-publish')).toHaveCount(0);
  // The office one is a draft: the icon paled in a square of grey dashes, the
  // eye crossed out in a small round, « Brouillon », and what a screen reader
  // hears says that nobody sees it.
  const mineOffice = office.getByTestId('home-mine');
  await expect(mineOffice).toHaveAttribute('data-state', 'draft');
  await expect(mineOffice).toContainText('Ma liste');
  await expect(mineOffice).toContainText('Brouillon');
  await expect(mineOffice).toHaveAttribute(
    'aria-label',
    'Ma liste de cadeaux, en brouillon : personne ne la voit',
  );
  await expect(mineOffice).toHaveAttribute('href', `/listes/${draft.id}`);
  const dashes = mineOffice.getByTestId('home-mine-draft');
  await expect(dashes).toHaveCSS('border-top-style', 'dashed');
  await expect(dashes).toHaveCSS('border-top-color', 'rgb(140, 134, 129)');
  await expect(dashes).toHaveCSS('border-top-left-radius', '15px');
  await expect.poll(async () => (await dashes.boundingBox())!.width).toBe(52);
  await expect(dashes.locator('.opacity-55')).toHaveCSS('opacity', '0.55');
  await expect(dashes.locator('.iconify, svg').first()).toBeVisible();
  // Under the carousel of the card, the tile that says it, with « Publier »
  // opening the list with its panel; the family has none (published).
  const publish = office.getByTestId('home-publish');
  await expect(publish).toContainText('Personne ne voit ta liste');
  await expect(publish).toContainText('Publier ma liste de cadeaux');
  await expect(publish).toHaveAttribute(
    'href',
    `/listes/${draft.id}?publier=1`,
  );
  await expectStyle(publish, 'bg', PINK);
  await expect(publish.getByText('Publier ma liste de cadeaux')).toHaveCSS(
    'color',
    'rgb(201, 52, 37)',
  );
  const carouselAt = (await office.getByTestId('home-heads').boundingBox())!;
  const publishAt = (await publish.boundingBox())!;
  expect(publishAt.y).toBeGreaterThan(carouselAt.y + carouselAt.height);
  await expect(page.getByTestId('home-publish')).toHaveCount(1);
  await expect(family.getByTestId('home-tile-game')).toBeVisible();
  // Not their organiser in the family: no yellow tile there.
  await expect(family.getByTestId('home-tile-organise')).toHaveCount(0);
  await expect(office.getByTestId('home-tile-organise')).toBeVisible();
  await expect(heads(page)).toHaveText([/Inès.*5 cadeaux/, /Mamie.*1 cadeau/]);
  await Promise.all(
    [hugo, camille, mamie, inesA].map((who) => who.api.dispose()),
  );
});

test('a list lives in one occasion: the occasion where I hold none asks me to write it, and offers the one I hold elsewhere', async ({
  page,
  playwright,
  baseURL,
}) => {
  const id = 'pan-one-each';
  const hugo = await account(playwright, baseURL, id, 'Hugo', '🐧');
  const camille = await account(playwright, baseURL, id, 'Camille');
  const mamie = await account(playwright, baseURL, id, 'Mamie', '🤶');
  const amis = await makeParty(camille, {
    category: 'christmas',
    name: 'Amis de Camille',
    date: `${CHRISTMAS}-12-20`,
  });
  await makeSanta(camille, amis, {
    date: `${CHRISTMAS}-12-20`,
    draw: true,
    people: [hugo, mamie].map((who) => ({
      firstName: who.firstName,
      email: who.email,
    })),
  });
  const famille = await makeParty(camille, {
    category: 'christmas',
    name: 'Famille Camille',
    date: `${CHRISTMAS}-12-25`,
  });
  await makeSanta(camille, famille, {
    date: `${CHRISTMAS}-12-25`,
    draw: true,
    people: [hugo, mamie].map((who) => ({
      firstName: who.firstName,
      email: who.email,
    })),
  });
  // My list is in the family only.
  await makeList(hugo, famille, ['Léo', 'Zoé', 'moi'], { ideas: 2 });

  await open(page, hugo);
  const cards = page.getByTestId('home-santa');
  await expect(cards).toHaveCount(2);
  const friends = cards.filter({ hasText: 'Amis de Camille' });
  const family = cards.filter({ hasText: 'Famille Camille' });
  // The friends hold none of mine: « À écrire » heads their carousel, once.
  await expect(friends.getByTestId('home-mine')).toHaveCount(0);
  await expect(friends.getByTestId('home-write')).toContainText('À écrire');
  // Something to take up: a button, not a link to the page of the draw.
  await expect(friends.getByTestId('home-write')).toHaveJSProperty(
    'tagName',
    'BUTTON',
  );
  // The family holds it: « Ma liste » and its gifts, and nothing to write.
  await expect(family.getByTestId('home-mine')).toContainText('Ma liste');
  await expect(family.getByTestId('home-mine')).toContainText('cadeaux');
  await expect(family.getByTestId('home-write')).toHaveCount(0);
  await expect(page.getByTestId('home-write')).toHaveCount(1);

  // It opens the choice in place, over the home: the list held in the
  // family can be taken.
  await friends.getByTestId('home-write').click();
  await expect(page).toHaveURL(/\/$/);
  const sheet = page.getByTestId('reuse-sheet');
  await expect(sheet).toBeVisible();
  await expect(sheet.getByTestId('reuse-list')).toHaveCount(1);
  await expect(sheet).toContainText('Famille Camille');
  await expect(page).toHaveURL(/\/$/);
  await Promise.all([hugo, camille, mamie].map((who) => who.api.dispose()));
});

test('V3AccueilAvantTirage: the draw not made, « Lancer le tirage », my list to write', async ({
  page,
  playwright,
  baseURL,
}) => {
  const id = 'pan-before';
  const hugo = await account(playwright, baseURL, id, 'Hugo', '🐧');
  const camille = await account(playwright, baseURL, id, 'Camille');
  const mamie = await account(playwright, baseURL, id, 'Mamie', '🤶');
  const famille = await makeParty(hugo, {
    category: 'christmas',
    name: 'Famille Camille',
    date: `${CHRISTMAS}-12-25`,
  });
  const familleSanta = await makeSanta(hugo, famille, {
    date: `${CHRISTMAS}-12-25`,
    people: [camille, mamie].map((who) => ({
      firstName: who.firstName,
      email: who.email,
    })),
  });
  const bureau = await makeParty(camille, {
    category: 'christmas',
    name: 'Bureau, 3e étage',
    date: `${CHRISTMAS}-12-19`,
  });
  await makeSanta(camille, bureau, {
    date: `${CHRISTMAS}-12-19`,
    people: [hugo].map((who) => ({
      firstName: who.firstName,
      email: who.email,
    })),
  });
  await makeList(mamie, famille, ['moi'], { ideas: 3 });
  await makeList(camille, famille, ['moi']);

  await open(page, hugo);
  await expect(panelTitles(page)).toHaveText([`Noël ${CHRISTMAS}`]);
  const family = page.getByTestId('home-santa').filter({
    hasText: 'Famille Camille',
  });
  const draw = family.getByTestId('home-tile-draw');
  await expect(draw).toContainText('Le tirage');
  await expect(draw).toContainText('Pas encore fait');
  await expect(family.getByTestId('home-tile-organise')).toContainText(
    '3 participants',
  );
  await expect(family.getByTestId('home-tile-game')).toHaveCount(0);
  // The one lively call, to the follow-up where the draw is run.
  const launch = family.getByTestId('home-launch');
  await expect(launch).toContainText('Lancer le tirage');
  // A line like the others: pale pink, 🎲 on the yellow round of « Organiser » (the same rights), no subtitle.
  await expectStyle(launch, 'bg', PINK);
  await expectStyle(launch, 'image', 'none');
  await expect(launch).toHaveText('Lancer le tirage');
  await expectRound(launch, '1f3b2', 'honey');
  await expectPressed(page, launch, PINK_PRESSED, { shrinks: true });
  await expect(launch).toHaveAttribute(
    'href',
    `/admin/${famille}/editions/${familleSanta.id}`,
  );
  await expect(family.getByTestId('home-write')).toContainText('Ma liste');
  await expect(family.getByTestId('home-write')).toContainText('À écrire');
  // The office: one tile only, in a line the width of the card, no launch.
  const office = page.getByTestId('home-santa').filter({
    hasText: 'Bureau, 3e étage',
  });
  await expect(office.getByTestId('home-launch')).toHaveCount(0);
  const single = await office.getByTestId('home-tile-draw').boundingBox();
  const card = await office.boundingBox();
  expect(single!.width).toBeGreaterThan(card!.width - 40);
  await expect(office.getByTestId('home-tile-draw')).toContainText(
    'Pas encore fait',
  );
  await expect(office.getByTestId('home-write')).toBeVisible();
  await expect(page.getByTestId('home-write')).toHaveCount(2);
  await expect(heads(page)).toHaveText([
    /Camille.*Encore vide/,
    /Mamie.*3 cadeaux/,
  ]);
  await launch.click();
  await expect(page).toHaveURL(
    new RegExp(`/admin/${famille}/editions/${familleSanta.id}$`),
  );
  await Promise.all([hugo, camille, mamie].map((who) => who.api.dispose()));
});

test('V3AccueilApresNoel: after the date, only the palmarès in white tiles and « Revoir Noël »', async ({
  page,
  playwright,
  baseURL,
}) => {
  const id = 'pan-after';
  const hugo = await account(playwright, baseURL, id, 'Hugo', '🐧');
  const tonton = await account(playwright, baseURL, id, 'Tonton', '🎸');
  const names = ['Zéphyrin', 'Wilfrid', 'Ysolde'];
  const parties = [] as { slug: string; santa: Santa }[];
  for (const [index, name] of ['Famille Camille', 'Bureau'].entries()) {
    const slug = await makeParty(hugo, {
      category: 'christmas',
      name,
      date: `${CHRISTMAS}-12-${index === 0 ? 25 : 19}`,
    });
    const santa = await makeSanta(hugo, slug, {
      date: `${CHRISTMAS}-12-${index === 0 ? 25 : 19}`,
      draw: true,
      game: true,
      people: names.map((firstName) => ({
        firstName,
        email: addressOf(id, `${firstName}${index}`),
      })),
    });
    parties.push({ slug, santa });
  }
  // The palmarès is out for both: its journal line is written.
  await seedSql(
    parties
      .map(
        ({ slug, santa }, index) =>
          `INSERT INTO audit_log (id, party_id, secret_santa_id, type, actor, created_at) VALUES ('pan-after-${index}', (SELECT id FROM parties WHERE slug = '${slug}'), '${santa.id}', 'guess_results_ready', 'system', '${new Date().toISOString()}');`,
      )
      .join(' '),
  );
  const mine = await makeList(hugo, parties[0]!.slug, ['moi'], { ideas: 2 });
  expect(mine.id).toBeTruthy();
  const tontonParty = await makeParty(tonton, {
    category: 'birthday',
    name: 'Les 40 ans de Tonton',
    date: `${CHRISTMAS + 1}-01-25`,
  });
  const tontonList = await makeList(tonton, tontonParty, ['moi'], { ideas: 3 });
  await join(hugo, tontonList.token);

  // The server still keeps them: it is its own day. The screen is read the
  // day after Christmas.
  await page.clock.install({ time: new Date(`${CHRISTMAS}-12-26T10:00:00`) });
  await open(page, hugo);
  const noel = panel(page, `Noël ${CHRISTMAS}`);
  await expect(noel.getByTestId('panel-when')).toHaveText(
    'c’était il y a 1 jour',
  );
  // White tiles, the occasion under each; nothing else of the season.
  await expect(noel.getByTestId('home-palmares')).toHaveCount(2);
  await expect(noel.getByTestId('home-palmares').first()).toContainText(
    'Le palmarès',
  );
  await expect(noel.getByTestId('home-palmares').first()).toContainText(
    'Bureau',
  );
  await expect(noel.getByTestId('home-palmares').nth(1)).toContainText(
    'Famille Camille',
  );
  await expect(noel.getByTestId('home-palmares').first()).toHaveAttribute(
    'href',
    /\/devine\/palmares$/,
  );
  // A white tile with its confetti, 🏆 on a green round, the occasion in green.
  const trophy = noel.getByTestId('home-palmares').first();
  await expectStyle(trophy, 'bg', WHITE);
  await expectRound(trophy, '1f3c6', 'mint');
  await expect(trophy.getByText('Bureau')).toHaveCSS(
    'color',
    'rgb(20, 147, 109)',
  );
  await expect(trophy.locator('span.absolute')).toHaveCount(20);
  for (const gone of [
    'home-santa',
    'home-mine',
    'home-organised',
    'home-heads',
    'home-write',
  ]) {
    await expect(noel.getByTestId(gone)).toHaveCount(0);
  }
  const review = noel.getByTestId('home-review');
  await expect(review).toContainText(`Revoir Noël ${CHRISTMAS}`);
  await expect(review).toHaveAttribute('href', '/evenements-passes');
  // The next occasion goes on as before.
  const tontons = panel(page, 'Les 40 ans de Tonton');
  await expect(tontons.getByTestId('panel-when')).toHaveText('dans 30 jours');
  await expect(tontons.getByTestId('home-single')).toContainText(
    '3 idées de cadeaux',
  );
  await neverNames(
    page,
    hugo,
    await drawnBy(hugo.api, parties[0]!.santa.tokens.Hugo!),
  );
  await expect(noel.getByTestId('home-review')).toBeVisible();
  await review.click();
  await expect(page).toHaveURL(/\/evenements-passes$/);
  await Promise.all([hugo, tonton].map((who) => who.api.dispose()));
});

test('ticket 220: my list is in the card of each occasion that has it', async ({
  page,
  playwright,
  baseURL,
}) => {
  const id = 'pan-two-cards';
  const hugo = await account(playwright, baseURL, id, 'Hugo', '🐧');
  const camille = await account(playwright, baseURL, id, 'Camille');
  const mamie = await account(playwright, baseURL, id, 'Mamie', '🤶');
  const people = [hugo, mamie].map((who) => ({
    firstName: who.firstName,
    email: who.email,
  }));
  const amis = await makeParty(camille, {
    category: 'christmas',
    name: 'Amis de Camille',
    date: `${CHRISTMAS}-12-20`,
  });
  await makeSanta(camille, amis, {
    date: `${CHRISTMAS}-12-20`,
    draw: true,
    people,
  });
  const famille = await makeParty(camille, {
    category: 'christmas',
    name: 'Famille Camille',
    date: `${CHRISTMAS}-12-25`,
  });
  await makeSanta(camille, famille, {
    date: `${CHRISTMAS}-12-25`,
    draw: true,
    people,
  });
  // Two gifts, shared in the family and, taken up, in the friends.
  const mine = await makeList(hugo, famille, ['Léo', 'moi'], { ideas: 2 });
  await ok(
    await hugo.api.post(`/api/parties/${amis}/reused-list`, {
      data: { list: mine.id },
    }),
  );

  await open(page, hugo);
  const cards = page.getByTestId('home-santa');
  await expect(cards).toHaveCount(2);
  // « Ma liste » heads the carousel of each card; nothing to write.
  for (const card of ['Amis de Camille', 'Famille Camille']) {
    await expect(
      cards.filter({ hasText: card }).getByTestId('home-mine'),
    ).toContainText('Ma liste');
  }
  await expect(page.getByTestId('home-write')).toHaveCount(0);
  await Promise.all([hugo, camille, mamie].map((who) => who.api.dispose()));
});
