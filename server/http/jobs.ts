import type { Db } from '#server/database/client';
import { recordRun } from '#server/database/dashboard';
import type { JobName } from '#server/utils/dashboard';
import { nowIso } from './context';

/**
 * Runs a scheduled task and leaves the trace of its run, for « Ce qui
 * tourne tout seul » (ticket 127): when, whether it ended well, and the
 * number of things it did. The error is raised again after the trace.
 * @param db - The database.
 * @param name - The task.
 * @param run - The task; it may answer how many things it did.
 * @returns Once done.
 */
export const tracked = async (
  db: Db,
  name: JobName,
  run: () => Promise<number | undefined>,
): Promise<void> => {
  try {
    const done = await run();
    await recordRun(
      db,
      name,
      { ok: true, ...(typeof done === 'number' ? { done } : {}) },
      nowIso(),
    );
  } catch (error) {
    await recordRun(db, name, { ok: false }, nowIso());
    throw error;
  }
};
