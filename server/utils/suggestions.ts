// « Une idée pour quelqu'un d'autre » (ticket 249, docs/spec/v3/listes.md):
// an idea written on the list of someone else, by one who neither holds
// the list nor is that person, is a suggestion; ticking it is offering it.
// What the person sees of it, and what each one may do to a line, are
// decided here, pure; the routes and the loaders only apply them.

/** What the person sees of a suggestion once someone offers it. */
export const WHAT_THEY_SEE = ['surprise', 'gift', 'gift_and_name'] as const;
export type WhatTheySee = (typeof WHAT_THEY_SEE)[number];

/** From the most discreet to the least: the most discreet always wins. */
const DISCRETION: readonly WhatTheySee[] = WHAT_THEY_SEE;

/** One who offers a suggestion, with what they chose the person sees. */
export type Offerer = {
  name: string;
  /** Anonymous: the name never shows, so it is never given. */
  anonymous: boolean;
  whatTheySee: WhatTheySee;
  /** The one who wrote it; the others only tick it. */
  author?: boolean;
};

/**
 * What the person reads in the place of a suggestion: a surprise, or the
 * gift itself, with the first names of those who chose to give theirs
 * (each for themselves): who proposed it, and who offers it.
 */
export type SeenByPerson =
  | { kind: 'surprise'; count: number }
  | { kind: 'gift'; by: string | null; offeredBy: string[] };

/**
 * What the person sees of a suggestion: the most discreet choice of those
 * who offer it wins for what is read (a surprise before the gift); the
 * first names, each one decides for their own (ticket 255), and never an
 * anonymous one.
 * @param offerers - The author, then those who tick it, the one who leads
 * first.
 * @returns What the person reads, or null when nobody offers it.
 */
export const seenByPerson = (
  offerers: readonly Offerer[],
): SeenByPerson | null => {
  if (offerers.length === 0) return null;
  // An anonymous offerer cannot give their name: their choice is the gift.
  const choices = offerers.map((one) =>
    one.anonymous && one.whatTheySee === 'gift_and_name'
      ? 'gift'
      : one.whatTheySee,
  );
  const wins = choices.reduce((most, choice) =>
    DISCRETION.indexOf(choice) < DISCRETION.indexOf(most) ? choice : most,
  );
  if (wins === 'surprise') return { kind: 'surprise', count: offerers.length };
  const names = (one: Offerer) =>
    !one.anonymous && one.whatTheySee === 'gift_and_name';
  return {
    kind: 'gift',
    by: offerers.find((one) => one.author && names(one))?.name ?? null,
    offeredBy: offerers
      .filter((one) => !one.author && names(one))
      .map((one) => one.name),
  };
};

/** What a line of a person's part can be, for rights. */
export type LineAction =
  | 'edit'
  | 'delete'
  | 'up'
  | 'down'
  | 'moveTo'
  | 'insertBelow'
  | 'toTitle'
  | 'wish'
  | 'tick'
  | 'chooseWhatTheySee';

/** Who looks, and how they stand to the part the line is in. */
export type LineViewer = {
  accountId: string | null;
  /** Holds the list. */
  holds: boolean;
  /** Is the person of this part (an account linked to them). */
  isPerson: boolean;
};

/** The line, as its rights depend on it. */
export type LineFacts = {
  title: boolean;
  /** Written on the list of someone else, not an idea of the list. */
  suggestion: boolean;
  /**
   * The account that wrote the suggestion; null for an idea of the list,
   * and on what the person reads of one (she is not told who).
   */
  author: string | null;
  /** Ticked by this account, or by a first name written. */
  tickedByMe: boolean;
  /** Ticked by anyone but the viewer. */
  tickedByOthers: boolean;
};

/**
 * What one may do to a line (docs/spec/v3/listes.md, « Une idée pour
 * quelqu'un d'autre », règle 5; ticket 252): the screens show the entries
 * present here, and the routes of writing refuse the others. An idea of
 * the list follows the old rule: those who hold the list, and the person
 * in their own part, write it; anyone ticks it. A suggestion is its
 * author's to change, and to take off while nobody else ticked it; those
 * who hold the list and the person read it as its author chose (a
 * surprise, the idea): they move it, those who hold the list take it off,
 * nobody of them ticks it. The others tick it.
 * @param viewer - Who looks.
 * @param line - The line.
 * @returns The actions allowed, in the order of the menu.
 */
export const lineRights = (
  viewer: LineViewer,
  line: LineFacts,
): LineAction[] => {
  const writes = viewer.holds || viewer.isPerson;
  if (!line.suggestion) {
    if (!writes) return line.title ? [] : ['tick'];
    return line.title
      ? ['edit', 'insertBelow', 'up', 'down', 'toTitle', 'delete']
      : [
          'edit',
          'insertBelow',
          'up',
          'down',
          'moveTo',
          'wish',
          'tick',
          'toTitle',
          'delete',
        ];
  }
  // Those who read it as its author chose: they never tick it.
  if (writes) {
    return [
      'insertBelow',
      'up',
      'down',
      ...(viewer.holds ? (['delete'] as const) : []),
    ];
  }
  const mine = viewer.accountId !== null && viewer.accountId === line.author;
  return [
    ...(mine ? (['edit'] as const) : []),
    ...(mine && !line.tickedByOthers ? (['delete'] as const) : []),
    'tick',
    ...(mine || line.tickedByMe ? (['chooseWhatTheySee'] as const) : []),
  ];
};

/**
 * Whether one reads a line at all (docs/spec/v3/listes.md, règles 6 et 7;
 * ticket 252): an idea of the list, everyone; a suggestion, anyone with a
 * session. Without one, one cannot tell whether they hold the list, and
 * those who hold it only read it as its author chose.
 * @param viewer - Who looks.
 * @param viewer.accountId - Their account, or null without a session.
 * @param line - The line.
 * @param line.suggestion - Whether it is a suggestion.
 * @returns True when the line is part of what they read.
 */
export const seesLine = (
  viewer: { accountId: string | null },
  line: { suggestion: boolean },
): boolean => !line.suggestion || viewer.accountId !== null;
