import { alternatesOf, canonicalOf } from '#shared/utils/seo';

/**
 * What a page made to be found says to search engines and to the places
 * where its link is shared (ticket 187): it may be indexed, its title and
 * description, its address, and the picture of the card (one per language,
 * `public/landing/og-<language>.png`). Every other page keeps the
 * `noindex` of the application.
 * @param settings - The path of the page, and its title and description in
 *   the language of the visitor.
 * @param settings.path - Its path, starting with a slash.
 * @param settings.title - Its title.
 * @param settings.description - Its description.
 */
export const usePublicSeo = (settings: {
  path: string;
  title: () => string;
  description: () => string;
}) => {
  const { locale } = useT();
  const baseUrl = String(useRuntimeConfig().public.baseUrl ?? '');
  // The address of the page in its language, and its versions in the others.
  const url = canonicalOf(baseUrl, settings.path, locale.value);
  const image = `${baseUrl.replace(/\/+$/, '')}/landing/og-${locale.value}.png`;
  // The title goes first, over the one the frame of the screen sets after
  // the page (« Under the Tree » alone).
  useHead({ title: settings.title }, { tagPriority: 'high' });
  useSeoMeta({
    robots: 'index, follow',
    description: settings.description,
    ogTitle: settings.title,
    ogDescription: settings.description,
    ogUrl: url,
    ogType: 'website',
    ogSiteName: 'Under the Tree',
    ogImage: image,
    twitterCard: 'summary_large_image',
    twitterTitle: settings.title,
    twitterDescription: settings.description,
    twitterImage: image,
  });
  useHead({
    link: [
      { rel: 'canonical', href: url },
      ...alternatesOf(baseUrl, settings.path).map((one) => ({
        rel: 'alternate' as const,
        hreflang: one.hreflang,
        href: one.href,
      })),
    ],
  });
};
