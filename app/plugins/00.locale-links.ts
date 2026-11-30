import type { Locale } from '#shared/i18n';
import { localizedLocation } from '#shared/utils/localizedLocation';

// The programmatic navigations of the app (`navigateTo`, `router.push`,
// `router.replace`) get the language of the page too (ticket 189), as the
// links do (`app/components/NuxtLink.ts`). The browser's back and forward
// buttons are not touched: they go to the address in the history.
export default defineNuxtPlugin((nuxtApp) => {
  const router = useRouter();
  const i18n = nuxtApp.$i18n;
  const here = () => i18n.locale.value as Locale;
  for (const method of ['push', 'replace', 'resolve'] as const) {
    const original = router[method].bind(router) as (
      ...args: unknown[]
    ) => unknown;
    (router as unknown as Record<string, unknown>)[method] = (
      to: never,
      ...rest: unknown[]
    ) => original(localizedLocation(to, here()), ...rest);
  }
});
