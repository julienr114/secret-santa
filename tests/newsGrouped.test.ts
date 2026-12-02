import { describe, expect, it } from 'vitest';
import { testDb } from './d1';
import { addNews, newsFor } from '#server/database/news';
import { sendNewsEmails } from '#server/database/newsMail';
import type { Email } from '#server/utils/messages';

// A news counted again in the day waits for things to settle (ticket
// 200): « 3 cadeaux ont été cochés » goes by email thirty minutes after
// its last change, at the latest two hours after the first one not sent,
// and what comes after an email is told as « autres », only the new ones.

const at = (minutes: number) =>
  new Date(
    Date.parse('2026-12-02T09:00:00.000Z') + minutes * 60_000,
  ).toISOString();

const setup = async () => {
  const { db, sqlite } = testDb();
  sqlite.exec(`
INSERT INTO accounts (id, email, first_name, email_news, created_at) VALUES
  ('as', 'sam@x.fr', 'Sam', 'instant', '${at(0)}');
INSERT INTO gift_lists (id, account_id, icon_emoji, icon_color, title, share_token, created_at, updated_at) VALUES
  ('lz', 'as', '🎄', 'pine', 'Noël de Sam', 'toks', '${at(0)}', '${at(0)}');
INSERT INTO gift_list_holders (id, list_id, account_id, created_at) VALUES
  ('gz', 'lz', 'as', '${at(0)}');
`);
  const key = await crypto.subtle.generateKey(
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
  const sent: (Email & { to: string })[] = [];
  const tick = (minutes: number) =>
    addNews(
      db,
      newsFor(['as'], { kind: 'ticked', targetId: 'lz', partyId: null }),
      at(minutes),
    );
  const run = (minutes: number) =>
    sendNewsEmails(db, {
      dataKey: key,
      now: at(minutes),
      url: (path) => `https://app.test${path}`,
      send: async (emails) => {
        sent.push(...emails);
      },
    });
  return { sqlite, sent, tick, run };
};

describe('a news counted again goes by email once it is quiet', () => {
  it('3 ticks in 10 minutes: one email, « 3 », thirty minutes after the last', async () => {
    const { sent, tick, run } = await setup();
    await tick(0);
    expect(await run(0)).toBe(0);
    await tick(5);
    expect(await run(15)).toBe(0);
    await tick(10);
    expect(await run(30)).toBe(0);
    // Twenty-nine minutes after the last: still waiting.
    expect(await run(39)).toBe(0);
    expect(await run(40)).toBe(1);
    expect(sent).toHaveLength(1);
    expect(sent[0]!.subject).toContain('3 cadeaux ont été cochés');
    expect(sent[0]!.text).toContain('3 cadeaux ont été cochés');
    // Not twice.
    expect(await run(55)).toBe(0);
  });

  it('the case of 3, 6, then 7: only one email, « 7 »', async () => {
    const { sent, tick, run } = await setup();
    await tick(0);
    await tick(1);
    await tick(2);
    await run(15);
    await tick(20);
    await tick(21);
    await tick(22);
    await run(30);
    await tick(35);
    expect(await run(45)).toBe(0);
    expect(await run(65)).toBe(1);
    expect(sent).toHaveLength(1);
    expect(sent[0]!.text).toContain('7 cadeaux ont été cochés');
  });

  it('later ticks make a new sentence with only the new ones', async () => {
    const { sent, tick, run } = await setup();
    await tick(0);
    await tick(1);
    await tick(2);
    expect(await run(40)).toBe(1);
    await tick(105);
    await tick(106);
    expect(await run(120)).toBe(0);
    expect(await run(136)).toBe(1);
    expect(sent[1]!.text).toContain('2 autres cadeaux ont été cochés');
    expect(sent[1]!.text).not.toContain('5 ');
    // One more, alone.
    await tick(200);
    expect(await run(231)).toBe(1);
    expect(sent[2]!.text).toContain('1 autre cadeau a été coché');
  });

  it('a tick every 20 minutes: an email after two hours at the most', async () => {
    const { sent, tick, run } = await setup();
    for (const minute of [0, 20, 40, 60, 80, 100]) {
      await tick(minute);
      expect(await run(minute)).toBe(0);
    }
    await tick(120);
    expect(await run(120)).toBe(1);
    expect(sent[0]!.text).toContain('7 cadeaux ont été cochés');
  });

  it('the summary counts only what no email told', async () => {
    const { sqlite, sent, tick, run } = await setup();
    await tick(0);
    await tick(1);
    await tick(2);
    expect(await run(40)).toBe(1);
    sqlite.exec(`UPDATE accounts SET email_news = 'summary' WHERE id = 'as'`);
    await tick(60);
    await tick(61);
    // The next morning.
    const morning =
      (Date.parse('2026-12-03T08:15:00.000Z') - Date.parse(at(0))) / 60_000;
    expect(await run(morning)).toBe(1);
    expect(sent[1]!.text).toContain('2 autres cadeaux ont été cochés');
    expect(sent[1]!.text).not.toContain('5 cadeaux');
  });
});
