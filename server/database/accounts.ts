import { adoptedAvatar } from '#server/utils/avatars';
import {
  and,
  desc,
  eq,
  gt,
  inArray,
  isNull,
  lt,
  sql,
  type SQL,
} from 'drizzle-orm';
import { CODE_TRIES, CODE_TTL_MS } from '#server/utils/loginCode';
import type { Db } from './client';
import {
  accounts,
  loginCodes,
  loginLinks,
  persons,
  sessions,
  signupCodes,
  signupLinks,
} from './schema';
import type { Locale } from '#shared/i18n';
import { sessionsToClose } from '#server/utils/limits';
import { newId } from '#server/http/context';
import {
  LINK_REQUESTS_WINDOW_MS,
  LOGIN_LINK_TTL_MS,
  SESSION_TTL_MS,
  isoAfter,
} from '#server/utils/accounts';

// Accounts, login links and sessions (README 22.5).

/** The account of an address (lower case), or null. */
export const findAccountByEmail = async (db: Db, email: string) => {
  const [account] = await db
    .select()
    .from(accounts)
    .where(eq(accounts.email, email))
    .limit(1);
  return account ?? null;
};

/**
 * Creates an account, with its first name; the address was proved by a
 * link, a code or an invitation (ticket 180).
 */
export const createAccount = async (
  db: Db,
  {
    email,
    isSuperAdmin,
    language = 'fr',
    firstName,
    avatar = null,
    now,
  }: {
    email: string;
    isSuperAdmin: boolean;
    language?: Locale;
    /** Always given: an account is born with its first name (ticket 180). */
    firstName: string;
    /** The face it had in a Secret Santa, if it had one. */
    avatar?: { emoji: string; color: string } | null;
    now: string;
  },
) => {
  const account: typeof accounts.$inferSelect = {
    id: newId(),
    email,
    firstName,
    lastName: null,
    avatarEmoji: avatar?.emoji ?? null,
    avatarColor: avatar?.color ?? null,
    isSuperAdmin,
    secretSantaLimit: 3,
    language,
    createdAt: now,
    lastLoginAt: null,
    disabledAt: null,
    listTourSeen: false,
    firstLineNoteSeen: false,
    emailNews: 'summary',
    summarySentOn: null,
    inactiveWarnedAt: null,
  };
  await db.insert(accounts).values(account);
  return account;
};

/** A person some organiser registered with this address, if any. */
export const findPersonByEmail = async (db: Db, email: string) => {
  const [person] = await db
    .select({
      id: persons.id,
      language: persons.language,
      avatarEmoji: persons.avatarEmoji,
      avatarColor: persons.avatarColor,
    })
    .from(persons)
    .where(eq(persons.email, email))
    .limit(1);
  return person ?? null;
};

/**
 * Gives an account the face of the person it becomes in a Secret Santa,
 * when it has none of its own (`adoptedAvatar`).
 * @param db - The database.
 * @param account - The account.
 * @param account.id - Its id.
 * @param account.avatarEmoji - Its own emoji, or null.
 * @param person - The person, as the Secret Santa shows them.
 * @param person.id - Their id.
 * @param person.avatarEmoji - Their emoji, or null.
 * @param person.avatarColor - Their colour, or null.
 * @returns Once done.
 */
export const adoptPersonAvatar = async (
  db: Db,
  account: { id: string; avatarEmoji: string | null },
  person: {
    id: string;
    avatarEmoji?: string | null;
    avatarColor?: string | null;
  },
) => {
  const avatar = adoptedAvatar(account, person);
  if (!avatar) return;
  await db
    .update(accounts)
    .set({ avatarEmoji: avatar.emoji, avatarColor: avatar.color })
    .where(eq(accounts.id, account.id));
};

/** The account behind an id, or null. */
export const findAccountById = async (db: Db, accountId: string) => {
  const [account] = await db
    .select()
    .from(accounts)
    .where(eq(accounts.id, accountId))
    .limit(1);
  return account ?? null;
};

/**
 * Links asked: within the hour for the account and from the client
 * address, within the day by everyone.
 */
export const recentLinkRequests = async (
  db: Db,
  {
    accountId,
    email,
    ipHash,
    now,
  }: {
    accountId: string | null;
    /** The address, for one with no account yet (ticket 180). */
    email?: string;
    ipHash: string;
    now: string;
  },
) => {
  const since = isoAfter(now, -LINK_REQUESTS_WINDOW_MS);
  const dayAgo = isoAfter(now, -24 * 60 * 60 * 1000);
  // The codes of the installed app count with the links (ticket 123), and
  // so do those asked by an address with no account yet (ticket 180).
  const count = async (
    links: SQL | undefined,
    codes: SQL | undefined,
    signupLinksWhere: SQL | undefined,
    signupCodesWhere: SQL | undefined,
  ) => {
    const [[link], [code], [signupLink], [signupCode]] = await Promise.all([
      db
        .select({ n: sql<number>`count(*)` })
        .from(loginLinks)
        .where(links),
      db
        .select({ n: sql<number>`count(*)` })
        .from(loginCodes)
        .where(codes),
      db
        .select({ n: sql<number>`count(*)` })
        .from(signupLinks)
        .where(signupLinksWhere),
      db
        .select({ n: sql<number>`count(*)` })
        .from(signupCodes)
        .where(signupCodesWhere),
    ]);
    return (
      (link?.n ?? 0) +
      (code?.n ?? 0) +
      (signupLink?.n ?? 0) +
      (signupCode?.n ?? 0)
    );
  };
  return {
    forEmail: accountId
      ? await count(
          and(
            eq(loginLinks.accountId, accountId),
            gt(loginLinks.createdAt, since),
          ),
          and(
            eq(loginCodes.accountId, accountId),
            gt(loginCodes.createdAt, since),
          ),
          sql`0`,
          sql`0`,
        )
      : email
        ? await count(
            sql`0`,
            sql`0`,
            and(eq(signupLinks.email, email), gt(signupLinks.createdAt, since)),
            and(eq(signupCodes.email, email), gt(signupCodes.createdAt, since)),
          )
        : 0,
    fromIp: await count(
      and(eq(loginLinks.ipHash, ipHash), gt(loginLinks.createdAt, since)),
      and(eq(loginCodes.ipHash, ipHash), gt(loginCodes.createdAt, since)),
      and(eq(signupLinks.ipHash, ipHash), gt(signupLinks.createdAt, since)),
      and(eq(signupCodes.ipHash, ipHash), gt(signupCodes.createdAt, since)),
    ),
    today: await count(
      gt(loginLinks.createdAt, dayAgo),
      gt(loginCodes.createdAt, dayAgo),
      gt(signupLinks.createdAt, dayAgo),
      gt(signupCodes.createdAt, dayAgo),
    ),
  };
};

/**
 * Stores a new login link and, in the same transaction, invalidates the
 * unused ones of the account: only the latest link works.
 */
export const replaceLoginLink = (
  db: Db,
  {
    accountId,
    tokenHash,
    ipHash,
    now,
  }: { accountId: string; tokenHash: string; ipHash: string; now: string },
) =>
  db.batch([
    db
      .update(loginLinks)
      .set({ usedAt: now })
      .where(
        and(eq(loginLinks.accountId, accountId), isNull(loginLinks.usedAt)),
      ),
    db.insert(loginLinks).values({
      id: newId(),
      accountId,
      tokenHash,
      createdAt: now,
      expiresAt: isoAfter(now, LOGIN_LINK_TTL_MS),
      usedAt: null,
      ipHash,
    }),
  ]);

/** A login link with its account, by the hash of its token. */
export const findLoginLink = async (db: Db, tokenHash: string) => {
  const [row] = await db
    .select({ link: loginLinks, account: accounts })
    .from(loginLinks)
    .innerJoin(accounts, eq(accounts.id, loginLinks.accountId))
    .where(eq(loginLinks.tokenHash, tokenHash))
    .limit(1);
  return row ?? null;
};

/**
 * Consumes a link and opens a session, atomically: the update only
 * matches a link not used yet, so two confirmations cannot both win.
 * @returns The session id, or null when the link was used meanwhile.
 */
export const openSession = async (
  db: Db,
  {
    linkId,
    accountId,
    userAgent,
    now,
  }: {
    linkId: string;
    accountId: string;
    userAgent: string | null;
    now: string;
  },
): Promise<string | null> => {
  const consumed = await db
    .update(loginLinks)
    .set({ usedAt: now })
    .where(and(eq(loginLinks.id, linkId), isNull(loginLinks.usedAt)))
    .returning({ id: loginLinks.id });
  if (consumed.length === 0) return null;
  return openSessionFor(db, { accountId, userAgent, now });
};

/**
 * Opens a session for an account whose address was just proved, by a
 * login link or by the link of an invitation (lot 25 bis).
 * @returns The session id.
 */
export const openSessionFor = async (
  db: Db,
  {
    accountId,
    userAgent,
    now,
  }: { accountId: string; userAgent: string | null; now: string },
): Promise<string> => {
  // An account keeps so many sessions open (lot 38 A): beyond, the ones
  // seen longest ago close.
  const open = await listActiveSessions(db, accountId, now);
  const closing = sessionsToClose(open);
  if (closing.length > 0) {
    await db
      .update(sessions)
      .set({ revokedAt: now })
      .where(inArray(sessions.id, closing));
  }
  const id = newId();
  await db.batch([
    db.insert(sessions).values({
      id,
      accountId,
      createdAt: now,
      lastSeenAt: now,
      expiresAt: isoAfter(now, SESSION_TTL_MS),
      revokedAt: null,
      userAgent: userAgent?.slice(0, 300) ?? null,
    }),
    db
      .update(accounts)
      .set({ lastLoginAt: now })
      .where(eq(accounts.id, accountId)),
  ]);
  return id;
};

/** A session with its account, whatever its state. */
export const findSession = async (db: Db, sessionId: string) => {
  const [row] = await db
    .select({ session: sessions, account: accounts })
    .from(sessions)
    .innerJoin(accounts, eq(accounts.id, sessions.accountId))
    .where(eq(sessions.id, sessionId))
    .limit(1);
  return row ?? null;
};

/** Records that the session was just used. */
export const touchSession = (db: Db, sessionId: string, now: string) =>
  db
    .update(sessions)
    .set({ lastSeenAt: now })
    .where(eq(sessions.id, sessionId));

/** Closes one session, if it is still open. */
export const revokeSession = (db: Db, sessionId: string, now: string) =>
  db
    .update(sessions)
    .set({ revokedAt: now })
    .where(and(eq(sessions.id, sessionId), isNull(sessions.revokedAt)));

/** Closes every open session of an account. */
export const revokeAllSessions = (db: Db, accountId: string, now: string) =>
  db
    .update(sessions)
    .set({ revokedAt: now })
    .where(and(eq(sessions.accountId, accountId), isNull(sessions.revokedAt)));

/** The sessions of an account that still stand, most recently seen first. */
export const listActiveSessions = async (
  db: Db,
  accountId: string,
  now: string,
) =>
  (
    await db
      .select()
      .from(sessions)
      .where(
        and(
          eq(sessions.accountId, accountId),
          isNull(sessions.revokedAt),
          gt(sessions.expiresAt, now),
        ),
      )
  ).toSorted((a, b) => b.lastSeenAt.localeCompare(a.lastSeenAt));

/**
 * Stores a new login code (ticket 123) and puts an end to the codes of
 * the account not used yet: only the latest works.
 * @param db - The database.
 * @param input - The account, the print of the code, who asked.
 * @param input.accountId - The account.
 * @param input.codePrint - The print of the code, bound to the device.
 * @param input.ipHash - Who asked, hashed.
 * @param input.now - Now (ISO).
 * @returns Once stored.
 */
export const replaceLoginCode = (
  db: Db,
  input: { accountId: string; codePrint: string; ipHash: string; now: string },
) =>
  db.batch([
    db
      .update(loginCodes)
      .set({ usedAt: input.now })
      .where(
        and(
          eq(loginCodes.accountId, input.accountId),
          isNull(loginCodes.usedAt),
        ),
      ),
    db.insert(loginCodes).values({
      id: newId(),
      accountId: input.accountId,
      codePrint: input.codePrint,
      createdAt: input.now,
      expiresAt: isoAfter(input.now, CODE_TTL_MS),
      usedAt: null,
      attempts: 0,
      ipHash: input.ipHash,
    }),
  ]);

/**
 * The latest code of an account, with the account.
 * @param db - The database.
 * @param accountId - The account.
 * @returns The code, or null.
 */
export const latestLoginCode = async (db: Db, accountId: string) =>
  (await db
    .select()
    .from(loginCodes)
    .where(eq(loginCodes.accountId, accountId))
    .orderBy(desc(loginCodes.createdAt))
    .limit(1)
    .get()) ?? null;

/**
 * Counts one try of a code; true for the try that may compare, false
 * once its tries are spent (two tries at once never both pass).
 * @param db - The database.
 * @param id - The code.
 * @returns Whether this try counts.
 */
export const tryLoginCode = async (db: Db, id: string): Promise<boolean> => {
  const done = await db
    .update(loginCodes)
    .set({ attempts: sql`${loginCodes.attempts} + 1` })
    .where(
      and(
        eq(loginCodes.id, id),
        isNull(loginCodes.usedAt),
        lt(loginCodes.attempts, CODE_TRIES),
      ),
    )
    .returning({ id: loginCodes.id });
  return done.length > 0;
};

/**
 * Uses a code, once.
 * @param db - The database.
 * @param id - The code.
 * @param now - Now (ISO).
 * @returns True for the one that used it.
 */
export const useLoginCode = async (
  db: Db,
  id: string,
  now: string,
): Promise<boolean> =>
  (
    await db
      .update(loginCodes)
      .set({ usedAt: now })
      .where(and(eq(loginCodes.id, id), isNull(loginCodes.usedAt)))
      .returning({ id: loginCodes.id })
  ).length > 0;

// The links and codes of an address with no account (ticket 180).

/** What an address with no account asks: a link or a code. */
type SignupAsk = {
  email: string;
  /** Given on « Créer un compte »; none when one just logs in. */
  firstName: string | null;
  language: Locale;
  ipHash: string;
  now: string;
};

/**
 * Stores a new link for an address with no account, and uses up the ones
 * it had: only the latest works.
 * @param db - The database.
 * @param input - The address, the hash of the token, who asked.
 * @param input.tokenHash - The SHA-256 of the token.
 * @returns Once stored.
 */
export const replaceSignupLink = (
  db: Db,
  input: SignupAsk & { tokenHash: string },
) =>
  db.batch([
    db
      .update(signupLinks)
      .set({ usedAt: input.now })
      .where(
        and(eq(signupLinks.email, input.email), isNull(signupLinks.usedAt)),
      ),
    db.insert(signupLinks).values({
      id: newId(),
      email: input.email,
      firstName: input.firstName,
      language: input.language,
      tokenHash: input.tokenHash,
      createdAt: input.now,
      expiresAt: isoAfter(input.now, LOGIN_LINK_TTL_MS),
      usedAt: null,
      ipHash: input.ipHash,
    }),
  ]);

/** A link of an address with no account, by the hash of its token. */
export const findSignupLink = async (db: Db, tokenHash: string) =>
  (await db
    .select()
    .from(signupLinks)
    .where(eq(signupLinks.tokenHash, tokenHash))
    .limit(1)
    .get()) ?? null;

/**
 * Consumes a link of an address with no account, once.
 * @param db - The database.
 * @param id - The link.
 * @param now - Now (ISO).
 * @returns True for the one that used it.
 */
export const useSignupLink = async (
  db: Db,
  id: string,
  now: string,
): Promise<boolean> =>
  (
    await db
      .update(signupLinks)
      .set({ usedAt: now })
      .where(and(eq(signupLinks.id, id), isNull(signupLinks.usedAt)))
      .returning({ id: signupLinks.id })
  ).length > 0;

/**
 * Stores a new code for an address with no account, and uses up the ones
 * it had.
 * @param db - The database.
 * @param input - The address, the print of the code, who asked.
 * @param input.codePrint - The print of the code, bound to the device.
 * @returns Once stored.
 */
export const replaceSignupCode = (
  db: Db,
  input: SignupAsk & { codePrint: string },
) =>
  db.batch([
    db
      .update(signupCodes)
      .set({ usedAt: input.now })
      .where(
        and(eq(signupCodes.email, input.email), isNull(signupCodes.usedAt)),
      ),
    db.insert(signupCodes).values({
      id: newId(),
      email: input.email,
      firstName: input.firstName,
      language: input.language,
      codePrint: input.codePrint,
      createdAt: input.now,
      expiresAt: isoAfter(input.now, CODE_TTL_MS),
      usedAt: null,
      attempts: 0,
      ipHash: input.ipHash,
    }),
  ]);

/** The latest code of an address with no account, or null. */
export const latestSignupCode = async (db: Db, email: string) =>
  (await db
    .select()
    .from(signupCodes)
    .where(eq(signupCodes.email, email))
    .orderBy(desc(signupCodes.createdAt))
    .limit(1)
    .get()) ?? null;

/** Counts one try of such a code (as `tryLoginCode`). */
export const trySignupCode = async (db: Db, id: string): Promise<boolean> => {
  const done = await db
    .update(signupCodes)
    .set({ attempts: sql`${signupCodes.attempts} + 1` })
    .where(
      and(
        eq(signupCodes.id, id),
        isNull(signupCodes.usedAt),
        lt(signupCodes.attempts, CODE_TRIES),
      ),
    )
    .returning({ id: signupCodes.id });
  return done.length > 0;
};

/** Uses such a code, once. */
export const useSignupCode = async (
  db: Db,
  id: string,
  now: string,
): Promise<boolean> =>
  (
    await db
      .update(signupCodes)
      .set({ usedAt: now })
      .where(and(eq(signupCodes.id, id), isNull(signupCodes.usedAt)))
      .returning({ id: signupCodes.id })
  ).length > 0;
