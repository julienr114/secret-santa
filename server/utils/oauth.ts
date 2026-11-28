import { z } from 'zod';

// The authorisation of the assistants by redirection (ticket 133, Q-051:
// B). The AI discovers the server, registers itself (RFC 7591), sends the
// person to « Brancher ton IA ? » with a PKCE challenge (RFC 7636), and
// trades the code it gets back for the token of its assistant. Pure: the
// routes keep the records in KV and the tokens in the database.

/** What a code or a request may live, in seconds. */
export const REQUEST_TTL = 900;
export const CODE_TTL = 600;
/** A registered client is forgotten after this long without being used again. */
export const CLIENT_TTL = 90 * 86_400;

const BLOCKED_SCHEMES = new Set([
  'javascript',
  'data',
  'vbscript',
  'file',
  'about',
  'blob',
  'ftp',
  'ws',
  'wss',
]);
const LOOPBACK = new Set(['localhost', '127.0.0.1', '[::1]']);

const parsed = (uri: string): URL | null => {
  try {
    return new URL(uri);
  } catch {
    return null;
  }
};

/**
 * Whether an AI may be sent back to this address: a web address (secure,
 * or on this very computer), or the private scheme of an application
 * (`cursor://…`). Never a script, a file, a fragment.
 * @param uri - The redirect address.
 * @returns True when allowed.
 */
export const redirectUriAllowed = (uri: string): boolean => {
  const url = parsed(uri);
  if (uri.length > 512 || !url) return false;
  if (url.hash || url.username || url.password) return false;
  const scheme = url.protocol.slice(0, -1).toLowerCase();
  if (BLOCKED_SCHEMES.has(scheme)) return false;
  if (scheme === 'https') return true;
  if (scheme === 'http') return LOOPBACK.has(url.hostname);
  return /^[a-z][a-z0-9+.-]*$/.test(scheme);
};

/**
 * The name an AI gives itself, safe to show: no control character, no
 * markup, cut short. Nothing is invented when it is missing.
 * @param name - What the client sent.
 * @returns The name, or an empty text.
 */
export const clientNameOf = (name: unknown): string =>
  typeof name === 'string'
    ? name
        // eslint-disable-next-line no-control-regex
        .replace(/[\u0000-\u001f\u007f<>]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 40)
    : '';

/** The body of a registration (RFC 7591), for a public client. */
export const registrationSchema = z.object({
  redirect_uris: z.array(z.string().refine(redirectUriAllowed)).min(1).max(5),
  client_name: z.string().max(200).optional(),
  token_endpoint_auth_method: z.literal('none').optional(),
  grant_types: z
    .array(z.string())
    .refine((types) => types.includes('authorization_code'))
    .optional(),
  response_types: z
    .array(z.string())
    .refine((types) => types.includes('code'))
    .optional(),
});

/** A registered client, as kept. */
export type ClientRecord = { name: string; redirectUris: string[] };

/** The parameters of `/authorize`. */
export const authorizeSchema = z.object({
  response_type: z.literal('code'),
  client_id: z.string().min(1).max(64),
  redirect_uri: z.string().refine(redirectUriAllowed),
  code_challenge: z.string().regex(/^[A-Za-z0-9_-]{43}$/),
  code_challenge_method: z.literal('S256'),
  state: z.string().max(512).optional(),
});

/** What is kept of a request while the person decides. */
export type RequestRecord = {
  clientId: string;
  clientName: string;
  redirectUri: string;
  challenge: string;
  state: string | null;
};

/** What is kept of a code until it is traded for a token. */
export type CodeRecord = {
  clientId: string;
  redirectUri: string;
  challenge: string;
  accountId: string;
  name: string;
  write: boolean;
  claim: boolean;
  organize: boolean;
};

/** The parameters of `/token` (an authorisation code trade). */
export const tokenSchema = z.object({
  grant_type: z.literal('authorization_code'),
  code: z.string().min(1).max(256),
  redirect_uri: z.string().max(512),
  client_id: z.string().min(1).max(64),
  code_verifier: z.string().regex(/^[A-Za-z0-9._~-]{43,128}$/),
});

const toBase64Url = (bytes: Uint8Array): string =>
  btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

/**
 * The PKCE challenge (S256) of a verifier.
 * @param verifier - What the AI kept to itself.
 * @returns Its SHA-256, base64url.
 */
export const challengeOf = async (verifier: string): Promise<string> =>
  toBase64Url(
    new Uint8Array(
      await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)),
    ),
  );

/**
 * Whether a verifier answers a challenge, without stopping at the first
 * difference.
 * @param verifier - What the AI sent to trade the code.
 * @param challenge - What it sent when it asked.
 * @returns True when they go together.
 */
export const verifierMatches = async (
  verifier: string,
  challenge: string,
): Promise<boolean> => {
  const made = await challengeOf(verifier);
  return (
    made.length === challenge.length &&
    [...made].reduce(
      (diff, char, at) =>
        diff | (char.charCodeAt(0) ^ challenge.charCodeAt(at)),
      0,
    ) === 0
  );
};

/**
 * The address to send the AI back to, with the answer.
 * @param redirectUri - The address it registered.
 * @param params - What to say (`code` or `error`, and its `state`).
 * @returns The address.
 */
export const redirectWith = (
  redirectUri: string,
  params: Record<string, string | null>,
): string => {
  const url = new URL(redirectUri);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== null) url.searchParams.set(key, value);
  });
  return url.toString();
};

/**
 * Where the person is sent back to, as a place to read: the host of a web
 * address, the scheme of an application.
 * @param redirectUri - The address the AI registered.
 * @returns The host (or the scheme).
 */
export const redirectPlace = (redirectUri: string): string => {
  const url = new URL(redirectUri);
  return url.host || `${url.protocol}//`;
};

/**
 * What the authorisation server says of itself (RFC 8414).
 * @param base - The public address of the application.
 * @returns The metadata.
 */
export const serverMetadata = (base: string) => ({
  issuer: base,
  authorization_endpoint: `${base}/authorize`,
  token_endpoint: `${base}/token`,
  registration_endpoint: `${base}/register`,
  response_types_supported: ['code'],
  grant_types_supported: ['authorization_code'],
  code_challenge_methods_supported: ['S256'],
  token_endpoint_auth_methods_supported: ['none'],
});

/**
 * What the resource says of itself (RFC 9728).
 * @param base - The public address of the application.
 * @returns The metadata.
 */
export const resourceMetadata = (base: string) => ({
  resource: `${base}/mcp`,
  authorization_servers: [base],
  bearer_methods_supported: ['header'],
});

/**
 * The `WWW-Authenticate` line of a refused call, which tells the AI where
 * to find out how to authorise.
 * @param base - The public address of the application.
 * @returns The header value.
 */
export const challengeHeader = (base: string): string =>
  `Bearer realm="under-the-tree", resource_metadata="${base}/.well-known/oauth-protected-resource"`;
