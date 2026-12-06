import { describe, expect, it } from 'vitest';
import { testDb } from './d1';
import { createIdea, peopleOfLists } from '#server/database/lists';
import { tellNewIdeas, tellTicked } from '#server/database/newsEvents';
import { deleteAccount, exportOfAccount } from '#server/database/personalData';

// « Une idée pour quelqu'un d'autre » on a real database (ticket 249): what
// the person is given of a suggestion, in every way the application gives
// her something: the list, the export of her data, the news. Never the
// idea before someone offers it, never the words of a surprise, never a
// first name she was not given.

const NOW = '2026-12-06T10:00:00.000Z';
const SECRET = 'Un cours de poterie pour deux';
const LINK = 'https://secret.example/poterie';

// Léo holds his own list, shared with Famille Léo: Lou, Marc, Nina and
// Hugo are members. Lou writes for Léo; Marc and Nina offer it.
const SETUP = `
INSERT INTO accounts (id, email, first_name, created_at) VALUES
  ('al', 'leo@x.fr', 'Léo', '${NOW}'),
  ('lou', 'lou@x.fr', 'Lou', '${NOW}'),
  ('marc', 'marc@x.fr', 'Marc', '${NOW}'),
  ('nina', 'nina@x.fr', 'Nina', '${NOW}'),
  ('hugo', 'hugo@x.fr', 'Hugo', '${NOW}');
INSERT INTO parties (id, slug, name, rules, created_by, created_at, category, usual_date, recurring) VALUES
  ('p1', 'famille', 'Famille Léo', '{}', 'al', '${NOW}', 'christmas', '12-25', 1);
INSERT INTO party_years (id, party_id, year, date, created_at) VALUES
  ('y1', 'p1', 2026, '2026-12-25', '${NOW}');
INSERT INTO persons (id, party_id, first_name, email, active, created_at) VALUES
  ('pl', 'p1', 'Léo', 'leo@x.fr', 1, '${NOW}'),
  ('pu', 'p1', 'Lou', 'lou@x.fr', 1, '${NOW}'),
  ('pm', 'p1', 'Marc', 'marc@x.fr', 1, '${NOW}'),
  ('pn', 'p1', 'Nina', 'nina@x.fr', 1, '${NOW}'),
  ('ph', 'p1', 'Hugo', 'hugo@x.fr', 1, '${NOW}');
INSERT INTO gift_lists (id, account_id, icon_emoji, icon_color, title, share_token, party_id, event_date, created_at, updated_at) VALUES
  ('l1', 'al', '🎄', 'pine', 'Noël 2026', 'tok1', 'p1', '2026-12-25', '${NOW}', '${NOW}');
INSERT INTO gift_list_holders (id, list_id, account_id, created_at) VALUES ('g1', 'l1', 'al', '${NOW}');
INSERT INTO gift_list_parties (id, list_id, party_id, visibility, created_at) VALUES
  ('k1', 'l1', 'p1', 'party', '${NOW}');
INSERT INTO family_members (id, account_id, first_name, avatar_emoji, avatar_color, is_self, placeholder, created_at) VALUES
  ('fl', 'al', 'Léo', '🚀', 'pine', 1, 0, '${NOW}');
INSERT INTO gift_list_people (id, list_id, member_id, position) VALUES ('leo', 'l1', 'fl', 0);
`;

type Choice = 'surprise' | 'gift' | 'gift_and_name';

const setup = async () => {
  const { db, sqlite } = testDb();
  sqlite.exec(SETUP);
  const ordinary = await createIdea(
    db,
    'l1',
    'leo',
    { text: 'Un vélo', url: null },
    null,
  );
  const suggestion = await createIdea(
    db,
    'l1',
    'leo',
    { text: SECRET, url: LINK },
    null,
    { by: 'lou', anonymous: false, ticked: false },
  );
  /** Someone offers the suggestion, with what they chose Léo sees. */
  const offer = (
    accountId: string,
    choice: Choice,
    anonymous = false,
    id = suggestion,
  ) =>
    sqlite
      .prepare(
        `INSERT INTO gift_claims (id, list_id, idea_id, account_id, mode, anonymous, created_at, what_they_see)
         VALUES (?, 'l1', ?, ?, 'group', ?, ?, ?)`,
      )
      .run(`c-${accountId}`, id, accountId, anonymous ? 1 : 0, NOW, choice);
  /** What the document of the list carries for Léo, as the API would. */
  const forLeo = async () => {
    const people = (await peopleOfLists(db, ['l1'], { accountId: 'al' })).get(
      'l1',
    );
    return JSON.stringify(people);
  };
  return { db, sqlite, ordinary, suggestion, offer, forLeo };
};

describe('what Léo reads of a suggestion', () => {
  it('nothing, as long as nobody offers it', async () => {
    const { db, forLeo, ordinary } = await setup();
    const read = await forLeo();
    expect(read).toContain('Un vélo');
    expect(read).not.toContain(SECRET);
    expect(read).not.toContain(LINK);
    expect(read).not.toContain('Lou');
    expect(read).not.toContain('"lou"');
    const mine = (await peopleOfLists(db, ['l1'], { accountId: 'al' })).get(
      'l1',
    )![0]!;
    expect(mine.ideas.map((idea) => idea.id)).toEqual([ordinary]);
  });

  it('is told it to others, and to nobody without a session', async () => {
    const { db, suggestion } = await setup();
    const hugo = (await peopleOfLists(db, ['l1'], { accountId: 'hugo' })).get(
      'l1',
    )![0]!;
    expect(hugo.ideas.map((idea) => idea.id)).toContain(suggestion);
    expect(hugo.ideas.find((idea) => idea.id === suggestion)?.text).toBe(
      SECRET,
    );
    const nobody = (await peopleOfLists(db, ['l1'], { accountId: null })).get(
      'l1',
    )![0]!;
    expect(nobody.ideas.map((idea) => idea.id)).not.toContain(suggestion);
  });

  it('a surprise says nothing of the idea, nor of who writes or offers it', async () => {
    const { offer, forLeo } = await setup();
    offer('marc', 'surprise');
    const read = await forLeo();
    expect(read).toContain('"kind":"surprise"');
    for (const secret of [SECRET, LINK, 'Lou', 'Marc', 'marc', 'lou']) {
      expect(read).not.toContain(secret);
    }
  });

  it('two surprises are counted, nobody is named', async () => {
    const { offer, forLeo } = await setup();
    offer('marc', 'surprise');
    offer('nina', 'surprise');
    const read = await forLeo();
    expect(read).toContain('"count":2');
    expect(read).not.toContain('Nina');
    expect(read).not.toContain('Marc');
  });

  it('the gift shows its words, still without a name', async () => {
    const { offer, forLeo } = await setup();
    offer('marc', 'gift');
    const read = await forLeo();
    expect(read).toContain(SECRET);
    expect(read).toContain('"kind":"gift"');
    for (const name of ['Lou', 'Marc']) expect(read).not.toContain(name);
  });

  it('the gift and the name gives the name of who offers it, not of who wrote it', async () => {
    const { offer, forLeo } = await setup();
    offer('marc', 'gift_and_name');
    const read = await forLeo();
    expect(read).toContain('"names":["Marc"]');
    expect(read).not.toContain('Lou');
  });

  it('the most discreet choice wins, and an anonymous offerer gives no name', async () => {
    const { offer, forLeo } = await setup();
    offer('marc', 'gift_and_name');
    offer('nina', 'gift_and_name', true);
    const read = await forLeo();
    expect(read).toContain('"kind":"gift"');
    expect(read).not.toContain('Marc');
    expect(read).not.toContain('Nina');
  });

  it('a first name written by those who hold the list stays out of what he reads', async () => {
    const { sqlite, suggestion, forLeo } = await setup();
    sqlite.exec(
      `INSERT INTO gift_list_givers (id, list_id, name, added_by, created_at) VALUES ('w1', 'l1', 'Tonton', 'al', '${NOW}')`,
    );
    sqlite
      .prepare(
        `INSERT INTO gift_giver_claims (id, list_id, idea_id, giver_id, mode, noted_by, created_at, what_they_see)
         VALUES ('gc1', 'l1', ?, 'w1', 'alone', 'al', ?, 'surprise')`,
      )
      .run(suggestion, NOW);
    const read = await forLeo();
    expect(read).not.toContain('Tonton');
    expect(read).not.toContain(SECRET);
    expect(read).toContain('"kind":"surprise"');
  });
});

describe('the export of Léo’s data', () => {
  it('has no suggestion before it is offered, and a surprise without its words after', async () => {
    const { db, offer } = await setup();
    const before = JSON.stringify(await exportOfAccount(db, 'al'));
    expect(before).toContain('Un vélo');
    for (const secret of [SECRET, LINK, 'Lou']) {
      expect(before).not.toContain(secret);
    }
    offer('marc', 'surprise');
    const after = JSON.stringify(await exportOfAccount(db, 'al'));
    for (const secret of [SECRET, LINK, 'Lou', 'Marc']) {
      expect(after).not.toContain(secret);
    }
  });

  it('gives Lou what he wrote, and nothing he did not', async () => {
    const { db } = await setup();
    const lou = JSON.stringify(await exportOfAccount(db, 'lou'));
    expect(lou).toContain(SECRET);
    expect(lou).not.toContain('Un vélo');
  });
});

describe('the news', () => {
  const key = () =>
    crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, [
      'encrypt',
      'decrypt',
    ]);
  const newsOf = (sqlite: Awaited<ReturnType<typeof setup>>['sqlite']) => {
    const rows = sqlite
      .prepare('SELECT account_id, kind FROM news ORDER BY account_id')
      .all() as { account_id: string; kind: string }[];
    return (accountId: string) =>
      rows.filter((row) => row.account_id === accountId).map((row) => row.kind);
  };

  it('a new suggestion tells the members but never Léo', async () => {
    const { db, sqlite } = await setup();
    await tellNewIdeas(
      db,
      {
        listId: 'l1',
        listPersonId: 'leo',
        by: 'lou',
        dataKey: await key(),
        hideFrom: 'al',
      },
      NOW,
    );
    const of = newsOf(sqlite);
    expect(of('al')).toEqual([]);
    expect(of('hugo')).toEqual(['new_ideas']);
  });

  it('an idea of the list still tells the members, Léo’s holders aside', async () => {
    const { db, sqlite } = await setup();
    await tellNewIdeas(
      db,
      { listId: 'l1', listPersonId: 'leo', by: 'lou', dataKey: await key() },
      NOW,
    );
    expect(newsOf(sqlite)('hugo')).toEqual(['new_ideas']);
  });

  it('a suggestion offered does not tell Léo, who holds his own list', async () => {
    const { db, sqlite } = await setup();
    await tellTicked(db, { listId: 'l1', by: 'marc', hideFrom: 'al' }, NOW);
    expect(newsOf(sqlite)('al')).toEqual([]);
    // The same tick on an idea of the list tells the one who holds it.
    await tellTicked(db, { listId: 'l1', by: 'marc' }, NOW);
    expect(newsOf(sqlite)('al')).toEqual(['ticked']);
  });
});

describe('an account deleted', () => {
  it('takes the suggestions nobody else offers, and keeps the others from « quelqu’un »', async () => {
    const { db, sqlite, suggestion, offer } = await setup();
    const alone = await createIdea(
      db,
      'l1',
      'leo',
      { text: 'Un jeu de cartes', url: null },
      null,
      { by: 'lou', anonymous: false, ticked: true },
    );
    offer('marc', 'gift_and_name');
    await deleteAccount(db, { id: 'lou', email: 'lou@x.fr' });
    const ids = (
      sqlite.prepare('SELECT id FROM gift_list_ideas').all() as { id: string }[]
    ).map((row) => row.id);
    expect(ids).toContain(suggestion);
    expect(ids).not.toContain(alone);
    const read = JSON.stringify(
      (await peopleOfLists(db, ['l1'], { accountId: 'hugo' })).get('l1'),
    );
    expect(read).not.toContain('Lou');
    expect(
      sqlite
        .prepare('SELECT suggested_by FROM gift_list_ideas WHERE id = ?')
        .get(suggestion),
    ).toEqual({ suggested_by: 'gone' });
  });
});
