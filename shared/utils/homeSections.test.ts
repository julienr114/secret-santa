import { describe, expect, it } from 'vitest';
import {
  COUNTDOWN_DAYS,
  gameClosing,
  headFaces,
  homePanels,
  launchOf,
  occasionLabel,
  orderHeads,
  organiseTiles,
  santaTiles,
  sectionBody,
  sectionWhen,
  tileRows,
  uniqueById,
  type PartyLike,
  type SectionBody,
  type SantaInput,
} from './homeSections';

const TODAY = '2026-12-02';

describe('sectionWhen', () => {
  it('counts down up to two months ahead, then says the day', () => {
    expect(sectionWhen('2026-12-14', TODAY)).toEqual({ kind: 'in', days: 12 });
    expect(sectionWhen('2026-12-25', TODAY)).toEqual({ kind: 'in', days: 23 });
    expect(sectionWhen('2027-01-31', TODAY)).toEqual({
      kind: 'in',
      days: COUNTDOWN_DAYS,
    });
    expect(sectionWhen('2027-02-08', TODAY)).toEqual({
      kind: 'on',
      date: '2027-02-08',
    });
  });

  it('says today, and how long ago after the date', () => {
    expect(sectionWhen(TODAY, TODAY)).toEqual({ kind: 'today' });
    expect(sectionWhen('2026-11-22', TODAY)).toEqual({ kind: 'ago', days: 10 });
  });

  it('says nothing without a date', () => {
    expect(sectionWhen(null, TODAY)).toBeNull();
  });
});

describe('occasionLabel', () => {
  it('gives each type its emoji and its word, « Occasion » for the others', () => {
    expect(occasionLabel('christmas')).toEqual({
      emoji: '🎄',
      key: 'home.label.christmas',
    });
    expect(occasionLabel('birthday')).toEqual({
      emoji: '🎂',
      key: 'home.label.birthday',
    });
    expect(occasionLabel('wedding')).toEqual({
      emoji: '💍',
      key: 'home.label.wedding',
    });
    expect(occasionLabel('birth')).toEqual({
      emoji: '🍼',
      key: 'home.label.birth',
    });
    expect(occasionLabel('housewarming')).toEqual({
      emoji: '🏡',
      key: 'home.label.housewarming',
    });
    expect(occasionLabel('other')).toEqual({
      emoji: '🎉',
      key: 'home.label.other',
    });
  });
});

describe('gameClosing', () => {
  it('counts the days left in the last three, and says nothing before', () => {
    expect(gameClosing(4)).toBeNull();
    expect(gameClosing(3)).toEqual({
      key: 'home.tile.playLast',
      params: { count: 3 },
    });
    expect(gameClosing(1)).toEqual({
      key: 'home.tile.playLast',
      params: { count: 1 },
    });
  });

  it('says it is the last day on the day it ends', () => {
    expect(gameClosing(0)).toEqual({ key: 'home.tile.playToday' });
  });
});

const santa = (over: Partial<SantaInput> = {}): SantaInput => ({
  mine: null,
  game: null,
  organiser: null,
  ...over,
});
const follow = (
  over: Partial<NonNullable<SantaInput['organiser']>> = {},
): NonNullable<SantaInput['organiser']> => ({
  to: '/admin/x/editions/1',
  status: 'drawn',
  revealed: false,
  participants: 8,
  viewed: 6,
  ...over,
});

describe('santaTiles', () => {
  it('gives my draw, the game and what I organise, in that order', () => {
    const tiles = santaTiles(
      santa({
        mine: { to: '/p/a', drawn: true, dot: false },
        game: {
          to: '/p/a/devine',
          state: 'waiting',
          mode: 'santa',
          endsAt: '2026-12-15T17:00:00Z',
          dot: false,
        },
        organiser: follow(),
      }),
    );
    expect(tiles.map((tile) => [tile.kind, tile.tone])).toEqual([
      ['draw', 'coral'],
      ['game', 'mint'],
      ['organise', 'honey'],
    ]);
  });

  it('gives each its emoji: ✉️ the draw, 🕵️ the game, 📣 what I organise (ticket 209)', () => {
    const tiles = santaTiles(
      santa({
        mine: { to: '/p/a', drawn: true, dot: false },
        game: {
          to: '/p/a/devine',
          state: 'play',
          mode: 'santa',
          endsAt: null,
          dot: false,
        },
        organiser: follow(),
      }),
    );
    expect(tiles.map((tile) => tile.emoji)).toEqual(['✉️', '🕵️', '📣']);
  });

  it('says « À qui j’offre ? » once drawn, and « Pas encore fait » before, without ever naming anyone', () => {
    const drawn = santaTiles(
      santa({ mine: { to: '/p/a', drawn: true, dot: false } }),
    );
    expect(drawn[0]?.title.key).toBe('home.tile.give');
    expect(drawn[0]?.text).toBeNull();
    const before = santaTiles(
      santa({ mine: { to: '/p/a', drawn: false, dot: false } }),
    );
    expect(before[0]?.title.key).toBe('home.tile.draw');
    expect(before[0]?.text?.key).toBe('home.tile.notDrawn');
  });

  it('lights the dot of my draw when something is new', () => {
    expect(
      santaTiles(santa({ mine: { to: '/p/a', drawn: true, dot: true } }))[0]
        ?.dot,
    ).toBe(true);
  });

  it('tells where the game stands: the day it ends, my turn, the palmarès', () => {
    const game = (state: 'waiting' | 'play' | 'played' | 'palmares') =>
      santaTiles(
        santa({
          game: {
            to: '/p/a/devine',
            state,
            mode: 'santa',
            endsAt: '2026-12-15T17:00:00Z',
            dot: false,
          },
        }),
      )[0]?.text;
    expect(game('waiting')).toMatchObject({
      key: 'home.tile.play',
      day: '2026-12-15T17:00:00Z',
    });
    expect(game('played')).toMatchObject({ key: 'home.tile.play' });
    expect(game('play')).toMatchObject({ key: 'home.tile.play' });
    expect(game('palmares')?.key).toBe('lines.game.palmares');
    expect(
      santaTiles(
        santa({
          game: {
            to: '/p/a/devine',
            state: 'waiting',
            mode: 'santa',
            endsAt: null,
            dot: false,
          },
        }),
      )[0]?.text,
    ).toBeNull();
  });

  it('keeps « À toi de jouer » when my turn comes without an end', () => {
    expect(
      santaTiles(
        santa({
          game: {
            to: '/p/a/devine',
            state: 'play',
            mode: 'santa',
            endsAt: null,
            dot: false,
          },
        }),
      )[0]?.text?.key,
    ).toBe('lines.game.play');
  });

  it('names the game by its action, from the mode (ticket 210)', () => {
    const title = (mode: 'santa' | 'all') =>
      santaTiles(
        santa({
          game: {
            to: '/p/a/devine',
            state: 'play',
            mode,
            endsAt: null,
            dot: false,
          },
        }),
      )[0]?.title.key;
    expect(title('santa')).toBe('lines.game.titleSanta');
    expect(title('all')).toBe('lines.game.titleAll');
  });

  it('gives the suivi of its organiser by the state of the draw', () => {
    const text = (over: Parameters<typeof follow>[0]) =>
      santaTiles(santa({ organiser: follow(over) }))[0];
    expect(text({ status: 'preparing' })?.text).toMatchObject({
      key: 'home.tile.participants',
      params: { count: 8 },
    });
    expect(text({})?.text).toMatchObject({
      key: 'home.tile.viewed',
      params: { viewed: 6, count: 8 },
    });
    expect(text({})?.textLong?.key).toBe('home.tile.viewedLong');
    expect(text({ viewed: 8 })?.text?.key).toBe('home.tile.allViewed');
    expect(text({ revealed: true })?.text?.key).toBe(
      'lines.organiser.revealed',
    );
    expect(text({ status: 'closed' })?.text?.key).toBe('lines.organiser.over');
  });

  it('has no tile for a Secret Santa I only see', () => {
    expect(santaTiles(santa())).toEqual([]);
  });
});

describe('organiseTiles', () => {
  it('gives « Le suivi » then the game, and never the draw', () => {
    const tiles = organiseTiles(
      santa({
        mine: { to: '/p/a', drawn: true, dot: false },
        game: {
          to: '/p/a/devine',
          state: 'waiting',
          mode: 'santa',
          endsAt: '2026-12-15T17:00:00Z',
          dot: false,
        },
        organiser: follow(),
      }),
    );
    expect(tiles.map((tile) => [tile.kind, tile.title.key])).toEqual([
      ['organise', 'party.organise.follow'],
      ['game', 'lines.game.titleSanta'],
    ]);
  });

  it('keeps the words of the follow-up: how many saw their draw', () => {
    const [tile] = organiseTiles(santa({ organiser: follow() }));
    expect(tile?.text).toEqual({
      key: 'home.tile.viewed',
      params: { viewed: 6, count: 8 },
    });
  });

  it('has no tile for a Secret Santa I do not organise', () => {
    expect(
      organiseTiles(santa({ mine: { to: '/p/a', drawn: true, dot: false } })),
    ).toEqual([]);
  });
});

describe('launchOf', () => {
  it('offers « Lancer le tirage » to its organiser before the draw only', () => {
    expect(
      launchOf(santa({ organiser: follow({ status: 'preparing' }) })),
    ).toBe('/admin/x/editions/1');
    expect(launchOf(santa({ organiser: follow() }))).toBeNull();
    expect(
      launchOf(santa({ mine: { to: '/p/a', drawn: false, dot: false } })),
    ).toBeNull();
  });
});

describe('tileRows', () => {
  it('puts two side by side, a third in a line, a single one in a line', () => {
    expect(tileRows([1])).toEqual({ pair: [], lines: [1] });
    expect(tileRows([1, 2])).toEqual({ pair: [1, 2], lines: [] });
    expect(tileRows([1, 2, 3])).toEqual({ pair: [1, 2], lines: [3] });
    expect(tileRows([])).toEqual({ pair: [], lines: [] });
  });
});

describe('orderHeads', () => {
  const head = (
    name: string,
    over: Partial<{ followed: boolean; offered: number; fresh: boolean }> = {},
  ) => ({ name, followed: false, offered: 0, fresh: false, ...over });

  it('puts those I follow first, then where I offer or something is new, then the others by first name', () => {
    expect(
      orderHeads([
        head('Lou'),
        head('Camille', { fresh: true }),
        head('Zoé', { followed: true }),
        head('Inès'),
        head('Mamie', { offered: 2 }),
        head('Anaïs', { followed: true }),
      ]).map((one) => one.name),
    ).toEqual(['Anaïs', 'Zoé', 'Camille', 'Mamie', 'Inès', 'Lou']);
  });

  it('leaves the list it was given alone', () => {
    const given = [head('B'), head('A')];
    orderHeads(given);
    expect(given.map((one) => one.name)).toEqual(['B', 'A']);
  });
});

describe('uniqueById', () => {
  it('keeps the first of each id', () => {
    expect(
      uniqueById([
        { id: 'a', n: 1 },
        { id: 'b', n: 2 },
        { id: 'a', n: 3 },
      ]),
    ).toEqual([
      { id: 'a', n: 1 },
      { id: 'b', n: 2 },
    ]);
  });
});

describe('headFaces', () => {
  it('shows one alone, two for two, and « +N » beyond', () => {
    expect(headFaces(['a'])).toEqual({ shown: ['a'], more: 0 });
    expect(headFaces(['a', 'b'])).toEqual({ shown: ['a', 'b'], more: 0 });
    expect(headFaces(['a', 'b', 'c'])).toEqual({ shown: ['a', 'b'], more: 1 });
    expect(headFaces(['a', 'b', 'c', 'd'])).toEqual({
      shown: ['a', 'b'],
      more: 2,
    });
    expect(headFaces([])).toEqual({ shown: [], more: 0 });
  });
});

type TestParty = PartyLike & {
  slug: string;
  category: 'christmas' | 'birthday';
  date: string | null;
};
const party = (slug: string, over: Partial<TestParty> = {}): TestParty => ({
  slug,
  category: 'christmas',
  date: '2026-12-25',
  organises: false,
  prepare: null,
  resume: null,
  secretSantas: [],
  mine: null,
  others: [],
  ...over,
});
const other = (id: string, name = id) => ({
  id,
  name,
  followed: false,
  offered: 0,
  fresh: false,
});

describe('homePanels', () => {
  it('makes a panel per occasion, one for Christmas of a year, « Bientôt » after it', () => {
    const panels = homePanels([
      party('noel-a', { date: '2026-12-25' }),
      party('zoe', { category: 'birthday', date: '2026-12-14' }),
      party('noel-b', { date: '2026-12-19' }),
      party('tonton', { category: 'birthday', date: '2027-02-08' }),
    ]);
    expect(
      panels.map((panel) =>
        panel.kind === 'soon'
          ? 'soon'
          : `${panel.key}:${panel.date}:${panel.parties.map((p) => p.slug).join('+')}`,
      ),
    ).toEqual([
      'zoe:2026-12-14:zoe',
      'season-2026:2026-12-25:noel-b+noel-a',
      'soon',
      'tonton:2027-02-08:tonton',
    ]);
  });
});

describe('sectionBody', () => {
  const card = { mine: null };
  const taking = { mine: { to: '/p/x' } };
  const meOf = (body: SectionBody<TestParty>, at: number) => {
    const me = body.cards[at]?.who?.me;
    return me
      ? `${me.kind}:${me.kind === 'mine' ? me.mine.id : me.party.slug}`
      : null;
  };

  it('puts my list first in the carousel of the first card of its occasion, once', () => {
    const body = sectionBody([
      party('a', { secretSantas: [card, card], mine: { id: 'l1' } }),
    ]);
    expect(meOf(body, 0)).toBe('mine:l1');
    expect(body.cards[1]?.who).toBeNull();
    expect(body.boxes).toEqual([]);
    expect(body.ground).toBeNull();
  });

  it('shows my list in the card of each occasion that has it, the message of a draft only under the first', () => {
    const body = sectionBody([
      party('a', { secretSantas: [card], mine: { id: 'l1' } }),
      party('b', { secretSantas: [card], mine: { id: 'l1' } }),
    ]);
    expect(meOf(body, 0)).toBe('mine:l1');
    expect(meOf(body, 1)).toBe('mine:l1');
    expect(
      body.cards.map((one) => (one.who?.me as { again?: boolean })?.again),
    ).toEqual([false, true]);
    expect(body.boxes).toEqual([]);
    expect(body.resumes).toEqual([]);
  });

  it('keeps my list in the box of an occasion without a Secret Santa, even when it is in a card above', () => {
    const body = sectionBody([
      party('a', { secretSantas: [card], mine: { id: 'l1' } }),
      party('b', { mine: { id: 'l1' } }),
    ]);
    expect(meOf(body, 0)).toBe('mine:l1');
    expect(body.boxes.map((box) => box.mine.id)).toEqual(['l1']);
    expect(body.resumes).toEqual([]);
    expect(body.ground).toBeNull();
  });

  it('shows it once in an occasion with two Secret Santa: the first card only (Q-095)', () => {
    const body = sectionBody([
      party('a', { secretSantas: [card, card], mine: { id: 'l1' } }),
    ]);
    expect(body.cards.map((_, at) => meOf(body, at))).toEqual([
      'mine:l1',
      null,
    ]);
  });

  it('puts my list alone in an occasion without a Secret Santa in its violet box', () => {
    const body = sectionBody([party('a', { mine: { id: 'l1' } })]);
    expect(body.boxes.map((box) => box.mine.id)).toEqual(['l1']);
    expect(body.ground).toBeNull();
    expect(body.cards).toEqual([]);
  });

  it('puts an occasion I organise without a Secret Santa in a yellow box, not one with a card', () => {
    const body = sectionBody([
      party('a', { organises: true }),
      party('b', { organises: true, secretSantas: [card] }),
    ]);
    expect(body.organised.map((one) => one.slug)).toEqual(['a']);
  });

  it('offers to write my list once in each occasion where I hold none, at the head of the carousel of its first card', () => {
    const body = sectionBody([
      party('a', { secretSantas: [taking, taking] }),
      party('b', { secretSantas: [taking] }),
    ]);
    expect(body.cards.map((_, at) => meOf(body, at))).toEqual([
      'write:a',
      null,
      'write:b',
    ]);
    expect(body.resumes).toEqual([]);
  });

  it('offers it in the occasion without a list even when I hold one in another occasion of the panel', () => {
    const body = sectionBody([
      party('a', { secretSantas: [taking], mine: { id: 'l1' } }),
      party('b', { secretSantas: [taking] }),
      party('c', { organises: true }),
    ]);
    expect(body.cards.map((_, at) => meOf(body, at))).toEqual([
      'mine:l1',
      'write:b',
    ]);
    // Writing my list is no box of its own (ticket 230).
    expect(body.resumes).toEqual([]);
  });

  it('offers it also to one who only organises the Secret Santa', () => {
    const body = sectionBody([party('a', { secretSantas: [card] })]);
    expect(meOf(body, 0)).toBe('write:a');
  });

  it('keeps « Qui veut quoi ? » of an occasion with a Secret Santa in its card, the lists of others once in the whole panel', () => {
    const body = sectionBody([
      party('a', {
        secretSantas: [card],
        others: [other('x', 'Zoé'), other('y', 'Inès')],
      }),
      party('b', {
        secretSantas: [card],
        others: [other('y', 'Inès'), other('z', 'Camille')],
      }),
    ]);
    expect(body.cards.map((one) => one.who?.heads.map((h) => h.id))).toEqual([
      ['y', 'x'],
      ['z'],
    ]);
    expect(body.ground).toBeNull();
  });

  it('puts the carousel of the occasions without a Secret Santa on the ground, my list first', () => {
    const body = sectionBody([
      party('a', {
        mine: { id: 'l1' },
        others: [other('x', 'Zoé'), other('y', 'Inès')],
      }),
    ]);
    expect(body.ground?.me?.kind).toBe('mine');
    expect(body.ground?.heads.map((one) => one.id)).toEqual(['y', 'x']);
    expect(body.boxes).toEqual([]);
    expect(body.resumes).toEqual([]);
  });

  it('puts the offer to write at the head of the carousel of the ground when there are lists to show', () => {
    const body = sectionBody([
      party('a', { others: [other('x'), other('y')] }),
    ]);
    expect(body.ground?.me).toMatchObject({ kind: 'write' });
    expect(body.resumes).toEqual([]);
  });

  it('has no box to write my list when nothing carries it (ticket 230)', () => {
    const body = sectionBody([party('a')]);
    expect(body.resumes).toEqual([]);
    expect(body.ground).toBeNull();
  });

  it('keeps the box that takes up last year’s list', () => {
    const body = sectionBody([party('a', { resume: 'old' })]);
    expect(body.resumes.map((one) => one.slug)).toEqual(['a']);
  });

  it('keeps the box of my list and the offer of each other occasion, one entry per occasion', () => {
    const body = sectionBody([
      party('a', { others: [other('x'), other('y')] }),
      party('b', { mine: { id: 'l1' } }),
    ]);
    expect(body.ground?.me).toMatchObject({ kind: 'write' });
    expect(body.boxes.map((box) => box.party.slug)).toEqual(['b']);
  });

  it('shows the heads once each, in order, without the lists I hold', () => {
    const body = sectionBody([
      party('a', { others: [other('x', 'Zoé'), other('y', 'Inès')] }),
      party('b', { others: [other('y', 'Inès'), other('z', 'Camille')] }),
    ]);
    expect(body.ground?.heads.map((one) => one.id)).toEqual(['z', 'y', 'x']);
    expect(body.single).toBeNull();
  });

  it('shows a single list of someone else in a card, with nothing else in the panel', () => {
    const body = sectionBody([party('a', { others: [other('x')] })]);
    expect(body.single?.id).toBe('x');
    expect(body.ground).toBeNull();
    expect(body.resumes).toEqual([]);
  });

  it('keeps a carousel when there is something else in the panel than the single list', () => {
    const body = sectionBody([
      party('a', { organises: true, others: [other('x')] }),
    ]);
    expect(body.single).toBeNull();
    expect(body.ground?.heads.map((one) => one.id)).toEqual(['x']);
    expect(body.ground?.me).toMatchObject({ kind: 'write' });
  });

  it('gathers what is to prepare', () => {
    const body = sectionBody([party('a', { organises: true, prepare: 2027 })]);
    expect(body.prepares.map((one) => one.slug)).toEqual(['a']);
  });
});
