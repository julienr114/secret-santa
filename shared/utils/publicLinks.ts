// The public pages linked at the foot of the presentation page and of the
// login (ticket 125). Pure.

/** One of the public pages. */
export type PublicLink = 'about' | 'data' | 'rules' | 'legal';

/**
 * Which public pages to link, in their order. Three of them answer 404
 * without the contact address of the configuration (tickets 131 and 132),
 * so they are not linked then; « Qui a fait ça » is always there. The
 * login puts it last, the presentation page first.
 * @param hasContact - Whether the contact address is configured.
 * @param aboutFirst - « Qui a fait ça » comes first, not last.
 * @returns The pages to link.
 */
export const publicLinks = (
  hasContact: boolean,
  aboutFirst: boolean,
): PublicLink[] => {
  const others: PublicLink[] = hasContact ? ['data', 'rules', 'legal'] : [];
  return aboutFirst ? ['about', ...others] : [...others, 'about'];
};
