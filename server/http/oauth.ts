import type { H3Event } from 'h3';

// What the routes of the authorisation of the assistants share (ticket
// 133): the KV space where the clients, the requests and the codes live
// for a few minutes, the answers an AI reads, and CORS for those that
// run in a browser.

/** The part of a KV namespace the routes use. */
export type Kv = {
  get: (key: string) => Promise<string | null>;
  put: (
    key: string,
    value: string,
    options?: { expirationTtl?: number },
  ) => Promise<void>;
  delete: (key: string) => Promise<void>;
};

/**
 * The KV space `OAUTH_KV` of the Worker.
 * @param event - The request.
 * @returns The space; 503 when the binding is missing (a build without it).
 */
export const kvOf = (event: H3Event): Kv => {
  const env = (event.context.cloudflare?.env ?? {}) as Record<
    string,
    Kv | undefined
  >;
  const kv = env.OAUTH_KV;
  if (!kv) {
    throw createError({
      statusCode: 503,
      statusMessage: 'oauth_not_configured',
    });
  }
  return kv;
};

/**
 * Reads a JSON record of the KV space.
 * @param kv - The space.
 * @param key - The key.
 * @returns The record, or null.
 */
export const readRecord = async <T>(kv: Kv, key: string): Promise<T | null> => {
  const raw = await kv.get(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
};

/**
 * Writes a JSON record that expires.
 * @param kv - The space.
 * @param key - The key.
 * @param value - The record.
 * @param ttl - Its life, in seconds.
 * @returns Once written.
 */
export const writeRecord = (
  kv: Kv,
  key: string,
  value: unknown,
  ttl: number,
): Promise<void> =>
  kv.put(key, JSON.stringify(value), { expirationTtl: Math.max(60, ttl) });

/**
 * The headers of an answer an AI reads: open to a browser client (the
 * routes carry no cookie), and never kept.
 * @param event - The request.
 */
export const oauthHeaders = (event: H3Event) => {
  setResponseHeaders(event, {
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'GET, POST, OPTIONS',
    'access-control-allow-headers': 'content-type, authorization',
    'cache-control': 'no-store',
  });
};

/**
 * An error of the protocol (RFC 6749, 5.2), as the body an AI expects.
 * @param event - The request.
 * @param error - The code (`invalid_grant`, `invalid_request`…).
 * @param description - A phrase in English, without anything private.
 * @param status - The HTTP status.
 * @returns The body.
 */
export const oauthError = (
  event: H3Event,
  error: string,
  description: string,
  status = 400,
) => {
  oauthHeaders(event);
  setResponseStatus(event, status);
  return { error, error_description: description };
};
