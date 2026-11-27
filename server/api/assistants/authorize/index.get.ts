import { z } from 'zod';
import { requireAccount } from '#server/http/auth';
import { kvOf, readRecord } from '#server/http/oauth';
import { redirectPlace, type RequestRecord } from '#server/utils/oauth';

// What an AI asks (ticket 133, AssistantAutoriser): its name, and where
// the person goes back to, read before deciding. Gone after a quarter of
// an hour.
const querySchema = z.object({ demande: z.string().min(1).max(100) });

export default defineEventHandler(async (event) => {
  await requireAccount(event);
  const { demande } = querySchema.parse(getQuery(event));
  const record = await readRecord<RequestRecord>(
    kvOf(event),
    `request:${demande}`,
  );
  if (!record) {
    throw createError({ statusCode: 404, statusMessage: 'request_gone' });
  }
  setResponseHeader(event, 'cache-control', 'no-store');
  return {
    name: record.clientName,
    place: redirectPlace(record.redirectUri),
  };
});
