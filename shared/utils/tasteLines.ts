import {
  giverPortrait,
  portraitOfCard,
  portraitTexts,
  type ClearAnswer,
  type HintQuestion,
  type HintText,
} from './hints';

// The tastes of a person on a list, as lines on the thread (ticket 218,
// docs/spec/v3/listes.md, « Mes goûts s'écrivent aussi dans ma liste »,
// maquettes V3ListeTireeGouts, V3ListeCompleteGouts): each clear-cut answer
// of « Moi et les cadeaux » is a line with its round, then their texts under
// their small title. The same for everyone, me included. Pure.

/** The emoji in the round of a line: the choice that was made. */
export const TASTE_ICONS: Record<HintQuestion, Record<ClearAnswer, string>> = {
  usefulOrSurprising: { first: '🎯', second: '🎁' },
  objectOrMoment: { first: '📦', second: '🎟️' },
  keepOrConsume: { first: '🧸', second: '🍫' },
  selfOrShared: { first: '💝', second: '🤝' },
  secondHand: { first: '♻️', second: '✨' },
  surprise: { first: '🎉', second: '🔍' },
};

/** A line with its round. */
export type TasteLine = {
  question: HintQuestion;
  answer: ClearAnswer;
  icon: string;
};

/** What a person's tastes show: the lines, then the texts. */
export type Tastes = {
  lines: TasteLine[];
  texts: { key: HintText; text: string }[];
};

/**
 * The tastes of a person, from their card « Moi »: a line per clear-cut
 * answer, in the order of the questions; « Les deux me vont » says nothing.
 * Each text written follows, in its order, the empty ones left out.
 * @param card - Its answers and texts, as kept.
 * @param card.answers - The answers, by question.
 * @param card.texts - The texts, by name.
 * @returns The lines and the texts.
 */
export const tastesOf = (card: {
  answers: Readonly<Record<string, string | null | undefined>> | null;
  texts: Readonly<Record<string, string | null | undefined>> | null;
}): Tastes => {
  const portrait = portraitOfCard({
    answers: card.answers
      ? ({ ...card.answers } as Record<string, string | null>)
      : null,
    texts: card.texts
      ? ({ ...card.texts } as Record<string, string | null>)
      : null,
  });
  const said = giverPortrait(portrait.answers, 'full');
  const lines = [
    ...said.prefers,
    ...(said.secondHand
      ? [{ question: 'secondHand' as const, answer: said.secondHand }]
      : []),
    ...(said.surprise
      ? [{ question: 'surprise' as const, answer: said.surprise }]
      : []),
  ].map((line) => ({ ...line, icon: TASTE_ICONS[line.question][line.answer] }));
  return { lines, texts: portraitTexts(portrait.texts) };
};

/**
 * Whether anything is written about someone's tastes.
 * @param tastes - What `tastesOf` gave.
 * @returns True when there is a line or a text.
 */
export const hasTastes = (tastes: Tastes): boolean =>
  tastes.lines.length > 0 || tastes.texts.length > 0;

/**
 * « Un cadeau utile plutôt que surprenant »: a sentence starts with a capital.
 * @param text - The sentence.
 * @returns The sentence, its first letter in capital.
 */
export const startedWithCapital = (text: string): string =>
  text.charAt(0).toLocaleUpperCase() + text.slice(1);
