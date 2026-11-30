import { z } from 'zod';
import { useDb } from '#server/database/client';
import { createReport } from '#server/database/reports';
import { appUrl, nowIso, secretsOf } from '#server/http/context';
import { sendEmails } from '#server/http/email';
import { notFound } from '#server/http/errors';
import { limitRate } from '#server/http/rateLimit';
import { reportTargetOf } from '#server/http/reportTarget';
import { validatedBody } from '#server/http/validate';
import { buildReportAck } from '#server/utils/moderationEmail';
import {
  REPORT_REASONS,
  REPORT_VIA,
  looksLikeEmail,
} from '#server/utils/reports';
import { LOCALES, localeOf } from '#shared/i18n';

// « Signaler cette page » (ticket 132, Signaler): whoever opened a page by
// its link says what is wrong, without an account. Nothing is changed by
// a report: the administrator reads it and decides. The reply address,
// when given, only serves to answer; the author of the page never sees
// who reported.
const bodySchema = z.object({
  via: z.enum(REPORT_VIA),
  token: z.string().min(1).max(200),
  reason: z.enum(REPORT_REASONS),
  message: z.string().trim().max(1000).default(''),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254)
    .refine(looksLikeEmail)
    .optional()
    .or(z.literal('').transform(() => undefined)),
  locale: z.enum(LOCALES).default('fr'),
});

export default defineEventHandler(async (event) => {
  await limitRate(event, 'ask');
  const body = await validatedBody(event, bodySchema);
  const db = useDb(event);
  const target = await reportTargetOf(db, body.via, body.token);
  if (!target) throw notFound('report_target_unknown');
  await createReport(
    db,
    {
      ...target,
      reason: body.reason,
      message: body.message,
      replyEmail: body.email ?? null,
      locale: body.locale,
    },
    nowIso(),
  );
  // The acknowledgement leaves like a login link: whoever asked for it
  // must get it, whatever the pause of the emails.
  if (body.email && secretsOf(event).resendApiKey) {
    await sendEmails(
      event,
      [
        {
          ...buildReportAck(
            appUrl(event, '/', localeOf(body.locale)),
            localeOf(body.locale),
          ),
          to: body.email,
          locale: localeOf(body.locale),
        },
      ],
      { db, login: true },
    ).catch(() => undefined);
  }
  return { ok: true };
});
