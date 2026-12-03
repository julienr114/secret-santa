import { describe, expect, it } from 'vitest';
import {
  canEditAvatar,
  canReveal,
  countdown,
  envelopeStage,
  frise,
  giftBoxState,
  organizerSign,
  partyDay,
  gameTile,
  openDraw,
  revealerFor,
  participantSteps,
  personalPhase,
  PERSONAL_PHASES,
} from './personal';
import fc from 'fast-check';
import { failureOf } from '~~/tests/helpers';

describe('personalPhase', () => {
  it('waits until the draw, then offers the result', () => {
    expect(personalPhase('preparing')).toBe('waiting');
    expect(personalPhase('drawn')).toBe('ready');
    expect(personalPhase('closed')).toBe('closed');
  });
});

describe('canReveal', () => {
  it('refuses before the draw', () => {
    expect(failureOf(canReveal('preparing')).reason).toBe('draw_not_done');
  });

  it('allows once drawn, and still after closing', () => {
    expect(canReveal('drawn').ok).toBe(true);
    expect(canReveal('closed').ok).toBe(true);
  });
});

describe('canEditAvatar', () => {
  it('is open until the edition is closed', () => {
    expect(canEditAvatar('preparing').ok).toBe(true);
    expect(canEditAvatar('drawn').ok).toBe(true);
    expect(failureOf(canEditAvatar('closed')).reason).toBe('edition_closed');
  });
});

describe('participantSteps', () => {
  const today = '2026-12-01';
  const states = (steps: ReturnType<typeof participantSteps>) =>
    steps.map((s) => s.state);

  it('waits for the draw, the party some days ahead', () => {
    const steps = participantSteps('waiting', '2026-12-25', today);
    expect(states(steps)).toEqual(['done', 'current', 'todo']);
    expect(steps[1]?.note).toBe('soon');
    expect(steps[2]).toMatchObject({ note: 'inDays', days: 24 });
  });

  it('asks for their answer when the draw was made elsewhere', () => {
    const steps = participantSteps('waiting', '2026-12-25', today, true);
    expect(states(steps)).toEqual(['done', 'current', 'todo']);
    expect(steps[1]?.note).toBe('answer');
  });

  it('says the draw is done, and the party is today', () => {
    const steps = participantSteps('ready', today, today);
    expect(states(steps)).toEqual(['done', 'current', 'todo']);
    expect(steps[1]?.note).toBe('done');
    expect(steps[2]?.note).toBe('today');
  });

  it('says a party is over once its day has passed', () => {
    expect(participantSteps('ready', '2026-11-30', today)[2]?.note).toBe(
      'over',
    );
  });

  it('adds nothing to the party without a real date', () => {
    expect(participantSteps('waiting', '', today)[2]?.note).toBeNull();
    expect(participantSteps('ready', 'Noël', today)[2]?.note).toBeNull();
  });

  it('marks everything done once closed', () => {
    const steps = participantSteps('closed', '2026-12-25', today);
    expect(states(steps)).toEqual(['done', 'done', 'done']);
    expect(steps[2]?.note).toBe('over');
  });

  it('has at most one current step, and nothing done after it', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...PERSONAL_PHASES),
        fc.date({
          min: new Date('2020-01-01'),
          max: new Date('2030-12-31'),
          noInvalidDate: true,
        }),
        (phase, date) => {
          const list = states(
            participantSteps(phase, date.toISOString().slice(0, 10), today),
          );
          const current = list.indexOf('current');
          expect(list.filter((s) => s === 'current').length).toBeLessThan(2);
          if (current >= 0) {
            expect(list.slice(current + 1)).not.toContain('done');
          }
        },
      ),
    );
  });
});

describe('envelopeStage', () => {
  const base = { phase: 'ready', answering: false, shown: false, after: false };
  const stage = (over: Partial<Parameters<typeof envelopeStage>[0]>) =>
    envelopeStage({ ...base, ...over } as Parameters<typeof envelopeStage>[0]);

  it('has no envelope before the draw', () => {
    expect(stage({ phase: 'waiting' })).toBe('before');
  });

  it('asks the answer first for a draw made elsewhere', () => {
    expect(stage({ phase: 'waiting', answering: true })).toBe('answer');
  });

  it('stays closed until the result is on the page', () => {
    expect(stage({})).toBe('closed');
    expect(stage({ after: true })).toBe('closed');
    expect(stage({ phase: 'closed' })).toBe('closed');
  });

  it('lays the card on the envelope, and keeps it open after the party', () => {
    expect(stage({ shown: true })).toBe('recto');
    expect(stage({ shown: true, after: true })).toBe('after');
    expect(stage({ phase: 'closed', shown: true, after: true })).toBe('after');
  });
});

describe('frise', () => {
  const steps = (input: Parameters<typeof frise>[0]) =>
    frise(input).steps.map((step) => `${step.state}:${step.label}`);
  const open = {
    phase: 'ready' as const,
    answering: false,
    after: false,
    revealed: false,
  };

  it('says the draw is soon, with the party still to come', () => {
    const result = frise({ ...open, phase: 'waiting' });
    expect(steps({ ...open, phase: 'waiting' })).toEqual([
      'done:invitation',
      'current:drawSoon',
      'todo:party',
    ]);
    expect(result.progress).toBe(50);
  });

  it('says the draw is done', () => {
    expect(steps(open)).toEqual([
      'done:invitation',
      'current:drawDone',
      'todo:party',
    ]);
  });

  it('says « Ta réponse » for a draw made elsewhere', () => {
    expect(steps({ ...open, phase: 'waiting', answering: true })[1]).toBe(
      'current:answer',
    );
  });

  it('says the draw is revealed', () => {
    expect(steps({ ...open, revealed: true })[1]).toBe('current:drawRevealed');
  });

  it('has every step behind once the party has come', () => {
    const result = frise({ ...open, after: true });
    expect(result.steps.map((step) => step.state)).toEqual([
      'done',
      'done',
      'done',
    ]);
    expect(result.progress).toBe(100);
  });
});

describe('giftBoxState', () => {
  it('says nothing is written, a draft, or the goûts and ideas', () => {
    expect(giftBoxState(null)).toBe('none');
    expect(giftBoxState('draft')).toBe('draft');
    expect(giftBoxState('members')).toBe('mine');
    expect(giftBoxState('link')).toBe('mine');
  });
});

describe('countdown', () => {
  const today = '2026-12-02';

  it('counts the days before the party', () => {
    expect(countdown('2026-12-25', today)).toEqual({
      kind: 'inDays',
      days: 23,
    });
  });

  it('says today on the day', () => {
    expect(countdown(today, today)).toEqual({ kind: 'today' });
  });

  it('says nothing without a date, or once the party is over', () => {
    expect(countdown('', today)).toBeNull();
    expect(countdown('Noël', today)).toBeNull();
    expect(countdown('2026-11-30', today)).toBeNull();
  });
});

describe('partyDay', () => {
  it('gives the weekday before the party, not after it', () => {
    expect(partyDay('2026-12-25', 'fr', false)).toBe('ven. 25 déc.');
    expect(partyDay('2026-12-25', 'fr', true)).toBe('25 déc.');
  });

  it('follows the language', () => {
    expect(partyDay('2026-12-25', 'en', false)).toBe('Fri, Dec 25');
    expect(partyDay('2026-12-25', 'de', true)).toBe('25. Dez.');
  });

  it('is empty without an ISO date', () => {
    expect(partyDay('', 'fr', false)).toBe('');
    expect(partyDay('Noël', 'fr', false)).toBe('');
  });
});

describe('gameTile', () => {
  const game = (over: Partial<NonNullable<Parameters<typeof gameTile>[0]>>) =>
    gameTile({
      open: true,
      played: false,
      revealed: false,
      palmares: false,
      seen: false,
      ...over,
    });
  it('asks for a guess, then says it is made', () => {
    expect(game({})).toBe('play');
    expect(game({ played: true })).toBe('played');
  });

  it('says « Tu passes ton tour » while open', () => {
    expect(game({ skipped: true })).toBe('skipped');
    expect(game({ skipped: true, open: false })).toBe('waiting');
  });

  it('waits for the party once closed', () => {
    expect(game({ open: false })).toBe('waiting');
  });

  it('offers the palmarès once revealed, then the answers, if anyone played', () => {
    expect(game({ open: false, revealed: true, palmares: true })).toBe(
      'palmares',
    );
    expect(
      game({ open: false, revealed: true, palmares: true, seen: true }),
    ).toBe('answers');
    expect(game({ open: false, revealed: true })).toBeNull();
  });

  it('is gone when the game is off', () => {
    expect(gameTile(null)).toBeNull();
  });
});

describe('openDraw', () => {
  // a → b → c → d → a.
  const PAIRS = [
    { giverId: 'c', receiverId: 'd' },
    { giverId: 'a', receiverId: 'b' },
    { giverId: 'd', receiverId: 'a' },
    { giverId: 'b', receiverId: 'c' },
  ];
  it('gives who I give to, who gives to me, and every pair in order', () => {
    const view = openDraw(PAIRS, 'a', ['a', 'b', 'c', 'd']);
    expect(view.ok && view.value).toEqual({
      receiverId: 'b',
      santaId: 'd',
      pairs: [
        { giverId: 'a', receiverId: 'b' },
        { giverId: 'b', receiverId: 'c' },
        { giverId: 'c', receiverId: 'd' },
        { giverId: 'd', receiverId: 'a' },
      ],
    });
  });

  it('refuses someone out of the draw', () => {
    expect(failureOf(openDraw(PAIRS, 'z', [])).reason).toBe('result_not_found');
  });
});

describe('revealerFor', () => {
  const names = { o: 'Camille' };
  it('says « Tu », a name, or nobody known', () => {
    expect(revealerFor('a', 'a', names)).toEqual({ kind: 'me' });
    expect(revealerFor('o', 'a', names)).toEqual({
      kind: 'name',
      name: 'Camille',
    });
    expect(revealerFor('x', 'a', names)).toBeNull();
    expect(revealerFor(null, 'a', names)).toBeNull();
  });
});

describe('organizerSign', () => {
  it('says nothing without an organiser', () => {
    expect(organizerSign([])).toBeNull();
  });
  it('names one, two, then the first and a count', () => {
    expect(organizerSign(['Hugo'])).toEqual({
      key: 'signName',
      params: { name: 'Hugo' },
    });
    expect(organizerSign(['Hugo', 'Léa'])).toEqual({
      key: 'signTwo',
      params: { a: 'Hugo', b: 'Léa' },
    });
    expect(organizerSign(['Hugo', 'Léa', 'Max', 'Eve'])).toEqual({
      key: 'signMore',
      params: { a: 'Hugo', count: 3 },
    });
  });
});
