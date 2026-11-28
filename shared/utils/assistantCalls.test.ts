import { describe, expect, it } from 'vitest';
import { sentenceOf } from './assistantCalls';

describe('sentenceOf', () => {
  it('names the text of what was written, with its words', () => {
    expect(
      sentenceOf({ key: 'added', idea: 'Un vélo', list: 'Noël 2027' }),
    ).toEqual({
      key: 'assistant.did.added',
      params: {
        idea: 'Un vélo',
        list: 'Noël 2027',
        name: '',
        event: '',
        santa: '',
        count: 0,
      },
    });
    expect(sentenceOf({ key: 'profile', name: 'Léo' }).params.name).toBe('Léo');
  });

  it('names the text of a reading by its tool', () => {
    expect(sentenceOf({ key: 'read', tool: 'get_list', list: 'Noël' })).toEqual(
      {
        key: 'assistant.did.read.get_list',
        params: {
          idea: '',
          list: 'Noël',
          name: '',
          event: '',
          santa: '',
          count: 0,
        },
      },
    );
  });

  it('names the words of what an AI prepared', () => {
    expect(
      sentenceOf({
        key: 'prepared',
        santa: 'Noël 2027',
        event: 'Famille Camille',
        count: 6,
      }),
    ).toEqual({
      key: 'assistant.did.prepared',
      params: {
        idea: '',
        list: '',
        name: '',
        event: 'Famille Camille',
        santa: 'Noël 2027',
        count: 6,
      },
    });
  });

  it('names the text of a refusal by its code', () => {
    expect(
      sentenceOf({ key: 'refused', tool: 'add_line', code: 'limit' }).key,
    ).toBe('assistant.did.refused.limit');
  });
});
