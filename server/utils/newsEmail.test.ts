import { describe, expect, it } from 'vitest';
import {
  groupReady,
  buildNewsEmail,
  buildSummaryEmail,
  emailWhen,
  goesNow,
  planNewsEmails,
  ownEmailGoes,
  summaryDue,
} from './newsEmail';

const news = {
  kind: 'ticked' as const,
  level: 'other' as const,
  mailable: true,
  seen: false,
  emailed: false,
};
const urgent = { ...news, kind: 'envelope' as const, level: 'urgent' as const };

describe('emailWhen', () => {
  it('puts the rest in the summary, and sends what presses at once', () => {
    expect(emailWhen(news, { mode: 'summary', phone: false })).toBe('summary');
    expect(emailWhen(urgent, { mode: 'summary', phone: false })).toBe('now');
  });

  it('lets the phones go first for what presses, whatever the choice', () => {
    expect(emailWhen(urgent, { mode: 'summary', phone: true })).toBe('wait');
    // Ticket 191: « Tout de suite » waits for the phones too.
    expect(emailWhen(urgent, { mode: 'instant', phone: true })).toBe('wait');
  });

  it('sends everything at once with « Tout de suite », without a phone', () => {
    expect(emailWhen(news, { mode: 'instant', phone: false })).toBe('now');
    expect(emailWhen(urgent, { mode: 'instant', phone: false })).toBe('now');
  });

  it('sends the rest at once with « Tout de suite », even with a phone', () => {
    // What does not press never goes to a phone.
    expect(emailWhen(news, { mode: 'instant', phone: true })).toBe('now');
  });

  it('sends nothing that a phone took, whatever the choice', () => {
    const took = { pushed: true };
    expect(
      emailWhen({ ...urgent, ...took }, { mode: 'instant', phone: true }),
    ).toBe('none');
    expect(
      emailWhen({ ...urgent, ...took }, { mode: 'summary', phone: true }),
    ).toBe('none');
    expect(
      emailWhen({ ...news, ...took }, { mode: 'summary', phone: true }),
    ).toBe('none');
  });

  it('sends nothing with « Aucun email », even what presses', () => {
    expect(emailWhen(urgent, { mode: 'none', phone: false })).toBe('none');
  });

  it('sends nothing seen, gone already, or not to be mailed', () => {
    const account = { mode: 'instant' as const, phone: false };
    expect(emailWhen({ ...urgent, seen: true }, account)).toBe('none');
    expect(emailWhen({ ...urgent, emailed: true }, account)).toBe('none');
    expect(emailWhen({ ...news, mailable: false }, account)).toBe('none');
  });

  it('leaves the kinds with an email of their own, and new ideas', () => {
    const account = { mode: 'instant' as const, phone: false };
    expect(emailWhen({ ...urgent, kind: 'list_invite' }, account)).toBe('none');
    expect(emailWhen({ ...news, kind: 'new_ideas' }, account)).toBe('none');
  });
});

describe('goesNow', () => {
  const at = '2026-11-24T10:00:00.000Z';
  it('sends at once, or after ten minutes', () => {
    expect(goesNow('now', at, at)).toBe(true);
    expect(goesNow('wait', at, '2026-11-24T10:09:00.000Z')).toBe(false);
    expect(goesNow('wait', at, '2026-11-24T10:10:00.000Z')).toBe(true);
    expect(goesNow('summary', at, '2026-11-25T10:00:00.000Z')).toBe(false);
  });
});

describe('summaryDue', () => {
  it('goes once a day, from the morning on', () => {
    expect(summaryDue(null, '2026-11-24T07:59:00.000Z')).toBe(false);
    expect(summaryDue(null, '2026-11-24T08:00:00.000Z')).toBe(true);
    expect(summaryDue('2026-11-24', '2026-11-24T15:00:00.000Z')).toBe(false);
    expect(summaryDue('2026-11-23', '2026-11-24T08:15:00.000Z')).toBe(true);
  });
});

describe('ownEmailGoes', () => {
  it('goes to anyone but an account that wants no email', () => {
    expect(ownEmailGoes(null)).toBe(true);
    expect(ownEmailGoes('summary')).toBe(true);
    expect(ownEmailGoes('none')).toBe(false);
  });
});

describe('buildNewsEmail', () => {
  it('names the event, says the news, and how to change the setting', () => {
    const email = buildNewsEmail(
      {
        firstName: 'Hugo',
        news: {
          kind: 'envelope',
          count: 1,
          name: null,
          detail: null,
          place: 'Famille Camille',
          link: 'https://app.test/p/abc',
        },
        settings: 'https://app.test/compte/me-prevenir',
      },
      'fr',
    );
    expect(email.subject).toBe('Famille Camille : ton enveloppe t’attend');
    expect(email.text).toContain('Bonjour Hugo,');
    expect(email.text).toContain('Le tirage est fait : ton enveloppe t’attend');
    expect(email.text).toContain('https://app.test/p/abc');
    expect(email.text).toContain('https://app.test/compte/me-prevenir');
    expect(email.html).not.toContain('<img');
  });

  it('escapes what people wrote', () => {
    const email = buildNewsEmail(
      {
        firstName: '<b>',
        news: {
          kind: 'joined_gift',
          count: 1,
          name: 'Léa <i>',
          detail: 'Vélo',
          place: 'Noël',
          link: 'https://app.test/l/x',
        },
        settings: 'https://app.test/compte/me-prevenir',
      },
      'en',
    );
    expect(email.html).not.toContain('<i>');
    expect(email.html).toContain('&lt;b&gt;');
    expect(email.subject).toBe('Noël: Léa <i> joins your group gift');
  });
});

describe('buildSummaryEmail', () => {
  it('counts the news and gives a block to each event', () => {
    const email = buildSummaryEmail(
      {
        firstName: 'Hugo',
        blocks: [
          {
            title: 'Famille Camille',
            link: 'https://app.test/e/famille',
            opens: 'party',
            news: [
              { kind: 'joined', count: 1, name: 'Léa', detail: null },
              { kind: 'revealed', count: 1, name: null, detail: null },
            ],
          },
          {
            title: 'Noël 2026',
            link: 'https://app.test/listes/1',
            opens: 'list',
            news: [{ kind: 'ticked', count: 2, name: null, detail: null }],
          },
        ],
        settings: 'https://app.test/compte/me-prevenir',
      },
      'fr',
    );
    expect(email.subject).toBe('Under the Tree : 4 nouveautés depuis hier');
    expect(email.text).toContain(
      'Famille Camille\nLéa s’inscrit par le lien\nLe tirage est dévoilé : qui a offert à qui\nhttps://app.test/e/famille',
    );
    expect(email.text).toContain(
      '2 cadeaux ont été cochés sur ta liste de cadeaux',
    );
    expect(email.html).toContain('>Ouvrir la liste de cadeaux</a>');
    expect(email.html).not.toContain('<img');
  });
});

describe('planNewsEmails', () => {
  const waiting = (
    id: string,
    over: Partial<Parameters<typeof planNewsEmails>[0][number]> = {},
  ) => ({
    id,
    accountId: 'hugo',
    kind: 'ticked' as const,
    level: 'other' as const,
    mailable: true,
    at: '2026-11-23T18:00:00.000Z',
    mode: 'summary' as const,
    summarySentOn: '2026-11-23',
    ...over,
  });
  const MORNING = '2026-11-24T08:00:00.000Z';

  it('puts three news of the day in one summary the next morning', () => {
    const plan = planNewsEmails(
      [waiting('a'), waiting('b'), waiting('c')],
      MORNING,
    );
    expect(plan.single).toEqual([]);
    expect(plan.summaries.get('hugo')?.map((news) => news.id)).toEqual([
      'a',
      'b',
      'c',
    ]);
  });

  it('keeps what came after the morning for the next day', () => {
    expect(
      planNewsEmails(
        [waiting('a', { at: '2026-11-24T09:00:00.000Z' })],
        '2026-11-24T10:00:00.000Z',
      ).summaries.size,
    ).toBe(0);
  });

  it('waits for the morning, and sends the summary once a day', () => {
    expect(
      planNewsEmails([waiting('a')], '2026-11-24T07:45:00.000Z').summaries.size,
    ).toBe(0);
    expect(
      planNewsEmails([waiting('a', { summarySentOn: '2026-11-24' })], MORNING)
        .summaries.size,
    ).toBe(0);
  });

  it('sends what presses at once, and everything with « Tout de suite »', () => {
    const plan = planNewsEmails(
      [
        waiting('envelope', { kind: 'envelope', level: 'urgent' }),
        waiting('ticked', { accountId: 'lea', mode: 'instant' }),
      ],
      '2026-11-24T03:00:00.000Z',
    );
    expect(plan.single.map((news) => news.id)).toEqual(['envelope', 'ticked']);
  });

  it('keeps to what one run may send', () => {
    const plan = planNewsEmails(
      [
        waiting('a', { mode: 'instant' }),
        waiting('b', { mode: 'instant' }),
        waiting('c', { accountId: 'lea' }),
      ],
      MORNING,
      2,
    );
    expect(plan.single).toHaveLength(2);
    expect(plan.summaries.size).toBe(0);
  });
});

describe('the emails of a list I follow (ticket 122)', () => {
  const settings = 'https://app.test/compte/me-prevenir';
  it('say the person, and how to stop following', () => {
    const email = buildNewsEmail(
      {
        firstName: 'Hugo',
        news: {
          kind: 'followed_ideas',
          count: 3,
          name: 'Léo',
          detail: null,
          place: 'Noël 2026',
          link: 'https://app.test/l/tok',
        },
        settings,
      },
      'fr',
    );
    expect(email.subject).toBe(
      'Noël 2026 : 3 nouvelles idées de cadeaux pour Léo',
    );
    expect(email.text).toContain('Ne plus suivre une liste de cadeaux');
    expect(email.text).toContain(`${settings}#suivis`);
  });

  it('say the list when it has no people', () => {
    const email = buildNewsEmail(
      {
        firstName: null,
        news: {
          kind: 'followed_ideas',
          count: 1,
          name: null,
          detail: null,
          place: 'Mariage',
          link: 'https://app.test/l/tok',
        },
        settings,
      },
      'en',
    );
    expect(email.subject).toBe('Mariage: 1 new gift idea on the gift list');
  });

  it('put the stop line under a summary that tells of one', () => {
    const blocks = (kind: 'followed_person' | 'ticked') => [
      {
        title: 'Noël',
        link: 'https://app.test/e/noel',
        opens: 'party' as const,
        news: [{ kind, count: 1, name: 'Zoé', detail: null }],
      },
    ];
    expect(
      buildSummaryEmail(
        { firstName: 'Hugo', blocks: blocks('followed_person'), settings },
        'fr',
      ).text,
    ).toContain('Ne plus suivre une liste de cadeaux');
    expect(
      buildSummaryEmail(
        { firstName: 'Hugo', blocks: blocks('ticked'), settings },
        'fr',
      ).text,
    ).not.toContain('Ne plus suivre');
  });
});

describe('the phone first (tickets 124, 191)', () => {
  const urgent = {
    id: 'e',
    accountId: 'hugo',
    kind: 'envelope' as const,
    level: 'urgent' as const,
    mailable: true,
    at: '2026-11-24T10:00:00.000Z',
    mode: 'summary' as const,
    summarySentOn: null,
    phone: true,
  };
  const ids = (news: Parameters<typeof planNewsEmails>[0]) => (now: string) =>
    planNewsEmails(news, now).single.map((one) => one.id);

  it('never emails what a phone took, nor after ten minutes, nor later', () => {
    const took = [
      {
        ...urgent,
        pushedAt: '2026-11-24T10:00:00.000Z',
        pushDeliveredAt: '2026-11-24T10:00:00.000Z',
      },
    ];
    for (const mode of ['summary', 'instant'] as const) {
      const waiting = took.map((one) => ({ ...one, mode }));
      expect(ids(waiting)('2026-11-24T10:00:00.000Z')).toEqual([]);
      expect(ids(waiting)('2026-11-24T10:10:00.000Z')).toEqual([]);
      expect(ids(waiting)('2026-11-24T12:00:00.000Z')).toEqual([]);
      // Nor in the summary of the next morning.
      expect(
        planNewsEmails(waiting, '2026-11-25T08:00:00.000Z').summaries.size,
      ).toBe(0);
    }
  });

  it('emails what presses at once when the phones were tried and none took it', () => {
    const tried = [{ ...urgent, pushedAt: '2026-11-24T10:00:00.000Z' }];
    expect(ids(tried)('2026-11-24T10:00:00.000Z')).toEqual(['e']);
    expect(
      ids(tried.map((one) => ({ ...one, mode: 'instant' as const })))(
        '2026-11-24T10:00:00.000Z',
      ),
    ).toEqual(['e']);
  });

  it('keeps thirty minutes for the phones never tried', () => {
    const never = [{ ...urgent, pushedAt: null }];
    expect(ids(never)('2026-11-24T10:20:00.000Z')).toEqual([]);
    expect(ids(never)('2026-11-24T10:29:00.000Z')).toEqual([]);
    expect(ids(never)('2026-11-24T10:30:00.000Z')).toEqual(['e']);
    // With « Tout de suite » too: it no longer goes at once.
    expect(
      ids(never.map((one) => ({ ...one, mode: 'instant' as const })))(
        '2026-11-24T10:00:00.000Z',
      ),
    ).toEqual([]);
  });

  it('does not change without a phone', () => {
    const none = [{ ...urgent, phone: false }];
    expect(ids(none)('2026-11-24T10:00:00.000Z')).toEqual(['e']);
  });

  it('puts in the summary only what no phone took', () => {
    const waiting = [
      {
        ...urgent,
        id: 'rest',
        kind: 'ticked' as const,
        level: 'other' as const,
        at: '2026-11-23T18:00:00.000Z',
      },
      {
        ...urgent,
        id: 'took',
        kind: 'ticked' as const,
        level: 'other' as const,
        at: '2026-11-23T18:00:00.000Z',
        pushDeliveredAt: '2026-11-23T18:00:00.000Z',
      },
    ];
    const plan = planNewsEmails(waiting, '2026-11-24T08:00:00.000Z');
    expect(plan.summaries.get('hugo')?.map((one) => one.id)).toEqual(['rest']);
  });
});

describe('groupReady (ticket 200)', () => {
  const first = '2026-12-02T09:00:00.000Z';
  const at = (minutes: number) =>
    new Date(Date.parse(first) + minutes * 60_000).toISOString();

  it('waits thirty minutes after the last change', () => {
    expect(groupReady({ at: first }, at(29))).toBe(false);
    expect(groupReady({ at: first }, at(30))).toBe(true);
  });

  it('goes two hours after the first change not sent, even if it moves', () => {
    const moving = { at: at(110), pendingSince: first };
    expect(groupReady(moving, at(119))).toBe(false);
    expect(groupReady(moving, at(120))).toBe(true);
  });
});
