import { translate, type Locale, type MessageKey } from '#shared/i18n';
import { plainEmail, type Email } from './messages';
import type { Decision, UsageRule } from './reports';

// The emails of moderation (ticket 132, ModerationEmail): what the author
// of a page reads when it was acted on (why, which rule, what changes,
// how to contest), what the reporter reads (it arrived; what was decided).
// Never the name of whoever reported. Pure.

type Acted = Exclude<Decision, 'close' | 'reopen'>;

/**
 * « Le lien public de ta liste a été arrêté » and its kin: the reason, the
 * rule, what changes, how to get it back and how to contest. The rules
 * page and the way to contest only exist with the contact address.
 * @param data - What was decided and why.
 * @param data.decision - What the administrator did.
 * @param data.name - The list, the event, or nothing for an account.
 * @param data.firstName - The first name of the author, if any.
 * @param data.reason - The administrator's reason.
 * @param data.rule - The rule of the usage rules it broke.
 * @param data.link - Where to see it: the list, with its bar unrolled.
 * @param data.rulesLink - The usage rules, or null while the page waits
 *   for the contact address.
 * @param data.contact - Whether the contact address exists: the email is
 *   answered at it.
 * @param locale - The language of the author.
 * @returns Subject, text and HTML.
 */
export const buildModerationEmail = (
  data: {
    decision: Acted;
    name: string;
    firstName: string | null;
    reason: string;
    rule: UsageRule;
    link: string;
    rulesLink: string | null;
    contact: boolean;
  },
  locale: Locale,
): Email => {
  const t = (key: string, params?: Record<string, string>) =>
    translate(locale, `moderation.email.${key}` as MessageKey, params);
  const rule = translate(
    locale,
    `moderation.rules.${data.rule}.title` as MessageKey,
  );
  return plainEmail({
    subject: t(`subject.${data.decision}`, { name: data.name }),
    before: [
      data.firstName
        ? t('greeting', { name: data.firstName })
        : t('greetingNoName'),
      t(`intro.${data.decision}`, { name: data.name }),
      t('reason', { reason: data.reason }),
      data.rulesLink
        ? t('rule', { rule, link: data.rulesLink })
        : t('ruleNoLink', { rule }),
      t(`change.${data.decision}`),
      ...(data.contact ? [t('reopen'), t('contest')] : []),
    ],
    link: data.link,
    after: [t('signature')],
  });
};

/**
 * « Nous avons reçu ton signalement »: sent to the reporter who left an
 * address. No more than that: no name, no copy of what was said.
 * @param link - The address of the app.
 * @param locale - The language of the page the report was sent from.
 * @returns Subject, text and HTML.
 */
export const buildReportAck = (link: string, locale: Locale): Email =>
  plainEmail({
    subject: translate(locale, 'moderation.email.ack.subject'),
    before: [translate(locale, 'moderation.email.ack.body')],
    link,
    after: [translate(locale, 'moderation.email.signature')],
  });

/**
 * What was decided, told to the reporter who left an address.
 * @param decision - The decision.
 * @param link - The address of the app.
 * @param locale - The language.
 * @returns Subject, text and HTML.
 */
export const buildReportAnswer = (
  decision: Exclude<Decision, 'reopen'>,
  link: string,
  locale: Locale,
): Email =>
  plainEmail({
    subject: translate(locale, 'moderation.email.answer.subject'),
    before: [
      translate(locale, `moderation.email.answer.${decision}` as MessageKey),
      translate(locale, 'moderation.email.answer.thanks'),
    ],
    link,
    after: [translate(locale, 'moderation.email.signature')],
  });
