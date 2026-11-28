import { z } from 'zod';
import { useDb } from '#server/database/client';
import {
  findAccountByEmail,
  latestLoginCode,
  latestSignupCode,
  openSessionFor,
  tryLoginCode,
  trySignupCode,
  useLoginCode,
  useSignupCode,
} from '#server/database/accounts';
import { countUp } from '#server/database/counters';
import { organizedGroupCount } from '#server/database/groups';
import { nowIso, secretsOf } from '#server/http/context';
import { knownDeviceOf } from '#server/http/device';
import { accountEmailSchema } from '#server/utils/accounts';
import { roleOf } from '#server/utils/auth';
import { codePrint, codeState } from '#server/utils/loginCode';
import { bornWithName, startPending } from '#server/http/signup';

// The six digits of the installed app (ticket 123, ConnexionCode): the
// latest code of the address, on the device that asked, within 15
// minutes, once; each try counts, and the sixth is refused even right.
// A wrong code, an unknown address, another device: the same refusal.
const bodySchema = z.object({
  email: accountEmailSchema,
  code: z.string().regex(/^\d{6}$/),
});

export default defineEventHandler(async (event) => {
  const db = useDb(event);
  const now = nowIso();
  const refuse = async () => {
    await countUp(db, 'login_failed', now.slice(0, 10));
    return createError({
      statusCode: 401,
      statusMessage: 'login_code_invalid',
    });
  };
  const parsed = bodySchema.safeParse(await readBody(event).catch(() => null));
  if (!parsed.success) throw await refuse();
  const account = await findAccountByEmail(db, parsed.data.email);
  if (account?.disabledAt) throw await refuse();
  // An address with no account has its code in its own table (ticket 180).
  const row = account
    ? await latestLoginCode(db, account.id)
    : await latestSignupCode(db, parsed.data.email);
  if (!row || codeState(row, now) !== 'open') throw await refuse();
  // Counted before comparing: two tries at once never both pass.
  const counted = account
    ? await tryLoginCode(db, row.id)
    : await trySignupCode(db, row.id);
  if (!counted) throw await refuse();
  const device = await knownDeviceOf(event);
  const matches =
    device !== null &&
    (await codePrint(parsed.data.code, device, secretsOf(event).dataKey)) ===
      row.codePrint;
  const used =
    matches &&
    (account
      ? await useLoginCode(db, row.id, now)
      : await useSignupCode(db, row.id, now));
  if (!used) throw await refuse();
  setResponseHeader(event, 'Cache-Control', 'no-store');
  if (!account) {
    const signup = row as typeof row & {
      firstName: string | null;
      language: 'fr' | 'en' | 'de';
    };
    if (!signup.firstName) {
      await startPending(
        event,
        { email: parsed.data.email, language: signup.language },
        now,
      );
      return { user: null, pending: true as const };
    }
    const user = await bornWithName(event, {
      email: parsed.data.email,
      firstName: signup.firstName,
      language: signup.language,
    });
    if (!user) throw await refuse();
    return { user, pending: false as const };
  }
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
  await setUserSession(event, { user, loggedInAt: now });
  setResponseHeader(event, 'Cache-Control', 'no-store');
  return { user, pending: false as const };
});
