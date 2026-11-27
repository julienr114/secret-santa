<script setup lang="ts">
import { publicLinks } from '#shared/utils/publicLinks';

// The public pages, small and grey at the foot of the presentation page
// and of the login (ticket 125, Landing, Connexion). The three that need
// the contact address only show with it, as the pages themselves answer
// 404 without it (tickets 131 and 132); « Qui a fait ça » is always there.
// The order of the login is « données, règles, mentions, qui a fait ça »;
// that of the presentation page puts « qui a fait ça » first.
const props = withDefaults(defineProps<{ aboutFirst?: boolean }>(), {
  aboutFirst: false,
});
const { t } = useT();
const contact = useContact();
/** Where each page is, and how it is called. */
const PAGES = {
  about: { to: '/a-propos', label: () => t('landing.footer.about') },
  data: { to: '/confidentialite', label: () => t('data.privacy.title') },
  rules: { to: '/regles-d-usage', label: () => t('moderation.usage.title') },
  legal: { to: '/mentions-legales', label: () => t('data.legal.title') },
} as const;
const links = computed(() =>
  publicLinks(contact !== '', props.aboutFirst).map((key) => ({
    to: PAGES[key].to,
    label: PAGES[key].label(),
  })),
);
</script>

<template>
  <nav
    class="flex flex-wrap justify-center gap-x-4.5 gap-y-1.5 text-[13px] lg:text-sm"
    :aria-label="t('landing.footer.label')"
    data-testid="public-nav"
  >
    <NuxtLink
      v-for="link in links"
      :key="link.to"
      :to="link.to"
      class="flex min-h-11 items-center font-semibold text-toned"
    >
      {{ link.label }}
    </NuxtLink>
  </nav>
</template>
