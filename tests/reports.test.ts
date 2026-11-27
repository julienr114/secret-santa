import { describe, expect, it } from 'vitest';
import { testDb } from './d1';
import {
  createReport,
  decideReport,
  findReport,
  forgetModeration,
  journalOf,
  openReportsCount,
} from '#server/database/reports';

// The reports and the decisions on them (ticket 132), on a real database:
// stopping the public link of a list, cutting the emails of an event or
// suspending an account changes only what it says, nothing is erased, and
// taking the decision back puts everything as it was; the journal of
// moderation is forgotten after a year, the reports still waiting stay.

const NOW = '2026-11-26T08:00:00.000Z';
const SETUP = `
INSERT INTO accounts (id, email, first_name, created_at) VALUES
  ('ac', 'camille@x.fr', 'Camille', '${NOW}'),
  ('ad', 'admin@x.fr', 'Admin', '${NOW}');
INSERT INTO sessions (id, account_id, created_at, last_seen_at, expires_at) VALUES
  ('s1', 'ac', '${NOW}', '${NOW}', '2027-01-01T00:00:00.000Z');
INSERT INTO gift_lists (id, account_id, icon_emoji, icon_color, title, share_token, shared_at, created_at, updated_at) VALUES
  ('l1', 'ac', '❄️', 'night', 'Noël', 'tok', '${NOW}', '${NOW}', '${NOW}');
INSERT INTO parties (id, slug, name, rules, created_by, created_at, category) VALUES
  ('p1', 'famille', 'Famille', '{}', 'ac', '${NOW}', 'christmas');
`;

const setup = () => {
  const { db, sqlite } = testDb();
  sqlite.exec(SETUP);
  return { db, sqlite };
};
const list = {
  kind: 'list' as const,
  targetId: 'l1',
  label: 'Noël',
  ownerAccountId: 'ac',
  reason: 'privacy',
  message: '',
  replyEmail: null,
  locale: 'fr',
};

describe('a report and its decision', () => {
  it('waits in the queue, with its line in the journal', async () => {
    const { db } = setup();
    const id = await createReport(db, list, NOW);
    expect(await openReportsCount(db)).toBe(1);
    expect((await journalOf(db, id)).map((l) => l.action)).toEqual([
      'reported',
    ]);
  });

  it('stops the public link without erasing the list, and gives it back', async () => {
    const { db, sqlite } = setup();
    const id = await createReport(db, list, NOW);
    const report = (await findReport(db, id))!;
    await decideReport(
      db,
      report,
      'stop_link',
      'Un enfant.',
      'others',
      'ad',
      NOW,
    );
    const stopped = sqlite
      .prepare('SELECT shared_at, public_stopped_reason r FROM gift_lists')
      .get() as { shared_at: string | null; r: string };
    expect(stopped).toEqual({ shared_at: null, r: 'Un enfant.' });
    expect((await findReport(db, id))?.status).toBe('link_stopped');
    expect(await openReportsCount(db)).toBe(0);
    // Taken back: the report is open again, the list is still there.
    await decideReport(
      db,
      (await findReport(db, id))!,
      'reopen',
      '',
      'others',
      'ad',
      NOW,
    );
    expect(
      sqlite.prepare('SELECT public_stopped_at a, title FROM gift_lists').get(),
    ).toEqual({ a: null, title: 'Noël' });
    expect((await findReport(db, id))?.status).toBe('open');
  });

  it('cuts the emails of an event, and suspends an account with its sessions', async () => {
    const { db, sqlite } = setup();
    const party = await createReport(
      db,
      { ...list, kind: 'party', targetId: 'p1', label: 'Famille' },
      NOW,
    );
    await decideReport(
      db,
      (await findReport(db, party))!,
      'cut_emails',
      'Du démarchage.',
      'advertising',
      'ad',
      NOW,
    );
    expect(sqlite.prepare('SELECT emails_off e FROM parties').get()).toEqual({
      e: 1,
    });
    const account = await createReport(db, list, NOW);
    await decideReport(
      db,
      (await findReport(db, account))!,
      'suspend',
      'Harcèlement.',
      'harassment',
      'ad',
      NOW,
    );
    expect(
      sqlite
        .prepare('SELECT disabled_at d FROM accounts WHERE id = ?')
        .get('ac'),
    ).toEqual({ d: NOW });
    expect(sqlite.prepare('SELECT revoked_at r FROM sessions').get()).toEqual({
      r: NOW,
    });
  });

  it('changes a decision by taking the first one back', async () => {
    const { db, sqlite } = setup();
    const id = await createReport(db, list, NOW);
    await decideReport(
      db,
      (await findReport(db, id))!,
      'stop_link',
      'x',
      'others',
      'ad',
      NOW,
    );
    await decideReport(
      db,
      (await findReport(db, id))!,
      'close',
      '',
      'others',
      'ad',
      NOW,
    );
    expect(
      sqlite.prepare('SELECT public_stopped_at a FROM gift_lists').get(),
    ).toEqual({ a: null });
    expect((await findReport(db, id))?.status).toBe('closed');
  });
});

describe('forgetModeration', () => {
  it('forgets what was decided more than a year ago, not what waits', async () => {
    const { db } = setup();
    const old = '2025-01-10T08:00:00.000Z';
    const decided = await createReport(db, list, old);
    await decideReport(
      db,
      (await findReport(db, decided))!,
      'close',
      '',
      'others',
      'ad',
      old,
    );
    const waiting = await createReport(db, list, old);
    await forgetModeration(db, '2025-11-26T08:00:00.000Z');
    expect(await findReport(db, decided)).toBeNull();
    expect(await journalOf(db, decided)).toEqual([]);
    expect(await findReport(db, waiting)).not.toBeNull();
  });
});
