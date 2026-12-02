import { describe, expect, it } from 'vitest';
import { testDb } from '../../tests/d1';
import { newListForDraw } from './drawLists';

// « Ma liste de cadeaux », from my Secret Santa (ticket 201): a new list is
// made for the event, a draft, with me on it; never when I am already on
// another list of the event this year (« Une seule liste par personne et
// par occasion »).

const NOW = new Date().toISOString();
const SETUP = `
INSERT INTO accounts (id, email, first_name, created_at) VALUES
  ('ac', 'camille@x.fr', 'Camille', '${NOW}'),
  ('ah', 'hugo@x.fr', 'Hugo', '${NOW}');
INSERT INTO parties (id, slug, name, rules, created_by, created_at, category, from_list, recurring) VALUES
  ('p1', 'famille', 'Famille Camille', '{}', 'ac', '${NOW}', 'christmas', 0, 1);
INSERT INTO family_members (id, account_id, first_name, avatar_emoji, avatar_color, is_self, created_at) VALUES
  ('fc', 'ac', 'Camille', '🦌', 'pine', 1, '${NOW}'),
  ('fh', 'ah', 'Hugo', '🦌', 'pine', 1, '${NOW}'),
  ('fhc', 'ac', 'Hugo', '🦌', 'pine', 0, '${NOW}');
`;

describe('newListForDraw', () => {
  it('makes a draft for the event, with me on it, first', async () => {
    const { db, sqlite } = testDb();
    sqlite.exec(SETUP);
    const party = (await db.query.parties.findFirst())!;
    const made = await newListForDraw(db, 'ac', party, 'Idées');
    expect(made?.selfPersonId).toBeTruthy();
    const [list] = await db.query.giftLists.findMany();
    expect(list?.partyId).toBe('p1');
    expect(list?.sharedAt).toBeNull();
    // A draft: shared in no event.
    expect(await db.query.giftListParties.findMany()).toEqual([]);
  });

  it('is refused for someone who is on another list of the event this year', async () => {
    const { db, sqlite } = testDb();
    sqlite.exec(SETUP);
    const party = (await db.query.parties.findFirst())!;
    // Camille wrote a list for Hugo's account, in the same event.
    sqlite.exec(`
INSERT INTO gift_lists (id, account_id, icon_emoji, icon_color, title, share_token, party_id, created_at, updated_at) VALUES
  ('l1', 'ac', '🎄', 'pine', 'Noël', 'tok', 'p1', '${NOW}', '${NOW}');
INSERT INTO gift_list_people (id, list_id, member_id, position) VALUES ('lp', 'l1', 'fc', 0);`);
    expect(await newListForDraw(db, 'ac', party, 'Idées')).toBeNull();
    expect(await db.query.giftLists.findMany()).toHaveLength(1);
  });
});
