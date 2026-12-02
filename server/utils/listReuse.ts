// Taking up a list held in another occasion (docs/spec/v3/listes.md,
// « Depuis mon Secret Santa, ou une autre occasion », ticket 204). Pure.

/** Why a list may or may not be taken into an occasion. */
export type ReuseVerdict =
  'ok' | 'here' | 'draft' | 'none' | 'over' | 'absent' | 'in_the_way';

/** What the rule reads of a list. */
export type ReuseFacts = {
  /** It is already in this occasion. */
  here: boolean;
  /** Nobody sees it yet: it cannot be in two occasions (Q-077). */
  draft: boolean;
  /** The occasions it is in. */
  occasions: number;
  /** One of them is still on: the list is of its current year or later. */
  current: boolean;
  /** I figure on it: asked from my Secret Santa, where it is « mon » list. */
  figures: boolean;
  /** The caller asks for a list where they figure. */
  needsFigure: boolean;
  /** A person of the list already has another list in the occasion. */
  inTheWay: boolean;
};

/**
 * Whether a list I hold may be taken into this occasion, and if not, why.
 * The first reason that applies is the one given.
 * @param facts - What is known of the list.
 * @returns `ok`, or the reason.
 */
export const reuseVerdict = (facts: ReuseFacts): ReuseVerdict => {
  if (facts.here) return 'here';
  if (facts.draft) return 'draft';
  if (facts.occasions === 0) return 'none';
  if (!facts.current) return 'over';
  if (facts.needsFigure && !facts.figures) return 'absent';
  if (facts.inTheWay) return 'in_the_way';
  return 'ok';
};
