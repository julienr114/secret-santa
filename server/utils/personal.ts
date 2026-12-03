import { ok, fail, type Result } from './result';
import type { EditionStatus } from './editions';
import { daysUntil, isIsoDay } from './rules';
import type { Assignment } from './draw';

// The participant's side of an edition (README 4.3): what the personal
// page shows and what the link allows, from the edition status alone.

export const PERSONAL_PHASES = ['waiting', 'ready', 'closed'] as const;
export type PersonalPhase = (typeof PERSONAL_PHASES)[number];

/** Which screen the personal page shows. */
export const personalPhase = (status: EditionStatus): PersonalPhase =>
  status === 'drawn' ? 'ready' : status === 'closed' ? 'closed' : 'waiting';

/** The result exists once the draw is done, and stays readable after. */
export const canReveal = (status: EditionStatus): Result<true> =>
  status === 'drawn' || status === 'closed' ? ok(true) : fail('draw_not_done');

/** A participant may change their own avatar until the edition is closed. */
export const canEditAvatar = (status: EditionStatus): Result<true> =>
  status === 'closed' ? fail('edition_closed') : ok(true);

/** Where a step of the participant's timeline stands. */
export type StepState = 'done' | 'current' | 'todo';

/**
 * What a step says beside its name: the draw is soon or done; the party
 * is in some days, today, or over. Null when there is nothing to add.
 */
export type StepNote =
  'soon' | 'done' | 'answer' | 'inDays' | 'today' | 'over' | null;

/** One step of the participant's timeline. */
export type ParticipantStep = {
  key: 'invitation' | 'draw' | 'party';
  state: StepState;
  note: StepNote;
  /** Days left before the party, with the note `inDays`. */
  days?: number;
};

/**
 * What the party step says: in how many days, today, or over. Nothing
 * without a real date.
 * @param eventDate - The date of the party, if any.
 * @param today - ISO day.
 * @returns The note, with the days left when there are some.
 */
const partyNote = (
  eventDate: string | null | undefined,
  today: string,
): Pick<ParticipantStep, 'note' | 'days'> => {
  if (!isIsoDay(eventDate)) return { note: null };
  const days = daysUntil(eventDate, today);
  if (days === null) return { note: 'over' };
  return days === 0 ? { note: 'today' } : { note: 'inDays', days };
};

/**
 * The three steps of the participant's timeline: the invitation (done as
 * soon as they have their link), the draw, then the party.
 * @param phase - What the personal page shows.
 * @param eventDate - The date of the party, if any.
 * @param today - ISO day.
 * @param answering - The draw was made elsewhere and the participant says
 *   who they give to: the draw reads « Ta réponse » (README 22.12).
 * @returns The invitation, the draw and the party, with where each stands.
 */
export const participantSteps = (
  phase: PersonalPhase,
  eventDate: string | null | undefined,
  today: string,
  answering = false,
): ParticipantStep[] => [
  { key: 'invitation', state: 'done', note: null },
  {
    key: 'draw',
    state: phase === 'closed' ? 'done' : 'current',
    note:
      phase === 'waiting' && answering
        ? 'answer'
        : phase === 'waiting'
          ? 'soon'
          : 'done',
  },
  phase === 'closed'
    ? { key: 'party', state: 'done', note: 'over' }
    : { key: 'party', state: 'todo', ...partyNote(eventDate, today) },
];

/**
 * Where « À qui j'offre » stands on the page of my Secret Santa (ticket 212,
 * docs/spec/v3/secret-santa.md, « Les états »): `before` the draw (no
 * envelope), `answer` for a draw made elsewhere (the answer is asked
 * first), `closed` (the envelope, nothing on it), `recto` (the card laid on
 * the opened envelope, which goes back in) and `after` the party (the card
 * stays open).
 */
export type EnvelopeStage = 'before' | 'answer' | 'closed' | 'recto' | 'after';

/**
 * The state of « À qui j'offre ».
 * @param input - Where the page stands.
 * @param input.phase - What the personal page shows.
 * @param input.answering - The draw was made elsewhere and is still being
 *   answered (README 22.12).
 * @param input.shown - The result is on the page (opened, or revealed).
 * @param input.after - The party has come, or the edition is closed.
 * @returns The state.
 */
export const envelopeStage = (input: {
  phase: PersonalPhase;
  answering: boolean;
  shown: boolean;
  after: boolean;
}): EnvelopeStage => {
  if (input.answering) return 'answer';
  if (input.phase === 'waiting') return 'before';
  if (!input.shown) return 'closed';
  return input.after ? 'after' : 'recto';
};

/** One step of the timeline of the page, as it is drawn. */
export type FriseStep = {
  key: ParticipantStep['key'];
  /** Done: a green check; current: ✉️ on coral; to come: 🎄 on pale pink. */
  state: StepState;
  /** The words, `answer` and `drawRevealed` only on the draw step. */
  label:
    | 'invitation'
    | 'drawSoon'
    | 'answer'
    | 'drawDone'
    | 'drawRevealed'
    | 'party';
};

/**
 * The timeline of the page: Invitation · Tirage fait (or « Tirage » before)
 * · Jour J. The countdown is no longer in it: it is in the header. Once the
 * party has come, every step is behind.
 * @param input - Where the page stands.
 * @param input.phase - What the personal page shows.
 * @param input.answering - A draw made elsewhere, answered here.
 * @param input.after - The party has come, or the edition is closed.
 * @param input.revealed - The organiser revealed the draw (README 22.18).
 * @returns The three steps, and how far the line is green (0, 50 or 100 %).
 */
export const frise = (input: {
  phase: PersonalPhase;
  answering: boolean;
  after: boolean;
  revealed: boolean;
}): { steps: FriseStep[]; progress: 0 | 50 | 100 } => {
  const drawn = input.phase !== 'waiting';
  const draw: FriseStep['label'] = input.answering
    ? 'answer'
    : !drawn
      ? 'drawSoon'
      : input.revealed
        ? 'drawRevealed'
        : 'drawDone';
  const steps: FriseStep[] = [
    { key: 'invitation', state: 'done', label: 'invitation' },
    {
      key: 'draw',
      state: input.after ? 'done' : 'current',
      label: draw,
    },
    {
      key: 'party',
      state: input.after ? 'done' : 'todo',
      label: 'party',
    },
  ];
  return { steps, progress: input.after ? 100 : 50 };
};

/** What the box « Ce qui me ferait plaisir » of « Pour moi » says. */
export type GiftBoxState = 'none' | 'draft' | 'mine';

/**
 * The line under « Ce qui me ferait plaisir »: nothing written yet, a draft,
 * or my goûts and ideas (ticket 218). The same with or without an account
 * (ticket 223: never « il faut un compte »).
 * @param stage - My list for the event (`myListStage`), or null.
 * @returns The state.
 */
export const giftBoxState = (
  stage: 'draft' | 'members' | 'link' | null,
): GiftBoxState => {
  if (stage === null) return 'none';
  return stage === 'draft' ? 'draft' : 'mine';
};

/** The countdown of the header: « dans 23 jours », « aujourd'hui », or none. */
export type Countdown = { kind: 'inDays'; days: number } | { kind: 'today' };

/**
 * What the header says on its right, from the day of the party.
 * @param eventDate - The date of the party, if any.
 * @param today - ISO day.
 * @returns The days left, today, or null (no date, or the party is over).
 */
export const countdown = (
  eventDate: string | null | undefined,
  today: string,
): Countdown | null => {
  const note = partyNote(eventDate, today);
  if (note.note === 'today') return { kind: 'today' };
  return note.note === 'inDays'
    ? { kind: 'inDays', days: note.days ?? 0 }
    : null;
};

/**
 * The day of the party for the header: « ven. 25 déc. » before it, « 25 déc.
 * » once it is behind (« c'était le 25 déc. »).
 * @param eventDate - ISO day.
 * @param locale - The language of the screen.
 * @param past - The party has come.
 * @returns The day, or empty without an ISO date.
 */
export const partyDay = (
  eventDate: string | null | undefined,
  locale: string,
  past: boolean,
): string =>
  isIsoDay(eventDate)
    ? new Intl.DateTimeFormat(locale, {
        ...(past ? {} : { weekday: 'short' }),
        day: 'numeric',
        month: 'short',
        timeZone: 'UTC',
      }).format(new Date(`${eventDate}T12:00:00Z`))
    : '';

/** Where the tile « Devine qui » stands (README 22.17). */
export type GameTile =
  'play' | 'played' | 'skipped' | 'waiting' | 'palmares' | 'answers';

/**
 * The tile « Devine qui » on the page of a draw: a guess to make, made,
 * waiting for the party once closed, then the palmarès to watch (in pine),
 * then the answers; no tile once revealed if nobody played.
 * @param game - The game as the page knows it, or null when it is off.
 * @returns Where the tile stands, or null for no tile.
 */
export const gameTile = (
  game: {
    open: boolean;
    played: boolean;
    revealed: boolean;
    palmares: boolean;
    seen: boolean;
    /** Passed their turn (Correction 15). */
    skipped?: boolean;
  } | null,
): GameTile | null => {
  if (!game) return null;
  // Nobody played: nothing of the game after the reveal (Correction 12).
  if (game.revealed) {
    if (!game.palmares) return null;
    return game.seen ? 'answers' : 'palmares';
  }
  if (game.open) {
    if (game.played) return 'played';
    return game.skipped ? 'skipped' : 'play';
  }
  return 'waiting';
};

/** A draw revealed, as a participant reads it (README 22.18). */
export type OpenDraw = {
  /** The person they give to, and the one who gives to them. */
  receiverId: string;
  santaId: string | null;
  /** Every pair, in the order of the givers given. */
  pairs: Assignment[];
};

/**
 * A revealed draw for one participant (README 22.18): once revealed, it is
 * visible to the whole group, so the participant gets who they give to,
 * who gives to them, and every pair; never before (the route refuses).
 * @param pairs - The draw.
 * @param me - The participant's person.
 * @param order - The persons in the order of the list.
 * @returns What they see, or why not.
 */
export const openDraw = (
  pairs: Assignment[],
  me: string,
  order: string[],
): Result<OpenDraw> => {
  const mine = pairs.find((p) => p.giverId === me);
  if (!mine) return fail('result_not_found');
  const rank = new Map(order.map((id, i) => [id, i]));
  return ok({
    receiverId: mine.receiverId,
    santaId: pairs.find((p) => p.receiverId === me)?.giverId ?? null,
    pairs: pairs.toSorted(
      (a, b) =>
        (rank.get(a.giverId) ?? Infinity) - (rank.get(b.giverId) ?? Infinity),
    ),
  });
};

/** Who revealed the draw, as the banner says it (README 22.18). */
export type Revealer = { kind: 'me' } | { kind: 'name'; name: string } | null;

/**
 * Who revealed, for one participant: themselves (« Tu l'as dévoilé »), a
 * person of the group by name, or nobody known (« Ton organisateur »).
 * @param by - The person who revealed, if known.
 * @param me - The participant's person.
 * @param names - The names of the group's persons.
 * @returns Who revealed.
 */
export const revealerFor = (
  by: string | null,
  me: string,
  names: Record<string, string>,
): Revealer => {
  if (!by) return null;
  if (by === me) return { kind: 'me' };
  return names[by] ? { kind: 'name', name: names[by] } : null;
};

/** How the waiting text names the organisers (Q-100). */
export type OrganizerSign =
  | { key: 'signName'; params: { name: string } }
  | { key: 'signTwo'; params: { a: string; b: string } }
  | { key: 'signMore'; params: { a: string; count: number } };

/**
 * « Hugo te fera signe », « Hugo et Léa te feront signe », from three
 * « Hugo et 2 autres te feront signe »: who the waiting text names.
 * @param names - The first names of the organisers, the oldest first.
 * @returns The text to say, or null without a name.
 */
export const organizerSign = (
  names: readonly string[],
): OrganizerSign | null => {
  const [a, b] = names;
  if (a === undefined) return null;
  if (b === undefined) return { key: 'signName', params: { name: a } };
  return names.length === 2
    ? { key: 'signTwo', params: { a, b } }
    : { key: 'signMore', params: { a, count: names.length - 1 } };
};
