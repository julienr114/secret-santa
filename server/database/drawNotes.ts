import { eq, inArray } from 'drizzle-orm';
import type { Db } from './client';
import { drawNotes, participations, secretSantas } from './schema';
import { yearsOver } from './years';

// The note of a giver about the one they drew (ticket 232): « J'offre autre
// chose à Inès », tied to their participation. Nobody else reads it.

/**
 * The note of a participation.
 * @param db - The database.
 * @param participationId - The giver's participation.
 * @returns The words, or null.
 */
export const findDrawNote = async (
  db: Db,
  participationId: string,
): Promise<string | null> => {
  const [row] = await db
    .select({ text: drawNotes.text })
    .from(drawNotes)
    .where(eq(drawNotes.participationId, participationId))
    .limit(1);
  return row?.text ?? null;
};

/**
 * Writes the note, or changes it.
 * @param db - The database.
 * @param participationId - The giver's participation.
 * @param text - The words.
 * @param now - Now (ISO).
 * @returns Once saved.
 */
export const saveDrawNote = async (
  db: Db,
  participationId: string,
  text: string,
  now: string,
) => {
  await db
    .insert(drawNotes)
    .values({ participationId, text, updatedAt: now })
    .onConflictDoUpdate({
      target: drawNotes.participationId,
      set: { text, updatedAt: now },
    });
};

/**
 * Takes the note away.
 * @param db - The database.
 * @param participationId - The giver's participation.
 * @returns Once deleted.
 */
export const deleteDrawNote = async (db: Db, participationId: string) => {
  await db
    .delete(drawNotes)
    .where(eq(drawNotes.participationId, participationId));
};

/**
 * The notes of a Secret Santa, as statements: a new draw gives other
 * receivers, so what was noted about the old ones goes.
 * @param db - The database.
 * @param editionId - The Secret Santa.
 * @returns The statement.
 */
export const deleteDrawNotesOf = (db: Db, editionId: string) =>
  db
    .delete(drawNotes)
    .where(
      inArray(
        drawNotes.participationId,
        db
          .select({ id: participations.id })
          .from(participations)
          .where(eq(participations.secretSantaId, editionId)),
      ),
    );

/**
 * Forgets the notes of the Secret Santa that are over. Run by the morning
 * task.
 * @param db - The database.
 * @param today - Today (YYYY-MM-DD).
 * @returns How many notes went.
 */
export const forgetDrawNotes = async (
  db: Db,
  today: string,
): Promise<number> => {
  const rows = await db
    .select({
      id: drawNotes.participationId,
      partyId: secretSantas.partyId,
      yearId: secretSantas.yearId,
    })
    .from(drawNotes)
    .innerJoin(participations, eq(participations.id, drawNotes.participationId))
    .innerJoin(secretSantas, eq(secretSantas.id, participations.secretSantaId));
  if (rows.length === 0) return 0;
  const over = await yearsOver(db, rows, today);
  const stale = rows.filter((row) => over.has(row.yearId)).map((row) => row.id);
  await Promise.all(
    Array.from({ length: Math.ceil(stale.length / 50) }, (_, at) =>
      db
        .delete(drawNotes)
        .where(
          inArray(
            drawNotes.participationId,
            stale.slice(at * 50, at * 50 + 50),
          ),
        ),
    ),
  );
  return stale.length;
};
