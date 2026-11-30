import { describe, expect, it } from 'vitest';
import en from './locales/en';
import de from './locales/de';

// « Devine qui » and « le palmarès » are translated in English and German
// (ticket 186, docs/spec/v3/vocabulaire.md): the French names never show in
// them, and « Guess Who » (a board game, a protected mark) never says the
// game. French keeps both names, so `scripts/controle.mots.json`, which
// reads the three languages, cannot hold them.

type Tree = { [key: string]: Tree | string };

const flatten = (node: Tree, prefix = ''): [string, string][] =>
  Object.entries(node).flatMap(([key, value]) =>
    typeof value === 'string'
      ? [[`${prefix}${key}`, value] as [string, string]]
      : flatten(value, `${prefix}${key}.`),
  );

/** Lower case, without accents, so « Palmarès » and « palmares » match. */
const plain = (text: string) =>
  text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const FRENCH = /devine qui|palmares/;

describe('the names of the game and of its awards', () => {
  it.each([
    ['en', en],
    ['de', de],
  ])('are not left in French in %s', (locale, dictionary) => {
    const found = flatten(dictionary as unknown as Tree)
      .filter(([, text]) => FRENCH.test(plain(text)))
      .map(([key]) => key);
    expect(found, locale).toEqual([]);
  });

  it('never call the game « Guess who », in English or German', () => {
    const found = [
      ...flatten(en as unknown as Tree),
      ...flatten(de as unknown as Tree),
    ]
      // As a name (capitals, or in quotes): « guess who gives you » is a verb.
      .filter(([, text]) =>
        /Guess Who\b|[“"]Guess who[”"]|Rate mal, wer/.test(text),
      )
      .map(([key]) => key);
    expect(found).toEqual([]);
  });

  it('name them « Guess the Giver » and « Rate den Wichtel »', () => {
    type Lines = { lines: { game: { title: string } } };
    expect((en as unknown as Lines).lines.game.title).toBe('Guess the Giver');
    expect((de as unknown as Lines).lines.game.title).toBe('Rate den Wichtel');
  });
});
