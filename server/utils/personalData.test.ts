import { describe, expect, it } from 'vitest';
import { blockingParties, exportFileName, purgeStage } from './personalData';

const NOW = '2026-11-26T08:00:00.000Z';

describe('purgeStage', () => {
  it('keeps an account seen in the last three years', () => {
    expect(
      purgeStage(
        {
          lastLoginAt: '2024-01-01T00:00:00.000Z',
          createdAt: '2020-01-01T00:00:00.000Z',
          inactiveWarnedAt: null,
        },
        NOW,
      ),
    ).toBe('keep');
  });

  it('counts from the creation for an account never logged in', () => {
    expect(
      purgeStage(
        {
          lastLoginAt: null,
          createdAt: '2022-01-01T00:00:00.000Z',
          inactiveWarnedAt: null,
        },
        NOW,
      ),
    ).toBe('warn');
  });

  it('warns once, then waits thirty days, then deletes', () => {
    const quiet = {
      lastLoginAt: '2023-06-01T00:00:00.000Z',
      createdAt: '2020-01-01T00:00:00.000Z',
    };
    expect(purgeStage({ ...quiet, inactiveWarnedAt: null }, NOW)).toBe('warn');
    expect(
      purgeStage(
        { ...quiet, inactiveWarnedAt: '2026-11-10T08:00:00.000Z' },
        NOW,
      ),
    ).toBe('keep');
    expect(
      purgeStage(
        { ...quiet, inactiveWarnedAt: '2026-10-27T08:00:00.000Z' },
        NOW,
      ),
    ).toBe('delete');
  });

  it('forgets a warning when the person came back since', () => {
    expect(
      purgeStage(
        {
          lastLoginAt: '2026-11-01T00:00:00.000Z',
          createdAt: '2020-01-01T00:00:00.000Z',
          inactiveWarnedAt: '2026-01-01T00:00:00.000Z',
        },
        NOW,
      ),
    ).toBe('keep');
    // Came back after the warning, then silent again for three years.
    expect(
      purgeStage(
        {
          lastLoginAt: '2022-01-01T00:00:00.000Z',
          createdAt: '2020-01-01T00:00:00.000Z',
          inactiveWarnedAt: '2021-01-01T00:00:00.000Z',
        },
        NOW,
      ),
    ).toBe('warn');
  });
});

describe('exportFileName', () => {
  it('carries the day', () => {
    expect(exportFileName(NOW)).toBe('under-the-tree-my-data-2026-11-26.json');
  });
});

describe('blockingParties', () => {
  it('blocks only the events where I am the last organiser of others', () => {
    expect(
      blockingParties([
        { name: 'Famille', otherOrganisers: 0, otherMembers: 4 },
        { name: 'Seul', otherOrganisers: 0, otherMembers: 0 },
        { name: 'Partagé', otherOrganisers: 1, otherMembers: 6 },
      ]),
    ).toEqual(['Famille']);
  });
});
