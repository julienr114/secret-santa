import { describe, expect, it } from 'vitest';
import { choiceKey, seesPill } from './suggestionPills';

const gift = (by: string | null, offeredBy: string[] = []) =>
  ({ kind: 'gift', by, offeredBy }) as const;

describe('seesPill', () => {
  it('hides the proposal, then the gift, from those it is hidden from', () => {
    const seen = { kind: 'surprise' } as const;
    expect(seesPill({ seen, mine: 'surprise', offered: false })).toMatchObject({
      icon: 'hidden',
      key: 'hiddenProposal',
    });
    expect(seesPill({ seen, mine: 'surprise', offered: true }).key).toBe(
      'hiddenGift',
    );
    expect(seesPill({ seen, mine: null, offered: true }).key).toBe(
      'hiddenGift',
    );
  });

  it('says it was the choice of another when I chose more than the surprise', () => {
    const seen = { kind: 'surprise' } as const;
    expect(seesPill({ seen, mine: 'gift', offered: true }).key).toBe(
      'hiddenOther',
    );
  });

  it('writes the shown pills for the one who may change it', () => {
    expect(
      seesPill({ seen: gift(null), mine: 'gift', offered: false }).key,
    ).toBe('proposalYours');
    expect(
      seesPill({ seen: gift('Lou'), mine: 'gift_and_name', offered: false })
        .key,
    ).toBe('proposalYoursAndName');
    expect(
      seesPill({ seen: gift(null), mine: 'gift', offered: true }).key,
    ).toBe('giftYours');
    // Lou gives his name, Marc, who offers it, does not.
    expect(
      seesPill({ seen: gift('Lou'), mine: 'gift', offered: true }).key,
    ).toBe('giftYours');
    expect(
      seesPill({
        seen: gift('Lou', ['Marc']),
        mine: 'gift_and_name',
        offered: true,
      }).key,
    ).toBe('giftNames');
  });

  it('writes the shown pills for the others, with the names given', () => {
    expect(
      seesPill({ seen: gift(null), mine: null, offered: false }),
    ).toMatchObject({ key: 'proposalPlain', who: [] });
    expect(
      seesPill({ seen: gift('Lou'), mine: null, offered: true }),
    ).toMatchObject({ key: 'giftOf', who: ['Lou'] });
    expect(
      seesPill({ seen: gift(null, ['Marc']), mine: null, offered: true }).who,
    ).toEqual(['Marc']);
  });
});

describe('choiceKey', () => {
  it('says the proposal until it is offered, then the gift', () => {
    expect(choiceKey('surprise', true)).toBe('nothing');
    expect(choiceKey('gift', false)).toBe('proposal');
    expect(choiceKey('gift', true)).toBe('gift');
    expect(choiceKey('gift_and_name', false)).toBe('proposalName');
    expect(choiceKey('gift_and_name', true)).toBe('giftName');
  });
});
