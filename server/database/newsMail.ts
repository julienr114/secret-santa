import { and, asc, eq, inArray, isNull, ne, or, sql } from 'drizzle-orm';
import type { Db } from './client';
import { accounts, news, pushSubscriptions } from './schema';
import { newsSectionsOf, type NewsSection } from './newsPage';
import {
  buildNewsEmail,
  buildSummaryEmail,
  planNewsEmails,
  type SummaryBlock,
} from '#server/utils/newsEmail';
import type { Email } from '#server/utils/messages';
import { localeOf, type Locale } from '#shared/i18n';
import { NEWS_EMAIL, NEWS_KINDS } from '#shared/utils/news';

// The emails of the news (ticket 121, README 22.22), sent by the
// scheduled task every quarter of an hour: what goes at once, and from
// the morning on, the summary of each account. Each news is marked sent
// before its email leaves, and a summary once a day: two runs never send
// the same twice. A failed send loses an email, never the news, which
// stays in « Quoi de neuf ». A news leaves the app once (ticket 191): what a
// phone took does not go by email; the email is the way when no phone took
// it.

/** The news read by one run, the oldest first. */
const WAITING_READ = 300;

/** The kinds that go by the email of the news. */
const MAILED_KINDS = NEWS_KINDS.filter((kind) => NEWS_EMAIL[kind] === 'news');

/** `inArray` with nothing in it still makes a valid query. */
const anyOf = (ids: readonly string[]) => (ids.length === 0 ? [''] : [...ids]);

/**
 * Sends the emails of the news that are due.
 * @param db - The database.
 * @param tools - The key of the personal links, now, the address of a
 *   page, and how emails leave.
 * @param tools.dataKey - The key of the personal links.
 * @param tools.now - Now (ISO).
 * @param tools.url - The absolute address of a path of the app.
 * @param tools.send - Sends emails.
 * @returns How many emails left.
 */
export const sendNewsEmails = async (
  db: Db,
  tools: {
    dataKey: CryptoKey;
    now: string;
    /** The address of a page, in the language of the one who reads it. */
    url: (path: string, locale: Locale) => string;
    send: (
      emails: (Email & { to: string; locale?: Locale })[],
    ) => Promise<unknown>;
  },
): Promise<number> => {
  const { now } = tools;
  const today = now.slice(0, 10);
  const waiting = await db
    .select({
      news,
      account: accounts,
      // A phone of the account is told (ticket 124): what presses waits.
      phone: sql<number>`exists (select 1 from ${pushSubscriptions} where ${pushSubscriptions.accountId} = ${accounts.id})`,
    })
    .from(news)
    .innerJoin(accounts, eq(accounts.id, news.accountId))
    .where(
      and(
        eq(news.mailable, true),
        isNull(news.seenAt),
        isNull(news.emailedAt),
        // What a phone took does not go by email (ticket 191).
        isNull(news.pushDeliveredAt),
        inArray(news.kind, MAILED_KINDS),
        isNull(accounts.disabledAt),
        ne(accounts.emailNews, 'none'),
      ),
    )
    .orderBy(asc(news.updatedAt))
    .limit(WAITING_READ);
  const plan = planNewsEmails(
    waiting.map(({ news: row, account, phone }) => ({
      id: row.id,
      accountId: row.accountId,
      kind: row.kind,
      level: row.level,
      mailable: row.mailable,
      at: row.updatedAt,
      count: row.count,
      emailedCount: row.emailedCount,
      pendingSince: row.pendingSince,
      mode: account.emailNews,
      summarySentOn: account.summarySentOn,
      phone: Boolean(phone),
      pushedAt: row.pushedAt,
      pushDeliveredAt: row.pushDeliveredAt,
    })),
    now,
  );
  // The summary is claimed first, once a day.
  const summed = [...plan.summaries.keys()];
  const claimedAccounts =
    summed.length === 0
      ? []
      : (
          await db
            .update(accounts)
            .set({ summarySentOn: today })
            .where(
              and(
                inArray(accounts.id, summed),
                or(
                  isNull(accounts.summarySentOn),
                  ne(accounts.summarySentOn, today),
                ),
              ),
            )
            .returning({ id: accounts.id })
        ).map((row) => row.id);
  const wanted = [
    ...plan.single.map((one) => one.id),
    ...claimedAccounts.flatMap(
      (id) => plan.summaries.get(id)?.map((one) => one.id) ?? [],
    ),
  ];
  if (wanted.length === 0) return 0;
  const claimed = new Set(
    (
      await db
        .update(news)
        // What an email told is counted: the next one tells only the new
        // ones (ticket 200).
        .set({
          emailedAt: now,
          emailedCount: sql`${news.count}`,
          pendingSince: null,
        })
        .where(and(inArray(news.id, anyOf(wanted)), isNull(news.emailedAt)))
        .returning({ id: news.id })
    ).map((row) => row.id),
  );
  const rows = waiting.filter(({ news: row }) => claimed.has(row.id));
  const owners = [
    ...new Map(rows.map(({ account }) => [account.id, account])).values(),
  ];
  const sections = await newsSectionsOf(
    db,
    owners,
    rows.map(({ news: row }) => row),
    tools.dataKey,
    now,
  );
  // Every address is in the language of the account that reads it (ticket
  // 189).
  const settingsOf = (locale: Locale) =>
    tools.url('/compte/me-prevenir', locale);
  const linkOf = (to: string | null, locale: Locale) =>
    tools.url(to ?? '/quoi-de-neuf', locale);
  /** A news of an account, in its section. */
  const placed = (accountId: string, newsId: string) => {
    const section = sections
      .get(accountId)
      ?.find((one) => one.news.some((line) => line.id === newsId));
    const line = section?.news.find((one) => one.id === newsId);
    return section && line ? { section, line } : null;
  };
  /** How many an email told already, by news. */
  const emailedOf = new Map(
    [...plan.summaries.values()]
      .flat()
      .map((one) => [one.id, one.emailedCount ?? 0]),
  );
  /** The news since an email told some: the difference, « autres ». */
  const onlyNew = (total: number, told: number) => ({
    count: Math.max(1, total - told),
    others: told > 0,
  });
  const singles = plan.single.flatMap((one) => {
    const owner = owners.find((account) => account.id === one.accountId);
    const found = claimed.has(one.id) ? placed(one.accountId, one.id) : null;
    if (!owner || !found) return [];
    return [
      {
        ...buildNewsEmail(
          {
            firstName: owner.firstName,
            news: {
              ...found.line,
              ...onlyNew(found.line.count, one.emailedCount ?? 0),
              place: found.section.title,
              link: linkOf(found.line.to, localeOf(owner.language)),
            },
            settings: settingsOf(localeOf(owner.language)),
          },
          localeOf(owner.language),
        ),
        to: owner.email,
        locale: localeOf(owner.language),
      },
    ];
  });
  /** The block of a section, with only the news of the summary. */
  const blockOf = (
    section: NewsSection,
    ids: ReadonlySet<string>,
    locale: Locale,
  ): SummaryBlock[] => {
    const lines = section.news
      .filter((line) => ids.has(line.id))
      .map((line) => ({
        ...line,
        ...onlyNew(line.count, emailedOf.get(line.id) ?? 0),
      }));
    if (lines.length === 0) return [];
    return [
      {
        title: section.title,
        opens: section.slug ? 'party' : 'list',
        // An occasion has no page for a member (ticket 207): its section
        // opens the home, which tells what concerns them.
        link: section.slug
          ? tools.url('/', locale)
          : linkOf(lines[0]!.to, locale),
        news: lines,
      },
    ];
  };
  const summaries = claimedAccounts.flatMap((accountId) => {
    const owner = owners.find((account) => account.id === accountId);
    const ids = new Set(
      (plan.summaries.get(accountId) ?? [])
        .map((one) => one.id)
        .filter((id) => claimed.has(id)),
    );
    if (!owner) return [];
    const locale = localeOf(owner.language);
    const blocks = (sections.get(accountId) ?? []).flatMap((section) =>
      blockOf(section, ids, locale),
    );
    if (blocks.length === 0) return [];
    return [
      {
        ...buildSummaryEmail(
          { firstName: owner.firstName, blocks, settings: settingsOf(locale) },
          locale,
        ),
        to: owner.email,
        locale: localeOf(owner.language),
      },
    ];
  });
  const emails = [...singles, ...summaries];
  if (emails.length > 0) await tools.send(emails);
  return emails.length;
};
