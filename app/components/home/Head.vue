<script setup lang="ts">
import type { HomeHead } from '#server/database/homeParties';

// A head of « Qui veut quoi ? » (docs/spec/v3/accueil-et-creation.md,
// tickets 205 and 217): the icon of whom a gift list is for (two on top of
// each other for two, « +N » beyond), the first name on one line, and under
// it « 2 prévus », « 8 cadeaux » or « Encore vide »; a red dot when something
// is new. 64 px wide at least. It opens the list. Never whom I draw.
defineProps<{ head: HomeHead }>();
const words = useLineText();
const { t } = useT();
</script>

<template>
  <NuxtLink
    :to="head.to"
    class="flex min-h-11 min-w-[var(--carousel-min,64px)] shrink-0 flex-col items-center gap-[3px] transition-transform duration-120 ease-out active:scale-95 motion-reduce:active:scale-100"
    data-testid="home-head"
  >
    <span class="relative flex">
      <UiFaces :faces="head.faces" />
      <span
        v-if="head.line.dot"
        class="absolute top-px right-px size-[11px] rounded-full bg-coral-500 ring-2 ring-white"
        data-testid="new-dot"
      >
        <span class="sr-only">{{ t('lines.dot') }}</span>
      </span>
    </span>
    <span class="text-[13px] leading-[1.2] font-bold whitespace-nowrap">{{
      words.part(head.label)
    }}</span>
    <span class="text-xs text-toned">{{ words.line(head.line) }}</span>
  </NuxtLink>
</template>
