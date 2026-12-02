import { describe, expect, it } from 'vitest';
import { testDb } from '../../tests/d1';
import {
  adminListOf,
  deleteListAsAdmin,
  listsOfAccount,
  removeListForAdmin,
} from './adminLists';
import { findListByToken } from './lists';
import { createReport, decideReport, findReport, journalOf } from './reports';

// The gift lists in the administration, on a real database (ticket 202):
// what the sheet of an account and the page of a list count, and the
// deletion for everyone: the list, its ideas, its ticks, its links with the
// occasions and its public link go; those who had news of it are told but
// the administrator; the journal of the administration has its line.

const NOW = '2026-12-02T10:00:00.000Z';
const SETUP = `
INSERT INTO accounts (id, email, first_name, created_at) VALUES
  ('ac', 'camille@x.fr', 'Camille', '${NOW}'),
  ('ah', 'hugo@x.fr', 'Hugo', '${NOW}'),
  ('ax', 'inconnu@x.fr', 'Inconnu', '${NOW}'),
  ('ad', 'admin@x.fr', 'Admin', '${NOW}');
INSERT INTO parties (id, slug, name, rules, created_by, created_at, category, from_list) VALUES
  ('p1', 'famille', 'Famille Camille', '{}', 'ac', '${NOW}', 'christmas', 0),
  ('p2', 'mamie', 'Chez Mamie', '{}', 'ac', '${NOW}', 'christmas', 0),
  ('l1', 'liste-1', 'Noël 2026', '{}', 'ac', '${NOW}', 'other', 1);
INSERT INTO party_organisers (party_id, account_id, created_at) VALUES
  ('p1', 'ac', '${NOW}'), ('p2', 'ac', '${NOW}'), ('l1', 'ac', '${NOW}');
INSERT INTO persons (id, party_id, first_name, email, active, created_at) VALUES
  ('c1', 'p1', 'Camille', 'camille@x.fr', 1, '${NOW}'),
  ('h1', 'p1', 'Hugo', 'hugo@x.fr', 1, '${NOW}'),
  ('c2', 'p2', 'Camille', 'camille@x.fr', 1, '${NOW}'),
  ('x2', 'p2', 'Inconnu', 'inconnu@x.fr', 1, '${NOW}');
INSERT INTO gift_lists (id, account_id, icon_emoji, icon_color, title, share_token, shared_at, party_id, created_at, updated_at) VALUES
  ('l1', 'ac', '🎄', 'pine', 'Noël 2026', 'tok1', NULL, 'p1', '${NOW}', '${NOW}'),
  ('l2', 'ah', '🎁', 'pine', 'Autre', 'tok2', NULL, NULL, '2026-12-02T12:00:00.000Z', '${NOW}');
INSERT INTO gift_list_holders (id, list_id, account_id, level, created_at) VALUES
  ('hl1', 'l1', 'ac', 'manage', '${NOW}'),
  ('hl2', 'l1', 'ah', 'manage', '${NOW}'),
  ('hl3', 'l2', 'ah', 'manage', '${NOW}');
INSERT INTO gift_list_parties (id, list_id, party_id, visibility, created_at) VALUES
  ('own', 'l1', 'l1', 'party', '${NOW}'),
  ('in1', 'l1', 'p1', 'party', '${NOW}'),
  ('in2', 'l1', 'p2', 'party', '2026-12-02T11:00:00.000Z');
INSERT INTO family_members (id, account_id, first_name, avatar_emoji, avatar_color, is_self, created_at) VALUES
  ('fc', 'ac', 'Camille', '🦌', 'pine', 1, '${NOW}'),
  ('fh', 'ah', 'Hugo', '🐧', 'pine', 1, '${NOW}');
INSERT INTO gift_list_people (id, list_id, member_id, position) VALUES
  ('lp', 'l1', 'fc', 0),
  ('lp2', 'l2', 'fh', 0);
INSERT INTO gift_list_ideas (id, list_id, list_person_id, text, position, is_title, created_at) VALUES
  ('i-1', 'l1', 'lp', 'Un livre', 0, 0, '${NOW}'),
  ('i-2', 'l1', 'lp', 'Un jeu', 1, 0, '${NOW}'),
  ('i-3', 'l1', 'lp', 'Un pull', 2, 0, '${NOW}'),
  ('i-t', 'l1', 'lp', 'Pour la maison', 3, 1, '${NOW}'),
  ('i-9', 'l2', 'lp2', 'Un bonnet', 0, 0, '${NOW}');
INSERT INTO gift_claims (id, list_id, idea_id, account_id, mode, created_at) VALUES
  ('cl1', 'l1', 'i-1', 'ax', 'alone', '${NOW}'),
  ('cl2', 'l1', 'i-1', 'ad', 'group', '${NOW}');
INSERT INTO gift_list_givers (id, list_id, name, added_by, created_at) VALUES
  ('g1', 'l1', 'Mamie', 'ac', '${NOW}');
INSERT INTO gift_giver_claims (id, list_id, idea_id, giver_id, mode, noted_by, created_at) VALUES
  ('gc1', 'l1', 'i-2', 'g1', 'alone', 'ac', '${NOW}');
INSERT INTO news (id, account_id, kind, level, target_type, target_id, created_at, updated_at) VALUES
  ('n1', 'ah', 'ticked', 'other', 'list', 'l1', '${NOW}', '${NOW}'),
  ('n2', 'ad', 'ticked', 'other', 'list', 'l1', '${NOW}', '${NOW}'),
  ('n3', 'ah', 'ticked', 'other', 'list', 'l2', '${NOW}', '${NOW}');
`;

const setup = () => {
  const { db, sqlite } = testDb();
  sqlite.exec(SETUP);
  return { db, sqlite };
};
const count = (sqlite: ReturnType<typeof setup>['sqlite'], sql: string) =>
  (sqlite.prepare(sql).get() as { n: number }).n;

describe('the gift lists of an account', () => {
  it('lists those it holds, with occasions, ideas and the others who hold them', async () => {
    const { db } = setup();
    const lines = await listsOfAccount(db, 'ac');
    expect(lines).toEqual([
      {
        id: 'l1',
        title: 'Noël 2026',
        occasions: ['Famille Camille', 'Chez Mamie'],
        // Three ideas: the title over them is not one.
        ideas: 3,
        withNames: ['Hugo'],
      },
    ]);
    expect((await listsOfAccount(db, 'ah')).map((one) => one.id)).toEqual([
      'l2',
      'l1',
    ]);
    expect(await listsOfAccount(db, 'ax')).toEqual([]);
  });
});

describe('a gift list for the administration', () => {
  it('counts holders, occasions, people, ideas and ticked ideas, never by whom', async () => {
    const { db } = setup();
    const list = await adminListOf(db, 'l1');
    expect(list).toMatchObject({
      id: 'l1',
      title: 'Noël 2026',
      stage: 'members',
      holders: [
        { accountId: 'ac', name: 'Camille' },
        { accountId: 'ah', name: 'Hugo' },
      ],
      occasions: [
        { slug: 'famille', name: 'Famille Camille' },
        { slug: 'mamie', name: 'Chez Mamie' },
      ],
      // Camille is in both occasions: once.
      people: 3,
      ideas: 3,
      // i-1 ticked twice, i-2 by a first name written: two ideas.
      ticked: 2,
      shareToken: 'tok1',
    });
    expect(Object.keys(list!).toSorted()).toEqual(
      [
        'createdAt',
        'holders',
        'id',
        'ideas',
        'occasions',
        'people',
        'shareToken',
        'stage',
        'ticked',
        'title',
      ].toSorted(),
    );
  });
  it('says draft for a list shared nowhere, and link for a public one', async () => {
    const { db, sqlite } = setup();
    expect((await adminListOf(db, 'l2'))?.stage).toBe('draft');
    sqlite.exec(`UPDATE gift_lists SET shared_at = '${NOW}' WHERE id = 'l2'`);
    expect((await adminListOf(db, 'l2'))?.stage).toBe('link');
  });
  it('is null for a list that does not exist', async () => {
    const { db } = setup();
    expect(await adminListOf(db, 'nope')).toBeNull();
  });
});

describe('deleting a gift list as the administrator', () => {
  it('erases the list, its ideas, ticks, links and link, and the others stay', async () => {
    const { db, sqlite } = setup();
    const deleted = await deleteListAsAdmin(
      db,
      { id: 'l1', adminId: 'ad', reason: 'Un enfant sans accord.' },
      NOW,
    );
    expect(deleted?.list).toEqual({ id: 'l1', title: 'Noël 2026' });
    expect(deleted?.holders.map((holder) => holder.email)).toEqual([
      'camille@x.fr',
      'hugo@x.fr',
    ]);
    const gone = (table: string) =>
      count(sqlite, `SELECT COUNT(*) n FROM ${table} WHERE list_id = 'l1'`);
    [
      'gift_list_ideas',
      'gift_claims',
      'gift_giver_claims',
      'gift_list_givers',
      'gift_list_parties',
      'gift_list_holders',
      'gift_list_people',
    ].forEach((table) => expect(gone(table), table).toBe(0));
    expect(
      count(sqlite, "SELECT COUNT(*) n FROM gift_lists WHERE id='l1'"),
    ).toBe(0);
    // Its public link opens nothing.
    expect(await findListByToken(db, 'tok1')).toBeNull();
    // Its own occasion goes with it; the events it was in stay.
    expect(count(sqlite, "SELECT COUNT(*) n FROM parties WHERE id='l1'")).toBe(
      0,
    );
    expect(
      count(sqlite, "SELECT COUNT(*) n FROM parties WHERE id IN ('p1','p2')"),
    ).toBe(2);
    // The other list is untouched.
    expect(
      count(
        sqlite,
        "SELECT COUNT(*) n FROM gift_list_ideas WHERE list_id='l2'",
      ),
    ).toBe(1);
  });
  it('tells those who had news of it, but not the administrator', async () => {
    const { db, sqlite } = setup();
    await deleteListAsAdmin(
      db,
      { id: 'l1', adminId: 'ad', reason: 'Un enfant sans accord.' },
      NOW,
    );
    const lines = sqlite
      .prepare(
        "SELECT account_id a, kind, name FROM news WHERE kind = 'list_deleted'",
      )
      .all() as { a: string; kind: string; name: string }[];
    expect(lines).toEqual([
      { a: 'ah', kind: 'list_deleted', name: 'Noël 2026' },
    ]);
    // The old lines about it are gone; those of another list stay.
    expect(
      count(sqlite, "SELECT COUNT(*) n FROM news WHERE kind = 'ticked'"),
    ).toBe(1);
  });
  it('writes the line of the journal of the administration', async () => {
    const { db, sqlite } = setup();
    await deleteListAsAdmin(
      db,
      { id: 'l1', adminId: 'ad', reason: 'Un enfant sans accord.' },
      NOW,
    );
    expect(
      sqlite
        .prepare(
          'SELECT report_id r, action, detail, by_account_id b, at FROM moderation_log',
        )
        .all(),
    ).toEqual([
      {
        r: 'list:l1',
        action: 'delete_list',
        detail: 'Un enfant sans accord.',
        b: 'ad',
        at: NOW,
      },
    ]);
  });
  it('does nothing, and says so, for a list that is gone', async () => {
    const { db, sqlite } = setup();
    const once = { id: 'l1', adminId: 'ad', reason: 'x' };
    expect(await deleteListAsAdmin(db, once, NOW)).not.toBeNull();
    expect(await deleteListAsAdmin(db, once, NOW)).toBeNull();
    expect(count(sqlite, 'SELECT COUNT(*) n FROM moderation_log')).toBe(1);
  });
});

describe('deleting the list a report is about', () => {
  it('leaves the report decided, with its own journal, and cannot be taken back by the effect', async () => {
    const { db, sqlite } = setup();
    const id = await createReport(
      db,
      {
        kind: 'list',
        targetId: 'l1',
        label: 'Noël 2026',
        ownerAccountId: 'ac',
        reason: 'privacy',
        message: '',
        replyEmail: null,
        locale: 'fr',
      },
      NOW,
    );
    const report = (await findReport(db, id))!;
    expect(await removeListForAdmin(db, 'l1', 'ad')).not.toBeNull();
    await decideReport(
      db,
      report,
      'delete_list',
      'Un enfant sans accord.',
      'others',
      'ad',
      NOW,
    );
    const decided = await findReport(db, id);
    expect(decided).toMatchObject({
      status: 'list_deleted',
      decisionReason: 'Un enfant sans accord.',
    });
    expect((await journalOf(db, id)).map((line) => line.action)).toEqual([
      'reported',
      'delete_list',
    ]);
    // The removal alone writes no journal of its own: the report has it.
    expect(
      count(
        sqlite,
        "SELECT COUNT(*) n FROM moderation_log WHERE report_id = 'list:l1'",
      ),
    ).toBe(0);
  });
});
