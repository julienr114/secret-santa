import { z } from 'zod';
import type { Db } from '#server/database/client';
import {
  doneToday,
  doneTodayTool,
  logCall,
  touchAssistant,
} from '#server/database/assistants';
import { countUp } from '#server/database/counters';
import { isSwitchOn } from '#server/database/switches';
import type { AccountRow, AssistantRow } from '#server/database/schema';
import {
  TOOLS,
  TOOL_NAMES,
  capReached,
  grantedOf,
  mayCall,
  reasonOf,
  toolCapReached,
  type CallWhat,
  type Refusal,
  type ToolName,
} from '#server/utils/assistant';
import { INSTRUCTIONS, toolHeader } from '#server/utils/assistantDoc';
import {
  TOOL_SPECS,
  isRefusal,
  type Ctx,
  type Outcome,
} from '#server/assistant/tools';

// The MCP endpoint of the assistant (ticket 133), stateless, over
// Streamable HTTP: one JSON-RPC message in, one reply out. `initialize`,
// `ping`, `tools/list` and `tools/call` are all it speaks. The calls go
// through `callTool`, which checks the switch, the permission and the
// cap of the day before a tool runs, and notes what happened.

const PROTOCOLS = ['2025-06-18', '2025-03-26', '2024-11-05'] as const;

/** The reply of a tool: its data, or one of the refusals. */
export type ToolReply = {
  content: { type: 'text'; text: string }[];
  structuredContent?: unknown;
  isError?: true;
};

const said = (data: unknown): ToolReply => ({
  content: [{ type: 'text', text: JSON.stringify(data) }],
  structuredContent: data,
});

const refusalReply = (code: Refusal, reason?: string): ToolReply => ({
  isError: true,
  content: [
    {
      type: 'text',
      text: JSON.stringify({ error: code, ...(reason ? { reason } : {}) }),
    },
  ],
});

/**
 * What the application's own error means for an assistant: nothing found,
 * a limit, or a refusal with a sentence.
 * @param error - What was thrown by the application's functions.
 * @returns The refusal to say, or null for an error that is a fault.
 */
const refusalOfError = (
  error: unknown,
): { code: Refusal; reason?: string } | null => {
  const status = (error as { statusCode?: number })?.statusCode;
  const message = String(
    (error as { statusMessage?: string })?.statusMessage ?? '',
  );
  if (status === 404) return { code: 'not_found' };
  if (status === 429) return { code: 'limit', reason: reasonOf(message) };
  if (status && status >= 400 && status < 500) {
    return { code: 'refused', reason: reasonOf(message) };
  }
  return null;
};

/**
 * Runs one tool for an assistant, and notes it.
 * @param base - The database, the assistant, its account and the key.
 * @param base.db - The database.
 * @param base.account - The account.
 * @param base.assistant - The assistant.
 * @param base.dataKey - The key of the personal links.
 * @param name - The tool asked for.
 * @param args - Its arguments.
 * @param now - Now (ISO).
 * @returns Its reply.
 */
export const callTool = async (
  base: {
    db: Db;
    account: AccountRow;
    assistant: AssistantRow;
    dataKey: CryptoKey;
  },
  name: ToolName,
  args: unknown,
  now: string,
): Promise<ToolReply> => {
  const { db, assistant } = base;
  const ctx: Ctx = { ...base, now };
  const kind = TOOLS[name];
  const note = async (code: string, what: CallWhat) => {
    await Promise.all([
      logCall(
        db,
        {
          assistantId: assistant.id,
          accountId: assistant.accountId,
          tool: name,
          kind,
          code,
          what,
        },
        now,
      ),
      touchAssistant(db, assistant.id, now),
      countUp(db, 'assistant_calls', now.slice(0, 10)),
    ]);
  };
  const refused = async (code: Refusal, reason?: string) => {
    await note(code, { key: 'refused', tool: name, code });
    return refusalReply(code, reason);
  };
  // The administrator stopped the assistants: all of them, reading too.
  if (await isSwitchOn(db, 'assistants')) return refused('paused');
  if (!mayCall(grantedOf(assistant), name)) return refused('not_allowed');
  if (
    capReached(
      kind,
      kind === 'read'
        ? 0
        : await doneToday(
            db,
            assistant.id,
            kind,
            `${now.slice(0, 10)}T00:00:00.000Z`,
          ),
    )
  ) {
    return refused('limit');
  }
  // The tools that create an event or a Secret Santa have a cap of their own.
  if (
    toolCapReached(
      name,
      await doneTodayTool(
        db,
        assistant.id,
        name,
        `${now.slice(0, 10)}T00:00:00.000Z`,
      ),
    )
  ) {
    return refused('limit');
  }
  const spec = TOOL_SPECS[name];
  const parsed = (spec.input as z.ZodType).safeParse(args ?? {});
  if (!parsed.success) {
    return refused('refused', 'The arguments do not fit the tool.');
  }
  try {
    const outcome: Outcome = await (
      spec.run as (ctx: Ctx, args: unknown) => Promise<Outcome>
    )(ctx, parsed.data);
    await note('ok', outcome.what);
    return said(outcome.data);
  } catch (error) {
    if (isRefusal(error)) {
      return refused(error.refusal.code, error.refusal.reason);
    }
    const mapped = refusalOfError(error);
    if (mapped) return refused(mapped.code, mapped.reason);
    throw error;
  }
};

/** The tools the assistant may call, as `tools/list` says them. */
const toolsListed = (assistant: AssistantRow) =>
  TOOL_NAMES.filter((name) => mayCall(grantedOf(assistant), name)).map(
    (name) => ({
      name,
      // What it does and when to use it, its title and its annotations
      // (ticket 183): fixed texts, never anything from the database.
      ...toolHeader(name, TOOL_SPECS[name].description),
      inputSchema: z.toJSONSchema(TOOL_SPECS[name].input as z.ZodType, {
        io: 'input',
      }),
    }),
  );

type Rpc = {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: unknown;
};

const error = (id: Rpc['id'], code: number, message: string) => ({
  jsonrpc: '2.0' as const,
  id: id ?? null,
  error: { code, message },
});

/**
 * Answers one JSON-RPC message.
 * @param base - The database, the assistant, its account and the key.
 * @param base.db - The database.
 * @param base.account - The account.
 * @param base.assistant - The assistant.
 * @param base.dataKey - The key of the personal links.
 * @param message - The message.
 * @param now - Now (ISO).
 * @returns The reply, or null for a notification.
 */
export const answer = async (
  base: {
    db: Db;
    account: AccountRow;
    assistant: AssistantRow;
    dataKey: CryptoKey;
  },
  message: unknown,
  now: string,
) => {
  const rpc = (message ?? {}) as Rpc;
  if (rpc.jsonrpc !== '2.0' || typeof rpc.method !== 'string') {
    return error(rpc.id, -32600, 'Invalid request');
  }
  // A notification has no id and no reply.
  if (rpc.id === undefined) return null;
  const ok = (result: unknown) => ({
    jsonrpc: '2.0' as const,
    id: rpc.id!,
    result,
  });
  switch (rpc.method) {
    case 'initialize': {
      const asked = (rpc.params as { protocolVersion?: string } | undefined)
        ?.protocolVersion;
      return ok({
        protocolVersion: PROTOCOLS.find((p) => p === asked) ?? PROTOCOLS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: {
          name: 'under-the-tree',
          title: 'Under the Tree',
          version: '1',
        },
        instructions: INSTRUCTIONS,
      });
    }
    case 'ping':
      return ok({});
    case 'tools/list':
      return ok({ tools: toolsListed(base.assistant) });
    case 'tools/call': {
      const params = (rpc.params ?? {}) as {
        name?: string;
        arguments?: unknown;
      };
      const name = params.name as ToolName;
      if (!TOOL_NAMES.includes(name)) {
        return error(rpc.id, -32602, 'Unknown tool');
      }
      return ok(await callTool(base, name, params.arguments, now));
    }
    default:
      return error(rpc.id, -32601, 'Method not found');
  }
};
