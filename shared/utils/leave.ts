// « Quitter » an occasion (docs/spec/v3/fete.md, V3FeteQuitter, ticket 207):
// what the panel says before the gesture. Pure: the server gives the facts,
// the panel translates.

/** What leaving takes along and leaves, as the server counts it. */
export type LeaveInput = {
  /** How many of my lists are in the occasion. */
  lists: number;
  /** One of them is in no other occasion. */
  alone: boolean;
  /** I take part in one of its Secret Santas. */
  secretSanta: boolean;
};

/** A line of the panel: the key of its words, and how many it counts. */
export type LeaveNote = {
  key: 'listsAlone' | 'listsElsewhere' | 'ticks' | 'secretSanta';
  count?: number;
};

/**
 * The lines of the panel, in their order: my lists leave (alone, or staying
 * in my other occasions), my ticks stay, I no longer take part in its next
 * Secret Santa. No line about lists when I have none here.
 * @param facts - What leaving touches.
 * @returns The lines.
 */
export const leaveNotes = (facts: LeaveInput): LeaveNote[] => [
  ...(facts.lists > 0
    ? [
        {
          key: facts.alone
            ? ('listsAlone' as const)
            : ('listsElsewhere' as const),
          count: facts.lists,
        },
      ]
    : []),
  { key: 'ticks' },
  ...(facts.secretSanta ? [{ key: 'secretSanta' as const }] : []),
];
