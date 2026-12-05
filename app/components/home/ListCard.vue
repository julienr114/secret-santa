<script setup lang="ts">
import type { HomeHead } from '#server/database/homeParties';

// The only gift list of an occasion, in a white card under its panel
// (docs/spec/v3/accueil-et-creation.md, « Une occasion qui n'a qu'une liste
// de cadeaux », ticket 205): its icons, « La liste de cadeaux de Tonton »,
// what is in it, and the chevron.
defineProps<{ head: HomeHead }>();
const words = useLineText();
const { t } = useT();
const NuxtLink = resolveComponent('NuxtLink');
</script>

<template>
  <UiCard
    :as="NuxtLink"
    padding="none"
    :to="head.to"
    class="flex min-h-11 items-center gap-3 px-3.5 py-4 transition-[transform,background-color] duration-120 ease-out active:scale-95 active:bg-box-pressed motion-reduce:active:scale-100"
    data-testid="home-single"
  >
    <UiFaces :faces="head.faces" :size="44" />
    <span class="flex min-w-0 grow flex-col gap-px">
      <span class="text-[15px] font-bold">{{
        words.part(head.card.title)
      }}</span>
      <span class="text-[13px] text-toned">{{
        words.line(head.card.line)
      }}</span>
    </span>
    <span
      v-if="head.card.line.dot"
      class="size-2.5 shrink-0 rounded-full bg-coral-500"
      data-testid="new-dot"
    >
      <span class="sr-only">{{ t('lines.dot') }}</span>
    </span>
    <UIcon
      name="i-lucide-chevron-right"
      class="size-4.5 shrink-0 text-dimmed"
      aria-hidden="true"
    />
  </UiCard>
</template>
