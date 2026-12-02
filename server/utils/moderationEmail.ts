import {
  localeOf,
  translate,
  type Locale,
  type MessageKey,
} from '#shared/i18n';
import { plainEmail, type Email } from './messages';
import type { Decision, UsageRule } from './reports';

// The emails of moderation (ticket 132, ModerationEmail): what the author
// of a page reads when it was acted on (why, which rule, what changes,
// how to contest), what the reporter reads (it arrived; what was decided).
// Never the name of whoever reported. Pure.

type Acted = Exclude<Decision, 'close' | 'reopen' | 'delete_list'>;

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
 * « Ta liste de cadeaux a été supprimée » (ticket 202): what each of
 * those who held a list reads when the super-admin deleted it: which list,
 * the reason, the rule when a report led to it, what goes, and the contact
 * address to write to, when there is one. No image, never who reported.
 * @param data - What was decided and why.
 * @param data.name - The list, as it was called.
 * @param data.firstName - The first name of the one who reads, if any.
 * @param data.reason - The administrator's reason.
 * @param data.rule - The rule of the usage rules it broke, when a report
 *   led to it.
 * @param data.rulesLink - The usage rules, or null while the page waits
 *   for the contact address.
 * @param data.contact - The contact address, or null without one.
 * @param data.link - The address of the app.
 * @param locale - The language of the one who reads.
 * @returns Subject, text and HTML.
 */
export const buildListDeletedEmail = (
  data: {
    name: string;
    firstName: string | null;
    reason: string;
    rule: UsageRule | null;
    rulesLink: string | null;
    contact: string | null;
    link: string;
  },
  locale: Locale,
): Email => {
  const t = (key: string, params?: Record<string, string>) =>
    translate(locale, `moderation.email.${key}` as MessageKey, params);
  const own = (key: string, params?: Record<string, string>) =>
    translate(locale, `adminLists.email.${key}` as MessageKey, params);
  const rule = data.rule
    ? translate(locale, `moderation.rules.${data.rule}.title` as MessageKey)
    : null;
  return plainEmail({
    subject: own('subject', { name: data.name }),
    before: [
      data.firstName
        ? t('greeting', { name: data.firstName })
        : t('greetingNoName'),
      own('intro', { name: data.name }),
      t('reason', { reason: data.reason }),
      ...(rule
        ? [
            data.rulesLink
              ? t('rule', { rule, link: data.rulesLink })
              : t('ruleNoLink', { rule }),
          ]
        : []),
      own('change'),
      ...(data.contact ? [own('contact', { address: data.contact })] : []),
    ],
    link: data.link,
    after: [t('signature')],
  });
};

/**
 * The emails of a deleted list, one to each of those who held it, in their
 * own language, answered at the contact address when there is one.
 * @param deleted - The list as it was, and who held it.
 * @param deleted.title - The name of the list.
 * @param deleted.holders - Those who held it.
 * @param how - What every email says.
 * @param how.reason - The administrator's reason.
 * @param how.rule - The rule it broke, when a report led to it.
 * @param how.contact - The contact address, or null.
 * @param how.linkOf - The address of the app, in a language.
 * @param how.rulesLinkOf - The usage rules in a language, or null.
 * @returns The emails, ready to send.
 */
export const listDeletedEmails = (
  deleted: {
    title: string;
    holders: readonly {
      email: string;
      firstName: string | null;
      language: string;
    }[];
  },
  how: {
    reason: string;
    rule: UsageRule | null;
    contact: string | null;
    linkOf: (locale: Locale) => string;
    rulesLinkOf: (locale: Locale) => string | null;
  },
): (Email & { to: string; locale: Locale; replyTo?: string })[] =>
  deleted.holders.map((holder) => {
    const locale = localeOf(holder.language);
    return {
      ...buildListDeletedEmail(
        {
          name: deleted.title,
          firstName: holder.firstName?.trim() || null,
          reason: how.reason,
          rule: how.rule,
          rulesLink: how.rulesLinkOf(locale),
          contact: how.contact,
          link: how.linkOf(locale),
        },
        locale,
      ),
      to: holder.email,
      locale,
      ...(how.contact ? { replyTo: how.contact } : {}),
    };
  });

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
