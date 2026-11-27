import { useDb } from '#server/database/client';
import { listReports } from '#server/database/reports';
import { requireSuperAdmin } from '#server/http/auth';

// « Signalements » (ticket 132, AdminSignalements), for the super-admin:
// the reports, the latest first, those to handle and those handled. The
// message and the address of whoever reported stay on the page of one.
export default defineEventHandler(async (event) => {
  await requireSuperAdmin(event);
  const rows = await listReports(useDb(event));
  return {
    reports: rows.map((row) => ({
      id: row.id,
      kind: row.kind,
      label: row.label,
      reason: row.reason,
      status: row.status,
      createdAt: row.createdAt,
      decidedAt: row.decidedAt,
      others: row.others,
    })),
  };
});
