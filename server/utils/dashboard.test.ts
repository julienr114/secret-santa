import { describe, expect, it } from 'vitest';
import {
  adminBadge,
  isPeriod,
  jobState,
  monthSpend,
  parseSpendPrices,
  percentOf,
  periodFirstDay,
  periodStart,
  readIsFresh,
  requestsOf,
  requestsQuery,
  sumCounter,
} from './dashboard';

const NOW = '2026-11-27T10:00:00.000Z';

describe('periods', () => {
  it('knows its three periods', () => {
    expect(isPeriod('7d')).toBe(true);
    expect(isPeriod('12m')).toBe(true);
    expect(isPeriod('1y')).toBe(false);
    expect(isPeriod(undefined)).toBe(false);
  });

  it('starts a period its length back from now', () => {
    expect(periodStart(NOW, '7d')).toBe('2026-11-20T10:00:00.000Z');
    expect(periodFirstDay(NOW, '30d')).toBe('2026-10-28');
    expect(periodFirstDay(NOW, '12m')).toBe('2025-11-27');
  });
});

describe('sumCounter', () => {
  const rows = [
    { day: '2026-11-18', name: 'emails_sent', count: 5 },
    { day: '2026-11-21', name: 'emails_sent', count: 7 },
    { day: '2026-11-27', name: 'emails_sent', count: 3 },
    { day: '2026-11-27', name: 'server_error', count: 9 },
  ];

  it('adds one counter from a day on', () => {
    expect(sumCounter(rows, 'emails_sent', '2026-11-20')).toBe(10);
    expect(sumCounter(rows, 'emails_sent', '2026-01-01')).toBe(15);
    expect(sumCounter(rows, 'server_error', '2026-11-28')).toBe(0);
  });
});

describe('percentOf', () => {
  it('rounds the share of a cap, and has none without a cap', () => {
    expect(percentOf(62, 100)).toBe(62);
    expect(percentOf(2460, 3000)).toBe(82);
    expect(percentOf(1, 3)).toBe(33);
    expect(percentOf(5, 0)).toBe(0);
  });
});

describe('adminBadge', () => {
  it('counts the reports that wait, and nothing else', () => {
    expect(adminBadge({ openReports: 2 })).toBe(2);
    expect(adminBadge({ openReports: 0 })).toBe(0);
  });
});

describe('jobState', () => {
  it('says never, fine, late, or failed', () => {
    expect(jobState(null, NOW)).toBe('never');
    expect(jobState({ ranAt: '2026-11-27T08:02:00.000Z', ok: true }, NOW)).toBe(
      'ok',
    );
    expect(jobState({ ranAt: '2026-11-25T08:02:00.000Z', ok: true }, NOW)).toBe(
      'late',
    );
    expect(
      jobState({ ranAt: '2026-11-27T08:02:00.000Z', ok: false }, NOW),
    ).toBe('failed');
  });
});

describe('the spend', () => {
  // Figures of a test, not the prices of any provider.
  const prices = {
    base: 2,
    perMillionRequests: 0.5,
    cap: 9,
    asOf: '2026-11-27',
  };

  it('reads the prices when they are all there', () => {
    expect(parseSpendPrices(JSON.stringify(prices))).toEqual(prices);
  });

  it('reads nothing from a missing, broken or partial setting', () => {
    expect(parseSpendPrices('')).toBeNull();
    expect(parseSpendPrices('not json')).toBeNull();
    expect(parseSpendPrices('{"base":2}')).toBeNull();
    expect(
      parseSpendPrices('{"base":2,"perMillionRequests":1,"cap":0,"asOf":"x"}'),
    ).toBeNull();
  });

  it('adds the base and the requests of the month', () => {
    expect(monthSpend(0, prices)).toBe(2);
    expect(monthSpend(3_000_000, prices)).toBe(3.5);
  });
});

describe('Cloudflare', () => {
  it('asks for the requests of an account between two instants', () => {
    const body = requestsQuery('acc', 'a', 'b');
    expect(body.variables).toEqual({ account: 'acc', from: 'a', to: 'b' });
    expect(body.query).toContain('workersInvocationsAdaptive');
  });

  it('adds the requests of an answer, and refuses another shape', () => {
    const answer = (rows: unknown) => ({
      data: { viewer: { accounts: [{ workersInvocationsAdaptive: rows }] } },
    });
    expect(
      requestsOf(answer([{ sum: { requests: 40 } }, { sum: { requests: 2 } }])),
    ).toBe(42);
    expect(requestsOf(answer([]))).toBe(0);
    expect(requestsOf(answer([{ sum: {} }]))).toBeNull();
    expect(requestsOf({ errors: [] })).toBeNull();
    expect(requestsOf(null)).toBeNull();
  });

  it('keeps a reading for an hour', () => {
    expect(readIsFresh(null, NOW)).toBe(false);
    expect(readIsFresh('2026-11-27T09:30:00.000Z', NOW)).toBe(true);
    expect(readIsFresh('2026-11-27T08:59:00.000Z', NOW)).toBe(false);
  });
});
