// What the administration says of a gift list before deleting it (ticket
// 202, V3AdminListeSupprimer). Pure: the screen reads the texts by the
// keys given here.

/** The text that says what is lost, and the figures it reads. */
export type LostNotice = {
  key:
    | 'adminLists.delete.lostBoth'
    | 'adminLists.delete.lostIdeas'
    | 'adminLists.delete.lostNothing';
  count: number;
  /** Set for « lostBoth »: the two halves of the sentence. */
  parts: { ideas: number; ticked: number } | null;
};

/**
 * Which sentence says what the deletion loses: the gift ideas and the
 * ticked gifts, the gift ideas alone, or the list alone when it is empty.
 * A tick is on an idea: there is never more ticked than ideas to say.
 * @param ideas - How many gift ideas the list holds.
 * @param ticked - How many of them are ticked.
 * @returns The key and the figures.
 */
export const lostNotice = (ideas: number, ticked: number): LostNotice => {
  if (ideas === 0) {
    return { key: 'adminLists.delete.lostNothing', count: 0, parts: null };
  }
  if (ticked === 0) {
    return { key: 'adminLists.delete.lostIdeas', count: ideas, parts: null };
  }
  return {
    key: 'adminLists.delete.lostBoth',
    count: ideas,
    parts: { ideas, ticked },
  };
};

/**
 * The line under the title of a list for the administration: the
 * occasions it is in, how many gift ideas it holds and who holds it with
 * the account, each only when there is something to say.
 * @param parts - The pieces, already written.
 * @returns The pieces that are not empty, kept in order.
 */
export const lineOf = (parts: readonly (string | null | false)[]): string =>
  parts.filter(Boolean).join(' · ');
