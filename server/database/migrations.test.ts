import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { beforeAll, describe, expect, it } from 'vitest';
import { mergeRules } from '../utils/rules';
import { compareV3 } from './v3Compare';

// The V3 migration (ticket 101) on data of the V2: every migration up to
// 0033 (« Cocher pour quelqu'un », from main), then rows covering the
// cases of docs/spec/v3/migration.md, then 0034, in one transaction as D1
// applies it, foreign keys on. The migrations of the V3 come after the
// one of main since ticket 098: 0034 to 0047, compared all together at the
// end (ticket 113).

const DIR = join(__dirname, 'migrations');
const files = readdirSync(DIR)
  .filter((file) => file.endsWith('.sql'))
  .toSorted();
const V3 = '0034_v3_parties.sql';
/** Ticket 201: the one who drew is no longer a stage of the sharing of a list. */
const SHARING_SIMPLE = '0063_v3_list_sharing_simple.sql';

type Row = Record<string, unknown>;

/** Ticket 180: the migration that makes the first name of an account required. */
const NAMING = '0059_v3_first_name_required.sql';

const apply = (db: DatabaseSync, file: string) => {
  db.exec('BEGIN');
  // Julien names the accounts that have no first name before it is
  // published; the data of these tests, which have some, are named too.
  if (file === NAMING) {
    db.exec(
      "UPDATE accounts SET first_name = 'Sans prénom' WHERE first_name IS NULL OR TRIM(first_name) = ''",
    );
  }
  db.exec(readFileSync(join(DIR, file), 'utf8'));
  db.exec('COMMIT');
};

const all = (db: DatabaseSync, sql: string, ...params: string[]) =>
  db.prepare(sql).all(...params) as Row[];
const one = (db: DatabaseSync, sql: string, ...params: string[]) =>
  db.prepare(sql).get(...params) as Row;

const NOW = '2026-11-20T10:00:00.000Z';

const V2_DATA = `
INSERT INTO accounts (id, email, first_name, language, created_at) VALUES
  ('a1', 'camille@example.com', 'Camille', 'fr', '${NOW}'),
  ('a2', 'hugo@example.com', 'Hugo', 'en', '${NOW}'),
  ('a3', 'zoe@example.com', NULL, 'de', '${NOW}');
INSERT INTO family_members (id, account_id, first_name, avatar_emoji, avatar_color, is_self, created_at) VALUES
  ('f3', 'a3', 'Zoé', '🦊', 'pine', 1, '${NOW}');

INSERT INTO groups (id, slug, name, rules, created_by, created_at) VALUES
  ('g1', 'famille', 'Famille', '{"excludePreviousYears":2,"wishlist":true,"eventDate":"2025-12-24","budget":null,"notifyJoined":false}', 'a1', '${NOW}'),
  ('g2', 'amis', 'Amis', '{}', 'a1', '${NOW}'),
  ('g3', 'vide', 'Vide', '{"messageNote":"Bises"}', 'a2', '${NOW}');
INSERT INTO group_members (group_id, account_id, created_at) VALUES
  ('g1', 'a1', '${NOW}'), ('g2', 'a1', '${NOW}'), ('g3', 'a2', '${NOW}');
INSERT INTO persons (id, group_id, first_name, email, created_at) VALUES
  ('p1', 'g1', 'Camille', 'camille@example.com', '${NOW}'),
  ('p2', 'g1', 'Inès', NULL, '${NOW}'),
  ('p3', 'g2', 'Camille', 'camille@example.com', '${NOW}'),
  ('p4', 'g2', 'Hugo', 'hugo@example.com', '${NOW}');
INSERT INTO manual_exclusions (id, group_id, giver_id, receiver_id) VALUES
  ('x1', 'g1', 'p1', 'p2');

INSERT INTO editions (id, group_id, label, year, status, rules_override, created_at) VALUES
  ('e1', 'g1', 'Noël 2025', 2025, 'closed', '{"budget":"30 €"}', '2025-11-01T00:00:00.000Z'),
  ('e2', 'g1', 'Noël 2026', 2026, 'drawn', '{"eventDate":"2026-12-24","wishlist":false,"budget":null}', '2026-11-01T00:00:00.000Z'),
  ('e3', 'g1', 'Les enfants 2026', 2026, 'preparing', NULL, '2026-11-02T00:00:00.000Z'),
  ('e4', 'g2', 'Noël 2024', 2024, 'closed', '{"eventDate":"24 décembre","giftHints":"ideas"}', '2024-11-01T00:00:00.000Z');
INSERT INTO participations (id, edition_id, person_id, token_hash, token_enc, token_iv, gift_list_id) VALUES
  ('pa1', 'e2', 'p1', 'h1', 'x', 'x', 'l1'),
  ('pa2', 'e2', 'p2', 'h2', 'x', 'x', NULL),
  ('pa3', 'e4', 'p3', 'h3', 'x', 'x', 'l1'),
  ('pa4', 'e4', 'p4', 'h4', 'x', 'x', 'l2');
INSERT INTO assignments (id, edition_id, giver_person_id, receiver_enc, receiver_iv, created_at) VALUES
  ('as1', 'e2', 'p1', 'x', 'x', '${NOW}');
INSERT INTO audit_log (id, group_id, edition_id, type, actor, created_at) VALUES
  ('au1', 'g1', 'e2', 'drawn', 'guardian', '${NOW}'),
  ('au2', 'g3', NULL, 'rules_changed', 'guardian', '${NOW}');

INSERT INTO gift_lists (id, account_id, icon_emoji, icon_color, title, event_date, share_token, created_at, updated_at) VALUES
  ('l1', 'a1', '🎄', 'pine', 'Ma liste', NULL, NULL, '${NOW}', '${NOW}'),
  ('l2', 'a2', '🎁', 'brick', 'Hugo', NULL, 'tok2', '${NOW}', '${NOW}'),
  ('l3', 'a1', '🎂', 'mustard', 'Les 7 ans de Léo', '2026-03-01', 'tok3', '2025-12-01T00:00:00.000Z', '${NOW}'),
  ('l4', 'a3', '❄️', 'night', '', NULL, NULL, '2025-06-01T00:00:00.000Z', '${NOW}');
INSERT INTO gift_list_holders (id, list_id, account_id, level, created_at) VALUES
  ('h1', 'l1', 'a1', 'manage', '${NOW}'),
  ('h3a', 'l3', 'a1', 'manage', '${NOW}'),
  ('h3b', 'l3', 'a2', 'write', '${NOW}');
`;

/** A database of the V2, with the rows above. */
const v2 = () => {
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys = ON');
  files.filter((file) => file < V3).forEach((file) => apply(db, file));
  db.exec(V2_DATA);
  return db;
};

describe('the V3 migration', () => {
  const db = v2();
  const untouched = v2();
  const before: Record<string, { group: unknown; override: unknown }> = {};

  beforeAll(() => {
    all(
      db,
      'SELECT e.id, g.rules AS g, e.rules_override AS o FROM editions e JOIN groups g ON g.id = e.group_id',
    ).forEach((row) => {
      before[row.id as string] = {
        group: JSON.parse(row.g as string),
        override: row.o === null ? null : JSON.parse(row.o as string),
      };
    });
    apply(db, V3);
  });

  it('leaves no foreign key broken', () => {
    expect(all(db, 'PRAGMA foreign_key_check')).toEqual([]);
  });

  it('matches the Drizzle snapshot, table by table', () => {
    const snapshot = JSON.parse(
      readFileSync(join(DIR, 'meta', '0034_snapshot.json'), 'utf8'),
    ) as {
      tables: Record<
        string,
        { columns: Record<string, unknown>; indexes: Record<string, unknown> }
      >;
    };
    const tables = all(
      db,
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '\\_%' ESCAPE '\\'",
    ).map((row) => row.name as string);
    expect(tables.toSorted()).toEqual(Object.keys(snapshot.tables).toSorted());
    Object.entries(snapshot.tables).forEach(([table, shape]) => {
      const columns = all(db, `PRAGMA table_info(\`${table}\`)`).map(
        (row) => row.name,
      );
      expect(columns.toSorted(), table).toEqual(
        Object.keys(shape.columns).toSorted(),
      );
      const indexes = all(db, `PRAGMA index_list(\`${table}\`)`)
        .filter((row) => row.origin === 'c')
        .map((row) => row.name);
      expect(indexes.toSorted(), table).toEqual(
        Object.keys(shape.indexes).toSorted(),
      );
    });
  });

  it('makes each group a Christmas party that comes back each year', () => {
    expect(
      all(
        db,
        "SELECT id, name, category, usual_date, recurring, from_list FROM parties WHERE id LIKE 'g%' ORDER BY id",
      ),
    ).toEqual(
      [
        ['g1', 'Famille'],
        ['g2', 'Amis'],
        ['g3', 'Vide'],
      ].map(([id, name]) => ({
        id,
        name,
        category: 'christmas',
        usual_date: '12-25',
        recurring: 1,
        from_list: 0,
      })),
    );
    expect(
      one(db, 'SELECT count(*) AS n FROM persons WHERE party_id = ?', 'g1').n,
    ).toBe(2);
    expect(one(db, 'SELECT party_id FROM manual_exclusions').party_id).toBe(
      'g1',
    );
    expect(
      all(
        db,
        'SELECT party_id, account_id FROM party_organisers WHERE party_id LIKE ? ORDER BY party_id',
        'g%',
      ),
    ).toEqual([
      { party_id: 'g1', account_id: 'a1' },
      { party_id: 'g2', account_id: 'a1' },
      { party_id: 'g3', account_id: 'a2' },
    ]);
  });

  it('puts each edition in the year of its party, with the date of that year', () => {
    expect(
      all(
        db,
        'SELECT s.id, s.label, s.status, y.party_id, y.year, y.date FROM secret_santas s JOIN party_years y ON y.id = s.year_id ORDER BY s.id',
      ),
    ).toEqual([
      {
        id: 'e1',
        label: 'Noël 2025',
        status: 'closed',
        party_id: 'g1',
        year: 2025,
        date: '2025-12-24',
      },
      {
        id: 'e2',
        label: 'Noël 2026',
        status: 'drawn',
        party_id: 'g1',
        year: 2026,
        date: '2026-12-24',
      },
      {
        id: 'e3',
        label: 'Les enfants 2026',
        status: 'preparing',
        party_id: 'g1',
        year: 2026,
        date: '2026-12-24',
      },
      {
        id: 'e4',
        label: 'Noël 2024',
        status: 'closed',
        party_id: 'g2',
        year: 2024,
        date: '2024-12-25',
      },
    ]);
    expect(
      one(db, "SELECT count(*) AS n FROM party_years WHERE party_id = 'g1'").n,
    ).toBe(2);
  });

  it('gives each Secret Santa the settings the group and the edition gave together', () => {
    const after = all(db, 'SELECT id, rules FROM secret_santas');
    expect(after).toHaveLength(4);
    after.forEach((row) => {
      const old = before[row.id as string]!;
      expect(
        mergeRules(JSON.parse(row.rules as string)),
        row.id as string,
      ).toEqual(mergeRules(old.group, old.override));
    });
    expect(
      mergeRules(
        JSON.parse(
          one(db, "SELECT rules FROM secret_santas WHERE id = 'e2'")
            .rules as string,
        ),
      ),
    ).toMatchObject({
      ok: true,
      value: {
        giftHints: 'none',
        excludePreviousYears: 2,
        eventDate: '2026-12-24',
      },
    });
  });

  it('keeps the rows that hang from a Secret Santa', () => {
    expect(
      all(db, 'SELECT id, secret_santa_id FROM participations ORDER BY id').map(
        (r) => r.secret_santa_id,
      ),
    ).toEqual(['e2', 'e2', 'e4', 'e4']);
    expect(
      one(db, 'SELECT secret_santa_id FROM assignments').secret_santa_id,
    ).toBe('e2');
    expect(
      all(db, 'SELECT party_id, secret_santa_id FROM audit_log ORDER BY id'),
    ).toEqual([
      { party_id: 'g1', secret_santa_id: 'e2' },
      { party_id: 'g3', secret_santa_id: null },
    ]);
  });

  it('puts a list linked to a draw in that party: for the party when public, else for the giver', () => {
    expect(
      all(
        db,
        "SELECT list_id, party_id, visibility FROM gift_list_parties WHERE list_id IN ('l1', 'l2') ORDER BY list_id, party_id",
      ),
    ).toEqual([
      { list_id: 'l1', party_id: 'g1', visibility: 'giver' },
      { list_id: 'l1', party_id: 'g2', visibility: 'giver' },
      { list_id: 'l2', party_id: 'g2', visibility: 'party' },
    ]);
  });

  it('gives every other list a party of its own, hidden from the screens of a group', () => {
    expect(
      all(
        db,
        'SELECT id, name, category, icon_emoji, icon_color, recurring, from_list, created_by FROM parties WHERE from_list = 1 ORDER BY id',
      ),
    ).toEqual([
      {
        id: 'l3',
        name: 'Les 7 ans de Léo',
        category: 'birthday',
        icon_emoji: '🎂',
        icon_color: 'mustard',
        recurring: 0,
        from_list: 1,
        created_by: 'a1',
      },
      {
        id: 'l4',
        name: '',
        category: 'other',
        icon_emoji: '❄️',
        icon_color: 'night',
        recurring: 0,
        from_list: 1,
        created_by: 'a3',
      },
    ]);
    expect(
      all(
        db,
        "SELECT party_id, year, date FROM party_years WHERE party_id IN ('l3', 'l4') ORDER BY party_id",
      ),
    ).toEqual([
      { party_id: 'l3', year: 2026, date: '2026-03-01' },
      { party_id: 'l4', year: 2025, date: null },
    ]);
    expect(
      all(
        db,
        "SELECT party_id, first_name, email, language FROM persons WHERE party_id IN ('l3', 'l4') ORDER BY party_id, email",
      ),
    ).toEqual([
      {
        party_id: 'l3',
        first_name: 'Camille',
        email: 'camille@example.com',
        language: 'fr',
      },
      {
        party_id: 'l3',
        first_name: 'Hugo',
        email: 'hugo@example.com',
        language: 'en',
      },
      {
        party_id: 'l4',
        first_name: 'Zoé',
        email: 'zoe@example.com',
        language: 'de',
      },
    ]);
    expect(
      all(
        db,
        "SELECT party_id, account_id FROM party_organisers WHERE party_id IN ('l3', 'l4') ORDER BY party_id",
      ),
    ).toEqual([
      { party_id: 'l3', account_id: 'a1' },
      { party_id: 'l4', account_id: 'a3' },
    ]);
    expect(
      all(
        db,
        "SELECT list_id, party_id, visibility FROM gift_list_parties WHERE list_id IN ('l3', 'l4') ORDER BY list_id",
      ),
    ).toEqual([
      { list_id: 'l3', party_id: 'l3', visibility: 'party' },
      { list_id: 'l4', party_id: 'l4', visibility: 'party' },
    ]);
  });

  it('passes the comparison of pnpm v3:compare', () => {
    expect(
      compareV3(
        (sql) => all(untouched, sql),
        (sql) => all(db, sql),
      ),
    ).toEqual([]);
  });

  it('makes the comparison see a draw that went missing', () => {
    const broken = v2();
    apply(broken, V3);
    broken.exec(
      "PRAGMA foreign_keys = OFF; UPDATE secret_santas SET status = 'closed' WHERE id = 'e2'; DELETE FROM gift_list_parties WHERE list_id = 'l4'",
    );
    expect(
      compareV3(
        (sql) => all(untouched, sql),
        (sql) => all(broken, sql),
      ),
    ).toEqual([
      'Secret Santa e2 : status a changé',
      'liste l4 : absente de la fête l4 (party)',
      'listes : 4 rattachements, 5 attendus',
    ]);
  });

  it('leaves every list in at least one party', () => {
    expect(
      one(
        db,
        'SELECT count(*) AS n FROM gift_lists WHERE id NOT IN (SELECT list_id FROM gift_list_parties)',
      ).n,
    ).toBe(0);
  });
});

describe('the end of the requests (ticket 105)', () => {
  const LIMIT = '0035_v3_secret_santa_limit.sql';
  const db = v2();
  db.exec(`
INSERT INTO group_requests (id, account_id, message, status, created_at) VALUES
  ('r1', 'a3', 'Pour ma famille', 'pending', '${NOW}');
UPDATE accounts SET group_quota = 5 WHERE id = 'a1';
`);
  files
    .filter((file) => file >= V3 && file <= LIMIT)
    .forEach((file) => apply(db, file));

  it('drops the requests, a pending one with them', () => {
    expect(
      all(db, "SELECT name FROM sqlite_master WHERE name = 'group_requests'"),
    ).toEqual([]);
  });

  it('gives every account the limit of 3 Secret Santa', () => {
    expect(
      all(db, 'SELECT DISTINCT secret_santa_limit AS n FROM accounts'),
    ).toEqual([{ n: 3 }]);
  });

  it('leaves no foreign key broken', () => {
    expect(all(db, 'PRAGMA foreign_key_check')).toEqual([]);
  });
});

describe('the sharing of a list by stages (ticket 106)', () => {
  const SHARING = '0037_v3_list_sharing.sql';
  const db = v2();
  // l2 is shared by link; l3, whose sharing was stopped, is linked to the
  // draw of « Famille » for Inès.
  db.exec(`
UPDATE gift_lists SET shared_at = '${NOW}' WHERE id = 'l2';
UPDATE participations SET gift_list_id = 'l3' WHERE id = 'pa2';
`);
  files
    .filter((file) => file >= V3 && file <= SHARING)
    .forEach((file) => apply(db, file));
  const rows = (list: string) =>
    all(
      db,
      'SELECT party_id AS party, visibility FROM gift_list_parties WHERE list_id = ? ORDER BY party_id',
      list,
    );

  it('gives every list its link, and keeps the links already sent', () => {
    expect(
      one(db, 'SELECT count(*) AS n FROM gift_lists WHERE share_token IS NULL')
        .n,
    ).toBe(0);
    expect(
      one(db, "SELECT share_token AS t FROM gift_lists WHERE id = 'l2'").t,
    ).toBe('tok2');
  });

  it('gives each list its occasion: its own event, or its draw’s', () => {
    const occasion = (id: string) =>
      one(db, 'SELECT party_id AS p FROM gift_lists WHERE id = ?', id).p;
    expect(['g1', 'g2']).toContain(occasion('l1'));
    expect(occasion('l2')).toBe('g2');
    expect(occasion('l3')).toBe('g1');
    expect(occasion('l4')).toBe('l4');
  });

  it('keeps a shared list public and in its event; an unshared one is a draft', () => {
    expect(rows('l2')).toEqual([{ party: 'g2', visibility: 'party' }]);
    expect(rows('l3')).toEqual([]);
    expect(
      one(db, "SELECT shared_at AS s FROM gift_lists WHERE id = 'l3'").s,
    ).toBeNull();
  });

  it('keeps « celui qui m’a tiré », and a list’s own event', () => {
    expect(rows('l1')).toEqual([
      { party: 'g1', visibility: 'giver' },
      { party: 'g2', visibility: 'giver' },
    ]);
    expect(rows('l4')).toEqual([{ party: 'l4', visibility: 'party' }]);
  });

  it('leaves no foreign key broken', () => {
    expect(all(db, 'PRAGMA foreign_key_check')).toEqual([]);
  });
});

describe('the gift hints become the list (ticket 107)', () => {
  const HINTS = '0038_v3_hints_to_lists.sql';
  const db = v2();
  // Camille, with an account, left a portrait and two ideas in « Les
  // enfants 2026 », still being prepared; Inès, without one, an idea in
  // « Noël 2026 ».
  db.exec(`
INSERT INTO participations (id, edition_id, person_id, token_hash, token_enc, token_iv) VALUES
  ('pa5', 'e3', 'p1', 'h5', 'x', 'x');
INSERT INTO gift_portraits (participation_id, useful_or_surprising, lately, updated_at) VALUES
  ('pa5', 'first', 'La course à pied', '${NOW}');
INSERT INTO wishes (id, participation_id, position, label, url, created_at) VALUES
  ('w1', 'pa5', 0, 'Une lampe de lecture', NULL, '${NOW}'),
  ('w2', 'pa5', 1, 'Des épices', 'https://epices.example', '${NOW}'),
  ('w3', 'pa2', 0, 'Un livre', NULL, '${NOW}');
`);
  const ideasBefore = all(db, 'SELECT label FROM wishes ORDER BY id');
  files
    .filter((file) => file >= V3 && file <= HINTS)
    .forEach((file) => apply(db, file));

  it('puts the portrait on the « Moi » card of the account', () => {
    const card = one(
      db,
      "SELECT answers, texts FROM family_members WHERE account_id = 'a1' AND is_self = 1",
    );
    expect(JSON.parse(String(card.answers)).usefulOrSurprising).toBe('first');
    expect(JSON.parse(String(card.texts)).lately).toBe('La course à pied');
  });

  it('puts the ideas on a list kept for the one who drew, in the draw’s event', () => {
    const [list] = all(
      db,
      "SELECT l.id, l.title, l.party_id FROM gift_lists l JOIN participations p ON p.gift_list_id = l.id WHERE p.id = 'pa5'",
    );
    expect(list).toMatchObject({ title: 'Famille', party_id: 'g1' });
    expect(
      all(
        db,
        'SELECT party_id AS party, visibility FROM gift_list_parties WHERE list_id = ?',
        String(list?.id),
      ),
    ).toEqual([{ party: 'g1', visibility: 'giver' }]);
    expect(
      all(
        db,
        'SELECT text, url FROM gift_list_ideas WHERE list_id = ? ORDER BY position',
        String(list?.id),
      ),
    ).toEqual([
      { text: 'Une lampe de lecture', url: null },
      { text: 'Des épices', url: 'https://epices.example' },
    ]);
    // Nobody else sees it: not public, in no event for all its members.
    expect(
      one(
        db,
        'SELECT shared_at AS s FROM gift_lists WHERE id = ?',
        String(list?.id),
      ).s,
    ).toBeNull();
  });

  it('creates nothing for a person without an account; the hints stay', () => {
    expect(all(db, 'SELECT label FROM wishes ORDER BY id')).toEqual(
      ideasBefore,
    );
    expect(
      one(db, "SELECT gift_list_id AS l FROM participations WHERE id = 'pa2'")
        .l,
    ).toBeNull();
  });

  it('leaves no foreign key broken, nor its working tables', () => {
    expect(all(db, 'PRAGMA foreign_key_check')).toEqual([]);
    expect(
      all(db, "SELECT name FROM sqlite_master WHERE name LIKE '_v3_hint%'"),
    ).toEqual([]);
  });
});

describe('the ticks noted for someone go through the V3 (ticket 098)', () => {
  const db = v2();
  // On « Les 7 ans de Léo », Camille noted the puzzle for Tata (a first
  // name), the bike for Parrain (with his address), and the train for
  // Hugo and Tata together, closed.
  db.exec(`
INSERT INTO family_members (id, account_id, first_name, avatar_emoji, avatar_color, is_self, created_at) VALUES
  ('f1', 'a1', 'Léo', '🚀', 'pine', 0, '${NOW}');
INSERT INTO gift_list_people (id, list_id, member_id, position) VALUES
  ('lp1', 'l3', 'f1', 0);
INSERT INTO gift_list_ideas (id, list_id, list_person_id, text, url, position, created_at) VALUES
  ('i1', 'l3', 'lp1', 'Puzzle', NULL, 0, '${NOW}'),
  ('i2', 'l3', 'lp1', 'Vélo', NULL, 1, '${NOW}'),
  ('i3', 'l3', 'lp1', 'Train', NULL, 2, '${NOW}');
INSERT INTO gift_list_givers (id, list_id, name, email, added_by, created_at) VALUES
  ('gv1', 'l3', 'Tata', NULL, 'a1', '${NOW}'),
  ('gv2', 'l3', 'Parrain', 'parrain@example.com', 'a1', '${NOW}');
INSERT INTO gift_claims (id, list_id, idea_id, account_id, mode, anonymous, closed, created_at, noted_by, giver_name) VALUES
  ('c1', 'l3', 'i3', 'a2', 'group', 0, 1, '2026-11-20T10:00:00.000Z', 'a1', NULL);
INSERT INTO gift_giver_claims (id, list_id, idea_id, giver_id, mode, closed, noted_by, created_at) VALUES
  ('gc1', 'l3', 'i1', 'gv1', 'alone', 0, 'a1', '${NOW}'),
  ('gc2', 'l3', 'i2', 'gv2', 'alone', 0, 'a1', '${NOW}'),
  ('gc3', 'l3', 'i3', 'gv1', 'group', 0, 'a1', '2026-11-20T10:00:01.000Z');
`);
  const noted = () => ({
    givers: all(db, 'SELECT * FROM gift_list_givers ORDER BY id'),
    named: all(
      db,
      'SELECT id, list_id, idea_id, giver_id, mode, note, closed, noted_by, created_at FROM gift_giver_claims ORDER BY id',
    ),
    claims: all(
      db,
      'SELECT id, idea_id, account_id, mode, closed, noted_by, giver_name, created_at FROM gift_claims ORDER BY id',
    ),
  });
  const before = noted();
  files.filter((file) => file >= V3).forEach((file) => apply(db, file));

  it('keeps every tick on the same idea, under the same name', () => {
    expect(before.named).toHaveLength(3);
    expect(noted()).toEqual(before);
  });

  it('leaves no foreign key broken', () => {
    expect(all(db, 'PRAGMA foreign_key_check')).toEqual([]);
  });
});

describe('the invitation link goes to a Secret Santa (ticket 116)', () => {
  const INVITE = '0040_v3_secret_santa_invite.sql';
  const db = v2();
  const untouched = v2();
  // « Famille » has a link, « Noël 2026 » drawn and « Les enfants 2026 »
  // being prepared, and its organiser turned off « Quelqu'un rejoint par le
  // lien ». « Amis », whose only draw is closed, has a link too.
  const links = `
UPDATE groups SET invite_code = 'famille-code-001', invite_until = '2026-12-10', invite_places = 4, invite_message = 'Viens !' WHERE id = 'g1';
UPDATE groups SET invite_code = 'amis-code-000002', invite_places = 2 WHERE id = 'g2';
`;
  db.exec(links);
  untouched.exec(links);
  files
    .filter((file) => file <= INVITE)
    .forEach((file) => {
      if (file >= V3) apply(db, file);
    });
  const santa = (id: string) =>
    one(
      db,
      'SELECT invite_code AS code, invite_until AS until, invite_places AS places, invite_message AS message, rules FROM secret_santas WHERE id = ?',
      id,
    );

  it('gives the link of an event, with its settings, to its Secret Santa being prepared', () => {
    expect(santa('e3')).toMatchObject({
      code: 'famille-code-001',
      until: '2026-12-10',
      places: 4,
      message: 'Viens !',
    });
    expect(santa('e2').code).toBeNull();
  });

  it('closes the link of an event without a Secret Santa being prepared', () => {
    expect(
      one(
        db,
        "SELECT count(*) AS n FROM secret_santas WHERE invite_code = 'amis-code-000002'",
      ).n,
    ).toBe(0);
  });

  it('keeps the choice of the email on the Secret Santa, not on the event', () => {
    expect(JSON.parse(String(santa('e3').rules)).notifyJoined).toBe(false);
    expect(
      JSON.parse(
        String(one(db, "SELECT rules FROM parties WHERE id = 'g1'").rules),
      ).notifyJoined,
    ).toBeUndefined();
  });

  it('passes the comparison of pnpm v3:compare, and sees a link lost', () => {
    const compare = () =>
      compareV3(
        (sql) => all(untouched, sql),
        (sql) => all(db, sql),
      ).filter((problem) => problem.includes('lien'));
    expect(compare()).toEqual([]);
    db.exec("UPDATE secret_santas SET invite_code = NULL WHERE id = 'e3'");
    expect(compare()).toEqual(['fête g1 : lien perdu']);
    db.exec(
      "UPDATE secret_santas SET invite_code = 'famille-code-001' WHERE id = 'e3'",
    );
  });

  it('matches the Drizzle snapshot of the Secret Santa and the event', () => {
    const snapshot = JSON.parse(
      readFileSync(join(DIR, 'meta', '0040_snapshot.json'), 'utf8'),
    ) as {
      tables: Record<
        string,
        { columns: Record<string, unknown>; indexes: Record<string, unknown> }
      >;
    };
    ['parties', 'secret_santas'].forEach((table) => {
      const shape = snapshot.tables[table]!;
      expect(
        all(db, `PRAGMA table_info(\`${table}\`)`)
          .map((row) => row.name)
          .toSorted(),
        table,
      ).toEqual(Object.keys(shape.columns).toSorted());
      expect(
        all(db, `PRAGMA index_list(\`${table}\`)`)
          .filter((row) => row.origin === 'c')
          .map((row) => row.name)
          .toSorted(),
        table,
      ).toEqual(Object.keys(shape.indexes).toSorted());
    });
  });

  it('leaves no foreign key broken', () => {
    expect(all(db, 'PRAGMA foreign_key_check')).toEqual([]);
  });
});

describe('by where each member came in (ticket 117)', () => {
  const ENTRIES = '0041_v3_member_entries.sql';
  const before = v2();
  files
    .filter((file) => file < ENTRIES)
    .forEach((file) => {
      if (file >= V3) apply(before, file);
    });
  const db = v2();
  files
    .filter((file) => file <= ENTRIES)
    .forEach((file) => {
      if (file >= V3) apply(db, file);
    });
  const members = (base: DatabaseSync) =>
    all(
      base,
      'SELECT party_id, first_name, email, active FROM persons ORDER BY party_id, first_name',
    );

  it('keeps every member of every event, nobody losing access', () => {
    expect(members(db)).toEqual(members(before));
    expect(members(db).length).toBeGreaterThan(0);
  });

  it('says those who took part came in by their Secret Santa', () => {
    const rows = all(
      db,
      'SELECT person_id AS person, secret_santa_id AS santa, list_id AS list, party_id AS party FROM member_entries ORDER BY person_id, secret_santa_id',
    );
    const participations = all(
      db,
      'SELECT p.person_id AS person, p.secret_santa_id AS santa, NULL AS list, s.party_id AS party FROM participations p JOIN secret_santas s ON s.id = p.secret_santa_id ORDER BY p.person_id, p.secret_santa_id',
    );
    expect(rows).toEqual(participations);
    expect(rows.length).toBeGreaterThan(0);
  });

  it('leaves the others without a way in', () => {
    expect(
      one(
        db,
        'SELECT count(*) AS n FROM persons WHERE id NOT IN (SELECT person_id FROM member_entries)',
      ).n,
    ).toBe(
      one(
        before,
        'SELECT count(*) AS n FROM persons WHERE id NOT IN (SELECT person_id FROM participations)',
      ).n,
    );
  });

  it('matches the Drizzle snapshot of the table', () => {
    const snapshot = JSON.parse(
      readFileSync(join(DIR, 'meta', '0041_snapshot.json'), 'utf8'),
    ) as {
      tables: Record<
        string,
        { columns: Record<string, unknown>; indexes: Record<string, unknown> }
      >;
    };
    const shape = snapshot.tables.member_entries!;
    expect(
      all(db, 'PRAGMA table_info(`member_entries`)')
        .map((row) => row.name)
        .toSorted(),
    ).toEqual(Object.keys(shape.columns).toSorted());
    expect(
      all(db, 'PRAGMA index_list(`member_entries`)')
        .filter((row) => row.origin === 'c')
        .map((row) => row.name)
        .toSorted(),
    ).toEqual(Object.keys(shape.indexes).toSorted());
  });

  it('leaves no foreign key broken', () => {
    expect(all(db, 'PRAGMA foreign_key_check')).toEqual([]);
  });
});

describe('a birthday knows whom it is for (ticket 118)', () => {
  const FOR = '0042_v3_birthday_for.sql';
  const db = v2();
  files
    .filter((file) => file <= FOR)
    .forEach((file) => {
      if (file >= V3) apply(db, file);
    });

  it('leaves every event that exists for nobody', () => {
    expect(
      one(
        db,
        'SELECT count(*) AS n FROM parties WHERE for_member_id IS NOT NULL',
      ).n,
    ).toBe(0);
    expect(one(db, 'SELECT count(*) AS n FROM parties').n).toBeGreaterThan(0);
  });

  it('matches the Drizzle snapshot of the table', () => {
    const snapshot = JSON.parse(
      readFileSync(join(DIR, 'meta', '0042_snapshot.json'), 'utf8'),
    ) as { tables: Record<string, { columns: Record<string, unknown> }> };
    expect(
      all(db, 'PRAGMA table_info(`parties`)')
        .map((row) => row.name)
        .toSorted(),
    ).toEqual(Object.keys(snapshot.tables.parties!.columns).toSorted());
  });
});

describe('the one who drew me, with all the members (ticket 139)', () => {
  const GIVER = '0043_v3_giver_with_members.sql';
  const db = v2();
  files
    .filter((file) => file <= GIVER)
    .forEach((file) => {
      if (file >= V3) apply(db, file);
    });

  it('keeps for the one who drew me what was kept for them, and only that', () => {
    const rows = all(db, 'SELECT visibility, giver FROM gift_list_parties') as {
      visibility: string;
      giver: number;
    }[];
    expect(rows.length).toBeGreaterThan(0);
    expect(
      rows.every((row) => row.giver === (row.visibility === 'giver' ? 1 : 0)),
    ).toBe(true);
  });

  it('matches the Drizzle snapshot of the table', () => {
    const snapshot = JSON.parse(
      readFileSync(join(DIR, 'meta', '0043_snapshot.json'), 'utf8'),
    ) as { tables: Record<string, { columns: Record<string, unknown> }> };
    expect(
      all(db, 'PRAGMA table_info(`gift_list_parties`)')
        .map((row) => row.name)
        .toSorted(),
    ).toEqual(
      Object.keys(snapshot.tables.gift_list_parties!.columns).toSorted(),
    );
  });
});

describe('the stars and the titles of a list (ticket 152)', () => {
  const STARS = '0045_v3_idea_stars_titles.sql';
  const db = v2();
  files
    .filter((file) => file <= STARS)
    .forEach((file) => {
      if (file >= V3) apply(db, file);
    });

  // That no idea has stars or is a title after it: the comparison below
  // (`ideasPlain`), on ideas that exist.
  it('matches the Drizzle snapshot of the table', () => {
    const snapshot = JSON.parse(
      readFileSync(join(DIR, 'meta', '0045_snapshot.json'), 'utf8'),
    ) as { tables: Record<string, { columns: Record<string, unknown> }> };
    expect(
      all(db, 'PRAGMA table_info(`gift_list_ideas`)')
        .map((row) => row.name)
        .toSorted(),
    ).toEqual(Object.keys(snapshot.tables.gift_list_ideas!.columns).toSorted());
  });
});

describe('the place of a gift not on the list (Julien, 24 November 2026)', () => {
  const PLACE = '0046_v3_off_list_position.sql';
  const db = v2();
  files
    .filter((file) => file <= PLACE)
    .forEach((file) => {
      if (file >= V3) apply(db, file);
    });

  it('matches the Drizzle snapshot of the table, placed nowhere yet', () => {
    const snapshot = JSON.parse(
      readFileSync(join(DIR, 'meta', '0046_snapshot.json'), 'utf8'),
    ) as { tables: Record<string, { columns: Record<string, unknown> }> };
    expect(
      all(db, 'PRAGMA table_info(`gift_off_list`)')
        .map((row) => row.name)
        .toSorted(),
    ).toEqual(Object.keys(snapshot.tables.gift_off_list!.columns).toSorted());
    expect(
      all(db, 'SELECT id FROM gift_off_list WHERE position IS NOT NULL'),
    ).toEqual([]);
  });
});

describe('the hints of those without an account (ticket 165)', () => {
  const HINTS = '0047_v3_hints_without_account.sql';
  const db = v2();
  const HINTS_AT = '2026-11-12T08:00:00.000Z';
  // Léa, without an account but with an address, wrote a portrait and two
  // ideas in « Noël 2026 », drawn; she is also, by the same address in
  // capitals, in « Noël 2024 », closed, with an idea. Inès, without an
  // address, an idea. Tom, an address, nothing written.
  db.exec(`
INSERT INTO persons (id, group_id, first_name, email, created_at) VALUES
  ('p5', 'g1', 'Léa', 'lea@example.com', '${NOW}'),
  ('p6', 'g2', 'Léa', 'LEA@example.com', '${NOW}'),
  ('p7', 'g1', 'Tom', 'tom@example.com', '${NOW}');
INSERT INTO participations (id, edition_id, person_id, token_hash, token_enc, token_iv, hints_updated_at) VALUES
  ('pa6', 'e2', 'p5', 'h6', 'x', 'x', '${HINTS_AT}'),
  ('pa7', 'e4', 'p6', 'h7', 'x', 'x', NULL),
  ('pa8', 'e2', 'p7', 'h8', 'x', 'x', NULL);
INSERT INTO gift_portraits (participation_id, useful_or_surprising, lately, updated_at) VALUES
  ('pa6', 'useful', 'Le tricot', '${HINTS_AT}');
INSERT INTO wishes (id, participation_id, position, label, url, created_at) VALUES
  ('w1', 'pa6', 0, 'Des aiguilles', NULL, '${HINTS_AT}'),
  ('w2', 'pa6', 1, 'De la laine', 'https://laine.example', '${HINTS_AT}'),
  ('w3', 'pa2', 0, 'Un livre', NULL, '${NOW}'),
  ('w4', 'pa7', 0, 'Un vieux souhait', NULL, '${NOW}');
`);
  files
    .filter((file) => file >= V3 && file <= HINTS)
    .forEach((file) => apply(db, file));
  const lea = () =>
    all(
      db,
      "SELECT id, first_name FROM accounts WHERE email = 'lea@example.com'",
    );

  it('makes one account per address that wrote something, with its first name', () => {
    expect(lea()).toEqual([{ id: expect.any(String), first_name: 'Léa' }]);
    // Nothing written, or no address: no account.
    expect(
      all(db, "SELECT id FROM accounts WHERE email = 'tom@example.com'"),
    ).toEqual([]);
    const card = one(
      db,
      'SELECT answers, texts FROM family_members WHERE account_id = ? AND is_self = 1',
      String(lea()[0]?.id),
    );
    expect(JSON.parse(String(card.answers)).usefulOrSurprising).toBe('useful');
    expect(JSON.parse(String(card.texts)).lately).toBe('Le tricot');
  });

  it('puts the ideas on a list kept for the one who drew, dated by the hints', () => {
    const [list] = all(
      db,
      "SELECT l.id, l.account_id, l.created_at, l.updated_at, l.shared_at FROM gift_lists l JOIN participations p ON p.gift_list_id = l.id WHERE p.id = 'pa6'",
    );
    expect(list).toMatchObject({
      account_id: lea()[0]?.id,
      // Not the day of the switch: it never reads as new ideas.
      created_at: HINTS_AT,
      updated_at: HINTS_AT,
      shared_at: null,
    });
    expect(
      all(
        db,
        'SELECT party_id AS party, visibility, giver FROM gift_list_parties WHERE list_id = ?',
        String(list?.id),
      ),
    ).toEqual([{ party: 'g1', visibility: 'giver', giver: 1 }]);
    expect(
      all(
        db,
        'SELECT text, url FROM gift_list_ideas WHERE list_id = ? ORDER BY position',
        String(list?.id),
      ),
    ).toEqual([
      { text: 'Des aiguilles', url: null },
      { text: 'De la laine', url: 'https://laine.example' },
    ]);
  });

  it('makes no list for a Secret Santa closed, nor for a person without an address', () => {
    expect(
      one(db, "SELECT gift_list_id AS l FROM participations WHERE id = 'pa7'")
        .l,
    ).toBeNull();
    expect(
      one(db, "SELECT gift_list_id AS l FROM participations WHERE id = 'pa2'")
        .l,
    ).toBeNull();
    // Every hint is still there.
    expect(all(db, 'SELECT id FROM wishes ORDER BY id')).toHaveLength(4);
  });

  it('tells nobody: no news written', () => {
    expect(all(db, 'SELECT id FROM news')).toEqual([]);
  });

  it('leaves no foreign key broken, nor its working tables', () => {
    expect(all(db, 'PRAGMA foreign_key_check')).toEqual([]);
    expect(
      all(db, "SELECT name FROM sqlite_master WHERE name LIKE '_v3_new%'"),
    ).toEqual([]);
  });
});

describe('the comparison after every migration of the V3 (ticket 113)', () => {
  // What production holds the day of the switch: hints of Camille (an
  // account) and of Inès (none) in « Noël 2026 », drawn, Inès not having
  // opened her envelope; ideas and ticks on « Les 7 ans de Léo », shared
  // by link; the list of Hugo, linked to a draw, its sharing stopped;
  // and Léa, an address but no account, an idea (ticket 165).
  const cases = `
INSERT INTO persons (id, group_id, first_name, email, created_at) VALUES
  ('p9', 'g1', 'Léa', 'lea@example.com', '${NOW}');
INSERT INTO participations (id, edition_id, person_id, token_hash, token_enc, token_iv) VALUES
  ('pa9', 'e2', 'p9', 'h9', 'x', 'x');
INSERT INTO wishes (id, participation_id, position, label, url, created_at) VALUES
  ('w9', 'pa9', 0, 'De la laine', NULL, '${NOW}');
UPDATE participations SET first_viewed_at = '${NOW}' WHERE id = 'pa1';
UPDATE gift_lists SET shared_at = '${NOW}' WHERE id = 'l3';
INSERT INTO gift_portraits (participation_id, useful_or_surprising, updated_at) VALUES ('pa1', 'first', '${NOW}');
UPDATE participations SET gift_list_id = NULL WHERE id = 'pa1';
INSERT INTO wishes (id, participation_id, position, label, url, created_at) VALUES
  ('w1', 'pa1', 0, 'Une lampe de lecture', NULL, '${NOW}'),
  ('w2', 'pa1', 1, 'Des épices', 'https://epices.example', '${NOW}'),
  ('w3', 'pa2', 0, 'Un livre', NULL, '${NOW}');
INSERT INTO family_members (id, account_id, first_name, avatar_emoji, avatar_color, is_self, created_at) VALUES
  ('f1', 'a1', 'Léo', '🚀', 'pine', 0, '${NOW}');
INSERT INTO gift_list_people (id, list_id, member_id, position) VALUES
  ('lp1', 'l3', 'f1', 0);
INSERT INTO gift_list_ideas (id, list_id, list_person_id, text, url, position, created_at) VALUES
  ('i1', 'l3', 'lp1', 'Puzzle', NULL, 0, '${NOW}');
INSERT INTO gift_claims (id, list_id, idea_id, account_id, mode, created_at) VALUES
  ('c1', 'l3', 'i1', 'a2', 'alone', '${NOW}');
`;
  const migrated = () => {
    const db = v2();
    db.exec(cases);
    // The switch of the V3 as it was made: the sharing by stages, before
    // ticket 201 opened it (0063, tried below).
    files
      .filter((file) => file >= V3 && file < SHARING_SIMPLE)
      .forEach((file) => apply(db, file));
    return db;
  };
  const untouched = v2();
  untouched.exec(cases);
  const db = migrated();
  const compare = (after: DatabaseSync) =>
    compareV3(
      (sql) => all(untouched, sql),
      (sql) => all(after, sql),
    );

  it('finds everything, in its new shape', () => {
    expect(compare(db)).toEqual([]);
  });

  it('sees an envelope opened, a hint lost, a link changed', () => {
    const broken = migrated();
    broken.exec(`
PRAGMA foreign_keys = OFF;
UPDATE participations SET first_viewed_at = NULL WHERE id = 'pa1';
DELETE FROM gift_list_ideas WHERE text = 'Des épices';
UPDATE gift_lists SET share_token = 'autre' WHERE id = 'l3';
DELETE FROM gift_claims WHERE id = 'c1';
`);
    expect(compare(broken)).toEqual([
      'participant pa1 : a changé',
      'gift_claims : 1 lignes avant, 0 après',
      'liste l3 : son lien a changé',
      'liste l3 : gift_claims a changé',
      'pistes pa1 : les idées ont changé',
    ]);
  });

  it('sees a list of hints without an account left undone', () => {
    const broken = migrated();
    broken.exec(`
PRAGMA foreign_keys = OFF;
UPDATE participations SET gift_list_id = NULL WHERE id = 'pa9';
`);
    expect(compare(broken)).toContain('pistes pa9 : aucune liste');
  });

  it('sees a list left shared with an event after its sharing stopped', () => {
    const broken = migrated();
    broken.exec(
      "INSERT INTO gift_list_parties (id, list_id, party_id, visibility, created_at) VALUES ('x', 'l2', 'g2', 'party', '2026-11-20')",
    );
    expect(compare(broken)).toEqual(['listes : 6 rattachements, 5 attendus']);
  });
});

// Ticket 180: `accounts.first_name` becomes required. The table is made
// again, so what hangs from the accounts must stay, foreign keys on.
describe('0059, a first name for every account', () => {
  const before = () => {
    const db = new DatabaseSync(':memory:');
    db.exec('PRAGMA foreign_keys = ON');
    files.filter((file) => file < NAMING).forEach((file) => apply(db, file));
    return db;
  };
  const SESSION =
    "INSERT INTO sessions (id, account_id, created_at, last_seen_at, expires_at) VALUES ('s1', 'n1', '2026-11-20', '2026-11-20', '2026-12-20')";

  it('keeps the accounts and what hangs from them', () => {
    const db = before();
    db.exec(
      `INSERT INTO accounts (id, email, first_name, created_at) VALUES ('n1', 'nom@example.com', 'Camille', '${NOW}'); ${SESSION}`,
    );
    // As it is published: no help from the fixtures.
    db.exec('BEGIN');
    db.exec(readFileSync(join(DIR, NAMING), 'utf8'));
    db.exec('COMMIT');
    expect(all(db, "SELECT first_name FROM accounts WHERE id = 'n1'")).toEqual([
      { first_name: 'Camille' },
    ]);
    expect(all(db, "SELECT id FROM sessions WHERE id = 's1'")).toHaveLength(1);
    expect(all(db, 'PRAGMA foreign_key_check')).toEqual([]);
    // The super-admin of every new database is named.
    expect(
      all(
        db,
        "SELECT first_name FROM accounts WHERE id = 'acc_default_super_admin'",
      ),
    ).toEqual([{ first_name: 'Admin' }]);
  });

  it('stops while an account has no first name, and changes nothing', () => {
    const db = before();
    db.exec(
      `INSERT INTO accounts (id, email, created_at) VALUES ('n2', 'sans@example.com', '${NOW}')`,
    );
    db.exec('BEGIN');
    expect(() => db.exec(readFileSync(join(DIR, NAMING), 'utf8'))).toThrow(
      /NOT NULL/,
    );
    db.exec('ROLLBACK');
    expect(all(db, "SELECT first_name FROM accounts WHERE id = 'n2'")).toEqual([
      { first_name: null },
    ]);
  });
});

describe('0063, the sharing of a list in three states (ticket 201)', () => {
  const SHARING = SHARING_SIMPLE;
  const before = () => {
    const db = new DatabaseSync(':memory:');
    db.exec('PRAGMA foreign_keys = ON');
    files.filter((file) => file < SHARING).forEach((file) => apply(db, file));
    return db;
  };
  // Every old state of a list: a draft, the members, only the one who drew
  // (alone, and beside the members), public (alone, and with the one who
  // drew), kept apart in a party of its own, and a person on two lists of
  // one event.
  const DATA = `
INSERT INTO accounts (id, email, first_name, created_at) VALUES
  ('ac', 'camille@x.fr', 'Camille', '${NOW}'),
  ('ah', 'hugo@x.fr', 'Hugo', '${NOW}'),
  ('al', 'lea@x.fr', 'Léa', '${NOW}');
INSERT INTO parties (id, slug, name, rules, created_by, created_at, category, from_list) VALUES
  ('p1', 'famille', 'Famille Camille', '{}', 'ac', '${NOW}', 'christmas', 0),
  ('p2', 'mamie', 'Chez Mamie', '{}', 'ac', '${NOW}', 'christmas', 0),
  ('lown', 'liste-own', 'À part', '{}', 'ac', '${NOW}', 'other', 1);
INSERT INTO persons (id, party_id, first_name, email, active, created_at) VALUES
  ('c1', 'p1', 'Camille', 'camille@x.fr', 1, '${NOW}'),
  ('h1', 'p1', 'Hugo', 'hugo@x.fr', 1, '${NOW}'),
  ('l2', 'p2', 'Léa', 'lea@x.fr', 1, '${NOW}');
INSERT INTO gift_lists (id, account_id, icon_emoji, icon_color, title, share_token, shared_at, party_id, created_at, updated_at) VALUES
  ('lD', 'ac', '🎄', 'pine', 'Brouillon', 'tD', NULL, 'p1', '${NOW}', '${NOW}'),
  ('lM', 'ac', '🎄', 'pine', 'Membres', 'tM', NULL, 'p1', '${NOW}', '${NOW}'),
  ('lG', 'ac', '🎄', 'pine', 'Celui qui m''a tiré', 'tG', NULL, 'p1', '${NOW}', '${NOW}'),
  ('lB', 'ac', '🎄', 'pine', 'Les deux', 'tB', NULL, 'p1', '${NOW}', '${NOW}'),
  ('lP', 'ac', '🎄', 'pine', 'Publique', 'tP', '${NOW}', 'p1', '${NOW}', '${NOW}'),
  ('lPG', 'ac', '🎄', 'pine', 'Publique et tiré', 'tPG', '${NOW}', 'p1', '${NOW}', '${NOW}'),
  ('lS', 'ac', '🎄', 'pine', 'À part', 'tS', NULL, 'lown', '${NOW}', '${NOW}'),
  ('lT', 'ac', '🎄', 'pine', 'Une autre pour la même', 'tT', NULL, 'p1', '${NOW}', '${NOW}');
INSERT INTO gift_list_holders (id, list_id, account_id, level, created_at) VALUES
  ('h-D', 'lD', 'ac', 'manage', '${NOW}'), ('h-M', 'lM', 'ac', 'manage', '${NOW}'),
  ('h-G', 'lG', 'ac', 'manage', '${NOW}'), ('h-B', 'lB', 'ac', 'manage', '${NOW}'),
  ('h-P', 'lP', 'ac', 'manage', '${NOW}'), ('h-PG', 'lPG', 'ac', 'manage', '${NOW}'),
  ('h-S', 'lS', 'ac', 'manage', '${NOW}'), ('h-T', 'lT', 'ac', 'manage', '${NOW}');
INSERT INTO family_members (id, account_id, first_name, avatar_emoji, avatar_color, is_self, created_at) VALUES
  ('fc', 'ac', 'Camille', '🦌', 'pine', 1, '${NOW}');
INSERT INTO gift_list_people (id, list_id, member_id, position) VALUES
  ('p-G', 'lG', 'fc', 0), ('p-T', 'lT', 'fc', 0), ('p-M', 'lM', 'fc', 0);
INSERT INTO gift_list_ideas (id, list_id, list_person_id, text, position, created_at) VALUES
  ('i-G', 'lG', 'p-G', 'Un livre', 0, '${NOW}'),
  ('i-M', 'lM', 'p-M', 'Un vélo', 0, '${NOW}');
INSERT INTO gift_claims (id, list_id, idea_id, account_id, mode, created_at) VALUES
  ('k-M', 'lM', 'i-M', 'ah', 'alone', '${NOW}');
INSERT INTO gift_list_parties (id, list_id, party_id, visibility, giver, created_at) VALUES
  ('r-M', 'lM', 'p1', 'party', 0, '${NOW}'),
  ('r-G', 'lG', 'p1', 'giver', 1, '${NOW}'),
  ('r-B1', 'lB', 'p1', 'party', 1, '${NOW}'),
  ('r-B2', 'lB', 'p2', 'giver', 1, '${NOW}'),
  ('r-PG', 'lPG', 'p1', 'giver', 1, '${NOW}'),
  ('r-S', 'lS', 'lown', 'party', 0, '${NOW}');
`;
  const migrated = () => {
    const db = before();
    db.exec(DATA);
    db.exec('BEGIN');
    db.exec(readFileSync(join(DIR, SHARING), 'utf8'));
    db.exec('COMMIT');
    return db;
  };
  /** Who sees a list through its events, by the rule of the code: an active member of an event it is in. */
  const SEEN = `SELECT DISTINCT a.id AS account, r.list_id AS list FROM gift_list_parties r JOIN persons p ON p.party_id = r.party_id AND p.active = 1 JOIN accounts a ON a.email = p.email ORDER BY a.id, r.list_id`;

  it('opens to the members what only the one who drew saw, and nothing else changes', () => {
    const db = before();
    db.exec(DATA);
    const seenBefore = all(
      db,
      `SELECT a.id AS account, r.list_id AS list FROM gift_list_parties r JOIN persons p ON p.party_id = r.party_id AND p.active = 1 JOIN accounts a ON a.email = p.email WHERE r.visibility = 'party' ORDER BY a.id, r.list_id`,
    );
    const after = migrated();
    const seenAfter = all(after, SEEN);
    // Nobody who saw a list loses it.
    seenBefore.forEach((row) => expect(seenAfter).toContainEqual(row));
    // The lists that only the one who drew saw are seen by the members of
    // their event: Camille and Hugo in « Famille Camille », Léa in
    // « Chez Mamie » for the one shared there.
    expect(seenAfter).toContainEqual({ account: 'ah', list: 'lG' });
    expect(seenAfter).toContainEqual({ account: 'ah', list: 'lB' });
    expect(seenAfter).toContainEqual({ account: 'al', list: 'lB' });
    expect(seenAfter).toContainEqual({ account: 'ah', list: 'lPG' });
  });

  it('leaves no stage of the one who drew', () => {
    const db = migrated();
    expect(
      all(
        db,
        "SELECT id FROM gift_list_parties WHERE visibility <> 'party' OR giver <> 0",
      ),
    ).toEqual([]);
  });

  it('keeps every list, idea, tick and link, a draft a draft, a public list public', () => {
    const db = migrated();
    expect(all(db, 'SELECT count(*) AS n FROM gift_lists')).toEqual([{ n: 8 }]);
    expect(all(db, 'SELECT count(*) AS n FROM gift_list_ideas')).toEqual([
      { n: 2 },
    ]);
    expect(all(db, 'SELECT count(*) AS n FROM gift_claims')).toEqual([
      { n: 1 },
    ]);
    expect(all(db, 'SELECT count(*) AS n FROM gift_list_parties')).toEqual([
      { n: 6 },
    ]);
    expect(
      all(
        db,
        'SELECT id FROM gift_lists WHERE shared_at IS NOT NULL ORDER BY id',
      ),
    ).toEqual([{ id: 'lP' }, { id: 'lPG' }]);
    expect(
      all(
        db,
        "SELECT share_token FROM gift_lists WHERE id IN ('lP', 'lM') ORDER BY id",
      ),
    ).toEqual([{ share_token: 'tM' }, { share_token: 'tP' }]);
    // The draft is in no event but the one it was made for: no row.
    expect(
      all(db, "SELECT id FROM gift_list_parties WHERE list_id = 'lD'"),
    ).toEqual([]);
    expect(all(db, 'PRAGMA foreign_key_check')).toEqual([]);
  });

  it('keeps a person on two lists of one event on both', () => {
    const db = migrated();
    expect(
      all(
        db,
        "SELECT list_id FROM gift_list_people WHERE member_id = 'fc' ORDER BY list_id",
      ),
    ).toEqual([{ list_id: 'lG' }, { list_id: 'lM' }, { list_id: 'lT' }]);
  });

  it('matches the Drizzle snapshot of the table', () => {
    const db = migrated();
    expect(
      all(
        db,
        "SELECT name FROM pragma_table_info('gift_list_parties') ORDER BY cid",
      ).map((row) => row.name),
    ).toEqual([
      'id',
      'list_id',
      'party_id',
      'visibility',
      'created_at',
      'giver',
    ]);
  });
});

describe('0069, « J’offre autre chose » becomes a suggestion (ticket 249)', () => {
  const FILE = '0069_v3_suggestions.sql';
  const before = () => {
    const db = new DatabaseSync(':memory:');
    db.exec('PRAGMA foreign_keys = ON');
    files.filter((file) => file < FILE).forEach((file) => apply(db, file));
    return db;
  };
  // Léo has two ideas (places 0 and 1); two gifts not on the list: one
  // placed between them (place 1, the second idea moves to 2), two with no
  // place, the older first; one of them anonymous. Zoé has no idea, and one
  // gift with no place. Lou ticks nothing of it: a gift not on the list
  // was already ticked by its author.
  const DATA = `
INSERT INTO accounts (id, email, first_name, created_at) VALUES
  ('ac', 'camille@x.fr', 'Camille', '${NOW}'),
  ('al', 'lou@x.fr', 'Lou', '${NOW}'),
  ('am', 'marc@x.fr', 'Marc', '${NOW}');
INSERT INTO parties (id, slug, name, rules, created_by, created_at, category, from_list) VALUES
  ('p1', 'famille', 'Famille Camille', '{}', 'ac', '${NOW}', 'christmas', 0);
INSERT INTO gift_lists (id, account_id, icon_emoji, icon_color, title, share_token, party_id, created_at, updated_at) VALUES
  ('l1', 'ac', '🎄', 'pine', 'Noël', 't1', 'p1', '${NOW}', '${NOW}');
INSERT INTO family_members (id, account_id, first_name, avatar_emoji, avatar_color, is_self, created_at) VALUES
  ('fl', 'ac', 'Léo', '🚀', 'pine', 0, '${NOW}'),
  ('fz', 'ac', 'Zoé', '🦄', 'pine', 0, '${NOW}');
INSERT INTO gift_list_people (id, list_id, member_id, position) VALUES
  ('leo', 'l1', 'fl', 0), ('zoe', 'l1', 'fz', 1);
INSERT INTO gift_list_ideas (id, list_id, list_person_id, text, position, created_at) VALUES
  ('i0', 'l1', 'leo', 'Un livre', 0, '${NOW}'),
  ('i2', 'l1', 'leo', 'Un vélo', 2, '${NOW}');
INSERT INTO gift_claims (id, list_id, idea_id, account_id, mode, created_at) VALUES
  ('k0', 'l1', 'i0', 'am', 'alone', '${NOW}');
INSERT INTO gift_off_list (id, list_id, list_person_id, account_id, text, anonymous, position, created_at) VALUES
  ('o-placed', 'l1', 'leo', 'al', 'Un puzzle', 0, 1, '2026-11-20T09:00:00.000Z'),
  ('o-late', 'l1', 'leo', 'am', 'Des chaussettes', 1, NULL, '2026-11-20T09:30:00.000Z'),
  ('o-early', 'l1', 'leo', 'al', 'Un cerf-volant', 0, NULL, '2026-11-20T09:10:00.000Z'),
  ('o-zoe', 'l1', 'zoe', 'al', 'Une écharpe', 0, NULL, '2026-11-20T09:20:00.000Z');
`;
  const migrated = () => {
    const db = before();
    db.exec(DATA);
    apply(db, FILE);
    return db;
  };

  it('keeps every gift, as an idea written by its author, at its place', () => {
    const db = migrated();
    expect(
      all(
        db,
        'SELECT id, text, position, suggested_by, suggestion_anonymous FROM gift_list_ideas WHERE suggested_by IS NOT NULL ORDER BY list_person_id, position',
      ),
    ).toEqual([
      // Léo: the placed one keeps its place; the others follow all the
      // ideas and the placed gifts, the older first.
      {
        id: 'o-placed',
        text: 'Un puzzle',
        position: 1,
        suggested_by: 'al',
        suggestion_anonymous: 0,
      },
      {
        id: 'o-early',
        text: 'Un cerf-volant',
        position: 3,
        suggested_by: 'al',
        suggestion_anonymous: 0,
      },
      {
        id: 'o-late',
        text: 'Des chaussettes',
        position: 4,
        suggested_by: 'am',
        suggestion_anonymous: 1,
      },
      // Zoé: nothing before it.
      {
        id: 'o-zoe',
        text: 'Une écharpe',
        position: 0,
        suggested_by: 'al',
        suggestion_anonymous: 0,
      },
    ]);
    // The ideas of the list did not move.
    expect(
      all(
        db,
        'SELECT id, position FROM gift_list_ideas WHERE suggested_by IS NULL ORDER BY position',
      ),
    ).toEqual([
      { id: 'i0', position: 0 },
      { id: 'i2', position: 2 },
    ]);
  });

  it('ticks each one for its author, anonymous when it was, and the person sees a surprise', () => {
    const db = migrated();
    expect(
      all(
        db,
        "SELECT idea_id, account_id, mode, anonymous, what_they_see FROM gift_claims WHERE idea_id LIKE 'o-%' ORDER BY idea_id",
      ),
    ).toEqual([
      {
        idea_id: 'o-early',
        account_id: 'al',
        mode: 'alone',
        anonymous: 0,
        what_they_see: 'surprise',
      },
      {
        idea_id: 'o-late',
        account_id: 'am',
        mode: 'alone',
        anonymous: 1,
        what_they_see: 'surprise',
      },
      {
        idea_id: 'o-placed',
        account_id: 'al',
        mode: 'alone',
        anonymous: 0,
        what_they_see: 'surprise',
      },
      {
        idea_id: 'o-zoe',
        account_id: 'al',
        mode: 'alone',
        anonymous: 0,
        what_they_see: 'surprise',
      },
    ]);
    // The tick that was there stays, with the default.
    expect(
      one(db, "SELECT what_they_see FROM gift_claims WHERE id = 'k0'"),
    ).toEqual({ what_they_see: 'surprise' });
  });

  it('loses nothing: as many ideas and ticks as ideas, gifts and ticks before', () => {
    const db = before();
    db.exec(DATA);
    const ideas = Number(
      one(db, 'SELECT COUNT(*) AS n FROM gift_list_ideas').n,
    );
    const gifts = Number(one(db, 'SELECT COUNT(*) AS n FROM gift_off_list').n);
    const claims = Number(one(db, 'SELECT COUNT(*) AS n FROM gift_claims').n);
    apply(db, FILE);
    expect(Number(one(db, 'SELECT COUNT(*) AS n FROM gift_list_ideas').n)).toBe(
      ideas + gifts,
    );
    expect(Number(one(db, 'SELECT COUNT(*) AS n FROM gift_claims').n)).toBe(
      claims + gifts,
    );
    expect(
      all(db, "SELECT name FROM sqlite_master WHERE name = 'gift_off_list'"),
    ).toEqual([]);
    expect(all(db, 'PRAGMA foreign_key_check')).toEqual([]);
  });
});

describe('0070, what a suggestion shows is its author’s choice (ticket 252)', () => {
  const FILE = '0070_v3_suggestion_sees.sql';
  const migrated = () => {
    const db = new DatabaseSync(':memory:');
    db.exec('PRAGMA foreign_keys = ON');
    files.filter((file) => file < FILE).forEach((file) => apply(db, file));
    db.exec(`
INSERT INTO accounts (id, email, first_name, created_at) VALUES
  ('ac', 'camille@x.fr', 'Camille', '${NOW}'),
  ('al', 'lou@x.fr', 'Lou', '${NOW}'),
  ('am', 'marc@x.fr', 'Marc', '${NOW}');
INSERT INTO gift_lists (id, account_id, icon_emoji, icon_color, title, share_token, created_at, updated_at) VALUES
  ('l1', 'ac', '🎄', 'pine', 'Noël', 't1', '${NOW}', '${NOW}');
INSERT INTO family_members (id, account_id, first_name, avatar_emoji, avatar_color, is_self, created_at) VALUES
  ('fl', 'ac', 'Léo', '🚀', 'pine', 0, '${NOW}');
INSERT INTO gift_list_people (id, list_id, member_id, position) VALUES ('leo', 'l1', 'fl', 0);
INSERT INTO gift_list_ideas (id, list_id, list_person_id, text, position, suggested_by, created_at) VALUES
  ('idea', 'l1', 'leo', 'Un livre', 0, NULL, '${NOW}'),
  ('quiet', 'l1', 'leo', 'Un puzzle', 1, 'al', '${NOW}'),
  ('shown', 'l1', 'leo', 'Un cerf-volant', 2, 'al', '${NOW}'),
  ('other', 'l1', 'leo', 'Des chaussettes', 3, 'al', '${NOW}');
INSERT INTO gift_claims (id, list_id, idea_id, account_id, mode, what_they_see, created_at) VALUES
  ('k1', 'l1', 'shown', 'al', 'alone', 'gift', '${NOW}'),
  ('k2', 'l1', 'other', 'am', 'alone', 'gift_and_name', '${NOW}');
`);
    apply(db, FILE);
    return db;
  };

  it('makes every suggestion a surprise, but the one its author ticked with a choice', () => {
    expect(
      all(
        migrated(),
        'SELECT id, suggestion_sees FROM gift_list_ideas ORDER BY position',
      ),
    ).toEqual([
      { id: 'idea', suggestion_sees: 'surprise' },
      { id: 'quiet', suggestion_sees: 'surprise' },
      { id: 'shown', suggestion_sees: 'gift' },
      // Another's tick is not its author's choice: it stays its own.
      { id: 'other', suggestion_sees: 'surprise' },
    ]);
  });

  it('keeps every tick as it was', () => {
    expect(
      all(migrated(), 'SELECT id, what_they_see FROM gift_claims ORDER BY id'),
    ).toEqual([
      { id: 'k1', what_they_see: 'gift' },
      { id: 'k2', what_they_see: 'gift_and_name' },
    ]);
  });
});
