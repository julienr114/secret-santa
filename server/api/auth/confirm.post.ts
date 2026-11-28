import { z } from 'zod';
import { useDb } from '#server/database/client';
import {
  findLoginLink,
  findSignupLink,
  openSession,
  useSignupLink,
} from '#server/database/accounts';
import { countUp } from '#server/database/counters';
import { organizedGroupCount } from '#server/database/groups';
import { nowIso } from '#server/http/context';
import { usableLink } from '#server/utils/accounts';
import { roleOf } from '#server/utils/auth';
import { hashToken } from '#server/utils/crypto';
import { bornWithName, startPending } from '#server/http/signup';

// The "Se connecter" button of a login link (README 22.5). The link is
// consumed here, by an explicit gesture, never by opening its page: mail
// scanners and link previews do not burn it. Unknown, used or expired
// links all get the same refusal. A link of an address with no account
// leads to `pending`: the address is proved, the account waits for its
// first name (`/api/auth/name`).
const bodySchema = z.object({ token: z.string().regex(/^[A-Za-z0-9_-]{43}$/) });

export default defineEventHandler(async (event) => {
  const db = useDb(event);
  const now = nowIso();
  // A failed login is counted for the dashboard (ticket 129).
  const refuse = async () => {
    await countUp(db, 'login_failed', now.slice(0, 10));
    return createError({
      statusCode: 410,
      statusMessage: 'login_link_invalid',
    });
  };
  const parsed = bodySchema.safeParse(await readBody(event).catch(() => null));
  if (!parsed.success) throw await refuse();
  const tokenHash = await hashToken(parsed.data.token);
  const row = await findLoginLink(db, tokenHash);
  if (!row) {
    // The link of an address with no account (ticket 180): it proves the
    // address. The account is born now when the first name came with the
    // request (« Créer un compte »), otherwise on « Comment tu t'appelles ? ».
    const signup = await findSignupLink(db, tokenHash);
    if (
      !signup ||
      !usableLink(signup, now).ok ||
      !(await useSignupLink(db, signup.id, now))
    ) {
      throw await refuse();
    }
    setResponseHeader(event, 'Cache-Control', 'no-store');
    if (!signup.firstName) {
      await startPending(
        event,
        { email: signup.email, language: signup.language },
        now,
      );
      return { user: null, pending: true as const };
    }
    const user = await bornWithName(event, {
      email: signup.email,
      firstName: signup.firstName,
      language: signup.language,
    });
    if (!user) throw await refuse();
    return { user, pending: false as const };
  }
  if (!usableLink(row.link, now).ok || row.account.disabledAt) {
    throw await refuse();
  }
  const role = roleOf({
    isSuperAdmin: row.account.isSuperAdmin,
    groupCount: await organizedGroupCount(db, row.account.id),
  });
  const sessionId = await openSession(db, {
    linkId: row.link.id,
    accountId: row.account.id,
    userAgent: getRequestHeader(event, 'user-agent') ?? null,
    now,
  });
  if (!sessionId) throw await refuse();
  const user = { role, accountId: row.account.id, sessionId };
  await setUserSession(event, { user, loggedInAt: now });
  setResponseHeader(event, 'Cache-Control', 'no-store');
  return { user, pending: false as const };
});
