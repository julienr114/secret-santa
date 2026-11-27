import { secretsOf } from '#server/http/context';

// `/.well-known/security.txt` (RFC 9116, ticket 132): the one point of
// contact, the same as for the rules of use and the legal notice. Without
// the contact address in the configuration there is nothing to publish:
// 404, not an invented address.
export default defineEventHandler((event) => {
  const { contactEmail } = secretsOf(event);
  if (!contactEmail) {
    throw createError({ statusCode: 404, statusMessage: 'Not Found' });
  }
  setResponseHeader(event, 'Content-Type', 'text/plain; charset=utf-8');
  const expires = new Date(Date.now() + 365 * 86_400_000).toISOString();
  return [
    `Contact: mailto:${contactEmail}`,
    `Expires: ${expires}`,
    'Preferred-Languages: fr, en, de',
    '',
  ].join('\n');
});
