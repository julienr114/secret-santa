import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import { drizzle } from 'drizzle-orm/sqlite-proxy';
import { beforeEach, describe, expect, it } from 'vitest';
import type { Db } from './client';
import * as schema from './schema';
import {
  blockingPartiesOf,
  deleteAccount,
  exportOfAccount,
} from './personalData';

// « Supprimer mon compte » and « Télécharger mes données » (ticket 131),
// on a real SQLite with every migration and the foreign keys on, as D1
// has them: the order of the deletions is what this checks.

const DIR = join(__dirname, 'migrations');
const NOW = '2026-11-26T08:00:00.000Z';

const state: { sqlite: DatabaseSync; db: Db } = {
  sqlite: new DatabaseSync(':memory:'),
  db: {} as Db,
};

const run = (sql: string, ...params: SQLInputValue[]) =>
  state.sqlite.prepare(sql).run(...params);
const rows = (sql: string, ...params: SQLInputValue[]) =>
  state.sqlite.prepare(sql).all(...params) as Record<string, unknown>[];

const proxied = (query: string, params: unknown[], method: string) => {
  const statement = state.sqlite.prepare(query);
  statement.setReturnArrays(true);
  const args = params as SQLInputValue[];
  if (method === 'run') {
    statement.run(...args);
    return { rows: [] };
  }
  if (method === 'get') {
    const row = statement.get(...args);
    return { rows: (row ?? []) as unknown as unknown[] };
  }
  return { rows: statement.all(...args) as unknown as unknown[][] };
};

beforeEach(() => {
  state.sqlite = new DatabaseSync(':memory:');
  const { sqlite } = state;
  sqlite.exec('PRAGMA foreign_keys = ON');
  for (const file of readdirSync(DIR)
    .filter((name) => name.endsWith('.sql'))
    .toSorted()) {
    sqlite.exec('BEGIN');
    sqlite.exec(readFileSync(join(DIR, file), 'utf8'));
    sqlite.exec('COMMIT');
  }
  state.db = drizzle(
    async (query, params, method) => proxied(query, params, method),
    async (queries) => queries.map((q) => proxied(q.sql, q.params, q.method)),
    { schema },
  ) as unknown as Db;
  // Two accounts, an event with three members, a list of mine and a list
  // of the other with a tick of mine.
  run(
    `INSERT INTO accounts (id, email, first_name, created_at) VALUES
     ('me', 'me@example.com', 'Moi', ?), ('you', 'you@example.com', 'Toi', ?)`,
    NOW,
    NOW,
  );
  run(
    `INSERT INTO parties (id, slug, name, created_at) VALUES ('p1', 'famille', 'Famille', ?)`,
    NOW,
  );
  run(
    `INSERT INTO persons (id, party_id, first_name, last_name, email, avatar_emoji, avatar_color, created_at) VALUES
     ('pm', 'p1', 'Moi', 'Dupont', 'ME@example.com', '🦊', 'brick', ?),
     ('py', 'p1', 'Toi', 'Martin', 'you@example.com', '🐻', 'pine', ?)`,
    NOW,
    NOW,
  );
  run(
    `INSERT INTO party_organisers (party_id, account_id, created_at) VALUES ('p1', 'me', ?), ('p1', 'you', ?)`,
    NOW,
    NOW,
  );
  run(
    `INSERT INTO family_members (id, account_id, first_name, avatar_emoji, avatar_color, email, linked_account_id, created_at) VALUES
     ('fm', 'me', 'Moi', '🦊', 'brick', NULL, NULL, ?),
     ('fy', 'you', 'Moi chez toi', '🦊', 'brick', 'me@example.com', 'me', ?),
     ('fy2', 'you', 'Toi', '🐻', 'pine', NULL, NULL, ?)`,
    NOW,
    NOW,
    NOW,
  );
  run(
    `INSERT INTO gift_lists (id, account_id, icon_emoji, icon_color, title, created_at, updated_at) VALUES
     ('l1', 'me', '🎄', 'pine', 'Ma liste', ?, ?), ('l2', 'you', '🎄', 'pine', 'Sa liste', ?, ?)`,
    NOW,
    NOW,
    NOW,
    NOW,
  );
  run(
    `INSERT INTO gift_list_people (id, list_id, member_id, position) VALUES ('lp1', 'l1', 'fm', 0), ('lp2', 'l2', 'fy2', 0)`,
  );
  run(
    `INSERT INTO gift_list_ideas (id, list_id, list_person_id, text, position, created_at) VALUES
     ('i1', 'l1', 'lp1', 'Un livre', 0, ?), ('i2', 'l2', 'lp2', 'Un vélo', 0, ?)`,
    NOW,
    NOW,
  );
  run(
    `INSERT INTO gift_claims (id, list_id, idea_id, account_id, mode, created_at) VALUES ('c1', 'l2', 'i2', 'me', 'alone', ?)`,
    NOW,
  );
  run(
    `INSERT INTO gift_list_follows (id, list_id, account_id, created_at) VALUES ('f1', 'l2', 'me', ?)`,
    NOW,
  );
  run(
    `INSERT INTO sessions (id, account_id, created_at, last_seen_at, expires_at) VALUES ('s1', 'me', ?, ?, ?)`,
    NOW,
    NOW,
    NOW,
  );
});

describe('exportOfAccount', () => {
  it('holds my profile, my lists and my ticks, and nothing of the other', async () => {
    const file = JSON.stringify(await exportOfAccount(state.db, 'me'));
    expect(file).toContain('me@example.com');
    expect(file).toContain('Un livre');
    expect(file).toContain('Sa liste');
    expect(file).not.toContain('you@example.com');
    expect(file).not.toContain('Toi');
    expect(file).not.toMatch(/token|receiver/i);
  });
});

describe('deleteAccount', () => {
  it('erases the address, the lists and the ticks, keeps the first name in the events', async () => {
    await deleteAccount(state.db, { id: 'me', email: 'me@example.com' });
    expect(rows(`SELECT * FROM accounts WHERE id = 'me'`)).toHaveLength(0);
    expect(rows(`SELECT * FROM gift_lists WHERE id = 'l1'`)).toHaveLength(0);
    expect(rows(`SELECT * FROM gift_claims`)).toHaveLength(0);
    expect(rows(`SELECT * FROM gift_list_follows`)).toHaveLength(0);
    expect(rows(`SELECT * FROM sessions`)).toHaveLength(0);
    expect(
      rows(`SELECT * FROM party_organisers WHERE account_id = 'me'`),
    ).toHaveLength(0);
    const [mine] = rows(`SELECT * FROM persons WHERE id = 'pm'`);
    expect(mine).toMatchObject({
      first_name: 'Moi',
      last_name: null,
      email: null,
      avatar_emoji: null,
      avatar_color: null,
    });
    // The other account, its list and its person are untouched, but its
    // record of me no longer carries my address.
    expect(rows(`SELECT * FROM persons WHERE id = 'py'`)[0]).toMatchObject({
      email: 'you@example.com',
      last_name: 'Martin',
    });
    expect(rows(`SELECT * FROM gift_lists WHERE id = 'l2'`)).toHaveLength(1);
    expect(rows(`SELECT * FROM gift_list_ideas WHERE id = 'i2'`)).toHaveLength(
      1,
    );
    expect(
      rows(`SELECT * FROM family_members WHERE id = 'fy'`)[0],
    ).toMatchObject({
      email: null,
      linked_account_id: null,
    });
  });
});

describe('blockingPartiesOf', () => {
  it('names the event I alone organise with others in it', async () => {
    expect(await blockingPartiesOf(state.db, 'me', 'me@example.com')).toEqual(
      [],
    );
    run(`DELETE FROM party_organisers WHERE account_id = 'you'`);
    expect(await blockingPartiesOf(state.db, 'me', 'me@example.com')).toEqual([
      'Famille',
    ]);
  });
});
