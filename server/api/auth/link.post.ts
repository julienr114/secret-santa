import { z } from 'zod';
import { useDb } from '#server/database/client';
import { refuseWhileSignupsPaused } from '#server/http/pauses';
import {
  findAccountByEmail,
  findPersonByEmail,
  recentLinkRequests,
  replaceLoginCode,
  replaceLoginLink,
  replaceSignupCode,
  replaceSignupLink,
} from '#server/database/accounts';
import { deviceOf } from '#server/http/device';
import { codeOf, codePrint } from '#server/utils/loginCode';
import { appUrl, ipHashOf, nowIso, secretsOf } from '#server/http/context';
import { sendEmails } from '#server/http/email';
import { validatedBody } from '#server/http/validate';
import { accountEmailSchema, superAdminEmails } from '#server/utils/accounts';
import { LINK_LIMITS, linkVerdict } from '#server/utils/limits';
import { generateToken, hashToken } from '#server/utils/crypto';
import { buildCodeEmail, buildLoginEmail } from '#server/utils/loginEmail';
import { safeNext } from '#shared/utils/safeNext';
import { localeOf } from '#shared/i18n';
import { nameSchema } from '#server/utils/people';

// Asks for a login link (README 22.5). The answer is the same whether the
// address had an account or not, so that accounts cannot be listed.
// Sign-up is open, but an address with no account gets none here (ticket
// 180): its link or code proves it, and the account is born then, with its
// first name (`/api/auth/confirm`, `/api/auth/name`): a plain one that can
// create no group (README 22.2), a super-admin when declared in
// NUXT_SUPER_ADMIN_EMAILS, with the language of the participant an
// organiser registered with that address, if any. Only a disabled account
// gets no link. Limited (lot 38 A, README 8.4): 3 links per address and
// per hour, 20 per client address, a cap for the whole app per day; a
// client is refused, an address is answered the same without an email.
const bodySchema = z.object({
  email: accountEmailSchema,
  // Where to go back after logging in: an invitation or a personal page.
  next: z.string().max(100).optional(),
  // Given on « Créer un compte »: the first name the new account is born
  // with. Ignored for an address that has an account.
  firstName: nameSchema.optional(),
  // The installed app (ticket 123): a code of six digits instead of a
  // link, bound to this device.
  code: z.boolean().optional(),
});

export default defineEventHandler(async (event) => {
  const { email, next, firstName, code } = await validatedBody(
    event,
    bodySchema,
  );
  const db = useDb(event);
  const secrets = secretsOf(event);
  const now = nowIso();
  const ipHash = await ipHashOf(event);
  const declared = superAdminEmails(secrets.superAdminEmails).includes(email);
  const existing = await findAccountByEmail(db, email);

  const recent = await recentLinkRequests(db, {
    accountId: existing?.id ?? null,
    email,
    ipHash,
    now,
  });
  const verdict = linkVerdict(recent, {
    perEmail: secrets.linkRequestsPerEmail,
    perIp: secrets.linkRequestsPerIp,
    perDay: LINK_LIMITS.perDay,
  });
  // A client that asks too much: this says nothing of any address.
  if (verdict === 'refuse') {
    throw createError({
      statusCode: 429,
      statusMessage: 'too_many_requests',
    });
  }
  setResponseHeader(event, 'Cache-Control', 'no-store');
  // An address already sent enough links, or a day when the app sent too
  // many: the same answer, and no email.
  if (verdict === 'silent') return { ok: true };

  // No new account while sign-ups are suspended (ticket 129).
  if (!existing) await refuseWhileSignupsPaused(db, declared);
  if (existing?.disabledAt) return { ok: true };
  // An address with no account gets no account yet (ticket 180): its link
  // or code proves it, and the account is born with its first name. Where
  // the link is asked from, the answer is the same.
  const person = existing ? null : await findPersonByEmail(db, email);
  const language = existing?.language ?? localeOf(person?.language);
  const target = existing ?? { email, language };

  // The installed app: a code, and the email without a link (ticket 123).
  if (code) {
    const value = codeOf(() => crypto.getRandomValues(new Uint32Array(1)));
    const print = await codePrint(
      value,
      await deviceOf(event),
      secrets.dataKey,
    );
    if (existing) {
      await replaceLoginCode(db, {
        accountId: existing.id,
        codePrint: print,
        ipHash,
        now,
      });
    } else {
      await replaceSignupCode(db, {
        email,
        firstName: firstName ?? null,
        language,
        codePrint: print,
        ipHash,
        now,
      });
    }
    await sendEmails(
      event,
      [{ ...buildCodeEmail(value, target.language), to: target.email }],
      { db, login: true },
    );
    setResponseHeader(event, 'Cache-Control', 'no-store');
    return secrets.devLoginLinks ? { ok: true, devCode: value } : { ok: true };
  }

  const token = generateToken();
  const tokenHash = await hashToken(token);
  if (existing) {
    await replaceLoginLink(db, {
      accountId: existing.id,
      tokenHash,
      ipHash,
      now,
    });
  } else {
    await replaceSignupLink(db, {
      email,
      firstName: firstName ?? null,
      language,
      tokenHash,
      ipHash,
      now,
    });
  }
  const back = safeNext(next);
  const link = appUrl(
    event,
    `/login/${token}${back ? `?next=${encodeURIComponent(back)}` : ''}`,
    target.language,
  );
  // A failed send changes nothing to the answer: the user asks again.
  await sendEmails(
    event,
    [{ ...buildLoginEmail(link, target.language), to: target.email }],
    { db, login: true },
  );
  setResponseHeader(event, 'Cache-Control', 'no-store');
  return secrets.devLoginLinks ? { ok: true, devLink: link } : { ok: true };
});
