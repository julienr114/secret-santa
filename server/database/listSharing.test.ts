import { describe, expect, it } from 'vitest';
import { testDb } from '../../tests/d1';
import {
  claimersOf,
  elsewhereOf,
  findMyListFor,
  leaveOccasion,
  listsInTheWayOf,
  memberWhereShared,
  membersSeeing,
  occasionsOf,
  saveStage,
  sharedEventsOf,
} from './listSharing';

// The sharing of a list, in three states, on a real database (tickets 106
// and 201): who is a member of an event it is shared in, what publishing
// does, leaving an occasion, one list per person and per occasion, who
// ticked.

const NOW = '2026-11-21T10:00:00.000Z';

const SETUP = `
INSERT INTO accounts (id, email, first_name, created_at) VALUES
  ('ac', 'camille@x.fr', 'Camille', '${NOW}'),
  ('ah', 'hugo@x.fr', 'Hugo', '${NOW}'),
  ('al', 'lea@x.fr', 'Léa', '${NOW}'),
  ('ao', 'orga@x.fr', 'Orga', '${NOW}'),
  ('ax', 'inconnu@x.fr', 'Inconnu', '${NOW}');
INSERT INTO parties (id, slug, name, rules, created_by, created_at, category, from_list) VALUES
  ('p1', 'famille', 'Famille Camille', '{}', 'ac', '${NOW}', 'christmas', 0),
  ('p2', 'mamie', 'Chez Mamie', '{}', 'ao', '${NOW}', 'christmas', 0),
  ('l1', 'liste-1', 'Ma liste', '{}', 'ac', '${NOW}', 'other', 1);
INSERT INTO party_organisers (party_id, account_id, created_at) VALUES
  ('p1', 'ac', '${NOW}'), ('p2', 'ao', '${NOW}'), ('l1', 'ac', '${NOW}');
INSERT INTO persons (id, party_id, first_name, email, active, created_at) VALUES
  ('c1', 'p1', 'Camille', 'camille@x.fr', 1, '${NOW}'),
  ('h1', 'p1', 'Hugo', 'hugo@x.fr', 1, '${NOW}'),
  ('l1p', 'p1', 'Léa', 'lea@x.fr', 0, '${NOW}'),
  ('i1', 'p1', 'Inès', NULL, 1, '${NOW}'),
  ('c2', 'p2', 'Camille', 'camille@x.fr', 1, '${NOW}'),
  ('l2', 'p2', 'Léa', 'lea@x.fr', 1, '${NOW}');
INSERT INTO gift_lists (id, account_id, icon_emoji, icon_color, title, share_token, party_id, created_at, updated_at) VALUES
  ('l1', 'ac', '🎄', 'pine', 'Noël 2026', 'tok1', 'p1', '${NOW}', '${NOW}');
INSERT INTO gift_list_holders (id, list_id, account_id, level, created_at) VALUES
  ('hl1', 'l1', 'ac', 'manage', '${NOW}');
INSERT INTO gift_list_parties (id, list_id, party_id, visibility, created_at) VALUES
  ('own', 'l1', 'l1', 'party', '${NOW}'),
  ('in1', 'l1', 'p1', 'party', '${NOW}');
INSERT INTO family_members (id, account_id, first_name, avatar_emoji, avatar_color, is_self, created_at) VALUES
  ('fc', 'ac', 'Camille', '🦌', 'pine', 1, '${NOW}');
INSERT INTO gift_list_people (id, list_id, member_id, position) VALUES
  ('lp', 'l1', 'fc', 0);
INSERT INTO gift_list_ideas (id, list_id, list_person_id, text, position, created_at) VALUES
  ('i-1', 'l1', 'lp', 'Un livre', 0, '${NOW}');
INSERT INTO gift_claims (id, list_id, idea_id, account_id, mode, created_at) VALUES
  ('cl1', 'l1', 'i-1', 'ah', 'alone', '${NOW}'),
  ('cl2', 'l1', 'i-1', 'al', 'group', '${NOW}');
`;

const setup = () => {
  const { db, sqlite } = testDb();
  sqlite.exec(SETUP);
  return db;
};
const setupRaw = () => {
  const { db, sqlite } = testDb();
  sqlite.exec(SETUP);
  return { db, sqlite };
};

describe('who gets in by an event', () => {
  it('lets in the active members and the organisers of an event it is shared in', async () => {
    const db = setup();
    expect(
      await memberWhereShared(db, 'l1', { id: 'ah', email: 'hugo@x.fr' }),
    ).toBe(true);
    // Léa left « Famille Camille »; she is in « Chez Mamie », not shared.
    expect(
      await memberWhereShared(db, 'l1', { id: 'al', email: 'lea@x.fr' }),
    ).toBe(false);
    expect(
      await memberWhereShared(db, 'l1', { id: 'ax', email: 'inconnu@x.fr' }),
    ).toBe(false);
  });
});

const L1 = { id: 'l1', partyId: 'p1', sharedAt: null as string | null };

describe('the three states of a list (ticket 201)', () => {
  it('knows its occasions: where it is shared, then the one it was made for', async () => {
    const db = setup();
    expect(await occasionsOf(db, L1)).toEqual([
      {
        id: 'p1',
        slug: 'famille',
        name: 'Famille Camille',
        category: 'christmas',
        emoji: '🎄',
        members: 3,
        shared: true,
      },
    ]);
    const draft = { id: 'l1', partyId: 'p2', sharedAt: null };
    expect((await occasionsOf(db, draft)).map((one) => one.shared)).toEqual([
      true,
      false,
    ]);
  });

  it('publishes for the members of its occasions, then back to a draft', async () => {
    const { db, sqlite } = setupRaw();
    sqlite.exec("DELETE FROM gift_list_parties WHERE id = 'in1'");
    expect(await sharedEventsOf(db, 'l1')).toEqual([]);
    expect(await saveStage(db, L1, 'members', NOW)).toBe('saved');
    expect((await sharedEventsOf(db, 'l1')).map((row) => row.id)).toEqual([
      'p1',
    ]);
    expect(await saveStage(db, L1, 'draft', NOW)).toBe('saved');
    expect(await sharedEventsOf(db, 'l1')).toEqual([]);
    // Its own party, which holds only its holders, stays.
    const all = await db.query.giftListParties.findMany();
    expect(all.map((row) => row.partyId)).toEqual(['l1']);
  });

  it('opens to anyone with the link and keeps its occasions, to come back to the members', async () => {
    const db = setup();
    await saveStage(db, L1, 'link', NOW);
    const [list] = await db.query.giftLists.findMany();
    expect(list?.sharedAt).toBe(NOW);
    expect((await sharedEventsOf(db, 'l1')).map((row) => row.id)).toEqual([
      'p1',
    ]);
    await saveStage(db, { ...L1, sharedAt: NOW }, 'members', NOW);
    const [back] = await db.query.giftLists.findMany();
    expect(back?.sharedAt).toBeNull();
    expect((await sharedEventsOf(db, 'l1')).map((row) => row.id)).toEqual([
      'p1',
    ]);
  });

  it('gives a list that is in no occasion to nobody but the link', async () => {
    const db = setup();
    expect(
      await saveStage(
        db,
        { id: 'l1', partyId: null, sharedAt: null },
        'draft',
        NOW,
      ),
    ).toBe('saved');
    expect(
      await saveStage(
        db,
        { id: 'l1', partyId: null, sharedAt: null },
        'members',
        NOW,
      ),
    ).toBe('no_occasion');
  });

  it('leaves an occasion: its members lose it, the next one becomes its own', async () => {
    const { db, sqlite } = setupRaw();
    await saveStage(db, { ...L1, partyId: 'p1' }, 'members', NOW);
    sqlite.exec(
      `INSERT INTO gift_list_parties (id, list_id, party_id, created_at) VALUES ('in2', 'l1', 'p2', '${NOW}')`,
    );
    await leaveOccasion(db, L1, 'p1', NOW);
    expect((await sharedEventsOf(db, 'l1')).map((row) => row.id)).toEqual([
      'p2',
    ]);
    const [list] = await db.query.giftLists.findMany();
    expect(list?.partyId).toBe('p2');
    expect(
      await memberWhereShared(db, 'l1', { id: 'ah', email: 'hugo@x.fr' }),
    ).toBe(false);
  });

  it('counts those who see it once each, its holders aside', async () => {
    const db = setup();
    expect(await membersSeeing(db, ['p1', 'p2'], ['camille@x.fr'])).toBe(3);
  });

  it('knows who ticked, once each', async () => {
    const db = setup();
    expect((await claimersOf(db, 'l1')).map((a) => a.id).toSorted()).toEqual([
      'ah',
      'al',
    ]);
  });
});

describe('one list per person and per occasion (ticket 201)', () => {
  const MORE = `
INSERT INTO family_members (id, account_id, first_name, avatar_emoji, avatar_color, is_self, linked_account_id, created_at) VALUES
  ('fl', 'ac', 'Léo', '🚀', 'pine', 0, NULL, '${NOW}'),
  ('fh', 'ah', 'Hugo', '🦌', 'pine', 1, NULL, '${NOW}'),
  ('fhc', 'ac', 'Hugo', '🦌', 'pine', 0, 'ah', '${NOW}');
INSERT INTO gift_lists (id, account_id, icon_emoji, icon_color, title, share_token, party_id, created_at, updated_at) VALUES
  ('l2', 'ah', '🎄', 'pine', 'Noël d''Hugo', 'tok2', 'p1', '${NOW}', '${NOW}');
INSERT INTO gift_list_holders (id, list_id, account_id, level, created_at) VALUES
  ('hl2', 'l2', 'ah', 'manage', '${NOW}');
INSERT INTO gift_list_people (id, list_id, member_id, position) VALUES
  ('lp2', 'l2', 'fh', 0);
`;
  const withMore = () => {
    const { db, sqlite } = testDb();
    sqlite.exec(SETUP);
    sqlite.exec(MORE);
    return { db, sqlite };
  };
  const list = (id: string, partyId: string | null) => ({
    id,
    partyId,
    eventDate: null,
    createdAt: NOW,
  });

  it('refuses a person who is on another list of an occasion of this one', async () => {
    const { db } = withMore();
    // Hugo is on l2, made for p1 like l1.
    expect(
      await listsInTheWayOf(db, list('l1', 'p1'), {
        person: { memberId: 'fh', accountId: 'ah' },
      }),
    ).toEqual(['l2']);
  });

  it('tells the same person by their account, from another family', async () => {
    const { db } = withMore();
    expect(
      await listsInTheWayOf(db, list('l1', 'p1'), {
        person: { memberId: 'fhc', accountId: 'ah' },
      }),
    ).toEqual(['l2']);
  });

  it('lets a person who is on no other list, and a person of the same list', async () => {
    const { db } = withMore();
    expect(
      await listsInTheWayOf(db, list('l1', 'p1'), {
        person: { memberId: 'fl', accountId: null },
      }),
    ).toEqual([]);
    expect(await listsInTheWayOf(db, list('l2', 'p1'))).toEqual([]);
  });

  it('refuses a list that enters an occasion where one of its people already has a list', async () => {
    const { db, sqlite } = withMore();
    // l3, made for p2, holds Hugo, who has l2 in p1.
    sqlite.exec(`
INSERT INTO gift_lists (id, account_id, icon_emoji, icon_color, title, share_token, party_id, created_at, updated_at) VALUES
  ('l3', 'ah', '🎄', 'pine', 'Chez Mamie', 'tok3', 'p2', '${NOW}', '${NOW}');
INSERT INTO gift_list_people (id, list_id, member_id, position) VALUES ('lp3', 'l3', 'fh', 0);`);
    expect(await listsInTheWayOf(db, list('l3', 'p2'))).toEqual([]);
    expect(
      await listsInTheWayOf(db, list('l3', 'p2'), { partyId: 'p1' }),
    ).toEqual(['l2']);
  });

  it('does not count the lists of another year', async () => {
    const { db } = withMore();
    expect(
      await listsInTheWayOf(
        db,
        { id: 'l1', partyId: 'p1', eventDate: '2025-12-25', createdAt: NOW },
        { person: { memberId: 'fh', accountId: 'ah' } },
      ),
    ).toEqual([]);
  });
});

describe('my list for a Secret Santa (ticket 201)', () => {
  it('is the one I hold where I figure, in the event', async () => {
    const db = setup();
    expect(await findMyListFor(db, 'ac', 'p1')).toMatchObject({
      id: 'l1',
      title: 'Noël 2026',
      sharedAt: null,
      // Its icon, which « Ce qui me ferait plaisir » takes (ticket 218).
      iconEmoji: expect.any(String),
      iconColor: expect.any(String),
    });
    // Another event: none.
    expect(await findMyListFor(db, 'ac', 'p2')).toBeNull();
    // Hugo holds none.
    expect(await findMyListFor(db, 'ah', 'p1')).toBeNull();
  });
});

describe('« Ce que j’offre ailleurs »', () => {
  it('shows a public list where I ticked without being a member, and drops it once not public', async () => {
    const { db, sqlite } = testDb();
    sqlite.exec(SETUP);
    sqlite.exec(`UPDATE gift_lists SET shared_at = '${NOW}' WHERE id = 'l1';`);
    const lea = { id: 'al', email: 'lea@x.fr' };
    expect(await elsewhereOf(db, lea)).toEqual([
      {
        token: 'tok1',
        title: 'Noël 2026',
        iconEmoji: '🎄',
        iconColor: 'pine',
        eventDate: null,
        gifts: ['Un livre'],
      },
    ]);
    // Hugo is a member of « Famille Camille », where it is shared.
    expect(await elsewhereOf(db, { id: 'ah', email: 'hugo@x.fr' })).toEqual([]);
    sqlite.exec(`UPDATE gift_lists SET shared_at = NULL WHERE id = 'l1';`);
    expect(await elsewhereOf(db, lea)).toEqual([]);
  });
});
