import { describe, expect, it } from 'vitest';
import { NEXT_MAX, loginFrom, safeNext } from './safeNext';

describe('safeNext: what is kept', () => {
  it.each([
    ['/compte', '/compte'],
    ['/e/famille-camille/reglages', '/e/famille-camille/reglages'],
    ['/de/compte', '/de/compte'],
    ['/en/ia', '/en/ia'],
    ['/listes/abc?visite=creer', '/listes/abc?visite=creer'],
    ['/compte#emails', '/compte#emails'],
    ['/listes/nouvelle', '/listes/nouvelle'],
    ['/e/nouvelle?pour=secret-santa', '/e/nouvelle?pour=secret-santa'],
    [`/p/${'a'.repeat(43)}`, `/p/${'a'.repeat(43)}`],
    [
      `/l/${'b'.repeat(21)}?cocher=${'c'.repeat(21)}`,
      `/l/${'b'.repeat(21)}?cocher=${'c'.repeat(21)}`,
    ],
    ['/rejoindre/abcdefghijklmnop', '/rejoindre/abcdefghijklmnop'],
    ['/admin/comptes', '/admin/comptes'],
    ['/ia/outils', '/ia/outils'],
    ['/', '/'],
  ])('keeps %s', (given, kept) => {
    expect(safeNext(given)).toBe(kept);
  });

  it('keeps what it read again, not what it received', () => {
    // A dot segment is resolved; the received text is never returned as is.
    expect(safeNext('/compte/./reglages')).toBe('/compte/reglages');
    expect(safeNext('/e/a/../b')).toBe('/e/b');
  });

  it('keeps the language of the address', () => {
    expect(safeNext('/de/e/famille/reglages')).toBe('/de/e/famille/reglages');
  });
});

describe('safeNext: what is refused', () => {
  it.each([
    ['an address of another site', '//exemple.com'],
    ['an address of another site, three bars', '///exemple.com'],
    ['a backslash after the bar', '/\\exemple.com'],
    ['a backslash further', '/compte\\..\\exemple.com'],
    ['a full address', 'https://exemple.com'],
    ['a scheme', 'javascript:alert(1)'],
    ['a data scheme', 'data:text/html,x'],
    ['an address with no bar', 'compte'],
    ['the login', '/login'],
    ['the login in capitals', '/LOGIN'],
    ['the login in French and English', '/en/login'],
    ['the login in German', '/de/login'],
    ['a login by link', '/login/abcdefghijklmnopqrstu'],
    ['the login with a query', '/login?next=/compte'],
    ['the first name', '/prenom'],
    ['the first name in German', '/de/prenom'],
    ['the API', '/api/me'],
    ['the API itself', '/api'],
    ['the API in English', '/en/api/me'],
    ['a line break', '/compte\nSet-Cookie: x=1'],
    ['a carriage return', '/compte\r/exemple.com'],
    ['a tab', '/\t/exemple.com'],
    ['a null character', '/compte\u0000'],
    ['a control character of Unicode', '/compte\u0085'],
    ['a line separator', '/compte\u2028'],
    ['a bar written as %2F', '/%2F/exemple.com'],
    ['a bar written as %2f', '/%2f/exemple.com'],
    ['a backslash written as %5C', '/%5Cexemple.com'],
    ['dots that go above the root, then a bar', '/..//exemple.com'],
    ['dots written as %2e that rebuild the login', '/%2e%2e/login'],
    ['the login written with a letter encoded', '/%6Cogin'],
    ['the login after a dot segment', '/compte/../login'],
    ['the login after a decoded bar', '/login%2F..'],
    ['the first name after a dot segment', '/compte/../prenom'],
    ['a bad encoding', '/%E0%A4%A'],
    ['a file that is no page', '/robots.txt'],
    ['a file of the build', '/_nuxt/entry.js'],
    ['an empty address', ''],
    ['an address with a space only', ' '],
  ])('refuses %s', (_what, given) => {
    expect(safeNext(given)).toBeNull();
  });

  it('refuses what is not a text', () => {
    expect(safeNext(undefined)).toBeNull();
    expect(safeNext(null)).toBeNull();
    expect(safeNext(42)).toBeNull();
    expect(safeNext({})).toBeNull();
    // `?next=a&next=b`: the query reads an array.
    expect(safeNext(['/compte', '/e/x'])).toBeNull();
  });

  it('refuses more than 512 characters', () => {
    expect(safeNext(`/compte?x=${'a'.repeat(NEXT_MAX)}`)).toBeNull();
    expect(safeNext(`/${'a'.repeat(NEXT_MAX)}`)).toBeNull();
    const limit = `/compte?x=${'a'.repeat(NEXT_MAX - 10)}`;
    expect(limit.length).toBe(NEXT_MAX);
    expect(safeNext(limit)).toBe(limit);
  });

  it('refuses an @ before the first bar', () => {
    expect(safeNext('@exemple.com/compte')).toBeNull();
    expect(safeNext('user@exemple.com')).toBeNull();
  });
});

describe('loginFrom', () => {
  it('asks to come back to the page', () => {
    expect(loginFrom('/compte')).toBe('/login?next=%2Fcompte');
    expect(loginFrom('/de/e/x?y=1#z')).toBe(
      '/login?next=%2Fde%2Fe%2Fx%3Fy%3D1%23z',
    );
  });

  it('asks for nothing it would refuse', () => {
    expect(loginFrom('/')).toBe('/login');
    expect(loginFrom('/login')).toBe('/login');
    expect(loginFrom('//exemple.com')).toBe('/login');
    expect(loginFrom('/prenom')).toBe('/login');
  });
});
