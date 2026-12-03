import { describe, expect, it } from 'vitest';
import {
  hasTastes,
  startedWithCapital,
  tastesOf,
  TASTE_ICONS,
} from './tasteLines';

describe('tastesOf', () => {
  it('says nothing for a card with nothing written', () => {
    const tastes = tastesOf({ answers: null, texts: null });
    expect(tastes).toEqual({ lines: [], texts: [] });
    expect(hasTastes(tastes)).toBe(false);
  });

  it('makes a line with its round for each clear-cut answer, in the order of the questions', () => {
    const { lines } = tastesOf({
      answers: {
        keepOrConsume: 'second',
        usefulOrSurprising: 'first',
        objectOrMoment: 'second',
      },
      texts: null,
    });
    expect(lines.map((line) => [line.question, line.icon])).toEqual([
      ['usefulOrSurprising', '🎯'],
      ['objectOrMoment', '🎟️'],
      ['keepOrConsume', '🍫'],
    ]);
  });

  it('leaves out « Les deux me vont » and the answers it does not know', () => {
    const { lines } = tastesOf({
      answers: { usefulOrSurprising: 'both', objectOrMoment: 'perhaps' },
      texts: null,
    });
    expect(lines).toEqual([]);
  });

  it('puts second hand and surprise after the preferences', () => {
    const { lines } = tastesOf({
      answers: {
        surprise: 'first',
        secondHand: 'second',
        selfOrShared: 'first',
      },
      texts: null,
    });
    expect(lines.map((line) => line.question)).toEqual([
      'selfOrShared',
      'secondHand',
      'surprise',
    ]);
  });

  it('keeps the texts written, in their order, trimmed, without the empty ones', () => {
    const tastes = tastesOf({
      answers: null,
      texts: { avoid: ' Les bougies ', lately: 'La cuisine', wouldHelp: '  ' },
    });
    expect(tastes.texts).toEqual([
      { key: 'lately', text: 'La cuisine' },
      { key: 'avoid', text: 'Les bougies' },
    ]);
    expect(hasTastes(tastes)).toBe(true);
  });

  it('gives every choice of every question a round', () => {
    for (const choices of Object.values(TASTE_ICONS)) {
      expect(choices.first).toBeTruthy();
      expect(choices.second).toBeTruthy();
      expect(choices.first).not.toBe(choices.second);
    }
  });
});

describe('startedWithCapital', () => {
  it('capitalises the first letter only', () => {
    expect(startedWithCapital('un cadeau utile')).toBe('Un cadeau utile');
    expect(startedWithCapital('À garder')).toBe('À garder');
    expect(startedWithCapital('')).toBe('');
  });
});
