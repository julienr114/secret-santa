// What an assistant did, as a sentence of « Mes assistants » (ticket 133):
// the key of its text and the words it takes. Shared by the page and its
// test. Pure.

/** What a call noted: a key, and the words of its sentence. */
export type CallWords = {
  key: string;
  tool?: string;
  code?: string;
  idea?: string;
  list?: string;
  name?: string;
  event?: string;
  santa?: string;
  count?: number;
};

/**
 * The text and the words of a call.
 * @param what - What the call noted.
 * @returns The key of its text in `assistant.did`, and its parameters.
 */
export const sentenceOf = (
  what: CallWords,
): { key: string; params: Record<string, string | number> } => {
  const params = {
    idea: what.idea ?? '',
    list: what.list ?? '',
    name: what.name ?? '',
    event: what.event ?? '',
    santa: what.santa ?? '',
    count: what.count ?? 0,
  };
  if (what.key === 'read') {
    return { key: `assistant.did.read.${what.tool ?? 'whoami'}`, params };
  }
  if (what.key === 'refused') {
    return { key: `assistant.did.refused.${what.code ?? 'refused'}`, params };
  }
  return { key: `assistant.did.${what.key}`, params };
};
