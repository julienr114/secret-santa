// The news of an account (« Quoi de neuf », the red dots, ticket 120;
// README 22.22): what happened that concerns me, with the place to go
// and see it. Pure. A news never carries what its reader may not see:
// never a result of a draw, never the name of whoever asks for ideas.

/** What happened. */
export const NEWS_KINDS = [
  'envelope',
  'hint_request',
  'list_invite',
  'reminder',
  'new_ideas',
  'receiver_ideas',
  'ticked',
  'joined_gift',
  'revealed',
  'palmares',
  'joined',
  'all_viewed',
  // Ticket 231: someone else than a participant opened their personal link.
  'wrong_link',
  'santa_added',
  'list_shared',
  'game_open',
  'followed_ideas',
  'followed_person',
  // Ticket 132: the administrator stopped the public link of my list.
  'link_stopped',
  // Ticket 178: a thing I had news of is gone; its old news went with it,
  // this one line stays, with the name and the emoji it had.
  'santa_deleted',
  'list_deleted',
  'party_deleted',
  // An event deleted while a Secret Santa of it was drawn: someone may
  // already have bought a gift, so it presses.
  'party_deleted_drawn',
] as const;
export type NewsKind = (typeof NEWS_KINDS)[number];

/**
 * The place a news points at, and the gesture that makes it seen:
 * `santa`, my page of a Secret Santa; `follow`, the follow-up of one I
 * organise; `game`, « Devine qui »; `list`, a list; `party`, an event;
 * `gone`, a thing that no longer exists: nothing to open, nothing to see.
 */
export const NEWS_TARGETS = [
  'santa',
  'follow',
  'game',
  'list',
  'party',
  'gone',
] as const;
export type NewsTarget = (typeof NEWS_TARGETS)[number];

/** README 22.22: « ce qui presse », and « le reste ». */
export type NewsLevel = 'urgent' | 'other';

/** The level and the place of each kind. */
export const NEWS_SHAPE: Record<
  NewsKind,
  { level: NewsLevel; target: NewsTarget }
> = {
  envelope: { level: 'urgent', target: 'santa' },
  hint_request: { level: 'urgent', target: 'santa' },
  list_invite: { level: 'urgent', target: 'list' },
  reminder: { level: 'urgent', target: 'follow' },
  new_ideas: { level: 'other', target: 'list' },
  receiver_ideas: { level: 'other', target: 'santa' },
  ticked: { level: 'other', target: 'list' },
  joined_gift: { level: 'other', target: 'list' },
  revealed: { level: 'other', target: 'santa' },
  palmares: { level: 'other', target: 'game' },
  joined: { level: 'other', target: 'party' },
  all_viewed: { level: 'other', target: 'follow' },
  wrong_link: { level: 'other', target: 'follow' },
  // Ticket 117: an organiser put me in their Secret Santa; someone who
  // manages a list made me a member of its event to see it.
  santa_added: { level: 'other', target: 'santa' },
  list_shared: { level: 'other', target: 'list' },
  // Ticket 142: « Devine qui » opens, « À toi de jouer » has its line.
  game_open: { level: 'other', target: 'game' },
  // Ticket 122: a list, or a person of it, that I follow.
  followed_ideas: { level: 'other', target: 'list' },
  followed_person: { level: 'other', target: 'list' },
  link_stopped: { level: 'urgent', target: 'list' },
  santa_deleted: { level: 'other', target: 'gone' },
  list_deleted: { level: 'other', target: 'gone' },
  party_deleted: { level: 'other', target: 'gone' },
  party_deleted_drawn: { level: 'urgent', target: 'gone' },
};

/**
 * « Me prévenir », « Par email » (ticket 121, README 22.22): a summary
 * in the morning (the default), an email at each news, or none but the
 * login ones.
 */
export const EMAIL_NEWS = ['summary', 'instant', 'none'] as const;
export type EmailNews = (typeof EMAIL_NEWS)[number];

/**
 * How a news reaches an inbox (ticket 121): `news`, by the email of the
 * news, at once or in the summary; `own`, by an email of its own that
 * carries more (the link of an invitation, a personal link, who has not
 * looked yet), which goes at once as what presses does; `never`, not
 * by email (new ideas on a list: those who follow it are told by
 * `followed_ideas`, ticket 122).
 */
export const NEWS_EMAIL: Record<NewsKind, 'news' | 'own' | 'never'> = {
  envelope: 'news',
  hint_request: 'own',
  list_invite: 'own',
  reminder: 'own',
  new_ideas: 'never',
  receiver_ideas: 'never',
  ticked: 'news',
  joined_gift: 'news',
  revealed: 'news',
  palmares: 'news',
  joined: 'news',
  all_viewed: 'news',
  wrong_link: 'news',
  santa_added: 'news',
  list_shared: 'news',
  game_open: 'news',
  followed_ideas: 'news',
  followed_person: 'news',
  // It has its own email, the one of moderation (ticket 132).
  link_stopped: 'never',
  santa_deleted: 'news',
  list_deleted: 'news',
  party_deleted: 'news',
  party_deleted_drawn: 'news',
};

/** The kinds that say a thing is gone: `name` is its title, `detail` its emoji. */
export const GONE_KINDS = [
  'santa_deleted',
  'list_deleted',
  'party_deleted',
  'party_deleted_drawn',
] as const satisfies readonly NewsKind[];

/**
 * Whether a news says that a thing is gone.
 * @param kind - The kind.
 * @returns True for the lines that open nothing.
 */
export const isGoneKind = (kind: NewsKind): boolean =>
  (GONE_KINDS as readonly string[]).includes(kind);

/** Thirty days after it was seen, a news is gone (README 22.22). */
export const FORGET_DAYS = 30;

/**
 * Whether a news is forgotten: thirty days after it was seen. A news not
 * seen yet stays, however old: a red dot always has its line in « Quoi
 * de neuf » (ticket 142).
 * @param seenAt - When it was seen (ISO), null when not yet.
 * @param now - Now (ISO).
 * @returns True once forgotten.
 */
export const isForgotten = (seenAt: string | null, now: string): boolean =>
  seenAt !== null &&
  Date.parse(now) - Date.parse(seenAt) >= FORGET_DAYS * 86_400_000;

/**
 * The instant before which news are forgotten.
 * @param now - Now (ISO).
 * @returns An ISO instant.
 */
export const forgetBefore = (now: string): string =>
  new Date(Date.parse(now) - FORGET_DAYS * 86_400_000).toISOString();

/** A news to write, for one account. */
export type NewNews = {
  accountId: string;
  kind: NewsKind;
  targetId: string;
  /** The event, when the news has one (a list finds its own). */
  partyId: string | null;
  /** A first name the text says: who joins, who invites, whose list. */
  name: string | null;
  /** The gift, for « se joint à » only. */
  detail: string | null;
  /**
   * Whether it may go by email (ticket 121): not when the organiser said
   * no to the email of its kind. True when not said.
   */
  mailable?: boolean;
};

/** A news already written and not seen yet. */
export type PendingNews = {
  id: string;
  accountId: string;
  kind: NewsKind;
  targetId: string;
  name?: string | null;
  count: number;
  createdAt: string;
};

/**
 * What to write for new news: one of the same kind at the same place,
 * not seen yet and of the same day, is counted again (« 2 cadeaux ont
 * été cochés sur ta liste ») instead of being written twice. Several of
 * the same kind for the same account at once count as many.
 * @param pending - The news not seen yet of these accounts.
 * @param incoming - The news to write.
 * @param now - Now (ISO).
 * @returns The news to count again, with their new count, and those to add.
 */
export const groupNews = (
  pending: readonly PendingNews[],
  incoming: readonly NewNews[],
  now: string,
): {
  counted: { id: string; count: number }[];
  added: (NewNews & { count: number })[];
} => {
  const day = now.slice(0, 10);
  // The ideas of a list I follow group by person (ticket 122).
  const keyOf = (news: {
    accountId: string;
    kind: string;
    targetId: string;
    name?: string | null;
  }) =>
    `${news.accountId}|${news.kind}|${news.targetId}${news.kind === 'followed_ideas' ? `|${news.name ?? ''}` : ''}`;
  const today = new Map(
    pending
      .filter((news) => news.createdAt.slice(0, 10) === day)
      .map((news) => [keyOf(news), news]),
  );
  const keys = [...new Set(incoming.map(keyOf))];
  return keys.reduce<ReturnType<typeof groupNews>>(
    (done, key) => {
      const group = incoming.filter((news) => keyOf(news) === key);
      const first = group[0]!;
      const existing = today.get(key);
      return existing
        ? {
            ...done,
            counted: [
              ...done.counted,
              { id: existing.id, count: existing.count + group.length },
            ],
          }
        : {
            ...done,
            added: [...done.added, { ...first, count: group.length }],
          };
    },
    { counted: [], added: [] },
  );
};

/** The day a news is told under, as « Quoi de neuf » writes it. */
export type NewsWhen =
  | { day: 'today' | 'yesterday'; time: string }
  | { day: 'weekday'; weekday: number }
  | { day: 'date'; date: string };

/**
 * When a news happened, in the words of « Quoi de neuf » (V3QuoiDeNeuf):
 * « Aujourd'hui, 9 h 12 », « Hier, 18 h 02 », a day of the week within
 * a week, a date before.
 * @param at - When it happened (ISO).
 * @param now - Now (ISO).
 * @param timeZone - Where it is read.
 * @returns The day, and the time when it is today or yesterday.
 */
export const newsWhen = (
  at: string,
  now: string,
  timeZone?: string,
): NewsWhen => {
  const dayOf = (iso: string) =>
    new Intl.DateTimeFormat('en-CA', { timeZone }).format(new Date(iso));
  const days = Math.round(
    (Date.parse(dayOf(now)) - Date.parse(dayOf(at))) / 86_400_000,
  );
  if (days <= 1) return { day: days <= 0 ? 'today' : 'yesterday', time: at };
  if (days < 7) {
    const weekday = new Date(`${dayOf(at)}T12:00:00Z`).getUTCDay();
    return { day: 'weekday', weekday };
  }
  return { day: 'date', date: dayOf(at) };
};

/** A news as « Quoi de neuf » shows it, its section found. */
export type NewsSectioned<T> = T & {
  at: string;
  section: string;
};

/**
 * « Quoi de neuf » by event (accueil-et-creation.md): a section per
 * event, the one with the latest news on top; in a section, the latest
 * first.
 * @param news - The news, each with its section.
 * @returns The sections, in their order, with their news.
 */
export const newsSections = <T>(
  news: readonly NewsSectioned<T>[],
): { section: string; news: NewsSectioned<T>[] }[] => {
  const latest = news.toSorted((a, b) => b.at.localeCompare(a.at));
  return [...new Set(latest.map((one) => one.section))].map((section) => ({
    section,
    news: latest.filter((one) => one.section === section),
  }));
};

/**
 * « Quoi de neuf » as one list (ticket 178, V3QuoiDeNeuf): the news in
 * the order they came, the latest first.
 * @param news - The news.
 * @returns The same news, ordered.
 */
export const newsInOrder = <T extends { at: string }>(
  news: readonly T[],
): T[] => news.toSorted((a, b) => b.at.localeCompare(a.at));

/**
 * The event a list's news go under (accueil-et-creation.md): of the
 * events of the list I am in, the one whose date is the nearest to come,
 * else the latest; null when I am in none (a public list where I ticked).
 * @param events - The events of the list I am in, with their date.
 * @param today - « 2026-11-20 ».
 * @returns The event, or null.
 */
export const listSection = (
  events: readonly { partyId: string; date: string | null }[],
  today: string,
): string | null => {
  const dated = events.toSorted((a, b) =>
    (a.date ?? '9999').localeCompare(b.date ?? '9999'),
  );
  const coming = dated.find((event) => (event.date ?? '9999') >= today);
  return (coming ?? dated.at(-1))?.partyId ?? null;
};

/** What a line of « Quoi de neuf » needs to say its news. */
export type NewsWords = {
  kind: NewsKind;
  count: number;
  name: string | null;
  detail: string | null;
  /**
   * Only the news since an email already told some (ticket 200): « 2
   * autres cadeaux ont été cochés ».
   */
  others?: boolean;
};

/**
 * The kinds whose words carry a count, and that the day counts again
 * (ticket 200): their email waits for things to settle.
 */
export const GROUPED_KINDS: readonly NewsKind[] = ['ticked', 'followed_ideas'];

/**
 * The words of a news, as a key of `news.kind` and its values: the same
 * in « Quoi de neuf » and in the emails (ticket 121).
 * @param line - The news.
 * @returns The key and its values.
 */
export const newsText = (
  line: NewsWords,
): { key: string; params: { count: number; name: string; detail: string } } => {
  const said = baseNewsText(line);
  return line.others && GROUPED_KINDS.includes(line.kind)
    ? { ...said, key: `${said.key}Others` }
    : said;
};

const baseNewsText = (
  line: NewsWords,
): { key: string; params: { count: number; name: string; detail: string } } => {
  const params = {
    count: line.count,
    name: line.name ?? '',
    detail: line.detail ?? '',
  };
  if (line.kind === 'new_ideas' && !line.name) {
    return { key: 'news.kind.new_ideasCount', params };
  }
  // The urgent one of an event says what the other says (ticket 178).
  if (line.kind === 'party_deleted_drawn') {
    return { key: 'news.kind.party_deleted', params };
  }
  // A list without people: its ideas are the list's (ticket 122).
  if (line.kind === 'followed_ideas' && !line.name) {
    return { key: 'news.kind.followed_ideasList', params };
  }
  // « Hugo s'inscrit par le lien (Les adultes) », when the event has
  // several Secret Santa that year (ticket 116).
  if (line.kind === 'joined' && line.detail) {
    return { key: 'news.kind.joinedIn', params };
  }
  // « … Ta liste est en brouillon » (ticket 229).
  if (line.kind === 'hint_request' && line.detail === 'draft') {
    return { key: 'news.kind.hint_requestDraft', params };
  }
  return { key: `news.kind.${line.kind}`, params };
};
