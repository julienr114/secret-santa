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

/** One statement read on the local base of this run. */
const rows = (sql: string): Record<string, unknown>[] => {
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
      sql,
    ],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
  );
  return JSON.parse(out.slice(out.indexOf('[')))[0].results;
};

const count = (sql: string): number =>
  Number(Object.values(rows(sql)[0] ?? {})[0]);

test('the seed makes its world on an empty base, and goes through it once only', async ({
  baseURL,
}) => {
  // Its own accounts are not there yet: nobody else uses these addresses.
  expect(
    count(
      `SELECT COUNT(*) FROM accounts WHERE email IN (${quoted([...WORLD, ADMIN])})`,
    ),
    'the base already holds accounts of the world of the seed',
  ).toBe(0);

  const first = seed(baseURL!);
  expect(first).toContain('Prêt');
  // No result of a draw is ever written by the script.
  expect(first).not.toMatch(/offre à|gives to/i);

  // The events, the Secret Santa by where they stand, the lists.
  expect(count(`SELECT COUNT(*) FROM parties WHERE id IN ${EVENTS}`)).toBe(8);
  expect(
    rows(
      `SELECT status, COUNT(*) AS n FROM secret_santas WHERE party_id IN ${EVENTS} GROUP BY status ORDER BY status`,
    ),
  ).toEqual([
    { status: 'closed', n: 2 },
    { status: 'drawn', n: 3 },
    { status: 'preparing', n: 3 },
  ]);
  // The family has its two years over, and its year to come.
  expect(
    rows(
      `SELECT y.year AS year FROM secret_santas s JOIN party_years y ON y.id = s.year_id WHERE s.party_id IN (SELECT id FROM parties WHERE name = 'Famille Camille, Chez Mamie' AND created_by IN ${accounts(at(['camille']))}) ORDER BY y.year`,
    ).map((row) => row.year),
  ).toEqual([2024, 2025, 2026]);
  expect(count(`SELECT COUNT(*) FROM gift_lists WHERE id IN ${LISTS}`)).toBe(7);
  expect(
    count(`SELECT COUNT(*) FROM gift_claims WHERE list_id IN ${LISTS}`),
  ).toBe(8);
  // « Le grand Noël des cousins » is full.
  expect(
    count(
      `SELECT COUNT(*) FROM persons WHERE active = 1 AND party_id IN (SELECT id FROM parties WHERE name = 'Le grand Noël des cousins' AND created_by IN ${accounts(at(['jeanne']))})`,
    ),
  ).toBe(30);

  // A second run says the world is there and changes nothing.
  const before = count(`SELECT COUNT(*) FROM parties WHERE id IN ${EVENTS}`);
  expect(seed(baseURL!)).toContain('existe déjà');
  expect(count(`SELECT COUNT(*) FROM parties WHERE id IN ${EVENTS}`)).toBe(
    before,
  );
});
