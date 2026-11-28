import { localeOf, translateKey } from '../i18n';

// The name shown for an account (ticket 182): its first name, or
// « Quelqu'un » without one. Never a piece of its address: an address is
// shown to nobody (docs/donnees-personnelles.md). Pure.

/**
 * The name to show for an account.
 * @param account - Its first name, and its language when known.
 * @param account.firstName - The first name, null or blank without one.
 * @param account.language - The language of the account (the text of
 *   « Quelqu'un » is written in it: the reader's is not known here).
 * @returns The first name, or « Quelqu'un » / « Someone » / « Jemand ».
 */
export const accountName = (account: {
  firstName: string | null;
  language?: string | null;
}): string =>
  account.firstName?.trim() ||
  translateKey(localeOf(account.language), 'common.someone');
