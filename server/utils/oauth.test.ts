import { describe, expect, it } from 'vitest';
import {
  authorizeSchema,
  challengeHeader,
  challengeOf,
  clientNameOf,
  redirectPlace,
  redirectUriAllowed,
  redirectWith,
  registrationSchema,
  resourceMetadata,
  serverMetadata,
  tokenSchema,
  verifierMatches,
} from './oauth';

// RFC 7636, appendix B: the verifier and the challenge it must give.
const VERIFIER = 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk';
const CHALLENGE = 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM';

describe('redirectUriAllowed', () => {
  it('lets a secure address, this computer and the scheme of an application', () => {
    expect(redirectUriAllowed('https://claude.ai/api/mcp/auth_callback')).toBe(
      true,
    );
    expect(redirectUriAllowed('http://localhost:6274/oauth/callback')).toBe(
      true,
    );
    expect(redirectUriAllowed('http://127.0.0.1:33418/callback')).toBe(true);
    expect(redirectUriAllowed('cursor://anysphere.cursor/oauth')).toBe(true);
  });

  it('refuses a plain web address, a script, a file, a fragment', () => {
    expect(redirectUriAllowed('http://example.com/callback')).toBe(false);
    expect(redirectUriAllowed('javascript:alert(1)')).toBe(false);
    expect(redirectUriAllowed('data:text/html,hi')).toBe(false);
    expect(redirectUriAllowed('file:///etc/passwd')).toBe(false);
    expect(redirectUriAllowed('https://a.example/cb#x')).toBe(false);
    expect(redirectUriAllowed('https://user:pw@a.example/cb')).toBe(false);
    expect(redirectUriAllowed('not a url')).toBe(false);
  });
});

describe('clientNameOf', () => {
  it('cleans what an AI calls itself', () => {
    expect(clientNameOf('  My   <b>AI</b>\n')).toBe('My b AI /b');
    expect(clientNameOf('x'.repeat(100))).toHaveLength(40);
    expect(clientNameOf(undefined)).toBe('');
  });
});

describe('registrationSchema', () => {
  it('takes a public client with its redirect addresses', () => {
    const ok = registrationSchema.safeParse({
      redirect_uris: ['https://claude.ai/cb'],
      client_name: 'Claude',
      token_endpoint_auth_method: 'none',
      grant_types: ['authorization_code', 'refresh_token'],
    });
    expect(ok.success).toBe(true);
  });

  it('refuses a secret, no address, or an address that is not allowed', () => {
    expect(
      registrationSchema.safeParse({
        redirect_uris: ['https://a.example/cb'],
        token_endpoint_auth_method: 'client_secret_basic',
      }).success,
    ).toBe(false);
    expect(registrationSchema.safeParse({ redirect_uris: [] }).success).toBe(
      false,
    );
    expect(
      registrationSchema.safeParse({ redirect_uris: ['http://evil.example/'] })
        .success,
    ).toBe(false);
  });
});

describe('pkce', () => {
  it('computes the challenge of the RFC', async () => {
    expect(await challengeOf(VERIFIER)).toBe(CHALLENGE);
  });

  it('matches its own verifier and nothing else', async () => {
    expect(await verifierMatches(VERIFIER, CHALLENGE)).toBe(true);
    expect(await verifierMatches(`${VERIFIER}x`, CHALLENGE)).toBe(false);
    expect(await verifierMatches(VERIFIER, 'short')).toBe(false);
  });
});

describe('the parameters', () => {
  const ask = {
    response_type: 'code',
    client_id: 'abc',
    redirect_uri: 'https://claude.ai/cb',
    code_challenge: CHALLENGE,
    code_challenge_method: 'S256',
    state: 's',
  };

  it('takes an authorisation request with S256 only', () => {
    expect(authorizeSchema.safeParse(ask).success).toBe(true);
    expect(
      authorizeSchema.safeParse({ ...ask, code_challenge_method: 'plain' })
        .success,
    ).toBe(false);
    expect(
      authorizeSchema.safeParse({ ...ask, response_type: 'token' }).success,
    ).toBe(false);
  });

  it('takes the trade of a code with a verifier of the right shape', () => {
    const trade = {
      grant_type: 'authorization_code',
      code: 'c',
      redirect_uri: 'https://claude.ai/cb',
      client_id: 'abc',
      code_verifier: VERIFIER,
    };
    expect(tokenSchema.safeParse(trade).success).toBe(true);
    expect(
      tokenSchema.safeParse({ ...trade, code_verifier: 'short' }).success,
    ).toBe(false);
    expect(
      tokenSchema.safeParse({ ...trade, grant_type: 'refresh_token' }).success,
    ).toBe(false);
  });
});

describe('the answers', () => {
  it('sends the AI back with its code or its refusal', () => {
    expect(
      redirectWith('https://claude.ai/cb?x=1', { code: 'c', state: 's' }),
    ).toBe('https://claude.ai/cb?x=1&code=c&state=s');
    expect(
      redirectWith('https://claude.ai/cb', { error: 'e', state: null }),
    ).toBe('https://claude.ai/cb?error=e');
  });

  it('says where the person goes back to', () => {
    expect(redirectPlace('https://claude.ai/cb')).toBe('claude.ai');
    expect(redirectPlace('http://localhost:6274/cb')).toBe('localhost:6274');
    expect(redirectPlace('cursor://a/b')).toBe('a');
  });

  it('describes the server and the resource', () => {
    const base = 'https://under-the-tree.party';
    expect(serverMetadata(base).token_endpoint).toBe(`${base}/token`);
    expect(serverMetadata(base).code_challenge_methods_supported).toEqual([
      'S256',
    ]);
    expect(resourceMetadata(base)).toMatchObject({
      resource: `${base}/mcp`,
      authorization_servers: [base],
    });
    expect(challengeHeader(base)).toContain(
      `resource_metadata="${base}/.well-known/oauth-protected-resource"`,
    );
  });
});
