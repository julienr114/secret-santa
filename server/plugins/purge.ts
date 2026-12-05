import { dbOf, type D1Binding } from '#server/database/client';
import {
  deleteAccount,
  inactiveAccounts,
  markInactiveWarned,
} from '#server/database/personalData';
import { forgetDrawLinks } from '#server/database/anonymous';
import { forgetDrawNotes } from '#server/database/drawNotes';
import { forgetModeration } from '#server/database/reports';
import { appUrl, nowIso, secretsOf } from '#server/http/context';
import { sendEmails } from '#server/http/email';
import { tracked } from '#server/http/jobs';
import { buildInactiveEmail } from '#server/utils/inactiveEmail';
import { inactiveBefore, purgeStage } from '#server/utils/personalData';
import { moderationKeptSince } from '#server/utils/reports';
import { localeOf } from '#shared/i18n';

// Every morning (cron in wrangler.toml; ticket 131, README 22.26): an
// account nobody has opened for three years gets an email, then is
// deleted thirty days later, unless it was opened again. Without the
// email service nothing is warned, so nothing is deleted. A run handles a
// few accounts; the others wait for the next morning.
const GAME_CRON = '*/15 * * * *';
const PER_RUN = 20;

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('cloudflare:scheduled', async ({ env, controller }) => {
    if (controller?.cron === GAME_CRON) return;
    const d1 = (env as { DB?: D1Binding }).DB;
    if (!d1) return;
    const db = dbOf(d1);
    await tracked(db, 'purge', async () => {
      const now = nowIso();
      // The journal of moderation is kept a year (ticket 132), email or not.
      await forgetModeration(db, moderationKeptSince(now)).catch(
        () => undefined,
      );
      // The link a person who left kept to their account, for the right of
      // the draw, goes with the end of the Secret Santa (ticket 219).
      await forgetDrawLinks(db, now.slice(0, 10)).catch(() => undefined);
      // The notes of the givers go with their Secret Santa (ticket 232).
      await forgetDrawNotes(db, now.slice(0, 10)).catch(() => undefined);
      if (!secretsOf().resendApiKey) return;
      const due = await inactiveAccounts(
        db,
        inactiveBefore(now),
        PER_RUN,
      ).catch(() => []);
      // One account after the other: the free plan limits parallel requests.
      await due
        .reduce<Promise<void>>(
          (done, account) =>
            done.then(async () => {
              const stage = purgeStage(account, now);
              if (stage === 'delete') {
                await deleteAccount(db, account);
              } else if (stage === 'warn') {
                const sent = await sendEmails(
                  undefined,
                  [
                    {
                      ...buildInactiveEmail(
                        appUrl(undefined, '/', localeOf(account.language)),
                        localeOf(account.language),
                      ),
                      to: account.email,
                      locale: localeOf(account.language),
                    },
                  ],
                  { db, login: true },
                );
                if (sent.ok) await markInactiveWarned(db, account.id, now);
              }
            }),
          Promise.resolve(),
        )
        .catch(() => undefined);
      return due.length;
    });
  });
});
