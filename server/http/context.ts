import { nanoid } from 'nanoid';
import type { H3Event } from 'h3';
import { LINK_REQUESTS_MAX_PER_IP } from '#server/utils/accounts';
import { importDataKey } from '#server/utils/crypto';
import { LINK_LIMITS } from '#server/utils/limits';
import type { Locale } from '#shared/i18n';
import { localizedPath } from '#shared/utils/localizedPath';

// Per-request dependencies injected into the pure core.

export const newId = (): string => nanoid();
export const nowIso = (): string => new Date().toISOString();

export type Secrets = {
  dataKey: string;
  /** The pepper of the address prints: the data key until set (Q-043). */
  printKey: string;
  /** The data key before a change, for the signed links (Q-043). */
  dataKeyPrevious: string;
  baseUrl: string;
  resendApiKey: string;
  superAdminEmails: string;
  devLoginLinks: boolean;
  linkRequestsPerIp: number;
  /** Links one address may be sent in an hour (raised for the tests). */
  linkRequestsPerEmail: number;
  /** The rate limiting bindings are on (off for the tests). */
  rateLimits: boolean;
  emailFrom: string;
  /** The secret of the provider's webhook (ticket 130). */
  resendWebhookSecret: string;
  /** The VAPID keys of the app (ticket 124), empty when not set. */
  vapidPublicKey: string;
  vapidPrivateKey: string;
  /** Where to write about one's data (ticket 131); empty until it exists. */
  contactEmail: string;
  /** The reading of Cloudflare's analytics (ticket 127); empty until set. */
  cloudflareApiToken: string;
  cloudflareAccountId: string;
};

/**
 * The settings of the app, for a request or, without one (a scheduled
 * task), from the environment.
 */
export const secretsOf = (event?: H3Event): Secrets => {
  const config = useRuntimeConfig(event);
  const dataKey = String(config.dataKey ?? '');
  return {
    dataKey,
    printKey: String(config.printKey ?? '') || dataKey,
    dataKeyPrevious: String(config.dataKeyPrevious ?? ''),
    baseUrl: String(config.public.baseUrl ?? ''),
    resendApiKey: String(config.resendApiKey ?? ''),
    superAdminEmails: String(config.superAdminEmails ?? ''),
    devLoginLinks: String(config.devLoginLinks) === 'true',
    linkRequestsPerIp:
      Number(config.linkRequestsPerIp) || LINK_REQUESTS_MAX_PER_IP,
    linkRequestsPerEmail:
      Number(config.linkRequestsPerEmail) || LINK_LIMITS.perEmail,
    rateLimits: String(config.rateLimits) !== 'off',
    emailFrom: String(config.emailFrom ?? ''),
    resendWebhookSecret: String(config.resendWebhookSecret ?? ''),
    vapidPublicKey: String(config.public.vapidPublicKey ?? ''),
    vapidPrivateKey: String(config.vapidPrivateKey ?? ''),
    contactEmail: String(config.public.contactEmail ?? ''),
    cloudflareApiToken: String(config.cloudflareApiToken ?? ''),
    cloudflareAccountId: String(config.cloudflareAccountId ?? ''),
  };
};

/** AES key for receivers and tokens; a missing key is a deployment error. */
export const dataKeyOf = async (event: H3Event): Promise<CryptoKey> => {
  const result = await importDataKey(secretsOf(event).dataKey);
  if (!result.ok) {
    throw createError({
      statusCode: 500,
      statusMessage: 'NUXT_DATA_KEY is missing or invalid',
    });
  }
  return result.value;
};

/** Hashed client IP, for login throttling only. */
export const ipHashOf = async (event: H3Event): Promise<string> => {
  // Behind Cloudflare the client address is in CF-Connecting-IP, which the
  // client cannot set. X-Forwarded-For can be forged, which would let an
  // attacker dodge the throttle by changing it on every attempt.
  const ip =
    getRequestHeader(event, 'cf-connecting-ip') ??
    getRequestIP(event) ??
    'unknown';
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(ip),
  );
  return Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('');
};

/**
 * An absolute address of the app, for links sent by email.
 * @param event - The request, used when no base URL is configured.
 * @param path - Path starting with a slash.
 * @param locale - The language of the one who reads it: its address has the
 *   prefix of the language (ticket 189), none for French.
 * @returns The full URL.
 */
export const appUrl = (
  event: H3Event | undefined,
  path: string,
  locale: Locale = 'fr',
): string => {
  const base =
    secretsOf(event).baseUrl || (event ? getRequestURL(event).origin : '');
  return `${base.replace(/\/$/, '')}${localizedPath(path, locale)}`;
};
