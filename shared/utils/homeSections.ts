import { daysBetween, homeBlocks } from './homeParties';
import type { PartyCategory } from './categories';
import { stackOf, type Stack } from './lists';
import type { GameState, LinePart } from './lines';

// The sections of the home (docs/spec/v3/accueil-et-creation.md, « L'accueil
// », tickets 205 and 213): the label of an occasion, what a section says of
// its date, the tiles of a Secret Santa, what a section holds and in which
// order, the heads of « Qui veut quoi ? ». Pure: the server gives the facts,
// the components translate.

/** How many days ahead a panel counts down; farther, it says the day. */
export const COUNTDOWN_DAYS = 60;

const part = (key: string, params?: LinePart['params']): LinePart =>
  params ? { key, params } : { key };

/** What the small label over an occasion says: an emoji and a word. */
export type OccasionLabel = { emoji: string; key: string };

/**
 * The small label in capitals over an occasion, by its type: « 🎄 Noël »,
 * « 🎂 Anniversaire », « 💍 Mariage », « 🍼 Naissance », else « 🎉 Occasion »
 * (the housewarming too). The only place of the home with the emoji of a
 * category.
 * @param category - The category of the occasion.
 * @returns Its emoji and the key of its word.
 */
export const occasionLabel = (category: PartyCategory): OccasionLabel => {
  const known = {
    christmas: '🎄',
    birthday: '🎂',
    wedding: '💍',
    birth: '🍼',
    housewarming: '🏡',
  } as const;
  return category in known
    ? {
        emoji: known[category as keyof typeof known],
        key: `home.label.${category}`,
      }
    : { emoji: '🎉', key: 'home.label.other' };
};

/** The last days of the game, when it says how many are left. */
export const GAME_LAST_DAYS = 3;

/**
 * What the tile of the game says in its last days, from the day it ends
 * (« Plus que 3 jours pour jouer »).
 * @param daysLeft - Whole days from today to the day the game ends, both
 *   read where the person is.
 * @returns The words; null before the last days: the day is said instead.
 */
export const gameClosing = (daysLeft: number): LinePart | null => {
  if (daysLeft > GAME_LAST_DAYS) return null;
  return daysLeft <= 0
    ? part('home.tile.playToday')
    : part('home.tile.playLast', { count: daysLeft });
};

/** What a panel says on its right. */
export type SectionWhen =
  | { kind: 'in'; days: number }
  | { kind: 'today' }
  | { kind: 'ago'; days: number }
  | { kind: 'on'; date: string };

/**
 * The date of a panel, in words: « dans 12 jours » up to two months
 * ahead, « 8 févr. » beyond, « aujourd'hui », « c'était il y a 10 jours ».
 * @param date - Its day, « 2026-12-25 »; null while nobody gave it.
 * @param today - « 2026-12-02 ».
 * @returns What to say, or null without a date.
 */
export const sectionWhen = (
  date: string | null,
  today: string,
): SectionWhen | null => {
  if (!date) return null;
  const days = daysBetween(today, date);
  if (days < 0) return { kind: 'ago', days: -days };
  if (days === 0) return { kind: 'today' };
  return days <= COUNTDOWN_DAYS ? { kind: 'in', days } : { kind: 'on', date };
};

/** What the tiles of a Secret Santa need of it. */
export type SantaInput = {
  /** My page, when I take part. */
  mine: { to: string; drawn: boolean; dot: boolean } | null;
  game: {
    to: string;
    state: GameState;
    /** The game: « Qui m'offre ? » (`santa`) or « Qui offre à qui ? » (`all`). */
    mode: 'santa' | 'all';
    endsAt: string | null;
    dot: boolean;
  } | null;
  /** Its follow-up, when I organise it. */
  organiser: {
    to: string;
    status: 'preparing' | 'drawn' | 'closed';
    revealed: boolean;
    participants: number;
    viewed: number;
  } | null;
};

/** The colour of the round of a tile or a box. */
export type Tone = 'coral' | 'mint' | 'honey' | 'lilac' | 'slate' | 'pink';

/** The words of a tile: a text, or the day the game ends (`gameClosing`). */
export type TilePart = LinePart & { day?: string };

/** A tile of a Secret Santa's card, before its words are read. */
export type SantaTile = {
  kind: 'draw' | 'game' | 'organise';
  to: string;
  tone: Tone;
  /** The emoji of its round. */
  emoji: string;
  title: LinePart;
  /** The line of colour; none when it says nothing. */
  text: TilePart | null;
  /** The same text when the tile lies in a line, with room to say more. */
  textLong: TilePart | null;
  dot: boolean;
};

/**
 * The tiles of a Secret Santa, in their order: my draw (✉️ coral), the
 * game (🕵️ green), « Organiser » (📣 yellow). Never whom I drew.
 * @param santa - What I am to it.
 * @returns The tiles; none for a Secret Santa I only see.
 */
export const santaTiles = (santa: SantaInput): SantaTile[] => {
  const { mine, game, organiser } = santa;
  const draw: SantaTile[] = mine
    ? [
        {
          kind: 'draw',
          to: mine.to,
          tone: 'coral',
          emoji: '✉️',
          title: part(mine.drawn ? 'home.tile.give' : 'home.tile.draw'),
          text: mine.drawn ? null : part('home.tile.notDrawn'),
          textLong: null,
          dot: mine.dot,
        },
      ]
    : [];
  const play: SantaTile[] = game
    ? [
        {
          kind: 'game',
          to: game.to,
          tone: 'mint',
          emoji: '🕵️',
          title: part(
            game.mode === 'all'
              ? 'lines.game.titleAll'
              : 'lines.game.titleSanta',
          ),
          text:
            game.state === 'palmares'
              ? part('lines.game.palmares')
              : game.endsAt
                ? { ...part('home.tile.play'), day: game.endsAt }
                : game.state === 'play'
                  ? part('lines.game.play')
                  : null,
          textLong: null,
          dot: game.dot,
        },
      ]
    : [];
  const organise: SantaTile[] = organiser
    ? [
        {
          kind: 'organise',
          to: organiser.to,
          tone: 'honey',
          emoji: '📣',
          title: part('home.tile.organise'),
          text: organiserText(organiser),
          textLong:
            organiser.status === 'drawn' &&
            !organiser.revealed &&
            organiser.viewed < organiser.participants
              ? part('home.tile.viewedLong', {
                  viewed: organiser.viewed,
                  count: organiser.participants,
                })
              : null,
          dot: false,
        },
      ]
    : [];
  return [...draw, ...play, ...organise];
};

/**
 * What the yellow tile says of a Secret Santa I organise: its number of
 * participants before the draw, then how many saw their draw.
 * @param organiser - Its follow-up.
 * @returns The text.
 */
const organiserText = (
  organiser: NonNullable<SantaInput['organiser']>,
): TilePart => {
  const { status, participants, viewed, revealed } = organiser;
  if (status === 'closed') return part('lines.organiser.over');
  if (status === 'preparing') {
    return part('home.tile.participants', { count: participants });
  }
  if (revealed) return part('lines.organiser.revealed');
  return viewed < participants
    ? part('home.tile.viewed', { viewed, count: participants })
    : part('home.tile.allViewed');
};

/**
 * « Lancer le tirage »: the organiser's one lively call, while the draw is
 * not made.
 * @param santa - What I am to it.
 * @returns Where it leads, or null when there is nothing to launch.
 */
export const launchOf = (santa: SantaInput): string | null =>
  santa.organiser?.status === 'preparing' ? santa.organiser.to : null;

/**
 * How the tiles of a card lie: two a row at most; a third takes the whole
 * row below, as a line; a card with one tile shows it as a line.
 * @param tiles - The tiles, in their order.
 * @returns The tiles side by side, and those in a line.
 */
export const tileRows = <T>(tiles: readonly T[]): { pair: T[]; lines: T[] } =>
  tiles.length === 1
    ? { pair: [], lines: [...tiles] }
    : { pair: tiles.slice(0, 2), lines: tiles.slice(2) };

/** What the order of the heads needs of a list. */
export type HeadOrder = {
  followed: boolean;
  /** How many gifts I offer on it. */
  offered: number;
  /** A news not seen yet. */
  fresh: boolean;
  /** The first name it is under. */
  name: string;
};

/**
 * The order of the heads of « Qui veut quoi ? »: the lists I follow, then
 * those where I offer or where something is new, then the others by first
 * name. No other sign.
 * @param heads - The lists, in any order.
 * @returns The same, ordered.
 */
export const orderHeads = <T extends HeadOrder>(heads: readonly T[]): T[] => {
  const rank = (head: T) =>
    head.followed ? 0 : head.offered > 0 || head.fresh ? 1 : 2;
  return heads.toSorted(
    (a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name),
  );
};

/**
 * Keeps the first of each id: a list in two occasions of a panel is one head.
 * @param items - The items, in their order.
 * @returns Each id once.
 */
export const uniqueById = <T extends { id: string }>(
  items: readonly T[],
): T[] =>
  items.filter(
    (item, index) => items.findIndex((other) => other.id === item.id) === index,
  );

/** What the body of a panel needs of an occasion. */
export type PartyLike = {
  organises: boolean;
  /** « Préparer Noël 2027 »: the year to prepare, for its organiser. */
  prepare: number | null;
  /** « Reprendre ma liste de l'an dernier »: the list to take again. */
  resume: string | null;
  secretSantas: readonly { mine: unknown | null }[];
  mine: { id: string } | null;
  others: readonly (HeadOrder & { id: string })[];
};

/**
 * My list at the head of « Qui veut quoi ? » (ticket 217): the list I hold in
 * the occasion, or the offer to write it (a list is born in one occasion).
 */
export type MeEntry<P extends PartyLike> =
  | {
      kind: 'mine';
      party: P;
      mine: NonNullable<P['mine']>;
      /** Already shown in an occasion above: no message under it again. */
      again: boolean;
    }
  | { kind: 'write'; party: P };

/** « Qui veut quoi ? »: my list first, then the lists of the others. */
export type WhoWants<P extends PartyLike> = {
  me: MeEntry<P> | null;
  heads: P['others'][number][];
};

/** What a panel holds, in its order. */
export type SectionBody<P extends PartyLike> = {
  /**
   * A card per Secret Santa; its occasion's « Qui veut quoi ? » is in the
   * first one (my list, then the lists of the occasion), once.
   */
  cards: {
    party: P;
    santa: P['secretSantas'][number];
    who: WhoWants<P> | null;
  }[];
  /**
   * « Qui veut quoi ? » of the occasions without a Secret Santa, at the top
   * of the panel on the ground; null when there is nothing to carry.
   */
  ground: WhoWants<P> | null;
  /** An occasion I organise without a Secret Santa: a yellow box. */
  organised: P[];
  /** My list of an occasion without a carousel for it: a violet box. */
  boxes: { party: P; mine: NonNullable<P['mine']> }[];
  /**
   * « Reprendre ma liste de l'an dernier », in a violet box. Writing my list
   * is no box on its own any more (ticket 230): it is the first line of the
   * carousel of an occasion, « Ma liste · À écrire ».
   */
  resumes: P[];
  /** « Préparer Noël 2027 », for the organiser of the occasion. */
  prepares: P[];
  /** The only list of the panel, shown in a card instead of the heads. */
  single: P['others'][number] | null;
};

/**
 * What a panel of the home holds: the cards of its Secret Santa, each with
 * its « Qui veut quoi ? », the boxes, the carousel of the occasions without
 * a Secret Santa. My list is first in the carousel of each occasion it is
 * in (the message of a draft only under the first); each occasion where I hold none
 * offers once to write it (ticket 201), in the same place. The lists of the
 * others are shown once in the whole panel, in the carousel of the first
 * occasion that has them. An occasion without a Secret Santa where there is
 * only my list keeps its box, where there is only the list of one other, its
 * card.
 * @param parties - The occasions of the panel, by date.
 * @returns The body.
 */
export const sectionBody = <P extends PartyLike>(
  parties: readonly P[],
): SectionBody<P> => {
  const placed = new Set<string>();
  const shown = new Set<string>();
  /**
   * My list in the first card of each occasion that has it (ticket 220); the
   * message of a draft only under the first. Else the offer to write it.
   */
  const meOf = (party: P): MeEntry<P> | null => {
    const mine = party.mine;
    if (!mine) return { kind: 'write', party };
    const again = placed.has(mine.id);
    placed.add(mine.id);
    return {
      kind: 'mine',
      party,
      mine: mine as NonNullable<P['mine']>,
      again,
    };
  };
  /** The lists of others of some occasions, ordered, not yet shown. */
  const headsOf = (ofParties: readonly P[]) =>
    (
      orderHeads(
        uniqueById(ofParties.flatMap((party) => party.others)),
      ) as P['others'][number][]
    ).filter((head) => {
      if (shown.has(head.id)) return false;
      shown.add(head.id);
      return true;
    });
  const cards = parties
    .filter((party) => party.secretSantas.length > 0)
    .flatMap((party) =>
      party.secretSantas.map((santa, index) => {
        if (index > 0) return { party, santa, who: null };
        const me = meOf(party);
        const heads = headsOf([party]);
        return {
          party,
          santa,
          who: me || heads.length > 0 ? { me, heads } : null,
        };
      }),
    );
  const bare = parties.filter((party) => party.secretSantas.length === 0);
  const bareHeads = headsOf(bare);
  const entries = bare.flatMap((party) => {
    const entry = meOf(party);
    return entry ? [entry] : [];
  });
  const organised = bare.filter((party) => party.organises);
  const prepares = parties.filter((party) => party.prepare !== null);
  const [only] = bareHeads;
  const single =
    bareHeads.length === 1 &&
    only &&
    cards.length === 0 &&
    organised.length === 0 &&
    !entries.some((entry) => entry.kind === 'mine') &&
    prepares.length === 0 &&
    parties.every((party) => party.resume === null)
      ? only
      : null;
  if (single) {
    return {
      cards,
      ground: null,
      organised,
      boxes: [],
      resumes: [],
      prepares,
      single,
    };
  }
  // With the lists of others, my entry of the first occasion heads them;
  // alone, it keeps its box.
  const carried = bareHeads.length > 0 ? (entries[0] ?? null) : null;
  const rest = carried ? entries.slice(1) : entries;
  return {
    cards,
    ground: bareHeads.length > 0 ? { me: carried, heads: bareHeads } : null,
    organised,
    boxes: rest.flatMap((entry) =>
      entry.kind === 'mine' ? [{ party: entry.party, mine: entry.mine }] : [],
    ),
    resumes: rest.flatMap((entry) =>
      entry.kind === 'write' && entry.party.resume !== null
        ? [entry.party]
        : [],
    ),
    prepares,
    single: null,
  };
};

/** A panel of the home, or « Bientôt », in their order. */
export type HomePanel<T> =
  | {
      kind: 'panel';
      /** « season-2026 », or the address of the occasion. */
      key: string;
      /** Noël of a year: one panel for all its occasions. */
      season: number | null;
      /** The day the panel counts to: 25 December for a season. */
      date: string | null;
      parties: T[];
    }
  | { kind: 'soon' };

/**
 * The panels of the home in their order: one per occasion by date, one
 * for all the occasions of Christmas of a year, « Bientôt » after the first
 * of them (`homeBlocks`).
 * @param parties - My occasions, each with the day it is shown at.
 * @returns The panels.
 */
export const homePanels = <
  T extends { slug: string; category: PartyCategory; date: string | null },
>(
  parties: readonly T[],
): HomePanel<T>[] =>
  homeBlocks(parties).flatMap((block): HomePanel<T>[] => {
    if (block.kind === 'soon') return [{ kind: 'soon' }];
    if (block.kind === 'season') {
      return [
        {
          kind: 'panel',
          key: `season-${block.year}`,
          season: block.year,
          date: `${block.year}-12-25`,
          parties: block.parties,
        },
      ];
    }
    return block.parties.map((party) => ({
      kind: 'panel',
      key: party.slug,
      season: null,
      date: party.date,
      parties: [party],
    }));
  });

/**
 * The icons of a head: one alone, or two overlapping and « +N » for the
 * others (accueil-et-creation.md, « Qui veut quoi ? »).
 * @param faces - The icons of all the people of the list.
 * @returns The icons shown, and how many are left out.
 */
export const headFaces = <T>(faces: readonly T[]): Stack<T> =>
  stackOf(faces, faces.length <= 1 ? 1 : 2);

/**
 * The tiles of a Secret Santa on the page « Organiser » (ticket 207,
 * V3Organiser): « Le suivi » (yellow, how many saw their draw) and « Devine
 * qui » (green) when the organiser plays. Not the draw: that is the page of
 * a participant.
 * @param santa - What I am to it.
 * @returns The tiles, « Le suivi » first.
 */
export const organiseTiles = (santa: SantaInput): SantaTile[] =>
  santaTiles(santa)
    .filter((tile) => tile.kind !== 'draw')
    .map((tile) =>
      tile.kind === 'organise'
        ? { ...tile, title: part('party.organise.follow') }
        : tile,
    )
    .toSorted(
      (a, b) => Number(b.kind === 'organise') - Number(a.kind === 'organise'),
    );
