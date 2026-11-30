import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// The rule of the end-to-end tests (ticket 195, docs/travail/README.md,
// « Écrire un parcours stable »): never read at once something that is
// still moving (a write the server has not answered, a focus, an
// attribute, a session). On a machine that is slow, the test reads before
// and fails for nothing: five of them failed that way in three days, each
// passing alone. One waits: `await expect(locator)…`, `expect.poll`,
// `waitForResponse`. Three things are looked for in `tests/e2e`.
const DIR = 'tests/e2e';
const files = readdirSync(DIR)
  .filter((file) => file.endsWith('.ts'))
  .toSorted();
const source = (file: string) => readFileSync(`${DIR}/${file}`, 'utf8');

/** `expect(await locator.getter(…))`: the value is read once, now. */
const IMMEDIATE_READ =
  /expect\(\s*\(*await\s+[^;]{0,140}?\.(textContent|innerText|innerHTML|getAttribute|inputValue|isVisible|isHidden|isChecked|isDisabled|isEnabled|boundingBox|evaluate)\(/g;

/**
 * The reads that stay, one by one, and why. The list does not grow without
 * a reason: a new one is a test that can fail on a slow machine.
 */
const IMMEDIATE_READS: Record<string, { count: number; why: string }> = {
  'deploy.spec.ts': {
    count: 1,
    why: 'a variable of the old page, read once: nothing sets it',
  },
  'lists-drag.spec.ts': {
    count: 2,
    why: 'after the drag is seen done: the page did not scroll, no field has the focus (a value that must not move)',
  },
  'lists-last-touches.spec.ts': {
    count: 0,
    why: 'none left',
  },
  'lists-share-bar.spec.ts': {
    count: 4,
    why: 'a bar that must not have moved or grown, measured once after the gesture is seen done',
  },
  'lists-writing-card.spec.ts': {
    count: 2,
    why: 'computed styles of a card already seen (set, not animated)',
  },
  'lists.spec.ts': {
    count: 1,
    why: 'the tag of a field already seen (a tag does not change)',
  },
  'members-organise.spec.ts': {
    count: 1,
    why: 'the tag of a line already seen (a tag does not change)',
  },
  'login-code.spec.ts': {
    count: 1,
    why: 'a style already seen on a field that is there (opacity is set, not animated)',
  },
};

/** The fixed waits that stay: a wait is a gesture (a press) or a bound. */
const WAIT_NEEDS_A_COMMENT = /waitForTimeout\(/;
/** `networkidle` never settles when the page keeps a connection open. */
const NETWORK_IDLE = /networkidle/g;
const NETWORK_IDLE_FILES = ['csp.spec.ts'];

describe('the end-to-end tests are written to be waited on', () => {
  it('reads nothing at once from the page, except the listed few', () => {
    const found: Record<string, number> = {};
    for (const file of files) {
      const matches = source(file).match(IMMEDIATE_READ);
      if (matches) found[file] = matches.length;
    }
    const allowed = Object.fromEntries(
      Object.entries(IMMEDIATE_READS)
        .filter(([, { count }]) => count > 0)
        .map(([file, { count }]) => [file, count]),
    );
    expect(
      found,
      'a read `expect(await …getAttribute(…))` is made once, now: wait for it (`await expect(locator).toHaveAttribute(…)`, `expect.poll`) or list it, with its reason, in IMMEDIATE_READS',
    ).toEqual(allowed);
  });

  it('gives every fixed wait a reason, written on the line above it', () => {
    const bare: string[] = [];
    for (const file of files) {
      const lines = source(file).split('\n');
      lines.forEach((line, at) => {
        if (!WAIT_NEEDS_A_COMMENT.test(line)) return;
        const above = lines[at - 1]?.trim() ?? '';
        if (!above.startsWith('//') && !line.includes('//')) {
          bare.push(`${file}:${at + 1}`);
        }
      });
    }
    expect(
      bare,
      'a `waitForTimeout` says why on the line above (a press that must last, a bound): otherwise wait for what is expected',
    ).toEqual([]);
  });

  it('never waits for the network to be idle, except where it is listed', () => {
    const found = files.filter(
      (file) => (source(file).match(NETWORK_IDLE) ?? []).length > 0,
    );
    expect(found).toEqual(NETWORK_IDLE_FILES);
  });
});
