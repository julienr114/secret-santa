// « Signaler » and the decisions of the administrator (ticket 132,
// Signaler, AdminSignalement). Pure. Nothing is written on a simple
// report: the content is first made unreachable, never erased.

/** Why a page is reported, as the form offers it. */
export const REPORT_REASONS = [
  'illegal',
  'harassment',
  'privacy',
  'scam',
  'other',
] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

/** The rule of the « règles d'usage » each reason points at. */
export type UsageRule =
  'illegal' | 'harassment' | 'others' | 'advertising' | 'other';

const RULE_OF: Record<ReportReason, UsageRule> = {
  illegal: 'illegal',
  harassment: 'harassment',
  privacy: 'others',
  scam: 'advertising',
  other: 'other',
};

/**
 * The rule a reason points at.
 * @param reason - The reason of the report.
 * @returns The rule, to name in the email to its author.
 */
export const ruleOf = (reason: string): UsageRule =>
  RULE_OF[reason as ReportReason] ?? 'other';

/** The pages that can be reported, by the link they were opened with. */
export const REPORT_VIA = ['list', 'invitation', 'personal', 'join'] as const;
export type ReportVia = (typeof REPORT_VIA)[number];

/** What is reported: a list by its link, or a page of an event. */
export type ReportKind = 'list' | 'party';

/** What the administrator may decide. */
export const DECISIONS = [
  'close',
  'stop_link',
  'cut_emails',
  'suspend',
  'delete_list',
  'reopen',
] as const;
export type Decision = (typeof DECISIONS)[number];

/** Where a report stands: waiting, or the decision taken. */
export type ReportStatus =
  | 'open'
  | 'closed'
  | 'link_stopped'
  | 'emails_cut'
  | 'account_suspended'
  | 'list_deleted';

/**
 * The decisions that make sense for what is reported: closing always; the
 * public link of a list; the emails of an event; the account of whoever
 * wrote it, when there is one; deleting a list that is still there
 * (ticket 202, V3AdminSignalementSupprimer: the fourth, after the others).
 * @param kind - What is reported.
 * @param hasOwner - Whether the account that wrote it is known.
 * @param listThere - Whether the reported list still exists.
 * @returns The decisions offered, in the order of the screen.
 */
export const decisionsFor = (
  kind: ReportKind,
  hasOwner: boolean,
  listThere = true,
): Decision[] => [
  'close',
  ...(kind === 'list' ? (['stop_link'] as const) : (['cut_emails'] as const)),
  ...(hasOwner ? (['suspend'] as const) : []),
  ...(kind === 'list' && listThere ? (['delete_list'] as const) : []),
];

/**
 * Whether a decision already taken can be taken back: deleting a list
 * cannot be undone, so its report stays decided.
 * @param status - Where the report stands.
 * @returns True when « Revenir sur la décision » makes sense.
 */
export const canReopen = (status: string): boolean =>
  status !== 'open' && status !== 'list_deleted';

/** The status a decision leaves. */
export const STATUS_OF: Record<Exclude<Decision, 'reopen'>, ReportStatus> = {
  close: 'closed',
  stop_link: 'link_stopped',
  cut_emails: 'emails_cut',
  suspend: 'account_suspended',
  delete_list: 'list_deleted',
};

/**
 * Whether a decision tells the author of the content: a report closed
 * with nothing to remove says nothing to anybody but the reporter.
 * @param decision - The decision.
 * @returns True when the author gets the reason, the rule and how to
 *   contest.
 */
export const tellsAuthor = (decision: Decision): boolean =>
  decision !== 'close' && decision !== 'reopen';

/** A year, in days: the journal of moderation is kept that long. */
const KEPT_DAYS = 365;

/**
 * The date before which the journal of moderation is forgotten.
 * @param now - ISO date.
 * @returns ISO date.
 */
export const moderationKeptSince = (now: string): string =>
  new Date(Date.parse(now) - KEPT_DAYS * 86_400_000).toISOString();

/**
 * Whether an address looks like a web address: refused in a free text of
 * a report is not needed, but in a reply address a link is no address.
 * @param email - What was typed.
 * @returns True for an address with no « http ».
 */
export const looksLikeEmail = (email: string): boolean =>
  /^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(email);
