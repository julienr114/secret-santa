// `/llms.txt` (ticket 183): what Under the Tree says of itself to the AIs
// that read the web, in English, in markdown. The pages that need the
// contact address of the configuration (the data, the rules) are only
// linked with it, as they answer 404 without it. The pages are linked in
// English (`/en`, `/en/ia`…): the language is in the address (ticket 189). Pure.

import { localizedUrl } from '#shared/utils/localizedPath';

/**
 * The text of `/llms.txt`.
 * @param settings - The base address of the application, and the contact
 *   address of the configuration (empty when there is none).
 * @param settings.baseUrl - The address of the application, without a slash at the end.
 * @param settings.contactEmail - The contact address, or an empty text.
 * @returns The markdown.
 */
export const llmsTxt = (settings: {
  baseUrl: string;
  contactEmail: string;
}): string => {
  const base = settings.baseUrl.replace(/\/+$/, '');
  const page = (path: string) => localizedUrl(base, path, 'en');
  const lines = [
    '# Under the Tree',
    '',
    '> Gift lists and Secret Santa draws for families and friends. Free, no ads, no trackers. Made by one person.',
    '',
    'Under the Tree has an MCP server, so that an AI can read gift lists, add gift ideas, say what its person gives and prepare a Secret Santa in their name. It never knows who gives a gift to whom, and it sends nothing.',
    '',
    '## For AIs',
    '',
    `- MCP server: ${base}/mcp (Streamable HTTP; OAuth: the person says yes on Under the Tree and chooses the permissions)`,
    '- Permissions: read; write (gift ideas, what is written for a person); claim (tick a gift); organize (prepare an event and a Secret Santa)',
    '- Never: know who gives to whom, see an email address other than the person’s own, send an email, invite, start a draw, delete anything',
    '',
    '## Pages',
    '',
    `- [Home](${page('/')}): what Under the Tree is`,
    `- [Connect your AI](${page('/ia')}): the address, the permissions, what an AI can never do`,
    `- [The 18 tools](${page('/ia/outils')}): each tool, what it asks, an example`,
    ...(settings.contactEmail
      ? [
          `- [Your data, in plain words](${page('/confidentialite')})`,
          `- [Rules of use](${page('/regles-d-usage')})`,
          '',
          '## Contact',
          '',
          settings.contactEmail,
        ]
      : []),
    '',
  ];
  return lines.join('\n');
};
