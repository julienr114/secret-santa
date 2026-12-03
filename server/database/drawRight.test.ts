import { describe, expect, it } from 'vitest';
import { testDb } from '../../tests/d1';
import { drawnOnList, forgetDrawLinks, participationOver } from './anonymous';
import { leaveParty } from './parties';
import { accounts, parties, persons } from './schema';
import { eq } from 'drizzle-orm';
import { findListByToken } from './lists';
import { visitorDocument } from '#server/http/lists';
import { encrypt, generateDataKey, importDataKey } from '#server/utils/crypto';

// The right of the draw on a real database (ticket 215, docs/spec/v3/
// listes.md, « Le droit du tirage »): who reads a part of a gift list
// because they give to the person it is about; and, above all, who does
// not.

const NOW = '2026-11-21T10:00:00.000Z';
const DAY = '2026-12-25';

const SETUP = `
INSERT INTO accounts (id, email, first_name, created_at) VALUES
  ('ac', 'camille@x.fr', 'Camille', '${NOW}'),
  ('ai', 'ines@x.fr', 'Inès', '${NOW}'),
  ('al', 'leo@x.fr', 'Léo', '${NOW}'),
  ('az', 'zoe@x.fr', 'Zoé', '${NOW}');
INSERT INTO parties (id, slug, name, rules, created_by, created_at, category, from_list, recurring) VALUES
  ('p1', 'delacoux', 'Famille Delacoux', '{}', 'ac', '${NOW}', 'christmas', 0, 0);
INSERT INTO party_years (id, party_id, year, date, created_at) VALUES
  ('y1', 'p1', 2026, '${DAY}', '${NOW}');
INSERT INTO persons (id, party_id, first_name, email, active, created_at) VALUES
  ('alice', 'p1', 'Alice', NULL, 1, '${NOW}'),
  ('bob', 'p1', 'Bob', NULL, 0, '${NOW}'),
  ('ines', 'p1', 'Inès', 'ines@x.fr', 1, '${NOW}'),
  ('leo', 'p1', 'Léo', 'leo@x.fr', 1, '${NOW}'),
  ('zoe', 'p1', 'Zoé', 'zoe@x.fr', 1, '${NOW}'),
  ('camille', 'p1', 'Camille', 'camille@x.fr', 1, '${NOW}');
INSERT INTO secret_santas (id, party_id, year_id, label, status, created_at) VALUES
  ('s1', 'p1', 'y1', 'Noël 2026', 'drawn', '${NOW}');
INSERT INTO participations (id, secret_santa_id, person_id, token_hash, token_enc, token_iv) VALUES
  ('pa', 's1', 'alice', 'ha', 'ea', 'ia'),
  ('pb', 's1', 'bob', 'hb', 'eb', 'ib'),
  ('pi', 's1', 'ines', 'hi', 'ei', 'ii'),
  ('pl', 's1', 'leo', 'hl', 'el', 'il'),
  ('pz', 's1', 'zoe', 'hz', 'ez', 'iz'),
  ('pc', 's1', 'camille', 'hc', 'ec', 'ic');
INSERT INTO gift_lists (id, account_id, icon_emoji, icon_color, title, share_token, party_id, created_at, updated_at) VALUES
  ('l1', 'ac', '🎄', 'pine', 'Noël 2026', 'tok1', 'p1', '${NOW}', '${NOW}');
INSERT INTO gift_list_holders (id, list_id, account_id, level, created_at) VALUES
  ('hl1', 'l1', 'ac', 'manage', '${NOW}');
INSERT INTO gift_list_parties (id, list_id, party_id, visibility, created_at) VALUES
  ('in1', 'l1', 'p1', 'party', '${NOW}');
INSERT INTO family_members (id, account_id, first_name, avatar_emoji, avatar_color, is_self, created_at) VALUES
  ('fi', 'ai', 'Inès', '🍭', 'plum', 1, '${NOW}'),
  ('fl', 'al', 'Léo', '🦌', 'pine', 1, '${NOW}'),
  ('fc', 'ac', 'Camille', '🎄', 'pine', 1, '${NOW}');
INSERT INTO gift_list_people (id, list_id, member_id, position) VALUES
  ('lpi', 'l1', 'fi', 0), ('lpl', 'l1', 'fl', 1);
`;

/** Who gives to whom: Alice and Bob to Inès, Zoé to Léo, Léo to Camille. */
const PAIRS = [
  ['alice', 'ines'],
  ['bob', 'ines'],
  ['zoe', 'leo'],
  ['leo', 'camille'],
] as const;

const setup = async () => {
  const { db, sqlite } = testDb();
  sqlite.exec(SETUP);
  const key = await importDataKey(generateDataKey());
  if (!key.ok) throw new Error('key');
  for (const [giver, receiver] of PAIRS) {
    const sealed = await encrypt(receiver, key.value);
    sqlite
      .prepare(
        'INSERT INTO assignments (id, secret_santa_id, giver_person_id, receiver_enc, receiver_iv, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      )
      .run(`as-${giver}`, 's1', giver, sealed.enc, sealed.iv, NOW);
  }
  return { db, sqlite, key: key.value };
};

const list = { id: 'l1', sharedAt: null };
const TODAY = '2026-12-03';
const link = (participationId: string) => ({ email: null, participationId });
const address = (email: string) => ({ email, participationId: null });

describe('the right of the draw', () => {
  it('lets a participant without an account read the part of the one they drew, by their personal link', async () => {
    const { db, key } = await setup();
    expect(await drawnOnList(db, list, link('pa'), key, TODAY)).toEqual(['ai']);
  });

  it('lets a participant the occasion no longer counts as active keep it', async () => {
    const { db, key } = await setup();
    // Bob left: no address, not active; his link still says who he is.
    expect(await drawnOnList(db, list, link('pb'), key, TODAY)).toEqual(['ai']);
  });

  it('lets someone with an account read it by their address, member of the occasion or not', async () => {
    const { db, sqlite, key } = await setup();
    expect(
      await drawnOnList(db, list, address('zoe@x.fr'), key, TODAY),
    ).toEqual(['al']);
    // Zoé is no longer a member (not active): the draw still gives it.
    sqlite.exec("UPDATE persons SET active = 0 WHERE id = 'zoe'");
    expect(
      await drawnOnList(db, list, address('zoe@x.fr'), key, TODAY),
    ).toEqual(['al']);
  });

  it('gives only the part of the one drawn, never another participant’s', async () => {
    const { db, key } = await setup();
    // Alice drew Inès: Léo is on the same list, and is not hers to read.
    expect(await drawnOnList(db, list, link('pa'), key, TODAY)).not.toContain(
      'al',
    );
    // Zoé drew Léo: Inès is not hers to read.
    expect(
      await drawnOnList(db, list, address('zoe@x.fr'), key, TODAY),
    ).not.toContain('ai');
  });

  it('gives nothing to a participant who did not draw anyone on the list', async () => {
    const { db, key } = await setup();
    // Léo drew Camille, who is on no part of this list.
    expect(
      await drawnOnList(db, list, address('leo@x.fr'), key, TODAY),
    ).toEqual([]);
    // Inès and Camille drew nobody (no assignment).
    expect(await drawnOnList(db, list, link('pi'), key, TODAY)).toEqual([]);
    expect(await drawnOnList(db, list, link('pc'), key, TODAY)).toEqual([]);
  });

  it('gives nothing to someone who is not in the draw: no link, an unknown link, a stranger’s address', async () => {
    const { db, key } = await setup();
    expect(
      await drawnOnList(
        db,
        list,
        { email: null, participationId: null },
        key,
        TODAY,
      ),
    ).toEqual([]);
    expect(await drawnOnList(db, list, link('nobody'), key, TODAY)).toEqual([]);
    expect(
      await drawnOnList(db, list, address('inconnu@x.fr'), key, TODAY),
    ).toEqual([]);
  });

  it('gives nothing before the draw is made', async () => {
    const { db, sqlite, key } = await setup();
    sqlite.exec("UPDATE secret_santas SET status = 'preparing'");
    expect(await drawnOnList(db, list, link('pa'), key, TODAY)).toEqual([]);
  });

  it('gives nothing of a draft', async () => {
    const { db, sqlite, key } = await setup();
    sqlite.exec('DELETE FROM gift_list_parties');
    expect(await drawnOnList(db, list, link('pa'), key, TODAY)).toEqual([]);
  });

  it('keeps the part when the person drawn took their list out of the occasion, if it is published elsewhere', async () => {
    const { db, sqlite, key } = await setup();
    sqlite.exec(`
      INSERT INTO parties (id, slug, name, rules, created_by, created_at, category, from_list)
        VALUES ('p2', 'mamie', 'Chez Mamie', '{}', 'ac', '${NOW}', 'christmas', 0);
      INSERT INTO gift_list_parties (id, list_id, party_id, visibility, created_at)
        VALUES ('in2', 'l1', 'p2', 'party', '${NOW}');
      DELETE FROM gift_list_parties WHERE id = 'in1';`);
    expect(await drawnOnList(db, list, link('pa'), key, TODAY)).toEqual(['ai']);
    // Published for anyone with the link only.
    sqlite.exec('DELETE FROM gift_list_parties');
    expect(
      await drawnOnList(
        db,
        { id: 'l1', sharedAt: NOW },
        link('pa'),
        key,
        TODAY,
      ),
    ).toEqual(['ai']);
  });

  it('ends with the Secret Santa: the day, and 14 days after', async () => {
    const { db, key } = await setup();
    expect(await drawnOnList(db, list, link('pa'), key, DAY)).toEqual(['ai']);
    // 14 days after the day: the last one.
    expect(await drawnOnList(db, list, link('pa'), key, '2027-01-08')).toEqual([
      'ai',
    ]);
    expect(await drawnOnList(db, list, link('pa'), key, '2027-01-09')).toEqual(
      [],
    );
    expect(
      await drawnOnList(db, list, address('zoe@x.fr'), key, '2027-01-09'),
    ).toEqual([]);
  });

  it('ends the day after the date once the Secret Santa is closed', async () => {
    const { db, sqlite, key } = await setup();
    sqlite.exec("UPDATE secret_santas SET status = 'closed'");
    expect(await drawnOnList(db, list, link('pa'), key, DAY)).toEqual(['ai']);
    expect(await drawnOnList(db, list, link('pa'), key, '2026-12-26')).toEqual(
      [],
    );
  });
});

describe('a personal link whose Secret Santa is over', () => {
  it('says so once past the date and its 14 days, never before the draw', async () => {
    const { db, sqlite } = await setup();
    expect(await participationOver(db, 'pa', '2027-01-08')).toBe(false);
    expect(await participationOver(db, 'pa', '2027-01-09')).toBe(true);
    expect(await participationOver(db, 'nobody', '2027-01-09')).toBe(false);
    sqlite.exec("UPDATE secret_santas SET status = 'preparing'");
    expect(await participationOver(db, 'pa', '2027-01-09')).toBe(false);
  });
});

describe('the document of a list read by the draw', () => {
  it('holds the part of the one drawn alone, nothing of the others', async () => {
    const { db, sqlite } = await setup();
    sqlite.exec(`
      INSERT INTO gift_list_ideas (id, list_id, list_person_id, text, position, created_at) VALUES
        ('idea-i', 'l1', 'lpi', 'Un couteau', 0, '${NOW}'),
        ('idea-l', 'l1', 'lpl', 'Un casque', 0, '${NOW}');`);
    const found = await findListByToken(db, 'tok1');
    if (!found) throw new Error('list');
    const doc = await visitorDocument(db, found, null, ['ai']);
    expect(doc.viaDraw).toBe(true);
    expect(doc.people.map((person) => person.member.firstName)).toEqual([
      'Inès',
    ]);
    expect(JSON.stringify(doc)).not.toContain('Un casque');
    expect(JSON.stringify(doc)).not.toContain('Léo');
    // A member reads it all, and it says nothing of a draw.
    const whole = await visitorDocument(db, found, null);
    expect(whole.viaDraw).toBe(false);
    expect(whole.people).toHaveLength(2);
  });
});

describe('the one drawn who left the occasion (ticket 219, Q-096)', () => {
  /** Inès leaves: no address, not active, the draw keeps her account. */
  const left = (sqlite: ReturnType<typeof testDb>['sqlite']) =>
    sqlite.exec(
      "UPDATE persons SET email = NULL, active = 0, draw_account_id = 'ai' WHERE id = 'ines'",
    );

  it('keeps the right of the one who drew her, by the link the draw kept', async () => {
    const { db, sqlite, key } = await setup();
    // Without the link she could not be found any more.
    sqlite.exec(
      "UPDATE persons SET email = NULL, active = 0 WHERE id = 'ines'",
    );
    expect(await drawnOnList(db, list, link('pa'), key, TODAY)).toEqual([]);
    sqlite.exec("UPDATE persons SET draw_account_id = 'ai' WHERE id = 'ines'");
    expect(await drawnOnList(db, list, link('pa'), key, TODAY)).toEqual(['ai']);
    expect(
      await drawnOnList(db, list, address('zoe@x.fr'), key, TODAY),
    ).toEqual(['al']);
  });

  it('is written by leaving the occasion itself, and the right holds for a list published elsewhere', async () => {
    const { db, key } = await setup();
    const [party] = await db.select().from(parties).where(eq(parties.id, 'p1'));
    const [account] = await db
      .select()
      .from(accounts)
      .where(eq(accounts.id, 'ai'));
    const [me] = await db.select().from(persons).where(eq(persons.id, 'ines'));
    await leaveParty(db, { party: party!, account: account!, me: me! }, NOW);
    const [after] = await db
      .select()
      .from(persons)
      .where(eq(persons.id, 'ines'));
    expect(after).toMatchObject({
      email: null,
      active: false,
      drawAccountId: 'ai',
    });
    // Her list left the occasion; published by its link, the draw reads it.
    expect(
      await drawnOnList(
        db,
        { id: 'l1', sharedAt: NOW },
        link('pa'),
        key,
        TODAY,
      ),
    ).toEqual(['ai']);
  });

  it('ends with the Secret Santa, with or without the morning task', async () => {
    const { db, sqlite, key } = await setup();
    left(sqlite);
    expect(await drawnOnList(db, list, link('pa'), key, '2027-01-09')).toEqual(
      [],
    );
  });

  it('is wiped by the morning task once every Secret Santa of the person is over, not before', async () => {
    const { db, sqlite } = await setup();
    left(sqlite);
    // A participation of hers in the Secret Santa drawn: still serving.
    expect(await forgetDrawLinks(db, '2027-01-08')).toBe(0);
    const kept = () =>
      sqlite
        .prepare("SELECT draw_account_id AS a FROM persons WHERE id = 'ines'")
        .get() as { a: string | null };
    expect(kept().a).toBe('ai');
    expect(await forgetDrawLinks(db, '2027-01-09')).toBe(1);
    expect(kept().a).toBeNull();
    // Nothing left to wipe.
    expect(await forgetDrawLinks(db, '2027-01-09')).toBe(0);
  });
});
