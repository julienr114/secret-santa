import type { H3Event } from 'h3';
import { useDb, type Db } from '#server/database/client';
import {
  createAccount,
  findAccountByEmail,
  findPersonByEmail,
  openSessionFor,
} from '#server/database/accounts';
import { organizedGroupCount } from '#server/database/groups';
import { nowIso, secretsOf } from '#server/http/context';
import { refuseWhileSignupsPaused } from '#server/http/pauses';
import { pendingExpired, superAdminEmails } from '#server/utils/accounts';
import { avatarOf } from '#server/utils/avatars';
import { roleOf } from '#server/utils/auth';
import type { Locale } from '#shared/i18n';

// An address proved, then its account (ticket 180): a link or a code of an
// address with no account proves it, and the account is born with its
// first name, on « Comment tu t'appelles ? » (`/prenom`) or at once when
// the first name came with the request (« Créer un compte »). Until then
// the sealed cookie keeps the address (never sent to the screen), for an
// hour.

/**
 * Keeps a proved address in the session, with no account yet.
 * @param event - The request.
 * @param pending - The address and the language its link was asked in.
 * @param pending.email - The address.
 * @param pending.language - The language of its link.
 * @param now - Now (ISO).
 * @returns Once kept.
 */
export const startPending = async (
  event: H3Event,
  pending: { email: string; language: Locale },
  now: string,
) => {
  await replaceUserSession(event, {
    pending: true,
    secure: { pending: { ...pending, verifiedAt: now } },
  });
};

/**
 * The proved address waiting for its first name, or null: none, or kept
 * for more than an hour.
 * @param event - The request.
 * @returns The address and its language.
 */
export const readPending = async (event: H3Event) => {
  const session = await getUserSession(event);
  const pending = session.secure?.pending;
  if (!pending) return null;
  if (pendingExpired(pending.verifiedAt, nowIso())) return null;
  return { email: pending.email, language: pending.language };
};

/**
 * The account of a proved address, born with its first name, and its
 * session. An account that appeared meanwhile (an invitation) is used as
 * it is: its own first name stays.
 * @param event - The request.
 * @param input - The address, its first name, its language.
 * @param input.email - The proved address.
 * @param input.firstName - The first name, already validated.
 * @param input.language - The language of the link that proved it.
 * @returns The user of the session, or null for a disabled account.
 */
export const bornWithName = async (
  event: H3Event,
  input: { email: string; firstName: string; language: Locale },
  db: Db = useDb(event),
) => {
  const now = nowIso();
  const declared = superAdminEmails(secretsOf(event).superAdminEmails).includes(
    input.email,
  );
  const existing = await findAccountByEmail(db, input.email);
  // No new account while sign-ups are suspended (ticket 129).
  if (!existing) await refuseWhileSignupsPaused(db, declared);
  // A new account takes the face it had in a Secret Santa, if any.
  const person = existing ? null : await findPersonByEmail(db, input.email);
  const account =
    existing ??
    (await createAccount(db, {
      email: input.email,
      isSuperAdmin: declared,
      language: input.language,
      firstName: input.firstName,
      avatar: person ? avatarOf(person) : null,
      now,
    }));
  if (account.disabledAt) return null;
  const sessionId = await openSessionFor(db, {
    accountId: account.id,
    userAgent: getRequestHeader(event, 'user-agent') ?? null,
    now,
  });
  const user = {
    role: roleOf({
      isSuperAdmin: account.isSuperAdmin,
      groupCount: await organizedGroupCount(db, account.id),
    }),
    accountId: account.id,
    sessionId,
  };
  await replaceUserSession(event, { user, loggedInAt: now });
  return user;
};
