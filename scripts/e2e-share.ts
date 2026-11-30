// How the end-to-end files are shared between the servers (ticket 195),
// apart from `scripts/e2e.ts` so that a test can read it. Pure.

/**
 * The files shared between the servers by their measured duration: the
 * longest first, each to the server with the least so far. A file with no
 * measure yet counts as the median of the others.
 * @param names - The files.
 * @param seconds - What each took last time, by file.
 * @param count - The servers.
 * @returns The files of each server, in the order of their names.
 */
export const share = (
  names: readonly string[],
  seconds: Readonly<Record<string, number>>,
  count: number,
): string[][] => {
  const known = names.flatMap((name) =>
    name in seconds ? [seconds[name]!] : [],
  );
  const median =
    known.toSorted((a, b) => a - b)[Math.floor(known.length / 2)] ?? 1;
  const cost = (name: string) => seconds[name] ?? median;
  const parts = Array.from({ length: count }, () => ({
    total: 0,
    names: [] as string[],
  }));
  for (const name of names.toSorted(
    (a, b) => cost(b) - cost(a) || a.localeCompare(b),
  )) {
    const lightest = parts.reduce((least, part) =>
      part.total < least.total ? part : least,
    );
    lightest.total += cost(name);
    lightest.names.push(name);
  }
  return parts.map((part) => part.names.toSorted());
};
