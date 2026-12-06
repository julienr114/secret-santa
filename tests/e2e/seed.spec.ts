import { execFileSync } from 'node:child_process';
import { expect, test } from '@playwright/test';

// `pnpm seed:v3` (ticket 194) runs against the server of the tests and makes
// its whole world: it calls the API like people do, so it breaks each time a
// route it uses changes (it did, with ticket 117 and the years over). This
// test is the alarm: the world is there, and a second run touches nothing.
//
// The other files of the run write in the same base, and some give their
// events the same names (« Famille Camille »): nothing is counted by a
// name. What the seed made is what its own accounts own: every address of
// its world is `<prénom>@example.com`, none of them used by another file,
// and the super-admin it uses (`SEED_ADMIN`) is its own too.
test.describe.configure({ mode: 'serial' });
test.setTimeout(240_000);

const STATE = `.wrangler/e2e-${process.env.E2E_PORT ?? 3100}`;
const quoted = (emails: string[]) =>
  emails.map((email) => `'${email}'`).join(',');
const at = (names: string[]) => names.map((name) => `${name}@example.com`);
/** Every account of the world of the seed. */
const WORLD = at([
  'camille',
  'hugo',
  'mamie',
  'tonton',
  'ines',
  'louis',
  'lou',
  'paul',
  'jeanne',
  'ancien',
]);
/** Those who organise an event of it. */
const ORGANISERS = at(['camille', 'lou', 'paul', 'jeanne']);
const ADMIN = 'super-seed@example.com';
const accounts = (emails: string[]) =>
  `(SELECT id FROM accounts WHERE email IN (${quoted(emails)}))`;
/** Its events, its Secret Santa and its lists, by who owns them. */
const EVENTS = `(SELECT id FROM parties WHERE created_by IN ${accounts(ORGANISERS)})`;
const LISTS = `(SELECT id FROM gift_lists WHERE account_id IN ${accounts(WORLD)})`;

/** Runs the seed against the server of this run; what it printed. */
const seed = (baseURL: string): string =>
  execFileSync(
    process.execPath,
    [
      '--experimental-strip-types',
      '--no-warnings',
      'scripts/seed-v3.ts',
      baseURL,
    ],
    {
      env: { ...process.env, SEED_STATE: STATE, SEED_ADMIN: ADMIN },
      encoding: 'utf8',
    },
  );

/**
 * Statements read on the local base of this run, in ONE call of wrangler
 * (each call costs seconds): one list of rows per statement, in order.
 */
const read = (...sql: string[]): Record<string, unknown>[][] => {
  const out = execFileSync(
    'pnpm',
    [
      'wrangler',
      'd1',
      'execute',
      'secret-santa',
      '--local',
      '--persist-to',
      STATE,
      '--json',
      '--command',
      sql.map((one) => `${one};`).join('\n'),
    ],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
  );
  const parsed = JSON.parse(out.slice(out.indexOf('['))) as {
    results: Record<string, unknown>[];
  }[];
  return parsed.map((one) => one.results);
};
const first = (rows: Record<string, unknown>[] | undefined): number =>
  Number(Object.values(rows?.[0] ?? {})[0]);

test('the seed makes its world on an empty base, and goes through it once only', async ({
  baseURL,
}) => {
  // Its own accounts are not there yet: nobody else uses these addresses.
  expect(
    first(
      read(
        `SELECT COUNT(*) FROM accounts WHERE email IN (${quoted([...WORLD, ADMIN])})`,
      )[0],
    ),
    'the base already holds accounts of the world of the seed',
  ).toBe(0);

  const output = seed(baseURL!);
  expect(output).toContain('Prêt');
  // No result of a draw is ever written by the script.
  expect(output).not.toMatch(/offre à|gives to/i);

  const countOf = (table: string, where: string) =>
    `SELECT COUNT(*) FROM ${table} WHERE ${where}`;
  const [events, santas, years, lists, claims, cousins] = read(
    countOf('parties', `id IN ${EVENTS}`),
    `SELECT status, COUNT(*) AS n FROM secret_santas WHERE party_id IN ${EVENTS} GROUP BY status ORDER BY status`,
    `SELECT y.year AS year FROM secret_santas s JOIN party_years y ON y.id = s.year_id WHERE s.party_id IN (SELECT id FROM parties WHERE name = 'Famille Camille, Chez Mamie' AND created_by IN ${accounts(at(['camille']))}) ORDER BY y.year`,
    countOf('gift_lists', `id IN ${LISTS}`),
    countOf('gift_claims', `list_id IN ${LISTS}`),
    countOf(
      'persons',
      `active = 1 AND party_id IN (SELECT id FROM parties WHERE name = 'Le grand Noël des cousins' AND created_by IN ${accounts(at(['jeanne']))})`,
    ),
  ) as [
    Record<string, unknown>[],
    Record<string, unknown>[],
    Record<string, unknown>[],
    Record<string, unknown>[],
    Record<string, unknown>[],
    Record<string, unknown>[],
  ];
  // The events, the Secret Santa by where they stand, the lists.
  expect(first(events)).toBe(8);
  expect(santas).toEqual([
    { status: 'closed', n: 2 },
    { status: 'drawn', n: 3 },
    { status: 'preparing', n: 3 },
  ]);
  // The family has its two years over, and its year to come.
  expect(years.map((row) => row.year)).toEqual([2024, 2025, 2026]);
  expect(first(lists)).toBe(7);
  expect(first(claims)).toBe(9);
  // « Le grand Noël des cousins » is full.
  expect(first(cousins)).toBe(30);

  // A second run says the world is there and changes nothing.
  expect(seed(baseURL!)).toContain('existe déjà');
  expect(first(read(countOf('parties', `id IN ${EVENTS}`))[0])).toBe(
    first(events),
  );
});
