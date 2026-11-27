import { count } from 'drizzle-orm';
import { useDb } from '#server/database/client';
import { appStats, listAdminAccounts } from '#server/database/quota';
import { isSwitchOn } from '#server/database/switches';
import { countersOf } from '#server/database/counters';
import { refusedCount } from '#server/database/emailBlocks';
import { emailReports } from '#server/database/schema';
import { openReportsCount } from '#server/database/reports';
import {
  figuresOf,
  lastRuns,
  latestOpenReportAt,
} from '#server/database/dashboard';
import { cloudflareUsageOf } from '#server/http/cloudflareUsage';
import { nowIso, secretsOf } from '#server/http/context';
import { requireSuperAdmin } from '#server/http/auth';
import { remainingSecretSantas } from '#server/utils/quota';
import { EMAIL_CAPS, gaugeOf } from '#server/utils/spend';
import {
  adminBadge,
  isPeriod,
  JOBS,
  jobState,
  monthSpend,
  parseSpendPrices,
  REQUESTS_CAP_DAY,
} from '#server/utils/dashboard';

// The dashboard of the super-admin (ticket 127, V3Admin): who uses the app
// over a period, what waits for a decision and what to watch, the caps,
// the emergency switches, what runs by itself and the version online. No
// person is named; nothing of a draw is read.
export default defineEventHandler(async (event) => {
  await requireSuperAdmin(event);
  const db = useDb(event);
  const now = nowIso();
  const day = now.slice(0, 10);
  const asked = getQuery(event).periode;
  const period = isPeriod(asked) ? asked : '7d';
  const secrets = secretsOf(event);
  const [
    figures,
    accounts,
    stats,
    counters,
    refused,
    reported,
    openReports,
    latestReport,
    paused,
    emails,
    signups,
    assistantsOff,
    runs,
    usage,
  ] = await Promise.all([
    figuresOf(db, now, period),
    listAdminAccounts(db),
    appStats(db),
    countersOf(db, day),
    refusedCount(db),
    db.select({ n: count() }).from(emailReports),
    openReportsCount(db),
    latestOpenReportAt(db),
    isSwitchOn(db, 'new_secret_santas'),
    isSwitchOn(db, 'emails'),
    isSwitchOn(db, 'signups'),
    isSwitchOn(db, 'assistants'),
    lastRuns(db),
    cloudflareUsageOf(
      db,
      {
        token: secrets.cloudflareApiToken,
        accountId: secrets.cloudflareAccountId,
      },
      now,
    ),
  ]);
  const prices = parseSpendPrices(secrets.spendPrices);
  const build = useRuntimeConfig(event).public.build as {
    commit: string;
    at: string;
  };
  return {
    period,
    figures: {
      ...figures,
      events: { ...figures.events, running: stats.active },
    },
    // What waits for a decision, then what is only to watch.
    waiting: { openReports, latestReportAt: latestReport },
    badge: adminBadge({ openReports }),
    watch: {
      atLimit: accounts.filter(
        (account) => !account.disabled && remainingSecretSantas(account) === 0,
      ).length,
      fullParties: stats.fullParties,
      rateLimited: counters.day.rate_limited ?? 0,
      loginFailed: counters.day.login_failed ?? 0,
      emailsRejected: counters.day.emails_rejected ?? 0,
      serverErrors: counters.day.server_error ?? 0,
      assistantCalls: counters.day.assistant_calls ?? 0,
      refused,
      reportedSends: reported[0]?.n ?? 0,
    },
    caps: {
      emailsDay: gaugeOf(counters.day.emails_sent ?? 0, EMAIL_CAPS.day),
      emailsMonth: gaugeOf(counters.month.emails_sent ?? 0, EMAIL_CAPS.month),
      // Only with the token of Cloudflare: otherwise the line to its own
      // dashboard stays, and nothing is guessed.
      requestsDay: usage ? gaugeOf(usage.today, REQUESTS_CAP_DAY) : null,
      spendMonth:
        usage && prices
          ? {
              gauge: gaugeOf(monthSpend(usage.month, prices), prices.cap),
              asOf: prices.asOf,
            }
          : null,
    },
    switches: {
      newSecretSantas: paused,
      emails,
      signups,
      assistants: assistantsOff,
    },
    jobs: JOBS.map((name) => {
      const run = runs[name] ?? null;
      return {
        name,
        state: jobState(run, now),
        ranAt: run?.ranAt ?? null,
        done: run?.done ?? null,
      };
    }),
    version: build?.commit ? build : null,
  };
});
