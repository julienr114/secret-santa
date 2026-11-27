// « À propos » (ticket 126, APropos): the links of the page come from the
// configuration, and a block whose address is missing is not shown. Pure.

/** What an external link points at. */
export type AboutLink = 'linkedin' | 'github' | 'coffee';

/** The addresses of the configuration, empty when not given. */
export type AboutConfig = {
  linkedinUrl: string;
  githubUrl: string;
  coffeeUrl: string;
  contactEmail: string;
};

/** What the page shows. */
export type AboutBlocks = {
  linkedin: string | null;
  github: string | null;
  coffee: string | null;
  contact: string | null;
  /** « Mon métier » shows its links and « Parlons-en » only with a link. */
  work: boolean;
};

const parse = (value: string): URL | null => {
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' ? url : null;
  } catch {
    return null;
  }
};

/**
 * An address of the configuration, kept only when it may be shown: https,
 * and for GitHub the profile alone, never a repository (the code of the
 * application is private, README 22.24).
 * @param kind - What the link points at.
 * @param value - The address of the configuration.
 * @returns The address, or null when empty or refused.
 */
export const externalLink = (kind: AboutLink, value: string): string | null => {
  const url = parse(value);
  if (!url) return null;
  const host = url.hostname.toLowerCase();
  const segments = url.pathname.split('/').filter(Boolean);
  if (kind === 'github') {
    return host === 'github.com' && segments.length === 1 ? url.href : null;
  }
  if (kind === 'linkedin') {
    return host === 'linkedin.com' || host.endsWith('.linkedin.com')
      ? url.href
      : null;
  }
  return url.href;
};

/**
 * What the page « À propos » shows, from the configuration.
 * @param config - The addresses of the configuration.
 * @returns Each address that may be shown, null for the others.
 */
export const aboutBlocks = (config: AboutConfig): AboutBlocks => {
  const linkedin = externalLink('linkedin', config.linkedinUrl);
  const github = externalLink('github', config.githubUrl);
  return {
    linkedin,
    github,
    coffee: externalLink('coffee', config.coffeeUrl),
    contact: config.contactEmail.trim() || null,
    work: Boolean(linkedin ?? github),
  };
};
