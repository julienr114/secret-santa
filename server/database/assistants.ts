import { and, desc, eq, gte, isNull, lt, count } from 'drizzle-orm';
import type { Db } from './client';
import {
  accounts,
  assistantCalls,
  assistants,
  type AccountRow,
  type AssistantRow,
} from './schema';
import { newId } from '#server/http/context';
import type { CallWhat, Permission } from '#server/utils/assistant';

// The assistants plugged to an account and what they did (ticket 133,
// docs/spec/v3/assistant.md). A token is kept as its hash, shown once.

/**
 * Plugs an assistant to an account.
 * @param db - The database.
 * @param input - Its name, its token's hash and the permissions given.
 * @param input.accountId - The account.
 * @param input.name - What the account calls it.
 * @param input.tokenHash - The hash of its token.
 * @param input.canWrite - « Modifier » was given.
 * @param input.canClaim - « Cocher pour moi » was given.
 * @param input.canOrganize - « Organiser » was given.
 * @param now - Now (ISO).
 * @returns Its id.
 */
export const createAssistant = async (
  db: Db,
  input: {
    accountId: string;
    name: string;
    tokenHash: string;
    canWrite: boolean;
    canClaim: boolean;
    canOrganize?: boolean;
  },
  now: string,
): Promise<string> => {
  const id = newId();
  await db.insert(assistants).values({ id, ...input, createdAt: now });
  return id;
};

/**
 * The assistant a token belongs to, if still plugged, with its account.
 * @param db - The database.
 * @param tokenHash - The hash of the token.
 * @returns The assistant and its account, or null.
 */
export const findAssistantByToken = async (
  db: Db,
  tokenHash: string,
): Promise<{ assistant: AssistantRow; account: AccountRow } | null> =>
  (await db
    .select({ assistant: assistants, account: accounts })
    .from(assistants)
    .innerJoin(accounts, eq(accounts.id, assistants.accountId))
    .where(
      and(eq(assistants.tokenHash, tokenHash), isNull(assistants.revokedAt)),
    )
    .get()) ?? null;

/**
 * The assistants an account has plugged, still plugged.
 * @param db - The database.
 * @param accountId - The account.
 * @returns Newest first.
 */
export const assistantsOf = (db: Db, accountId: string) =>
  db
    .select()
    .from(assistants)
    .where(
      and(eq(assistants.accountId, accountId), isNull(assistants.revokedAt)),
    )
    .orderBy(desc(assistants.createdAt));

/**
 * Unplugs an assistant at once: its token stops working.
 * @param db - The database.
 * @param accountId - The account it belongs to.
 * @param id - The assistant.
 * @param now - Now (ISO).
 * @returns True when one was unplugged.
 */
export const revokeAssistant = async (
  db: Db,
  accountId: string,
  id: string,
  now: string,
): Promise<boolean> => {
  const done = await db
    .update(assistants)
    .set({ revokedAt: now })
    .where(
      and(
        eq(assistants.id, id),
        eq(assistants.accountId, accountId),
        isNull(assistants.revokedAt),
      ),
    )
    .returning({ id: assistants.id });
  return done.length > 0;
};

/**
 * Notes that an assistant was just used.
 * @param db - The database.
 * @param id - The assistant.
 * @param now - Now (ISO).
 * @returns Once noted.
 */
export const touchAssistant = async (db: Db, id: string, now: string) => {
  await db
    .update(assistants)
    .set({ lastUsedAt: now })
    .where(eq(assistants.id, id));
};

/**
 * Notes one call of an assistant, as the words of a sentence.
 * @param db - The database.
 * @param call - The assistant, the tool and what happened.
 * @param call.assistantId - The assistant.
 * @param call.accountId - Its account.
 * @param call.tool - The tool.
 * @param call.kind - Read, write, claim or organize.
 * @param call.code - `ok`, or the refusal.
 * @param call.what - The words of the sentence.
 * @param at - When (ISO).
 * @returns Once written.
 */
export const logCall = async (
  db: Db,
  call: {
    assistantId: string;
    accountId: string;
    tool: string;
    kind: Permission;
    code: string;
    what: CallWhat;
  },
  at: string,
) => {
  await db.insert(assistantCalls).values({
    id: newId(),
    ...call,
    what: JSON.stringify(call.what),
    at,
  });
};

/**
 * What an account's assistants did since a date, newest first.
 * @param db - The database.
 * @param accountId - The account.
 * @param since - From when (ISO).
 * @returns The calls, with the words parsed.
 */
export const callsOf = async (db: Db, accountId: string, since: string) =>
  (
    await db
      .select()
      .from(assistantCalls)
      .where(
        and(
          eq(assistantCalls.accountId, accountId),
          gte(assistantCalls.at, since),
        ),
      )
      .orderBy(desc(assistantCalls.at))
      .limit(200)
  ).map((row) => ({
    id: row.id,
    assistantId: row.assistantId,
    tool: row.tool,
    code: row.code,
    at: row.at,
    what: JSON.parse(row.what) as CallWhat,
  }));

/**
 * How many calls of a kind went through today for an assistant.
 * @param db - The database.
 * @param assistantId - The assistant.
 * @param kind - Write, claim or organize.
 * @param dayStart - The start of the day (ISO).
 * @returns The count.
 */
export const doneToday = async (
  db: Db,
  assistantId: string,
  kind: Permission,
  dayStart: string,
): Promise<number> => {
  const [row] = await db
    .select({ n: count() })
    .from(assistantCalls)
    .where(
      and(
        eq(assistantCalls.assistantId, assistantId),
        eq(assistantCalls.kind, kind),
        eq(assistantCalls.code, 'ok'),
        gte(assistantCalls.at, dayStart),
      ),
    );
  return row?.n ?? 0;
};

/**
 * How many times one tool went through today for an assistant.
 * @param db - The database.
 * @param assistantId - The assistant.
 * @param tool - The tool.
 * @param dayStart - The start of the day (ISO).
 * @returns The count.
 */
export const doneTodayTool = async (
  db: Db,
  assistantId: string,
  tool: string,
  dayStart: string,
): Promise<number> => {
  const [row] = await db
    .select({ n: count() })
    .from(assistantCalls)
    .where(
      and(
        eq(assistantCalls.assistantId, assistantId),
        eq(assistantCalls.tool, tool),
        eq(assistantCalls.code, 'ok'),
        gte(assistantCalls.at, dayStart),
      ),
    );
  return row?.n ?? 0;
};

/**
 * Forgets what was done before a date (30 days).
 * @param db - The database.
 * @param before - Before when (ISO).
 * @returns Once forgotten.
 */
export const forgetCalls = async (db: Db, before: string) => {
  await db.delete(assistantCalls).where(lt(assistantCalls.at, before));
};
