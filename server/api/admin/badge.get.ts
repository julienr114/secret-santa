import { useDb } from '#server/database/client';
import { openReportsCount } from '#server/database/reports';
import { requireSuperAdmin } from '#server/http/auth';
import { adminBadge } from '#server/utils/dashboard';

// The badge of the « Admin » tab (ticket 127): only what waits for a
// decision, the reports of pages (docs/spec/v3/administration.md).
export default defineEventHandler(async (event) => {
  await requireSuperAdmin(event);
  return {
    count: adminBadge({ openReports: await openReportsCount(useDb(event)) }),
  };
});
