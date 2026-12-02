import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { testDb } from './d1';
import { claimPerson, linkPeopleOfList } from '#server/database/lists';

// The same person twice on a list (ticket 203): « Oui, c'est moi » links
// a person of the list to my account; becoming one of those who hold a
// list links the person who carries my address.

const DAY = '2026-12-02T09:00:00.000Z';

const setup = () => {
  const { db, sqlite } = testDb();
  sqlite.exec(`
INSERT INTO accounts (id, email, first_name, email_news, created_at) VALUES
  ('j', 'julien@x.fr', 'Julien', 'summary', '${DAY}'),
  ('a', 'anais@x.fr', 'Anaïs', 'summary', '${DAY}');
INSERT INTO family_members (id, account_id, first_name, avatar_emoji, avatar_color, email, linked_account_id, is_self, created_at) VALUES
  ('mj', 'j', 'Julien', '🙂', 'pine', NULL, NULL, 1, '${DAY}'),
  ('mu', 'j', 'anais', '🙂', 'pine', NULL, NULL, 0, '${DAY}'),
  ('me', 'j', 'Camille', '🙂', 'pine', 'anais@x.fr', NULL, 0, '${DAY}'),
  ('ml', 'j', 'Jean', '🙂', 'pine', NULL, 'a', 0, '${DAY}'),
  ('ma', 'a', 'Anaïs', '🙂', 'pine', NULL, NULL, 1, '${DAY}');
INSERT INTO gift_lists (id, account_id, icon_emoji, icon_color, title, share_token, created_at, updated_at) VALUES
  ('l1', 'j', '🎄', 'pine', 'Noël', 'tok1', '${DAY}', '${DAY}'),
  ('l2', 'j', '🎄', 'pine', 'Noël bis', 'tok2', '${DAY}', '${DAY}');
INSERT INTO gift_list_people (id, list_id, member_id, position) VALUES
  ('p-u', 'l1', 'mu', 0),
  ('p-e', 'l1', 'me', 1),
  ('p-l', 'l2', 'ml', 0),
  ('p-u2', 'l2', 'mu', 1);
`);
  const linked = (id: string) =>
    (
      sqlite
        .prepare(
          'SELECT linked_account_id AS a FROM family_members WHERE id = ?',
        )
        .get(id) as { a: string | null }
    ).a;
  return { db, sqlite, linked };
};

describe('claimPerson', () => {
  it('links a person with my first name to my account', async () => {
    const { db, linked } = setup();
    expect(await claimPerson(db, 'l1', 'p-u', 'a')).toBe('claimed');
    expect(linked('mu')).toBe('a');
  });

  it('refuses another first name, and a person who is an account already', async () => {
    const { db, linked } = setup();
    expect(await claimPerson(db, 'l1', 'p-e', 'a')).toBe('not_claimable');
    expect(linked('me')).toBeNull();
    expect(await claimPerson(db, 'l2', 'p-u2', 'a')).toBe('already_on_list');
  });

  it('refuses a person who is not on this list', async () => {
    const { db } = setup();
    expect(await claimPerson(db, 'l2', 'p-e', 'a')).toBe('not_found');
  });
});

describe('linkPeopleOfList', () => {
  it('links the person who carries the address of the one who comes', async () => {
    const { db, linked } = setup();
    await linkPeopleOfList(db, 'l1', 'a');
    expect(linked('me')).toBe('a');
    expect(linked('mu')).toBeNull();
  });

  it('does nothing when the account is on the list already', async () => {
    const { db, linked } = setup();
    await linkPeopleOfList(db, 'l2', 'a');
    expect(linked('me')).toBeNull();
  });
});

describe('scripts/lists-doublons.sql', () => {
  it('lists an account linked twice in a list, and nothing else', () => {
    const { sqlite } = setup();
    const query = readFileSync('scripts/lists-doublons.sql', 'utf8');
    expect(sqlite.prepare(query).all()).toEqual([]);
    sqlite.exec(
      `INSERT INTO gift_list_people (id, list_id, member_id, position) VALUES ('p-a', 'l2', 'ma', 2)`,
    );
    expect(sqlite.prepare(query).all()).toEqual([
      expect.objectContaining({ list_id: 'l2', account_id: 'a', fois: 2 }),
    ]);
  });
});
