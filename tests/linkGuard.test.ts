import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// The language is in the address (ticket 189): every link of a page goes
// through `NuxtLink` (app/components/NuxtLink.ts), which gives it the
// language of the page, and every navigation through the router (patched
// by app/plugins/00.locale-links.ts). What would escape: a plain `<a>` to a
// page of the app, and an address built by hand from the origin.
const filesOf = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return filesOf(path);
    return /\.(vue|ts)$/.test(name) ? [path] : [];
  });

describe('the links of the app', () => {
  const files = filesOf('app');

  it('are never a plain <a href="/…">, which would not have the language', () => {
    const plain = files.filter((file) =>
      /<a\b[^>]*\shref="\//.test(readFileSync(file, 'utf8')),
    );
    expect(plain).toEqual([]);
  });

  it('are never built from the origin without the language', () => {
    const built = files.filter((file) =>
      /window\.location\.origin\}\/[a-z]/.test(readFileSync(file, 'utf8')),
    );
    expect(built).toEqual([]);
  });
});
