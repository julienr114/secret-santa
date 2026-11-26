/**
 * A text with a link in it, as what comes before and after the link.
 * @param text - The text, written with `{link}` given the mark `\u0000`.
 * @returns The two parts.
 */
export const around = (text: string): [string, string] => {
  const [before = '', after = ''] = text.split('\u0000');
  return [before, after];
};
