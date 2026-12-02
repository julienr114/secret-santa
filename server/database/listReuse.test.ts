import { describe, expect, it } from 'vitest';
import { testDb } from '../../tests/d1';
import { reusableListsFor, reuseList } from './listReuse';

// Taking up a list held in another occasion (ticket 204): offered only
// when it is published, in an occasion still on, with nobody on it who
// already has a list in this one; taken, it is in the occasion too and
// keeps its state.

const NOW = new Date().toISOString();
const YEAR = new Date().getFullYear() + 1;
const DAY = `${YEAR}-12-24`;
const SETUP = `
INSERT INTO accounts (id, email, first_name, created_at) VALUES
  ('ac', 'camille@x.fr', 'Camille', '${NOW}'),
  ('ah', 'hugo@x.fr', 'Hugo', '${NOW}');
INSERT INTO parties (id, slug, name, rules, created_by, created_at, category, from_list, recurring) VALUES
  ('p1', 'famille', 'Famille Camille', '{}', 'ac', '${NOW}', 'christmas', 0, 0),
  ('p2', 'mamie', 'Chez Mamie', '{}', 'ac', '${NOW}', 'christmas', 0, 0);
INSERT INTO party_years (id, party_id, year, date, created_at) VALUES
  ('y1', 'p1', ${YEAR}, '${DAY}', '${NOW}'),
  ('y2', 'p2', ${YEAR}, '${DAY}', '${NOW}');
INSERT INTO family_members (id, account_id, first_name, avatar_emoji, avatar_color, is_self, created_at) VALUES
  ('fc', 'ac', 'Camille', '🦌', 'pine', 1, '${NOW}'),
  ('fleo', 'ac', 'Léo', '🚀', 'pine', 0, '${NOW}'),
  ('fzoe', 'ac', 'Zoé', '🦄', 'pine', 0, '${NOW}');
`;
/** A list of Camille, made for Chez Mamie, with these people. */
const list = (id: string, people: string[], extra = '') => `
INSERT INTO gift_lists (id, account_id, icon_emoji, icon_color, title, share_token, party_id, event_date, created_at, updated_at) VALUES
  ('${id}', 'ac', '🎄', 'pine', 'Noël ${id}', 'tok-${id}', 'p2', '${DAY}', '${NOW}', '${NOW}');
INSERT INTO gift_list_holders (id, list_id, account_id, created_at) VALUES ('h-${id}', '${id}', 'ac', '${NOW}');
${people
  .map(
    (member, index) =>
      `INSERT INTO gift_list_people (id, list_id, member_id, position) VALUES ('lp-${id}-${member}', '${id}', '${member}', ${index});`,
  )
  .join('\n')}
${extra}`;
/** Published for the members of Chez Mamie. */
const published = (id: string) =>
  `INSERT INTO gift_list_parties (id, list_id, party_id, created_at) VALUES ('gp-${id}', '${id}', 'p2', '${NOW}');`;

const party = { id: 'p1' };

describe('reusableListsFor', () => {
  it('offers a published list of another occasion, with its people and where it is', async () => {
    const { db, sqlite } = testDb();
    sqlite.exec(SETUP + list('l1', ['fleo', 'fzoe', 'fc'], published('l1')));
    const found = await reusableListsFor(db, 'ac', party, false);
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({
      id: 'l1',
      title: 'Noël l1',
      occasions: ['Chez Mamie'],
      people: [
        { name: 'Léo', me: false },
        { name: 'Zoé', me: false },
        { name: 'Camille', me: true },
      ],
    });
    expect(found[0]?.avatars.map((avatar) => avatar.emoji)).toEqual([
      '🚀',
      '🦄',
      '🦌',
    ]);
  });

  it('offers no draft: it is in the one occasion it was made for', async () => {
    const { db, sqlite } = testDb();
    sqlite.exec(SETUP + list('l1', ['fc']));
    expect(await reusableListsFor(db, 'ac', party, false)).toEqual([]);
  });

  it('offers nothing when the lists are not mine', async () => {
    const { db, sqlite } = testDb();
    sqlite.exec(SETUP + list('l1', ['fc'], published('l1')));
    expect(await reusableListsFor(db, 'ah', party, false)).toEqual([]);
  });

  it('offers no list with someone who already has a list in the occasion', async () => {
    const { db, sqlite } = testDb();
    sqlite.exec(
      SETUP +
        list('l1', ['fleo', 'fc'], published('l1')) +
        // Léo has a list in Famille Camille already, a draft.
        `INSERT INTO gift_lists (id, account_id, icon_emoji, icon_color, title, share_token, party_id, event_date, created_at, updated_at) VALUES
           ('l2', 'ac', '🎄', 'pine', 'Léo', 'tok-l2', 'p1', '${DAY}', '${NOW}', '${NOW}');
         INSERT INTO gift_list_people (id, list_id, member_id, position) VALUES ('lp2', 'l2', 'fleo', 0);`,
    );
    expect(await reusableListsFor(db, 'ac', party, false)).toEqual([]);
  });

  it('offers no list already in the occasion', async () => {
    const { db, sqlite } = testDb();
    sqlite.exec(
      SETUP +
        list('l1', ['fc'], published('l1')) +
        `INSERT INTO gift_list_parties (id, list_id, party_id, created_at) VALUES ('gp-x', 'l1', 'p1', '${NOW}');`,
    );
    expect(await reusableListsFor(db, 'ac', party, false)).toEqual([]);
  });

  it('asks me to be on the list when it comes from my Secret Santa', async () => {
    const { db, sqlite } = testDb();
    sqlite.exec(SETUP + list('l1', ['fleo'], published('l1')));
    expect(await reusableListsFor(db, 'ac', party, false)).toHaveLength(1);
    expect(await reusableListsFor(db, 'ac', party, true)).toEqual([]);
  });
});

describe('reuseList', () => {
  it('puts the list in the occasion too and changes nothing else', async () => {
    const { db, sqlite } = testDb();
    sqlite.exec(SETUP + list('l1', ['fc'], published('l1')));
    expect(await reuseList(db, 'ac', party, 'l1', NOW, false)).toBe('ok');
    const rows = await db.query.giftListParties.findMany();
    expect(rows.map((row) => row.partyId).toSorted()).toEqual(['p1', 'p2']);
    const [one] = await db.query.giftLists.findMany();
    expect(one?.sharedAt).toBeNull();
    expect(one?.partyId).toBe('p2');
    expect(one?.updatedAt).toBe(NOW);
  });

  it('says it is there when it already is, and adds nothing', async () => {
    const { db, sqlite } = testDb();
    sqlite.exec(SETUP + list('l1', ['fc'], published('l1')));
    await reuseList(db, 'ac', party, 'l1', NOW, false);
    expect(await reuseList(db, 'ac', party, 'l1', NOW, false)).toBe('here');
    expect(await db.query.giftListParties.findMany()).toHaveLength(2);
  });

  it('refuses a draft, a list I do not hold, a list with someone in the way', async () => {
    const { db, sqlite } = testDb();
    sqlite.exec(
      SETUP +
        list('draft', ['fc']) +
        list('l1', ['fleo'], published('l1')) +
        `INSERT INTO gift_lists (id, account_id, icon_emoji, icon_color, title, share_token, party_id, event_date, created_at, updated_at) VALUES
           ('l2', 'ac', '🎄', 'pine', 'Léo', 'tok-l2', 'p1', '${DAY}', '${NOW}', '${NOW}');
         INSERT INTO gift_list_people (id, list_id, member_id, position) VALUES ('lp2', 'l2', 'fleo', 0);`,
    );
    expect(await reuseList(db, 'ac', party, 'draft', NOW, false)).toBe('draft');
    expect(await reuseList(db, 'ah', party, 'l1', NOW, false)).toBe('unknown');
    expect(await reuseList(db, 'ac', party, 'nope', NOW, false)).toBe(
      'unknown',
    );
    expect(await reuseList(db, 'ac', party, 'l1', NOW, false)).toBe(
      'in_the_way',
    );
    expect(await db.query.giftListParties.findMany()).toHaveLength(1);
  });
});
