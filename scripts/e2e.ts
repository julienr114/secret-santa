// The end-to-end tests side by side (ticket 168): the app is built once,
// then N servers start (`scripts/e2e-server.sh`, ports 3100, 3101…), each
// with a throwaway database of its own, and N Playwright runs share the
// files between them. A file is never split, so a file run in series keeps
// its order and its server. One result, every failure of every part shown.
// `pnpm test:e2e` alone still runs one server.
//
// The files are shared by their measured duration (ticket 195): each run
// writes how long each file took to `scripts/e2e-durations.json`, and the
// next one gives every server about the same total (the longest file to the
// least loaded server). A file with no measure yet counts as the median.
//
// Usage: node scripts/e2e.ts [files…]   E2E_SERVERS=3 by default: on the
// laptop of 16 GB, 3 servers take 196 s, 4 take 189 s for much more
// memory, 2 take 237 s, one alone 453 s (measured on AC power, ticket 168).
// E2E_BUILD_ONLY=1: build (or keep the build) and stop; E2E_RETRIES=1: a
// second chance, and then every test that needed it is listed, and the run
// fails when more than E2E_MAX_FLAKY (0 by default) did.
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';

import { share } from './e2e-share.ts';

const DURATIONS = 'scripts/e2e-durations.json';
const TESTS = 'tests/e2e';
const given = process.argv.slice(2);
const wanted = Number(process.env.E2E_SERVERS ?? 3);

/** Every file of the end-to-end tests, or the ones named. */
const allFiles = (): string[] =>
  given.length > 0
    ? given
    : readdirSync(TESTS)
        .filter((file) => file.endsWith('.spec.ts'))
        .toSorted()
        .map((file) => `${TESTS}/${file}`);

/**
 * What the build is made of: the commit, and what changed since outside
 * of the tests and the docs. The same as last time: no build again.
 */
const sourceStamp = () => {
  const git = (...args: string[]) =>
    spawnSync('git', args, { encoding: 'utf8' }).stdout;
  const outside = [
    '--',
    '.',
    ':!tests',
    ':!docs',
    ':!scripts/e2e.ts',
    ':!scripts/e2e-durations.json',
  ];
  return createHash('sha256')
    .update(git('rev-parse', 'HEAD'))
    .update(git('diff', 'HEAD', ...outside))
    .update(git('ls-files', '--others', '--exclude-standard', ...outside))
    .digest('hex');
};

const STAMP = '.output/.e2e-stamp';
const stamp = sourceStamp();
const built = existsSync(STAMP) && readFileSync(STAMP, 'utf8') === stamp;
const started = performance.now();
if (built) {
  console.log('→ construction : rien de changé depuis la dernière, gardée');
} else {
  console.log('→ construction');
  const build = spawnSync('pnpm', ['build'], {
    stdio: ['ignore', 'ignore', 'inherit'],
  });
  if (build.status !== 0) {
    console.error('✗ la construction a échoué');
    process.exit(1);
  }
  writeFileSync(STAMP, stamp);
}
console.log(
  `  ⏱ construction : ${((performance.now() - started) / 1000).toFixed(1)} s`,
);
if (process.env.E2E_BUILD_ONLY === '1') process.exit(0);

const files = allFiles();
/** No more servers than files: a part with no file would fail. */
const servers = Math.max(1, Math.min(wanted, files.length));

const measured: Record<string, number> = existsSync(DURATIONS)
  ? (JSON.parse(readFileSync(DURATIONS, 'utf8')) as Record<string, number>)
  : {};
const shared = share(files, measured, servers);

console.log(`→ parcours : ${servers} serveur(s) en parallèle`);
type Part = { index: number; output: string; status: number | null };
const retries = process.env.E2E_RETRIES ?? '0';
const run = (index: number) =>
  new Promise<Part>((resolve) => {
    const child = spawn(
      'pnpm',
      [
        'exec',
        'playwright',
        'test',
        '--reporter=line,json',
        `--retries=${retries}`,
        ...shared[index - 1]!,
      ],
      {
        env: {
          ...process.env,
          E2E_PORT: String(3099 + index),
          E2E_SKIP_BUILD: '1',
          // The duration of each test, read after (ticket 195).
          PLAYWRIGHT_JSON_OUTPUT_NAME: `test-results/e2e-${3099 + index}.json`,
        },
      },
    );
    const chunks: string[] = [];
    child.stdout.on('data', (data: Buffer) => chunks.push(data.toString()));
    child.stderr.on('data', (data: Buffer) => chunks.push(data.toString()));
    child.on('close', (status) =>
      resolve({ index, output: chunks.join(''), status }),
    );
  });

const parts = await Promise.all(
  Array.from({ length: servers }, (_, at) => run(at + 1)),
);

type Spec = {
  file: string;
  line: number;
  title: string;
  tests: {
    status: string;
    results: { duration: number; error?: { message?: string } }[];
  }[];
};
type Suite = { specs?: Spec[]; suites?: Suite[] };
const specsOf = (suite: Suite): Spec[] => [
  ...(suite.specs ?? []),
  ...(suite.suites ?? []).flatMap(specsOf),
];
/** Every test a part ran, from its JSON report; nothing when unreadable. */
const readSpecs = (index: number): Spec[] => {
  try {
    const report = JSON.parse(
      readFileSync(`test-results/e2e-${3099 + index}.json`, 'utf8'),
    ) as { suites: Suite[] };
    return report.suites.flatMap(specsOf);
  } catch {
    return [];
  }
};
const specs = parts.flatMap((part) => readSpecs(part.index));
const secondsOf = (spec: Spec) =>
  spec.tests.reduce(
    (sum, test) =>
      sum + test.results.reduce((total, one) => total + one.duration, 0),
    0,
  ) / 1000;

/** The last lines of a part: its count, passed and failed. */
const summary = (output: string) =>
  output
    .split('\n')
    .filter((line) =>
      /^\s+\d+ (passed|failed|flaky|skipped|did not run)/.test(line),
    )
    .map((line) => line.trim())
    .join(', ');
// Each part's whole output, kept for after (a failure seen once is read
// again there): test-results/e2e-<port>.log.
mkdirSync('test-results', { recursive: true });
for (const part of parts) {
  writeFileSync(`test-results/e2e-${3099 + part.index}.log`, part.output);
}
const failed = parts.filter((part) => part.status !== 0);
for (const part of parts) {
  const total = specs
    .filter((spec) => shared[part.index - 1]!.includes(`${TESTS}/${spec.file}`))
    .reduce((sum, spec) => sum + secondsOf(spec), 0);
  console.log(
    `  ${part.status === 0 ? '✓' : '✗'} partie ${part.index}/${servers} : ${summary(part.output) || 'aucun résultat'}${total > 0 ? ` (${total.toFixed(0)} s de tests)` : ''}`,
  );
}
for (const part of failed) {
  console.error(
    `\n─── partie ${part.index}/${servers} (port ${3099 + part.index}) ───`,
  );
  console.error(part.output);
}

// What failed, where, and how to run it again: a whole file, since the
// tests of a file often follow one another (lists.spec.ts reads the lists
// an earlier test made): `-g` alone can fail for another reason.
const failing = specs.filter((spec) =>
  spec.tests.some((test) => test.status === 'unexpected'),
);
if (failing.length > 0) {
  console.error('\n✗ Ce qui a échoué :');
  for (const spec of failing) {
    const message =
      spec.tests.flatMap((test) => test.results).find((one) => one.error)?.error
        ?.message ?? '';
    const first = message
      .replaceAll(String.fromCharCode(27), '')
      .replace(/\[[0-9;]*m/g, '')
      .split('\n')
      .find((line) => line.trim() !== '');
    console.error(`  ${TESTS}/${spec.file}:${spec.line} « ${spec.title} »`);
    if (first) console.error(`    ${first.trim().slice(0, 160)}`);
  }
  const names = [...new Set(failing.map((spec) => `${TESTS}/${spec.file}`))];
  console.error(
    `\n  Pour le relancer seul, le fichier entier (ses tests se suivent) : pnpm test:e2e ${names.join(' ')}`,
  );
}

// A test that only passed at its second try is a test that is not stable:
// said, and a failure beyond the threshold.
const flaky = specs.filter((spec) =>
  spec.tests.some((test) => test.status === 'flaky'),
);
const allowed = Number(process.env.E2E_MAX_FLAKY ?? 0);
if (flaky.length > 0) {
  console.error('\n⚠ Passés seulement au second essai :');
  for (const spec of flaky) {
    console.error(`  ${TESTS}/${spec.file}:${spec.line} « ${spec.title} »`);
  }
}

// The slowest tests, so that what costs shows.
const slowest = specs
  .toSorted((a, b) => secondsOf(b) - secondsOf(a))
  .slice(0, 5);
if (slowest.length > 0) {
  console.log('  les parcours les plus lents :');
  for (const spec of slowest) {
    console.log(
      `    ${secondsOf(spec).toFixed(1)} s  ${spec.file}:${spec.line}`,
    );
  }
}

// What each file took, for the next sharing: only from a whole run that
// passed, since a run that stopped has partial times.
if (given.length === 0 && failed.length === 0 && specs.length > 0) {
  const byFile: Record<string, number> = {};
  for (const spec of specs) {
    const name = `${TESTS}/${spec.file}`;
    byFile[name] = (byFile[name] ?? 0) + secondsOf(spec);
  }
  const rounded = Object.fromEntries(
    Object.entries(byFile)
      .toSorted(([a], [b]) => a.localeCompare(b))
      .map(([name, seconds]) => [name, Math.round(seconds * 10) / 10]),
  );
  writeFileSync(DURATIONS, `${JSON.stringify(rounded, null, 2)}\n`);
}
console.log(
  `  ⏱ parcours : ${((performance.now() - started) / 1000).toFixed(1)} s`,
);
process.exit(failed.length > 0 || flaky.length > allowed ? 1 : 0);
