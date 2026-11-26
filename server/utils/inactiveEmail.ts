import { translate, type Locale } from '#shared/i18n';
import { plainEmail, type Email } from './messages';

/**
 * « Ton compte sera supprimé » (ticket 131): three years without a visit,
 * thirty days to come back. The link is the app itself.
 * @param link - The address of the app.
 * @param locale - The language of the account.
 * @returns Subject, text and HTML.
 */
export const buildInactiveEmail = (link: string, locale: Locale): Email =>
  plainEmail({
    subject: translate(locale, 'data.inactiveEmail.subject'),
    before: [
      translate(locale, 'data.inactiveEmail.intro'),
      translate(locale, 'data.inactiveEmail.erase'),
      translate(locale, 'data.inactiveEmail.keep'),
    ],
    link,
    after: [translate(locale, 'data.inactiveEmail.ignore')],
  });
