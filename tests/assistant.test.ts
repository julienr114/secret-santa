import { describe, expect, it, vi } from 'vitest';
import { testDb } from './d1';
import { answer, callTool } from '#server/assistant/mcp';
import { TOOL_NAMES, TOOLS, DAILY } from '#server/utils/assistant';
import { setSwitch } from '#server/database/switches';
import {
  findAssistantByToken,
  createAssistant,
  revokeAssistant,
} from '#server/database/assistants';
import { accounts, assistants } from '#server/database/schema';
import { deleteAccount, exportOfAccount } from '#server/database/personalData';
import { eq } from 'drizzle-orm';
import * as email from '#server/http/email';

// The error of the application's own functions, as Nitro makes it, and a
// spy on the sending of emails: nothing an AI does may send one (ticket 184).
vi.stubGlobal(
  'createError',
  (error: { statusCode: number; statusMessage: string }) =>
    Object.assign(new Error(error.statusMessage), error),
);
vi.mock('#server/http/email', async (original) => {
  const real = await original<typeof import('#server/http/email')>();
  return { ...real, sendEmails: vi.fn(real.sendEmails) };
});

// The assistant on a real database (ticket 133): what each tool does and
// refuses, and the rule that comes before all: no reply says or betrays
// who gives to whom, not even for my own draw.

const NOW = '2026-11-26T08:00:00.000Z';
const SETUP = `
INSERT INTO accounts (id, email, first_name, created_at) VALUES
  ('a', 'a@x.fr', 'Camille', '${NOW}'),
  ('b', 'b@x.fr', 'Basile', '${NOW}'),
  ('c', 'c@x.fr', 'Corinne', '${NOW}');
INSERT INTO family_members (id, account_id, first_name, avatar_emoji, avatar_color, is_self, created_at) VALUES
  ('fa', 'a', 'Camille', '🐧', 'sky', 1, '${NOW}'),
  ('fleo', 'a', 'Léo', '🚀', 'sky', 0, '${NOW}'),
  ('fb', 'b', 'Basile', '🦊', 'sky', 1, '${NOW}'),
  ('fz', 'c', 'Zoé', '🦄', 'sky', 0, '${NOW}');
INSERT INTO parties (id, slug, name, rules, created_by, created_at, category) VALUES
  ('p1', 'famille', 'Famille', '{}', 'c', '${NOW}', 'christmas');
INSERT INTO party_organisers (party_id, account_id, created_at) VALUES ('p1', 'c', '${NOW}');
INSERT INTO persons (id, party_id, first_name, email, language, active, created_at) VALUES
  ('pa', 'p1', 'Camille', 'a@x.fr', 'fr', 1, '${NOW}'),
  ('pb', 'p1', 'Basile', 'b@x.fr', 'fr', 1, '${NOW}'),
  ('pc', 'p1', 'Corinne', 'c@x.fr', 'fr', 1, '${NOW}');
INSERT INTO party_years (id, party_id, year, date, created_at) VALUES ('y1', 'p1', 2026, '2026-12-25', '${NOW}');
INSERT INTO secret_santas (id, party_id, year_id, label, status, rules, drawn_at, created_at) VALUES
  ('s1', 'p1', 'y1', 'Noël 2026', 'drawn', '{"budget":"20 €"}', '${NOW}', '${NOW}');
INSERT INTO participations (id, secret_santa_id, person_id, token_hash, token_enc, token_iv, view_count) VALUES
  ('q1', 's1', 'pa', 'h1', 'e', 'i', 1),
  ('q2', 's1', 'pb', 'h2', 'e', 'i', 0),
  ('q3', 's1', 'pc', 'h3', 'e', 'i', 1);
-- Camille drew Basile: the receiver is kept encrypted.
INSERT INTO assignments (id, secret_santa_id, giver_person_id, receiver_enc, receiver_iv, created_at) VALUES
  ('r1', 's1', 'pa', 'enc-pb', 'iv', '${NOW}');
-- A list of Camille's: Léo, and her own part.
INSERT INTO gift_lists (id, account_id, icon_emoji, icon_color, title, created_at, updated_at) VALUES
  ('la', 'a', '❄️', 'night', 'Noël de Camille', '${NOW}', '${NOW}'),
  ('lc', 'c', '🎄', 'pine', 'Noël de Corinne', '${NOW}', '${NOW}'),
  ('lb', 'b', '🎁', 'brick', 'Liste secrète de Basile', '${NOW}', '${NOW}');
INSERT INTO gift_list_holders (id, list_id, account_id, level, created_at) VALUES
  ('h1', 'la', 'a', 'manage', '${NOW}'),
  ('h2', 'lc', 'c', 'manage', '${NOW}'),
  ('h3', 'lb', 'b', 'manage', '${NOW}');
INSERT INTO gift_list_people (id, list_id, member_id, position) VALUES
  ('lpl', 'la', 'fleo', 0),
  ('lps', 'la', 'fa', 1),
  ('lpz', 'lc', 'fz', 0),
  ('lpb', 'lb', 'fb', 0);
INSERT INTO gift_list_ideas (id, list_id, list_person_id, text, position, created_at) VALUES
  ('ivelo', 'la', 'lpl', 'Un vélo 16 pouces', 0, '${NOW}'),
  ('ilivre', 'la', 'lps', 'Un livre de cuisine', 0, '${NOW}'),
  ('iecharpe', 'lc', 'lpz', 'Une écharpe', 0, '${NOW}'),
  ('ibonnet', 'lc', 'lpz', 'Un bonnet', 1, '${NOW}'),
  ('icasque', 'lb', 'lpb', 'Un casque audio', 0, '${NOW}');
-- Corinne's list is open to the members of the event; Basile's is a draft
-- (the one who drew a holder sees a list as a member, once it is published,
-- ticket 201).
INSERT INTO gift_list_parties (id, list_id, party_id, created_at) VALUES
  ('gp1', 'lc', 'p1', '${NOW}');
UPDATE gift_lists SET shared_at = '${NOW}', share_token = 'tokc' WHERE id = 'lc';
INSERT INTO gift_claims (id, list_id, idea_id, account_id, mode, anonymous, closed, created_at) VALUES
  ('k1', 'la', 'ivelo', 'c', 'alone', 0, 0, '${NOW}'),
  ('k2', 'lc', 'ibonnet', 'b', 'alone', 0, 0, '${NOW}'),
  ('k3', 'lb', 'icasque', 'a', 'alone', 0, 0, '${NOW}');
`;

const setup = async (
  grant: { canWrite: boolean; canClaim: boolean; canOrganize?: boolean } = {
    canWrite: true,
    canClaim: true,
  },
) => {
  const { db, sqlite } = testDb();
  sqlite.exec(SETUP);
  const dataKey = await crypto.subtle.generateKey(
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt'],
  );
  const assistantId = await createAssistant(
    db,
    { accountId: 'a', name: 'Mon assistant', tokenHash: 'th', ...grant },
    NOW,
  );
  const found = (await findAssistantByToken(db, 'th'))!;
  const base = {
    db,
    account: found.account,
    assistant: found.assistant,
    dataKey,
  };
  const call = async (
    name: (typeof TOOL_NAMES)[number],
    args: unknown = {},
  ) => {
    const reply = await callTool(base, name, args, NOW);
    return {
      reply,
      data: reply.isError
        ? (JSON.parse(reply.content[0]!.text) as {
            error: string;
            reason?: string;
          })
        : // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (reply.structuredContent as Record<string, any>),
    };
  };
  return { db, sqlite, base, call, assistantId };
};

describe('reading', () => {
  it('says who the account is and what it was given', async () => {
    const { call } = await setup({ canWrite: false, canClaim: true });
    const { data } = await call('whoami');
    expect(data).toEqual({
      firstName: 'Camille',
      language: 'fr',
      permissions: ['read', 'claim'],
    });
  });

  it('lists my lists, the lists of my events, my events and my people', async () => {
    const { call } = await setup();
    const mine = (await call('list_my_lists')).data.lists;
    expect(mine.map((l: { id: string }) => l.id)).toEqual(['la']);
    expect(
      mine[0].people.map((p: { firstName: string }) => p.firstName),
    ).toEqual(['Léo', 'Camille']);
    const shared = (await call('list_lists_shared_with_me')).data.lists;
    expect(shared).toEqual([
      {
        id: 'lc',
        title: 'Noël de Corinne',
        event: { id: 'p1', name: 'Famille' },
        heldBy: 'Corinne',
      },
    ]);
    const events = (await call('list_my_events')).data.events;
    expect(events[0]).toMatchObject({
      name: 'Famille',
      organises: false,
      members: ['Basile', 'Camille', 'Corinne'],
      secretSantas: [
        { name: 'Noël 2026', year: 2026, budget: '20 €', drawn: true },
      ],
    });
    // Not the organiser: no count of who opened.
    expect(events[0].secretSantas[0]).not.toHaveProperty('participants');
    const people = (await call('list_my_people')).data.people;
    expect(people.map((p: { firstName: string }) => p.firstName)).toEqual([
      'Camille',
      'Léo',
    ]);
  });

  it('reads a list in full: states without names, none on my own part', async () => {
    const { call } = await setup();
    const doc = (await call('get_list', { listId: 'la' })).data;
    const leo = doc.people.find(
      (p: { firstName: string }) => p.firstName === 'Léo',
    );
    expect(leo.lines).toEqual([
      expect.objectContaining({ id: 'ivelo', kind: 'idea', state: 'taken' }),
    ]);
    const me = doc.people.find((p: { mine: boolean }) => p.mine);
    expect(me.lines[0].state).toBeNull();
    const other = (await call('get_list', { listId: 'lc' })).data;
    const states = Object.fromEntries(
      other.people[0].lines.map((l: { id: string; state: string }) => [
        l.id,
        l.state,
      ]),
    );
    expect(states).toEqual({ iecharpe: 'free', ibonnet: 'taken' });
  });
});

describe('what no reply says: who gives to whom', () => {
  it('never opens the list of the one I drew, nor lists, counts or ticks it', async () => {
    const { call } = await setup();
    const refused = await call('get_list', { listId: 'lb' });
    const unknown = await call('get_list', { listId: 'nothing' });
    // The same answer as for a list that does not exist.
    expect(refused.data).toEqual({ error: 'not_found' });
    expect(refused.data).toEqual(unknown.data);
    const shared = (await call('list_lists_shared_with_me')).data.lists;
    expect(shared.map((l: { id: string }) => l.id)).not.toContain('lb');
    // My tick on his list is not among my ticks.
    const claims = (await call('list_my_claims')).data.claims;
    expect(claims).toEqual([]);
    // I cannot tick or untick on it either, and the answer is the same.
    expect((await call('claim_idea', { ideaId: 'icasque' })).data).toEqual({
      error: 'not_found',
    });
    expect((await call('unclaim_idea', { ideaId: 'icasque' })).data).toEqual({
      error: 'not_found',
    });
  });

  it('keeps every reply of every tool free of the draw', async () => {
    const { call, sqlite } = await setup();
    const replies = (
      await Promise.all([
        call('whoami'),
        call('list_my_lists'),
        call('list_lists_shared_with_me'),
        call('get_list', { listId: 'la' }),
        call('get_list', { listId: 'lc' }),
        call('get_list', { listId: 'lb' }),
        call('list_my_people'),
        call('list_my_events'),
        call('list_my_claims'),
      ])
    ).map((r) => r.reply.content[0]!.text);
    const text = replies.join('\n');
    // What the draw would tell: the receiver, his list, his idea, my tick
    // on it, and any word of an assignment.
    for (const betrayal of [
      'Liste secrète de Basile',
      'Un casque audio',
      'icasque',
      'enc-pb',
      'assign',
      'receiver',
      'drew',
      'giver',
    ]) {
      expect(text).not.toContain(betrayal);
    }
    // Nobody who ticked is named, nor an address.
    for (const name of ['Corinne,', '"by"', 'x.fr']) {
      expect(text).not.toContain(name);
    }
    // And the draw itself stayed untouched.
    expect(
      sqlite.prepare('SELECT receiver_enc FROM assignments').all(),
    ).toEqual([{ receiver_enc: 'enc-pb' }]);
  });
});

describe('writing', () => {
  it('adds an idea to a list I hold, and it shows in the list', async () => {
    const { call } = await setup();
    const added = await call('add_line', {
      listId: 'la',
      personId: 'lpl',
      text: 'Une trottinette',
    });
    expect(added.data.id).toBeTruthy();
    const doc = (await call('get_list', { listId: 'la' })).data;
    const leo = doc.people.find(
      (p: { firstName: string }) => p.firstName === 'Léo',
    );
    expect(leo.lines.map((l: { text: string }) => l.text)).toEqual([
      'Un vélo 16 pouces',
      'Une trottinette',
    ]);
  });

  it('sets the stars of an idea, adding it and changing it, and shows them', async () => {
    const { call } = await setup();
    const added = await call('add_line', {
      listId: 'la',
      personId: 'lpl',
      text: 'Une trottinette',
      stars: 3,
    });
    const starsOf = async (id: string) => {
      const doc = (await call('get_list', { listId: 'la' })).data;
      const leo = doc.people.find(
        (p: { firstName: string }) => p.firstName === 'Léo',
      );
      return leo.lines.find((l: { id: string }) => l.id === id).stars;
    };
    expect(await starsOf(added.data.id)).toBe(3);
    await call('update_line', {
      listId: 'la',
      lineId: added.data.id,
      stars: 1,
    });
    expect(await starsOf(added.data.id)).toBe(1);
    // Stars alone are a change; four stars are not allowed.
    expect(
      (
        await call('update_line', {
          listId: 'la',
          lineId: added.data.id,
          stars: 4,
        })
      ).data.error,
    ).toBeDefined();
  });

  it('adds a title, changes a line, removes a free one, refuses a ticked one', async () => {
    const { call } = await setup();
    const title = await call('add_line', {
      listId: 'la',
      personId: 'lpl',
      kind: 'title',
      text: 'Pour le jardin',
    });
    const doc = (await call('get_list', { listId: 'la' })).data;
    const leo = doc.people.find(
      (p: { firstName: string }) => p.firstName === 'Léo',
    );
    expect(
      leo.lines.find((l: { id: string }) => l.id === title.data.id),
    ).toMatchObject({
      kind: 'title',
      state: null,
    });
    const changed = await call('update_line', {
      listId: 'la',
      lineId: 'ilivre',
      text: 'Un livre de pâtisserie',
    });
    expect(changed.data).toEqual({ ok: true });
    expect(
      (await call('remove_line', { listId: 'la', lineId: title.data.id })).data,
    ).toEqual({
      ok: true,
    });
    // Someone gives the bike: the application asks first, the assistant cannot.
    const refused = await call('remove_line', {
      listId: 'la',
      lineId: 'ivelo',
    });
    expect(refused.data.error).toBe('refused');
    expect(refused.data.reason).not.toMatch(/Corinne/);
  });

  it('writes only on a list I hold', async () => {
    const { call } = await setup();
    expect(
      (
        await call('add_line', {
          listId: 'lc',
          personId: 'lpz',
          text: 'Un truc',
        })
      ).data,
    ).toEqual({ error: 'not_found' });
    expect(
      (
        await call('update_line', {
          listId: 'lc',
          lineId: 'iecharpe',
          text: 'x',
        })
      ).data,
    ).toEqual({ error: 'not_found' });
  });

  it('changes the profile of mine, nothing else', async () => {
    const { call, sqlite } = await setup();
    const done = await call('update_profile', {
      personId: 'fleo',
      lately: 'Les dinosaures',
      shoeSize: '30',
    });
    expect(done.data).toEqual({ ok: true });
    expect(
      sqlite
        .prepare(
          "SELECT first_name, shoe_size, texts FROM family_members WHERE id = 'fleo'",
        )
        .get(),
    ).toMatchObject({ first_name: 'Léo', shoe_size: '30' });
    // Not a person of someone else.
    expect(
      (await call('update_profile', { personId: 'fz', lately: 'x' })).data,
    ).toEqual({ error: 'not_found' });
  });
});

describe('ticking', () => {
  it('ticks a free idea in my name, and unticks it', async () => {
    const { call } = await setup();
    expect((await call('claim_idea', { ideaId: 'iecharpe' })).data).toEqual({
      ok: true,
    });
    const claims = (await call('list_my_claims')).data.claims;
    expect(claims).toEqual([
      expect.objectContaining({ ideaId: 'iecharpe', person: 'Zoé' }),
    ]);
    const state = (
      await call('get_list', { listId: 'lc' })
    ).data.people[0].lines.find(
      (l: { id: string }) => l.id === 'iecharpe',
    ).state;
    expect(state).toBe('mine');
    expect((await call('unclaim_idea', { ideaId: 'iecharpe' })).data).toEqual({
      ok: true,
    });
  });

  it("refuses a taken idea, my own part, and someone else's tick", async () => {
    const { call } = await setup();
    expect((await call('claim_idea', { ideaId: 'ibonnet' })).data.error).toBe(
      'refused',
    );
    expect((await call('claim_idea', { ideaId: 'ilivre' })).data.error).toBe(
      'refused',
    );
    expect((await call('unclaim_idea', { ideaId: 'ibonnet' })).data.error).toBe(
      'refused',
    );
  });

  it('stops after ten ticks in a day, with `limit`', async () => {
    const { call, sqlite, assistantId } = await setup();
    const stmt = sqlite.prepare(
      `INSERT INTO assistant_calls (id, assistant_id, account_id, tool, kind, code, what, at) VALUES (?, ?, 'a', 'claim_idea', 'claim', 'ok', '{}', ?)`,
    );
    Array.from({ length: DAILY.claim }, (_, i) =>
      stmt.run(`c${i}`, assistantId, NOW),
    );
    expect((await call('claim_idea', { ideaId: 'iecharpe' })).data).toEqual({
      error: 'limit',
    });
  });
});

describe('the permissions, the switch and the token', () => {
  it('answers not_allowed, doing nothing, without the permission', async () => {
    const { call, sqlite } = await setup({ canWrite: false, canClaim: false });
    expect(
      (await call('add_line', { listId: 'la', personId: 'lpl', text: 'x' }))
        .data,
    ).toEqual({ error: 'not_allowed' });
    expect((await call('claim_idea', { ideaId: 'iecharpe' })).data).toEqual({
      error: 'not_allowed',
    });
    expect(
      sqlite.prepare('SELECT count(*) AS n FROM gift_list_ideas').get(),
    ).toEqual({ n: 5 });
  });

  it('answers paused to every tool once the assistants are suspended', async () => {
    const { call, db } = await setup();
    await setSwitch(db, 'assistants', true);
    for (const name of ['whoami', 'get_list', 'claim_idea'] as const) {
      expect((await call(name, { listId: 'la', ideaId: 'x' })).data).toEqual({
        error: 'paused',
      });
    }
  });

  it('stops working at once when unplugged', async () => {
    const { db, assistantId } = await setup();
    expect(await findAssistantByToken(db, 'th')).not.toBeNull();
    expect(await revokeAssistant(db, 'a', assistantId, NOW)).toBe(true);
    expect(await findAssistantByToken(db, 'th')).toBeNull();
    const [row] = await db
      .select()
      .from(assistants)
      .where(eq(assistants.id, assistantId));
    expect(row?.revokedAt).toBe(NOW);
  });

  it('notes each call, with its sentence', async () => {
    const { call, sqlite } = await setup();
    await call('add_line', {
      listId: 'la',
      personId: 'lpl',
      text: 'Une trottinette',
    });
    await call('get_list', { listId: 'la' });
    const rows = sqlite
      .prepare(
        'SELECT tool, kind, code, what FROM assistant_calls ORDER BY rowid',
      )
      .all() as { tool: string; kind: string; code: string; what: string }[];
    expect(rows.map((r) => [r.tool, r.kind, r.code])).toEqual([
      ['add_line', 'write', 'ok'],
      ['get_list', 'read', 'ok'],
    ]);
    expect(JSON.parse(rows[0]!.what)).toEqual({
      key: 'added',
      idea: 'Une trottinette',
      list: 'Noël de Camille',
    });
  });
});

describe('my data', () => {
  it('lists the assistants in the file, without a token, and unplugs them with the account', async () => {
    const { call, db } = await setup();
    await call('get_list', { listId: 'la' });
    const data = await exportOfAccount(db, 'a');
    expect(data?.myAssistants).toEqual([
      expect.objectContaining({ name: 'Mon assistant', canWrite: true }),
    ]);
    expect(data?.whatMyAssistantsDid).toHaveLength(1);
    expect(JSON.stringify(data)).not.toContain('"th"');
    const [account] = await db
      .select()
      .from(accounts)
      .where(eq(accounts.id, 'a'));
    await deleteAccount(db, account!);
    expect(await db.select().from(assistants)).toEqual([]);
  });
});

describe('the protocol', () => {
  it('answers initialize, ping, tools/list (only what is permitted) and tools/call', async () => {
    const { base } = await setup({ canWrite: false, canClaim: false });
    const init = await answer(
      base,
      {
        jsonrpc: '2.0',
        id: 1,
        method: 'initialize',
        params: { protocolVersion: '2025-03-26' },
      },
      NOW,
    );
    expect(init).toMatchObject({
      id: 1,
      result: { protocolVersion: '2025-03-26' },
    });
    expect(
      await answer(base, { jsonrpc: '2.0', id: 2, method: 'ping' }, NOW),
    ).toMatchObject({
      result: {},
    });
    const listed = (await answer(
      base,
      { jsonrpc: '2.0', id: 3, method: 'tools/list' },
      NOW,
    )) as {
      result: { tools: { name: string }[] };
    };
    expect(listed.result.tools.map((t) => t.name).toSorted()).toEqual(
      TOOL_NAMES.filter((n) => TOOLS[n] === 'read').toSorted(),
    );
    const called = (await answer(
      base,
      {
        jsonrpc: '2.0',
        id: 4,
        method: 'tools/call',
        params: { name: 'whoami', arguments: {} },
      },
      NOW,
    )) as { result: { structuredContent: { firstName: string } } };
    expect(called.result.structuredContent.firstName).toBe('Camille');
    // A notification gets no reply; an unknown tool or method an error.
    expect(
      await answer(
        base,
        { jsonrpc: '2.0', method: 'notifications/initialized' },
        NOW,
      ),
    ).toBeNull();
    expect(
      await answer(
        base,
        {
          jsonrpc: '2.0',
          id: 5,
          method: 'tools/call',
          params: { name: 'delete_everything' },
        },
        NOW,
      ),
    ).toMatchObject({ error: { code: -32602 } });
    expect(
      await answer(base, { jsonrpc: '2.0', id: 6, method: 'nope' }, NOW),
    ).toMatchObject({
      error: { code: -32601 },
    });
  });
});

describe('« Organiser »: the AI prepares, the account launches (ticket 184)', () => {
  const ALL = { canWrite: true, canClaim: true, canOrganize: true };
  const tomorrowYear = '2027';

  /** An event and a Secret Santa in it, made by the tools. */
  const prepared = async () => {
    const world = await setup(ALL);
    const event = await world.call('create_event', {
      name: 'Chez Mamie',
      category: 'christmas',
      date: `${tomorrowYear}-12-25`,
    });
    const santa = await world.call('create_secret_santa', {
      eventId: event.data.eventId,
      budget: '30 €',
    });
    return { ...world, event: event.data, santa: santa.data };
  };

  it('makes the event itself when a Secret Santa is asked without one', async () => {
    const { call, sqlite } = await setup(ALL);
    expect(
      (await call('create_secret_santa', { budget: '30 €' })).data,
    ).toMatchObject({ error: 'refused' });
    const santa = await call('create_secret_santa', {
      date: `${tomorrowYear}-12-25`,
      budget: '30 €',
    });
    expect(santa.data).toMatchObject({ name: 'Noël 2027', participants: 1 });
    expect(
      sqlite
        .prepare("SELECT count(*) AS n FROM parties WHERE name = 'Noël 2027'")
        .get(),
    ).toEqual({ n: 1 });
  });

  it('is not allowed without its permission, and writes nothing', async () => {
    const { call, sqlite } = await setup();
    expect(
      (
        await call('create_event', {
          name: 'Chez Mamie',
          category: 'christmas',
          date: '2027-12-25',
        })
      ).data,
    ).toEqual({ error: 'not_allowed' });
    expect(
      sqlite
        .prepare("SELECT count(*) AS n FROM parties WHERE slug = 'chez-mamie'")
        .get(),
    ).toEqual({ n: 0 });
  });

  it('says it was given « organize » in whoami', async () => {
    const { call } = await setup(ALL);
    expect((await call('whoami')).data.permissions).toEqual([
      'read',
      'write',
      'claim',
      'organize',
    ]);
  });

  it('prepares an event and a Secret Santa with the starting values of the form', async () => {
    const { santa, event, sqlite } = await prepared();
    expect(event.name).toBe('Chez Mamie');
    expect(santa).toMatchObject({
      name: 'Noël 2027',
      year: 2027,
      date: '2027-12-25',
      participants: 1,
    });
    const row = sqlite
      .prepare(
        'SELECT status, drawn_at AS drawnAt, guess_mode AS guessMode, rules FROM secret_santas WHERE id = ?',
      )
      .get(santa.secretSantaId) as {
      status: string;
      drawnAt: string | null;
      guessMode: string;
      rules: string;
    };
    expect(row.status).toBe('preparing');
    expect(row.drawnAt).toBeNull();
    // The game needs four participants (ticket 226): off for one.
    expect(row.guessMode).toBe('none');
    expect(JSON.parse(row.rules)).toMatchObject({ budget: '30 €' });
  });

  it('adds members and new people, and takes one out, before the draw', async () => {
    const { call, santa, event } = await prepared();
    const me = (await call('list_my_events')).data.events.find(
      (one: { id: string }) => one.id === event.eventId,
    );
    expect(me.people).toHaveLength(1);
    const added = await call('add_participants', {
      secretSantaId: santa.secretSantaId,
      people: [
        { firstName: 'Léa', email: 'lea-secrete@x.fr' },
        { firstName: 'Hugo' },
      ],
    });
    expect(added.data.participants).toBe(3);
    // An address given by the AI never comes back to it.
    expect(JSON.stringify(added.reply)).not.toContain('lea-secrete');
    const after = (await call('list_my_events')).data.events.find(
      (one: { id: string }) => one.id === event.eventId,
    );
    expect(JSON.stringify(after)).not.toContain('lea-secrete');
    expect(
      after.secretSantas[0].takingPart
        .map((p: { firstName: string }) => p.firstName)
        .toSorted(),
    ).toEqual(['Camille', 'Hugo', 'Léa']);
    const hugo = after.secretSantas[0].takingPart.find(
      (p: { firstName: string }) => p.firstName === 'Hugo',
    );
    const removed = await call('remove_participant', {
      secretSantaId: santa.secretSantaId,
      memberId: hugo.id,
    });
    expect(removed.data).toEqual({ ok: true });
    const last = (await call('list_my_events')).data.events.find(
      (one: { id: string }) => one.id === event.eventId,
    );
    expect(last.secretSantas[0].participants).toBe(2);
    // He stays a member of the event.
    expect(last.members).toContain('Hugo');
  });

  it('changes the settings of a Secret Santa not drawn yet', async () => {
    const { call, santa, sqlite } = await prepared();
    // Four participants: the game may be chosen (ticket 226).
    await call('add_participants', {
      secretSantaId: santa.secretSantaId,
      people: [
        { firstName: 'Léa' },
        { firstName: 'Hugo' },
        { firstName: 'Zoé' },
      ],
    });
    expect(
      (
        await call('update_secret_santa', {
          secretSantaId: santa.secretSantaId,
          budget: '20 €',
          name: 'Noël chez Mamie',
          avoidSame: false,
          guessWho: 'none',
        })
      ).data,
    ).toEqual({ ok: true });
    const row = sqlite
      .prepare(
        'SELECT label, guess_mode AS guessMode, rules FROM secret_santas WHERE id = ?',
      )
      .get(santa.secretSantaId) as {
      label: string;
      guessMode: string;
      rules: string;
    };
    expect(row.label).toBe('Noël chez Mamie');
    expect(row.guessMode).toBe('none');
    expect(JSON.parse(row.rules)).toMatchObject({
      budget: '20 €',
      excludePreviousYears: 0,
    });
    // A new day, and the game on again: its end follows the day of the party.
    await call('update_secret_santa', {
      secretSantaId: santa.secretSantaId,
      date: '2027-12-24',
      guessWho: 'all_pairs',
    });
    const game = sqlite
      .prepare(
        'SELECT guess_mode AS mode, guess_ends_at AS endsAt, guess_time_zone AS zone FROM secret_santas WHERE id = ?',
      )
      .get(santa.secretSantaId) as {
      mode: string;
      endsAt: string;
      zone: string;
    };
    expect(game.mode).toBe('all');
    expect(game.endsAt.startsWith('2027-12-24')).toBe(true);
    expect(game.zone).toBe('Europe/Paris');
  });

  it('refuses a Secret Santa already drawn, and one that is not the account’s', async () => {
    const { call, santa, sqlite } = await prepared();
    // Not the account's: the event of Corinne, drawn (s1).
    for (const [name, args] of [
      ['update_secret_santa', { secretSantaId: 's1', budget: '5 €' }],
      [
        'add_participants',
        { secretSantaId: 's1', people: [{ firstName: 'X' }] },
      ],
      ['remove_participant', { secretSantaId: 's1', memberId: 'pa' }],
      ['create_secret_santa', { eventId: 'p1' }],
    ] as const) {
      expect((await call(name, args)).data).toEqual({ error: 'not_found' });
    }
    // Hers, once drawn: refused, with a sentence and no first name.
    sqlite
      .prepare(
        "UPDATE secret_santas SET status = 'drawn', drawn_at = ? WHERE id = ?",
      )
      .run(NOW, santa.secretSantaId);
    for (const [name, args] of [
      [
        'update_secret_santa',
        { secretSantaId: santa.secretSantaId, budget: '5 €' },
      ],
      [
        'add_participants',
        { secretSantaId: santa.secretSantaId, people: [{ firstName: 'X' }] },
      ],
    ] as const) {
      expect((await call(name, args)).data).toMatchObject({
        error: 'refused',
        reason: 'This Secret Santa is already drawn.',
      });
    }
  });

  it('refuses an empty first name, an address as a name, and more than 30 members', async () => {
    const { call, santa } = await prepared();
    for (const firstName of ['', '   ', 'jean@x.fr', 'www.exemple.fr']) {
      expect(
        (
          await call('add_participants', {
            secretSantaId: santa.secretSantaId,
            people: [{ firstName }],
          })
        ).data,
      ).toMatchObject({ error: 'refused' });
    }
    const many = await call('add_participants', {
      secretSantaId: santa.secretSantaId,
      people: Array.from({ length: 30 }, (_, i) => ({ firstName: `P${i}` })),
    });
    expect(many.data).toMatchObject({ error: 'refused' });
  });

  it('stops at 2 events and 2 Secret Santa a day', async () => {
    const { call, event } = await prepared();
    expect(
      (
        await call('create_event', {
          name: 'Autre',
          category: 'other',
          date: '2027-06-01',
        })
      ).data.eventId,
    ).toBeTruthy();
    expect(
      (
        await call('create_event', {
          name: 'Encore',
          category: 'other',
          date: '2027-06-02',
        })
      ).data,
    ).toEqual({ error: 'limit' });
    expect(
      (
        await call('create_secret_santa', {
          eventId: event.eventId,
          name: 'Deuxième',
          date: '2027-12-26',
        })
      ).data.secretSantaId,
    ).toBeTruthy();
    expect(
      (
        await call('create_secret_santa', {
          eventId: event.eventId,
          name: 'Troisième',
          date: '2027-12-27',
        })
      ).data,
    ).toEqual({ error: 'limit' });
  });

  it('refuses a date in the past', async () => {
    const { call } = await setup(ALL);
    expect(
      (
        await call('create_event', {
          name: 'Hier',
          category: 'other',
          date: '2020-01-01',
        })
      ).data,
    ).toMatchObject({ error: 'refused', reason: 'The date is already past.' });
  });

  it('sends nothing, makes no draw and no invitation, from the first call to the last', async () => {
    const { call, santa, sqlite } = await prepared();
    await call('add_participants', {
      secretSantaId: santa.secretSantaId,
      people: [{ firstName: 'Léa', email: 'lea@x.fr' }, { firstName: 'Hugo' }],
    });
    await call('update_secret_santa', {
      secretSantaId: santa.secretSantaId,
      note: 'Venez nombreux',
    });
    expect(email.sendEmails).not.toHaveBeenCalled();
    expect(
      sqlite
        .prepare(
          'SELECT count(*) AS n FROM assignments WHERE secret_santa_id = ?',
        )
        .get(santa.secretSantaId),
    ).toEqual({ n: 0 });
    expect(
      sqlite
        .prepare('SELECT drawn_at AS drawnAt FROM secret_santas WHERE id = ?')
        .get(santa.secretSantaId),
    ).toEqual({ drawnAt: null });
  });

  it('notes what it prepared, as a sentence of « Mes IA »', async () => {
    const { sqlite } = await prepared();
    const rows = sqlite
      .prepare(
        "SELECT tool, what FROM assistant_calls WHERE kind = 'organize' ORDER BY at, rowid",
      )
      .all() as { tool: string; what: string }[];
    expect(rows.map((row) => row.tool)).toEqual([
      'create_event',
      'create_secret_santa',
    ]);
    expect(JSON.parse(rows[1]!.what)).toMatchObject({
      key: 'prepared',
      santa: 'Noël 2027',
      event: 'Chez Mamie',
      count: 1,
    });
  });
});
