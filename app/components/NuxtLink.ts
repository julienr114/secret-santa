import { defineNuxtLink } from '#app/components/nuxt-link';
import type { Locale } from '#shared/i18n';
import { localizedLocation } from '#shared/utils/localizedLocation';

// Every link of the app goes through here (ticket 189): the language of the
// page is in its address, so a link written `/ia` on a page in German
// leads, and shows, `/de/ia`. Nothing else changes: it is the link of
// Nuxt, with its props, its slots and its prefetching.
const Link = defineNuxtLink({ componentName: 'NuxtLinkBase' });

export default defineComponent({
  name: 'NuxtLink',
  inheritAttrs: false,
  props: {
    to: { type: [String, Object], default: undefined },
    href: { type: [String, Object], default: undefined },
  },
  setup(props, { attrs, slots }) {
    const i18n = useNuxtApp().$i18n;
    return () => {
      const locale = i18n.locale.value as Locale;
      const target = {
        ...(props.to === undefined
          ? {}
          : { to: localizedLocation(props.to, locale) }),
        ...(props.href === undefined
          ? {}
          : { href: localizedLocation(props.href, locale) }),
      };
      return h(Link, { ...attrs, ...target }, slots);
    };
  },
});
