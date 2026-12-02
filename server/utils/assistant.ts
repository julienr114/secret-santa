import type { IdeaView } from './lists';

// The assistant (ticket 133, docs/spec/v3/assistant.md): which tool needs
// which permission, the refusals, the daily caps, and the few rules that
// shape what a reply may say. Pure. The list of tools is closed: a test
// compares it with the spec, and walks every reply for a draw result.

/** The four permissions: « Lire » is always there. */
export const PERMISSIONS = ['read', 'write', 'claim', 'organize'] as const;
export type Permission = (typeof PERMISSIONS)[number];

/** Every tool, and the permission it needs. Nothing else exists. */
export const TOOLS = {
  whoami: 'read',
  list_my_lists: 'read',
  list_lists_shared_with_me: 'read',
  get_list: 'read',
  list_my_people: 'read',
  list_my_events: 'read',
  list_my_claims: 'read',
  add_line: 'write',
  update_line: 'write',
  remove_line: 'write',
  update_profile: 'write',
  claim_idea: 'claim',
  unclaim_idea: 'claim',
  create_event: 'organize',
  create_secret_santa: 'organize',
  update_secret_santa: 'organize',
  add_participants: 'organize',
  remove_participant: 'organize',
} as const satisfies Record<string, Permission>;
export type ToolName = keyof typeof TOOLS;
export const TOOL_NAMES = Object.keys(TOOLS) as ToolName[];

/** What an assistant was given. */
export type Granted = {
  write: boolean;
  claim: boolean;
  organize: boolean;
};

/**
 * What an assistant row was given.
 * @param assistant - Its permissions as stored.
 * @param assistant.canWrite - « Modifier ».
 * @param assistant.canClaim - « Cocher pour moi ».
 * @param assistant.canOrganize - « Organiser ».
 * @returns The permissions beyond reading.
 */
export const grantedOf = (assistant: {
  canWrite: boolean;
  canClaim: boolean;
  canOrganize: boolean;
}): Granted => ({
  write: assistant.canWrite,
  claim: assistant.canClaim,
  organize: assistant.canOrganize,
});

/**
 * Whether an assistant may call a tool.
 * @param granted - Its permissions.
 * @param tool - The tool.
 * @returns True when its permission was given.
 */
export const mayCall = (granted: Granted, tool: ToolName): boolean =>
  TOOLS[tool] === 'read' || granted[TOOLS[tool]];

/**
 * At most this many, by day and by assistant: 50 writes, 10 ticks, and 50
 * calls of « Organiser », of which 2 events and 2 Secret Santa at most
 * (`DAILY_TOOL`).
 */
export const DAILY = { write: 50, claim: 10, organize: 50 } as const;

/** The tools that create something: at most this many a day, by assistant. */
export const DAILY_TOOL = { create_event: 2, create_secret_santa: 2 } as const;

/**
 * Whether a tool that creates something reached its own cap of the day.
 * @param tool - The tool.
 * @param doneToday - How many times it went through today.
 * @returns True from the cap on; other tools have none of their own.
 */
export const toolCapReached = (tool: ToolName, doneToday: number): boolean =>
  tool in DAILY_TOOL &&
  doneToday >= DAILY_TOOL[tool as keyof typeof DAILY_TOOL];

/**
 * Whether the day's cap is reached.
 * @param kind - The kind of call.
 * @param doneToday - How many such calls went through today.
 * @returns True from the cap on; reading has none.
 */
export const capReached = (kind: Permission, doneToday: number): boolean =>
  kind !== 'read' && doneToday >= DAILY[kind];

/** The refusals, the same for every tool. */
export const REFUSALS = [
  'not_found',
  'not_allowed',
  'refused',
  'limit',
  'paused',
] as const;
export type Refusal = (typeof REFUSALS)[number];

/**
 * A sentence for a refusal of the application, without a first name. A
 * code it does not know says nothing more than that.
 * @param code - The code of the application's own refusal.
 * @returns A short English sentence.
 */
export const reasonOf = (code: string): string =>
  ({
    taken: 'Someone already gives this gift idea.',
    idea_claimed: 'Someone gives this gift idea, so it cannot become a title.',
    empty_idea: 'The gift idea has no text and no link.',
    limit_ideas: 'This gift list has reached its limit of gift ideas.',
    limit_people: 'This gift list has reached its limit of people.',
    anonymous_mode: 'Your anonymous mode is on for this gift list.',
    member_linked: 'This person chooses their own name and icon.',
    participants_locked: 'This Secret Santa is already drawn.',
    already_participating: 'This person already takes part.',
    date_past: 'The date is already past.',
    edition_closed: 'This Secret Santa is closed.',
    secret_santa_limit_reached:
      'This account already organises as many Secret Santa as it may.',
    secret_santa_paused: 'New Secret Santa are paused.',
    signups_paused: 'New events are paused.',
    too_many_requests: 'Too many calls, slow down.',
  })[code] ?? 'The application refuses this.';

/** How many days what an assistant did stays shown. */
export const CALLS_KEPT_DAYS = 30;

/**
 * The day from which calls are still kept.
 * @param now - Now (ISO).
 * @returns The ISO instant, 30 days before.
 */
export const callsKeptSince = (now: string): string =>
  new Date(Date.parse(now) - CALLS_KEPT_DAYS * 86_400_000).toISOString();

/**
 * What a line says of who gives it, for an assistant: never a name, never
 * a number of people, and nothing at all on my own part.
 * @param view - What the line shows to the one looking.
 * @param own - Whether it is on my own part of the list.
 * @param title - Whether it is a title: never ticked.
 * @returns The state, or null when none may be said.
 */
export const stateOfIdea = (
  view: IdeaView,
  own: boolean,
  title: boolean,
): 'free' | 'taken' | 'open_group' | 'mine' | null => {
  if (own || title) return null;
  if (view.kind === 'free') return 'free';
  if (view.kind === 'mine') return 'mine';
  if (view.kind === 'taken') return 'taken';
  if (view.mine) return 'mine';
  return view.closed ? 'taken' : 'open_group';
};

/**
 * A text written by someone, cut to its longest length.
 * @param text - The text.
 * @param max - Its longest length.
 * @returns The text, cut; null stays null.
 */
export const clip = <T extends string | null | undefined>(
  text: T,
  max: number,
): T => (typeof text === 'string' ? (text.slice(0, max) as T) : text);

/** How many assistants one account may keep plugged. */
export const MAX_ASSISTANTS = 10;

/** What a token starts with, to be recognised in a log or a paste. */
export const TOKEN_PREFIX = 'utt_';

/**
 * The token of a request.
 * @param header - Its `Authorization` header.
 * @returns The bearer token, or null.
 */
export const bearerOf = (header: string | null | undefined): string | null => {
  const match = /^Bearer\s+(\S+)$/i.exec(header ?? '');
  return match?.[1] ?? null;
};

/** What a call did, as the words of a sentence of « Mes assistants ». */
export type CallWhat =
  | { key: 'read'; tool: ToolName; list?: string; event?: string }
  | { key: 'added'; idea: string; list: string }
  | { key: 'addedTitle'; idea: string; list: string }
  | { key: 'changed'; idea: string; list: string }
  | { key: 'removed'; idea: string; list: string }
  | { key: 'profile'; name: string }
  | { key: 'claimed'; idea: string; list: string }
  | { key: 'unclaimed'; idea: string; list: string }
  | { key: 'eventCreated'; event: string }
  | { key: 'santaChanged'; santa: string; event: string }
  | { key: 'participantRemoved'; santa: string; event: string }
  | { key: 'prepared'; santa: string; event: string; count: number }
  | { key: 'refused'; tool: ToolName; code: Refusal };

/** What a call wrote or ticked, against what it only read. */
export const KIND_OF_CALL = (tool: ToolName): Permission => TOOLS[tool];
