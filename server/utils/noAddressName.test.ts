import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Ticket 182: the start of an address is never made into a name. An
// address is shown to nobody; the name of an account without a first name
// is `accountName` (« Quelqu'un »). This test fails when the code cuts an
// address at its « @ » again.

/** The files allowed to cut an address at its « @ »: none today. */
const ALLOWED: readonly string[] = [];

const FORBIDDEN = /\.split\(\s*['"`]@['"`]\s*\)|\.indexOf\(\s*['"`]@['"`]\s*\)/;

const filesOf = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    if (name === 'node_modules' || name.startsWith('.')) return [];
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return filesOf(path);
    return /\.(ts|vue)$/.test(name) && !/\.test\.ts$/.test(name) ? [path] : [];
  });

describe('no name made from an address', () => {
  it('cuts no address at its @ in app/, server/ and shared/', () => {
    const offenders = ['app', 'server', 'shared']
      .flatMap((dir) => filesOf(join(process.cwd(), dir)))
      .filter((file) => FORBIDDEN.test(readFileSync(file, 'utf8')))
      .map((file) => file.replace(`${process.cwd()}/`, ''))
      .filter((file) => !ALLOWED.includes(file));
    expect(offenders).toEqual([]);
  });
});
