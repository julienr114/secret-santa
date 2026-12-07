// The pill under a suggestion that says what the person reads of it
// (ticket 255, V3ListeIdeeAutrePastilles). Pure: the component only writes
// the words. « Proposition » until someone ticks it, « cadeau » once it is
// offered; never a pronoun.

/** What a suggestion is read as, by those it is hidden from or shown to. */
export type PillSeen =
  | { kind: 'surprise' }
  | { kind: 'gift'; by: string | null; offeredBy: string[] };

/** The words of the pill: the part after « {names} {verb} », or all of it. */
export type SeesPill = {
  /** Hidden (a gift) or shown (an eye). */
  icon: 'hidden' | 'shown';
  /** The key under `lists.suggestion.pill`. */
  key: string;
  /** Whose first name the end of the sentence says, if it does. */
  who: string[];
};

/**
 * Which pill to write under a suggestion.
 * @param input - What it needs.
 * @param input.seen - What is read of it, the offerers counted.
 * @param input.mine - What I chose, when I wrote it or offer it; null when
 * I do neither.
 * @param input.offered - Whether someone offers it.
 * @returns The key of the sentence, and the first names it says.
 */
export const seesPill = (input: {
  seen: PillSeen;
  mine: 'surprise' | 'gift' | 'gift_and_name' | null;
  offered: boolean;
}): SeesPill => {
  const { seen, mine, offered } = input;
  const noun = offered ? 'gift' : 'proposal';
  if (seen.kind === 'surprise') {
    // Someone more discreet than me chose for us: not me, nobody is named.
    const other = mine !== null && mine !== 'surprise';
    return {
      icon: 'hidden',
      key: other ? 'hiddenOther' : offered ? 'hiddenGift' : 'hiddenProposal',
      who: [],
    };
  }
  const named = [...(seen.by ? [seen.by] : []), ...seen.offeredBy];
  if (mine !== null) {
    const iAm = mine === 'gift_and_name';
    const key =
      iAm && named.length > 1
        ? `${noun}Names`
        : iAm
          ? `${noun}YoursAndName`
          : `${noun}Yours`;
    return { icon: 'shown', key, who: [] };
  }
  return named.length === 0
    ? { icon: 'shown', key: `${noun}Plain`, who: [] }
    : { icon: 'shown', key: `${noun}Of`, who: named };
};

/**
 * The key (under `lists.suggestion.choice` and `.hint`) of a choice of the
 * panel « Ce que {name} voit »: « La proposition » until someone ticks it,
 * « Le cadeau » once it is offered.
 * @param choice - What I chose.
 * @param offered - Whether I offer it.
 * @returns The key.
 */
export const choiceKey = (
  choice: 'surprise' | 'gift' | 'gift_and_name',
  offered: boolean,
): 'nothing' | 'proposal' | 'proposalName' | 'gift' | 'giftName' =>
  choice === 'surprise'
    ? 'nothing'
    : choice === 'gift'
      ? offered
        ? 'gift'
        : 'proposal'
      : offered
        ? 'giftName'
        : 'proposalName';

/** The mark of a suggestion read as chosen, in the square of its line. */
export const SUGGESTION_EMOJI = { surprise: '🎁', gift: '💡' } as const;
