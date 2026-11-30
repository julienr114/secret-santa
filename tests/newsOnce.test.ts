import { describe, expect, it } from 'vitest';
import { testDb } from './d1';
import { encrypt } from '#server/utils/crypto';
import { addNews, markSeen, newsFor } from '#server/database/news';
import { sendNewsEmails } from '#server/database/newsMail';
import { sendNewsPushes, subscribeDevice } from '#server/database/push';
import type { Email } from '#server/utils/messages';
import { toB64Url } from '#server/utils/webPush';

// A news leaves the app once (ticket 191): on a phone that took it, it
// does not go by email, neither at once, nor ten minutes after, nor in
// the summary of the morning; the email is the way only when no phone
// received it. The run is played as the scheduled task plays it: the
// phones first, then the emails.

const DAY = '2026-11-23T15:00:00.000Z';
const TEN_MINUTES_LATER = '2026-11-23T15:10:00.000Z';
const HALF_AN_HOUR_LATER = '2026-11-23T15:30:00.000Z';
const NEXT_MORNING = '2026-11-24T08:15:00.000Z';

const SETUP = `
INSERT INTO accounts (id, email, first_name, email_news, created_at) VALUES
  ('ai', 'ines@x.fr', 'Inès', 'instant', '${DAY}'),
  ('as', 'sam@x.fr', 'Sam', 'summary', '${DAY}'),
  ('ab', 'bao@x.fr', 'Bao', 'summary', '${DAY}');
INSERT INTO parties (id, slug, name, rules, created_by, created_at, category, usual_date, recurring) VALUES
  ('p1', 'famille', 'Famille Camille', '{}', 'ai', '${DAY}', 'christmas', '12-25', 1);
INSERT INTO party_years (id, party_id, year, date, created_at) VALUES
  ('y1', 'p1', 2026, '2026-12-25', '${DAY}');
INSERT INTO persons (id, party_id, first_name, email, created_at) VALUES
  ('i1', 'p1', 'Inès', 'ines@x.fr', '${DAY}'),
  ('s1p', 'p1', 'Sam', 'sam@x.fr', '${DAY}'),
  ('b1', 'p1', 'Bao', 'bao@x.fr', '${DAY}');
INSERT INTO secret_santas (id, party_id, year_id, label, status, drawn_at, created_at) VALUES
  ('s1', 'p1', 'y1', 'Noël 2026', 'drawn', '${DAY}', '${DAY}');
INSERT INTO gift_lists (id, account_id, icon_emoji, icon_color, title, share_token, created_at, updated_at) VALUES
  ('lz', 'as', '🎄', 'pine', 'Noël de Sam', 'toks', '${DAY}', '${DAY}');
INSERT INTO gift_list_holders (id, list_id, account_id, created_at) VALUES
  ('gz', 'lz', 'as', '${DAY}');
INSERT INTO gift_list_parties (id, list_id, party_id, visibility, created_at) VALUES
  ('k1', 'lz', 'p1', 'party', '${DAY}');
`;

const setup = async (phones: string[]) => {
  const { db, sqlite } = testDb();
  sqlite.exec(SETUP);
  const key = await crypto.subtle.generateKey(
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
  for (const person of ['i1', 's1p', 'b1']) {
    const token = await encrypt(`jeton-${person}`, key);
    sqlite
      .prepare(
        `INSERT INTO participations (id, secret_santa_id, person_id, token_hash, token_enc, token_iv)
         VALUES (?, 's1', ?, ?, ?, ?)`,
      )
      .run(`p-${person}`, person, `hash-${person}`, token.enc, token.iv);
  }
  for (const accountId of phones) {
    const device = (await crypto.subtle.generateKey(
      { name: 'ECDH', namedCurve: 'P-256' },
      true,
      ['deriveBits'],
    )) as CryptoKeyPair;
    await subscribeDevice(
      db,
      {
        accountId,
        endpoint: `https://push.example.com/${accountId}`,
        keys: {
          p256dh: toB64Url(
            new Uint8Array(
              await crypto.subtle.exportKey('raw', device.publicKey),
            ),
          ),
          auth: toB64Url(crypto.getRandomValues(new Uint8Array(16))),
        },
      },
      DAY,
    );
  }
  const signing = (await crypto.subtle.generateKey(
    { name: 'ECDSA', namedCurve: 'P-256' },
    true,
    ['sign'],
  )) as CryptoKeyPair;
  const vapid = {
    publicKey: toB64Url(
      new Uint8Array(await crypto.subtle.exportKey('raw', signing.publicKey)),
    ),
    privateKey: (await crypto.subtle.exportKey('jwk', signing.privateKey)).d!,
    subject: 'https://app.test',
  };
  const pushed: string[] = [];
  const sent: (Email & { to: string })[] = [];
  /** One run of the scheduled task: the phones, then the emails. */
  const run = async (now: string, status = 201) => {
    await sendNewsPushes(db, {
      dataKey: key,
      now,
      vapid,
      post: async (endpoint) => {
        pushed.push(endpoint);
        return status;
      },
    });
    return sendNewsEmails(db, {
      dataKey: key,
      now,
      url: (path) => `https://app.test${path}`,
      send: async (emails) => {
        sent.push(...emails);
      },
    });
  };
  return { db, sqlite, pushed, sent, run };
};

const envelope = (accounts: string[]) =>
  newsFor(accounts, { kind: 'envelope', targetId: 's1', partyId: 'p1' });

describe('a news leaves the app once', () => {
  it('goes to the phone only, not by email, with « Tout de suite »', async () => {
    const { db, pushed, sent, run } = await setup(['ai']);
    await addNews(db, envelope(['ai']), DAY);
    expect(await run(DAY)).toBe(0);
    expect(pushed).toEqual(['https://push.example.com/ai']);
    expect(sent).toHaveLength(0);
    // Not later either.
    expect(await run(HALF_AN_HOUR_LATER)).toBe(0);
    expect(sent).toHaveLength(0);
  });

  it('goes to the phone only, not by email ten minutes after, with the summary', async () => {
    const { db, pushed, sent, run } = await setup(['as']);
    await addNews(db, envelope(['as']), DAY);
    await run(DAY);
    expect(pushed).toHaveLength(1);
    // The phone took it and it was not opened: no email for that.
    expect(await run(TEN_MINUTES_LATER)).toBe(0);
    expect(await run(HALF_AN_HOUR_LATER)).toBe(0);
    expect(sent).toHaveLength(0);
  });

  it('is not in the summary of the next morning either', async () => {
    const { db, sent, run } = await setup(['as']);
    await addNews(db, envelope(['as']), DAY);
    // What did not press goes in the summary, as before.
    await addNews(
      db,
      newsFor(['as'], { kind: 'ticked', targetId: 'lz', partyId: null }),
      DAY,
    );
    await run(DAY);
    expect(await run(NEXT_MORNING)).toBe(1);
    expect(sent).toHaveLength(1);
    expect(sent[0]!.subject).toBe('Under the Tree : 1 nouveauté depuis hier');
    expect(sent[0]!.text).toContain('1 cadeau a été coché sur ta liste');
    expect(sent[0]!.text).not.toContain('enveloppe');
  });

  it('goes by email when the service of the phone did not take it', async () => {
    const { db, pushed, sent, run } = await setup(['ai']);
    await addNews(db, envelope(['ai']), DAY);
    // The service is down: nothing was received.
    expect(await run(DAY, 500)).toBe(1);
    expect(pushed).toHaveLength(1);
    expect(sent).toHaveLength(1);
    expect(sent[0]!.to).toBe('ines@x.fr');
    // And it is not sent twice.
    expect(await run(TEN_MINUTES_LATER)).toBe(0);
  });

  it('goes by email when the phone was forgotten, an expired subscription', async () => {
    const { db, sqlite, sent, run } = await setup(['ai']);
    await addNews(db, envelope(['ai']), DAY);
    expect(await run(DAY, 410)).toBe(1);
    expect(sent).toHaveLength(1);
    expect(
      sqlite.prepare('SELECT count(*) AS n FROM push_subscriptions').get(),
    ).toEqual({ n: 0 });
  });

  it('does not change for an account without a phone', async () => {
    const { db, pushed, sent, run } = await setup([]);
    await addNews(db, envelope(['ai', 'as']), DAY);
    expect(await run(DAY)).toBe(2);
    expect(pushed).toHaveLength(0);
    expect(sent.map((email) => email.to).toSorted()).toEqual([
      'ines@x.fr',
      'sam@x.fr',
    ]);
  });

  it('keeps sending by email what never goes to a phone', async () => {
    const { db, pushed, sent, run } = await setup(['ai']);
    await addNews(
      db,
      newsFor(['ai'], { kind: 'revealed', targetId: 's1', partyId: 'p1' }),
      DAY,
    );
    expect(await run(DAY)).toBe(1);
    expect(pushed).toHaveLength(0);
    expect(sent[0]!.subject).toBe('Famille Camille : le tirage est dévoilé');
  });

  it('sends by email, after the wait, when no push was tried', async () => {
    // Without the keys of the app the phones are never told: the thirty
    // minutes stay the net.
    const { db, sent } = await setup(['ai']);
    await addNews(db, envelope(['ai']), DAY);
    const key = await crypto.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt'],
    );
    const emailsOnly = (now: string) =>
      sendNewsEmails(db, {
        dataKey: key,
        now,
        url: (path) => `https://app.test${path}`,
        send: async (emails) => {
          sent.push(...emails);
        },
      });
    expect(await emailsOnly(TEN_MINUTES_LATER)).toBe(0);
    expect(await emailsOnly(HALF_AN_HOUR_LATER)).toBe(1);
  });

  it('does not push what already went by email', async () => {
    const { db, pushed, run } = await setup(['ai']);
    await addNews(db, envelope(['ai']), DAY);
    await db.run(
      (await import('drizzle-orm')).sql`UPDATE news SET emailed_at = ${DAY}`,
    );
    await run(DAY);
    expect(pushed).toHaveLength(0);
  });

  it('is not sent to a phone nor by email once seen', async () => {
    const { db, pushed, sent, run } = await setup(['ai']);
    await addNews(db, envelope(['ai']), DAY);
    await markSeen(
      db,
      { accountId: 'ai', target: 'santa', targetId: 's1' },
      DAY,
    );
    expect(await run(DAY)).toBe(0);
    expect(pushed).toHaveLength(0);
    expect(sent).toHaveLength(0);
  });

  it('stays quiet by email when counted again after the phone took it', async () => {
    const { db, sent, run } = await setup(['as']);
    await addNews(
      db,
      newsFor(['as'], { kind: 'santa_added', targetId: 'p1', partyId: 'p1' }),
      DAY,
    );
    await addNews(db, envelope(['as']), DAY);
    await run(DAY);
    // Counted again: what went to the phone does not come by email.
    await addNews(db, envelope(['as']), TEN_MINUTES_LATER);
    expect(await run(HALF_AN_HOUR_LATER)).toBe(0);
    expect(sent.filter((email) => email.text.includes('enveloppe'))).toEqual(
      [],
    );
  });
});
