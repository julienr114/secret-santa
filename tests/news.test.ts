import { describe, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { testDb } from './d1';
import { encrypt } from '#server/utils/crypto';
import { loadHome } from '#server/database/homeParties';
import {
  addNews,
  countUnseen,
  clearNews,
  forgetNews,
  markKindSeen,
  markSeen,
  newsFor,
  replaceByGone,
  unclearNews,
} from '#server/database/news';
import { deleteList } from '#server/database/lists';
import {
  tellAsked,
  tellGameOpen,
  tellNewIdeas,
  tellParticipants,
  tellTicked,
} from '#server/database/newsEvents';
import { loadNewsPage } from '#server/database/newsPage';
import { accounts, news } from '#server/database/schema';

// The news on a real database (ticket 120): written for the accounts it
// concerns, grouped in the day, seen by opening the thing, forgotten
// after thirty days; and never a result of a draw nor who asks for ideas,
// in a news or on the lines of the home (ticket 112).

const NOW = '2026-11-22T10:00:00.000Z';
const LATER = '2026-11-22T11:00:00.000Z';
const TODAY = '2026-11-22';

// Hugo draws Zoé; Camille draws Hugo and asks him for ideas; Inès is in
// the event and draws Camille; Zoé draws Inès. Zoé's list is shared with
// the event.
const SETUP = `
INSERT INTO accounts (id, email, first_name, created_at) VALUES
  ('ah', 'hugo@x.fr', 'Hugo', '${NOW}'),
  ('ac', 'camille@x.fr', 'Camille', '${NOW}'),
  ('az', 'zoe@x.fr', 'Zoé', '${NOW}'),
  ('ai', 'ines@x.fr', 'Inès', '${NOW}');
INSERT INTO parties (id, slug, name, rules, created_by, created_at, category, usual_date, recurring) VALUES
  ('p1', 'famille', 'Famille Camille', '{}', 'ac', '${NOW}', 'christmas', '12-25', 1);
INSERT INTO party_organisers (party_id, account_id, created_at) VALUES ('p1', 'ac', '${NOW}');
INSERT INTO party_years (id, party_id, year, date, created_at) VALUES
  ('y1', 'p1', 2026, '2026-12-25', '${NOW}');
INSERT INTO persons (id, party_id, first_name, email, created_at) VALUES
  ('h1', 'p1', 'Hugo', 'hugo@x.fr', '${NOW}'),
  ('c1', 'p1', 'Camille', 'camille@x.fr', '${NOW}'),
  ('z1', 'p1', 'Zoé', 'zoe@x.fr', '${NOW}'),
  ('i1', 'p1', 'Inès', 'ines@x.fr', '${NOW}');
INSERT INTO secret_santas (id, party_id, year_id, label, status, drawn_at, created_at) VALUES
  ('s1', 'p1', 'y1', 'Noël 2026', 'drawn', '${NOW}', '${NOW}');
INSERT INTO gift_lists (id, account_id, icon_emoji, icon_color, title, share_token, created_at, updated_at) VALUES
  ('lz', 'az', '🎄', 'pine', 'Famille Camille', 'tokz', '${NOW}', '${NOW}'),
  ('ld', 'ai', '🎄', 'pine', 'Brouillon', 'tokd', '${NOW}', '${NOW}');
INSERT INTO gift_list_holders (id, list_id, account_id, created_at) VALUES
  ('gz', 'lz', 'az', '${NOW}'), ('gd', 'ld', 'ai', '${NOW}');
INSERT INTO gift_list_parties (id, list_id, party_id, visibility, created_at) VALUES
  ('k1', 'lz', 'p1', 'party', '${NOW}');
INSERT INTO family_members (id, account_id, first_name, avatar_emoji, avatar_color, is_self, placeholder, created_at) VALUES
  ('fz', 'az', 'Zoé', '🦄', 'pine', 1, 0, '${NOW}');
INSERT INTO gift_list_people (id, list_id, member_id, position) VALUES ('pz', 'lz', 'fz', 0);
INSERT INTO gift_list_ideas (id, list_id, list_person_id, text, position, created_at) VALUES
  ('iz', 'lz', 'pz', 'Un télescope', 0, '${NOW}');
`;

/** Who gives to whom in s1. */
const PAIRS = [
  ['h1', 'z1'],
  ['c1', 'h1'],
  ['i1', 'c1'],
  ['z1', 'i1'],
] as const;

const setup = async () => {
  const { db, sqlite } = testDb();
  sqlite.exec(SETUP);
  const key = await crypto.subtle.generateKey(
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
  for (const [giver] of PAIRS) {
    const token = await encrypt(`jeton-${giver}`, key);
    sqlite
      .prepare(
        `INSERT INTO participations (id, secret_santa_id, person_id, token_hash, token_enc, token_iv, first_viewed_at)
         VALUES (?, 's1', ?, ?, ?, ?, '${NOW}')`,
      )
      .run(`p-${giver}`, giver, `hash-${giver}`, token.enc, token.iv);
  }
  for (const [giver, receiver] of PAIRS) {
    const sealed = await encrypt(receiver, key);
    sqlite
      .prepare(
        `INSERT INTO assignments (id, secret_santa_id, giver_person_id, receiver_enc, receiver_iv, created_at)
         VALUES (?, 's1', ?, ?, ?, '${NOW}')`,
      )
      .run(`a-${giver}`, giver, sealed.enc, sealed.iv);
  }
  const account = async (id: string) =>
    (await db.select().from(accounts).where(eq(accounts.id, id)))[0]!;
  return { db, sqlite, key, account };
};

/** Every news row, as plain text. */
const allNews = (sqlite: ReturnType<typeof testDb>['sqlite']) =>
  sqlite.prepare('SELECT * FROM news').all();

describe('writing news', () => {
  it('counts again one of the same kind at the same place the same day', async () => {
    const { db } = await setup();
    await addNews(
      db,
      newsFor(['az'], { kind: 'ticked', targetId: 'lz', partyId: null }),
      NOW,
    );
    await addNews(
      db,
      newsFor(['az'], { kind: 'ticked', targetId: 'lz', partyId: null }),
      LATER,
    );
    const rows = await db.select().from(news);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      count: 2,
      level: 'other',
      targetType: 'list',
    });
    expect(await countUnseen(db, 'az')).toBe(1);
  });

  it('is seen by opening the thing, and only that', async () => {
    const { db } = await setup();
    await tellParticipants(
      db,
      { secretSantaId: 's1', partyId: 'p1', kind: 'envelope' },
      NOW,
    );
    expect(await countUnseen(db, 'ah')).toBe(1);
    await markSeen(
      db,
      { accountId: 'ah', target: 'list', targetId: 's1' },
      NOW,
    );
    expect(await countUnseen(db, 'ah')).toBe(1);
    await markSeen(
      db,
      { accountId: 'ah', target: 'santa', targetId: 's1' },
      NOW,
    );
    expect(await countUnseen(db, 'ah')).toBe(0);
    // Everyone else still has theirs.
    expect(await countUnseen(db, 'ac')).toBe(1);
  });

  it('the envelope of a draw stays in the app: its email went (ticket 169)', async () => {
    const { db } = await setup();
    await tellParticipants(
      db,
      { secretSantaId: 's1', partyId: 'p1', kind: 'envelope', mailable: false },
      NOW,
    );
    const rows = await db
      .select({ mailable: news.mailable })
      .from(news)
      .where(eq(news.kind, 'envelope'));
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((row) => !row.mailable)).toBe(true);
  });

  it('reading « Quoi de neuf » marks nothing', async () => {
    const { db, key, account } = await setup();
    await tellParticipants(
      db,
      { secretSantaId: 's1', partyId: 'p1', kind: 'envelope' },
      NOW,
    );
    const page = await loadNewsPage(db, await account('ah'), key, NOW);
    expect(page.lines).toHaveLength(1);
    expect(page.lines[0]).toMatchObject({
      kind: 'envelope',
      seen: false,
      to: '/p/jeton-h1',
      event: { title: 'Famille Camille', emoji: '🎄', category: 'christmas' },
    });
    expect(await countUnseen(db, 'ah')).toBe(1);
  });

  it('forgets thirty days after it was seen, never before (ticket 142)', async () => {
    const { db } = await setup();
    const OLD = '2026-10-01T10:00:00.000Z';
    await tellTicked(db, { listId: 'lz', by: 'ah' }, OLD);
    // Not seen, fifty days later: still counted, still there.
    expect(await countUnseen(db, 'az')).toBe(1);
    await forgetNews(db, NOW);
    expect(await db.select().from(news)).toHaveLength(1);
    // Seen fifty days ago: forgotten.
    await markSeen(
      db,
      { accountId: 'az', target: 'list', targetId: 'lz' },
      OLD,
    );
    expect(await countUnseen(db, 'az')).toBe(0);
    await forgetNews(db, NOW);
    expect(await db.select().from(news)).toHaveLength(0);
  });

  it('tells those who hold a list of a tick, but who ticked', async () => {
    const { db } = await setup();
    await tellTicked(db, { listId: 'lz', by: 'ah' }, NOW);
    const rows = await db.select().from(news);
    expect(rows.map((row) => [row.accountId, row.kind, row.name])).toEqual([
      ['az', 'ticked', null],
    ]);
  });
});

describe('new ideas on a list', () => {
  it('tells the members, the one who drew its holder about their own Secret Santa, not its holder', async () => {
    const { db, key } = await setup();
    await tellNewIdeas(db, { listId: 'lz', by: 'az', dataKey: key }, NOW);
    const rows = await db.select().from(news);
    expect(
      rows
        .map((row) => [row.accountId, row.kind, row.targetId])
        .toSorted((a, b) => String(a[0]).localeCompare(String(b[0]))),
    ).toEqual([
      ['ac', 'new_ideas', 'lz'],
      // Hugo drew Zoé: told about his Secret Santa, and about her list as
      // any member, without her name (ticket 142).
      ['ah', 'new_ideas', 'lz'],
      ['ah', 'receiver_ideas', 's1'],
      ['ai', 'new_ideas', 'lz'],
    ]);
  });

  it('tells nobody of a draft', async () => {
    const { db, key } = await setup();
    await tellNewIdeas(db, { listId: 'ld', by: 'ai', dataKey: key }, NOW);
    expect(await db.select().from(news)).toHaveLength(0);
  });
});

describe('never a result of a draw, never who asks for ideas', () => {
  it('in the news', async () => {
    const { db, sqlite, key } = await setup();
    // Camille asks Hugo for ideas; Zoé, whom Hugo drew, writes some.
    await tellAsked(
      db,
      { participationId: 'p-h1', secretSantaId: 's1', partyId: 'p1' },
      NOW,
    );
    await tellNewIdeas(db, { listId: 'lz', by: 'az', dataKey: key }, NOW);
    const hugo = allNews(sqlite).filter((row) => row.account_id === 'ah');
    expect(hugo.map((row) => row.kind).toSorted()).toEqual([
      'hint_request',
      'new_ideas',
      'receiver_ideas',
    ]);
    for (const row of hugo) {
      // Every column but the row's own random id, which may hold « z1 » by chance.
      const { id: _id, ...columns } = row as Record<string, unknown>;
      const text = JSON.stringify(columns);
      expect(text).not.toContain('Camille');
      expect(text).not.toContain('Zoé');
      expect(text).not.toContain('c1');
      expect(text).not.toContain('z1');
    }
  });

  it('on the lines of the home', async () => {
    const { db, key, account } = await setup();
    await tellAsked(
      db,
      { participationId: 'p-h1', secretSantaId: 's1', partyId: 'p1' },
      NOW,
    );
    await tellNewIdeas(db, { listId: 'lz', by: 'az', dataKey: key }, NOW);
    const home = await loadHome(db, await account('ah'), key, TODAY, LATER);
    const famille = home.parties.find((party) => party.slug === 'famille')!;
    // The lines say that someone asks, and nothing of who.
    expect(famille.secretSantas[0]?.line).toEqual({
      parts: [{ key: 'lines.santa.asked' }],
      dot: true,
    });
    const santas = JSON.stringify(famille.secretSantas);
    expect(santas).not.toContain('Camille');
    expect(santas).not.toContain('Zoé');
    // Zoé's list says to Hugo what it says to Inès, who did not draw her.
    const ines = await loadHome(db, await account('ai'), key, TODAY, LATER);
    const line = (home_: typeof home) =>
      home_.parties
        .find((party) => party.slug === 'famille')!
        .lists.find((list) => list.id === 'lz')?.line;
    expect(line(home)).toEqual(line(ines));
  });

  it('opening my page shows what is next once the request is seen', async () => {
    const { db, key, account } = await setup();
    await tellAsked(
      db,
      { participationId: 'p-h1', secretSantaId: 's1', partyId: 'p1' },
      NOW,
    );
    await tellNewIdeas(db, { listId: 'lz', by: 'az', dataKey: key }, NOW);
    await markKindSeen(db, 'ah', 'hint_request', NOW);
    const home = await loadHome(db, await account('ah'), key, TODAY, LATER);
    expect(
      home.parties.find((party) => party.slug === 'famille')!.secretSantas[0]
        ?.line,
    ).toEqual({ parts: [{ key: 'lines.santa.receiverNews' }], dot: true });
  });
});

describe('a red dot always has its line in « Quoi de neuf » (ticket 142)', () => {
  const OLD = '2026-10-13T10:00:00.000Z';
  /** Hugo's dot on the Secret Santa or its game, his lines, his count. */
  const look = async (
    ctx: Awaited<ReturnType<typeof setup>>,
    on: 'santa' | 'game',
  ) => {
    const hugo = await ctx.account('ah');
    const home = await loadHome(ctx.db, hugo, ctx.key, TODAY, LATER);
    const santa = home.parties.find((party) => party.slug === 'famille')!
      .secretSantas[0]!;
    const page = await loadNewsPage(ctx.db, hugo, ctx.key, LATER);
    return {
      dot: on === 'santa' ? santa.line.dot : Boolean(santa.game?.line.dot),
      lines: page.lines.filter((line) => !line.seen).length,
      count: await countUnseen(ctx.db, 'ah'),
    };
  };

  it('an envelope not opened for forty days keeps its dot, its line, its count', async () => {
    const ctx = await setup();
    ctx.sqlite.exec(
      "UPDATE participations SET first_viewed_at = NULL WHERE id = 'p-h1'",
    );
    await tellParticipants(
      ctx.db,
      { secretSantaId: 's1', partyId: 'p1', kind: 'envelope' },
      OLD,
    );
    await forgetNews(ctx.db, LATER);
    expect(await look(ctx, 'santa')).toEqual({ dot: true, lines: 1, count: 1 });
    await markSeen(
      ctx.db,
      { accountId: 'ah', target: 'santa', targetId: 's1' },
      LATER,
    );
    expect(await look(ctx, 'santa')).toEqual({
      dot: false,
      lines: 0,
      count: 0,
    });
  });

  it('an envelope from before the news keeps its text, without a dot', async () => {
    const ctx = await setup();
    ctx.sqlite.exec(
      "UPDATE participations SET first_viewed_at = NULL WHERE id = 'p-h1'",
    );
    const state = await look(ctx, 'santa');
    expect(state).toEqual({ dot: false, lines: 0, count: 0 });
  });

  it('« À toi de jouer » has its news, seen by opening the game', async () => {
    const ctx = await setup();
    ctx.sqlite.exec(
      "UPDATE secret_santas SET guess_mode = 'santa', guess_ends_at = '2099-12-25T17:00:00.000Z' WHERE id = 's1'",
    );
    await tellGameOpen(ctx.db, { secretSantaId: 's1', partyId: 'p1' }, NOW);
    expect(await look(ctx, 'game')).toEqual({ dot: true, lines: 1, count: 1 });
    await markSeen(
      ctx.db,
      {
        accountId: 'ah',
        target: 'game',
        targetId: 's1',
        kinds: ['game_open'],
      },
      LATER,
    );
    expect(await look(ctx, 'game')).toEqual({ dot: false, lines: 0, count: 0 });
  });

  it('a game not on writes no news', async () => {
    const ctx = await setup();
    await tellGameOpen(ctx.db, { secretSantaId: 's1', partyId: 'p1' }, NOW);
    expect(await countUnseen(ctx.db, 'ah')).toBe(0);
  });
});

describe('« Quoi de neuf » as one list (ticket 178)', () => {
  it('has the news in the order they came, each with its event', async () => {
    const { db, key, account } = await setup();
    await addNews(
      db,
      newsFor(['ah'], { kind: 'envelope', targetId: 's1', partyId: 'p1' }),
      NOW,
    );
    await addNews(
      db,
      newsFor(['ah'], {
        kind: 'list_shared',
        targetId: 'lz',
        partyId: null,
        name: 'Zoé',
      }),
      LATER,
    );
    const page = await loadNewsPage(db, await account('ah'), key, LATER);
    expect(page.lines.map((line) => line.kind)).toEqual([
      'list_shared',
      'envelope',
    ]);
    expect(page.lines.map((line) => line.event.title)).toEqual([
      'Famille Camille',
      'Famille Camille',
    ]);
  });
});

describe('wiping news (ticket 178)', () => {
  const seed = async () => {
    const ctx = await setup();
    await addNews(
      ctx.db,
      newsFor(['ah'], { kind: 'envelope', targetId: 's1', partyId: 'p1' }),
      NOW,
    );
    await addNews(
      ctx.db,
      newsFor(['ah'], {
        kind: 'list_shared',
        targetId: 'lz',
        partyId: null,
        name: 'Zoé',
      }),
      LATER,
    );
    return ctx;
  };
  const lines = async (ctx: Awaited<ReturnType<typeof setup>>) =>
    (await loadNewsPage(ctx.db, await ctx.account('ah'), ctx.key, LATER)).lines;

  it('wipes one line: it counts as seen and goes', async () => {
    const ctx = await seed();
    const [first] = await lines(ctx);
    const done = await clearNews(ctx.db, 'ah', { ids: [first!.id] }, LATER);
    expect(done).toEqual({ ids: [first!.id], unseen: [first!.id] });
    expect(await lines(ctx)).toHaveLength(1);
    expect(await countUnseen(ctx.db, 'ah')).toBe(1);
  });

  it('wipes all of them, and what is wiped does not come back', async () => {
    const ctx = await seed();
    await clearNews(ctx.db, 'ah', { all: true }, LATER);
    expect(await lines(ctx)).toHaveLength(0);
    expect(await countUnseen(ctx.db, 'ah')).toBe(0);
    // The same thing happening again is a new line.
    await addNews(
      ctx.db,
      newsFor(['ah'], { kind: 'envelope', targetId: 's1', partyId: 'p1' }),
      LATER,
    );
    expect(await lines(ctx)).toHaveLength(1);
  });

  it('puts back exactly what was wiped, unseen ones unseen', async () => {
    const ctx = await seed();
    await markSeen(
      ctx.db,
      { accountId: 'ah', target: 'santa', targetId: 's1' },
      LATER,
    );
    const done = await clearNews(ctx.db, 'ah', { all: true }, LATER);
    expect(done.ids).toHaveLength(2);
    expect(done.unseen).toHaveLength(1);
    await unclearNews(ctx.db, 'ah', done);
    const back = await lines(ctx);
    expect(back.map((line) => [line.kind, line.seen])).toEqual([
      ['list_shared', false],
      ['envelope', true],
    ]);
  });

  it('never touches the news of someone else', async () => {
    const ctx = await seed();
    await addNews(
      ctx.db,
      newsFor(['ac'], { kind: 'envelope', targetId: 's1', partyId: 'p1' }),
      NOW,
    );
    const done = await clearNews(ctx.db, 'ac', { all: true }, LATER);
    expect(done.ids).toHaveLength(1);
    expect(await lines(ctx)).toHaveLength(2);
    const mine = await clearNews(ctx.db, 'ah', { ids: done.ids }, LATER);
    expect(mine.ids).toHaveLength(0);
  });
});

describe('a thing deleted leaves one line (ticket 178)', () => {
  it('replaces the news of a deleted list, for those who had one but who deleted it', async () => {
    const { db, key, account } = await setup();
    await addNews(
      db,
      newsFor(['ah', 'ac', 'ai'], {
        kind: 'list_shared',
        targetId: 'lz',
        partyId: null,
        name: 'Zoé',
      }),
      NOW,
    );
    await deleteList(db, 'lz', 'ac');
    const hugo = (await loadNewsPage(db, await account('ah'), key, LATER))
      .lines;
    expect(hugo).toHaveLength(1);
    expect(hugo[0]).toMatchObject({
      kind: 'list_deleted',
      to: null,
      seen: false,
      event: { title: 'Famille Camille', emoji: '🎄', category: null },
    });
    // Whoever deleted it has no line about it; whoever had none has none.
    expect(
      (await loadNewsPage(db, await account('ac'), key, LATER)).lines,
    ).toHaveLength(0);
    expect(
      (await loadNewsPage(db, await account('az'), key, LATER)).lines,
    ).toHaveLength(0);
  });

  it('presses for an event deleted while a Secret Santa of it was drawn', async () => {
    const { db, key, account } = await setup();
    await addNews(
      db,
      newsFor(['ah'], { kind: 'envelope', targetId: 's1', partyId: 'p1' }),
      NOW,
    );
    await replaceByGone(
      db,
      {
        kind: 'party_deleted_drawn',
        targetIds: ['p1', 's1'],
        partyId: 'p1',
        title: 'Famille Camille',
        emoji: '🎄',
        by: null,
      },
      LATER,
    );
    const rows = await db.select().from(news);
    expect(rows.map((row) => [row.kind, row.level, row.targetType])).toEqual([
      ['party_deleted_drawn', 'urgent', 'gone'],
    ]);
    const page = await loadNewsPage(db, await account('ah'), key, LATER);
    expect(page.lines[0]?.event.emoji).toBe('🎄');
  });

  it('does not tell someone who wiped their line', async () => {
    const { db } = await setup();
    await addNews(
      db,
      newsFor(['ah'], { kind: 'envelope', targetId: 's1', partyId: 'p1' }),
      NOW,
    );
    await clearNews(db, 'ah', { all: true }, NOW);
    await replaceByGone(
      db,
      {
        kind: 'santa_deleted',
        targetIds: ['s1'],
        title: 'Famille Camille',
        emoji: '🎄',
        by: null,
      },
      LATER,
    );
    expect(
      (await db.select().from(news)).filter(
        (row) => row.kind === 'santa_deleted',
      ),
    ).toHaveLength(0);
  });
});
