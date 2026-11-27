<script setup lang="ts">
import type { ReportVia } from '#server/utils/reports';

// « Signaler », at the foot of a page opened by a link (ticket 132): it
// leads to the page that asks what is wrong. Small, on the page, never
// in the way.
defineProps<{
  /** How the page was opened: a list, an invitation, a personal link, a code. */
  via: ReportVia;
  /** The token or code of the link. */
  token: string;
}>();
const { t } = useT();
</script>

<template>
  <p class="flex justify-center pt-2">
    <NuxtLink
      :to="{ path: '/signaler', query: { via, token } }"
      class="relative flex h-9 items-center gap-1.5 px-2 text-[13px] font-semibold text-toned after:absolute after:inset-x-0 after:-inset-y-1"
      data-testid="report-link"
    >
      <UIcon name="i-lucide-flag" class="size-4" aria-hidden="true" />
      {{ t('moderation.report.foot') }}
    </NuxtLink>
  </p>
</template>
