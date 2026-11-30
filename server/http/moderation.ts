import type { H3Event } from 'h3';
import { eq } from 'drizzle-orm';
import type { Db } from '#server/database/client';
import { findAccountById } from '#server/database/accounts';
import { addNews, newsFor } from '#server/database/news';
import type { ReportRow } from '#server/database/reports';
import { giftListHolders } from '#server/database/schema';
import { appUrl, nowIso, secretsOf } from '#server/http/context';
import { sendEmails } from '#server/http/email';
import {
  buildModerationEmail,
  buildReportAnswer,
} from '#server/utils/moderationEmail';
import { ruleOf, tellsAuthor, type Decision } from '#server/utils/reports';
import { localeOf } from '#shared/i18n';

/**
 * Says what was decided, after a decision (ticket 132): the author of the
 * page gets the reason, the rule, what changes and how to contest (an
 * email, and for a list a line in « Quoi de neuf » that opens its bar on
 * why); the reporter who left an address gets what was decided. Neither
 * ever learns who the other is. These leave like a login link: a person
 * must be told whatever the pause of the emails, and without the foot of
 * the others.
 * @param event - The request.
 * @param db - The database.
 * @param report - The report, as it stood before the decision.
 * @param decision - What was decided.
 * @param reason - The administrator's reason.
 */
export const tellDecision = async (
  event: H3Event,
  db: Db,
  report: ReportRow,
  decision: Decision,
  reason: string,
): Promise<void> => {
  if (decision === 'reopen') return;
  const { contactEmail, resendApiKey } = secretsOf(event);
  const emails = [];
  if (tellsAuthor(decision) && report.ownerAccountId) {
    const owner = await findAccountById(db, report.ownerAccountId);
    if (owner) {
      const locale = localeOf(owner.language);
      emails.push({
        ...buildModerationEmail(
          {
            decision: decision as Exclude<Decision, 'close' | 'reopen'>,
            name: report.label,
            firstName: owner.firstName ?? null,
            reason,
            rule: ruleOf(report.reason),
            link: appUrl(
              event,
              decision === 'stop_link'
                ? `/listes/${report.targetId}?pourquoi=1`
                : '/',
              locale,
            ),
            rulesLink: contactEmail
              ? appUrl(event, '/regles-d-usage', locale)
              : null,
            contact: Boolean(contactEmail),
          },
          locale,
        ),
        to: owner.email,
        locale,
        ...(contactEmail ? { replyTo: contactEmail } : {}),
      });
    }
  }
  if (report.replyEmail) {
    const locale = localeOf(report.locale);
    emails.push({
      ...buildReportAnswer(decision, appUrl(event, '/', locale), locale),
      to: report.replyEmail,
      locale,
      ...(contactEmail ? { replyTo: contactEmail } : {}),
    });
  }
  if (emails.length > 0 && resendApiKey) {
    await sendEmails(event, emails, { db, login: true }).catch(() => undefined);
  }
  // The line of « Quoi de neuf », for those who hold the list.
  if (decision === 'stop_link') {
    const holders = await db
      .select({ accountId: giftListHolders.accountId })
      .from(giftListHolders)
      .where(eq(giftListHolders.listId, report.targetId));
    await addNews(
      db,
      newsFor(
        holders.map((holder) => holder.accountId),
        {
          kind: 'link_stopped',
          targetId: report.targetId,
          partyId: null,
          name: report.label,
        },
      ),
      nowIso(),
    ).catch(() => undefined);
  }
};
