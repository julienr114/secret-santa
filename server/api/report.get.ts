import { z } from 'zod';
import { useDb } from '#server/database/client';
import { notFound } from '#server/http/errors';
import { limitRate } from '#server/http/rateLimit';
import { reportTargetOf } from '#server/http/reportTarget';
import { validatedQuery } from '#server/http/validate';
import { REPORT_VIA } from '#server/utils/reports';

// What « Signaler » is about, for the page that asks (ticket 132): the
// name of the list or the event the link opens. Nothing else of it.
const querySchema = z.object({
  via: z.enum(REPORT_VIA),
  token: z.string().min(1).max(200),
});

export default defineEventHandler(async (event) => {
  await limitRate(event, 'ask');
  const { via, token } = await validatedQuery(event, querySchema);
  const target = await reportTargetOf(useDb(event), via, token);
  if (!target) throw notFound('report_target_unknown');
  setResponseHeader(event, 'Cache-Control', 'no-store');
  return { kind: target.kind, label: target.label };
});
