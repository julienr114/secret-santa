<script setup lang="ts">
import type { HomeHead } from '#server/database/homeParties';

// The only gift list of an occasion, in a white card under its panel
// (docs/spec/v3/accueil-et-creation.md, « Une occasion qui n'a qu'une liste
// de cadeaux », ticket 205): its icons, « La liste de cadeaux de Tonton »,
// what is in it, and the chevron.
defineProps<{ head: HomeHead }>();
const words = useLineText();
const { t } = useT();
</script>

<template>
  <NuxtLink
    :to="head.to"
    class="relative flex min-h-11 items-center gap-3 rounded-[28px] bg-default px-3.5 py-4 shadow-card"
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
    <UIcon
      name="i-lucide-chevron-right"
      class="size-4.5 shrink-0 text-dimmed"
      aria-hidden="true"
    />
    <span
      v-if="head.card.line.dot"
      class="absolute top-2.5 right-2.5 size-2.5 rounded-full bg-coral-500 ring-2 ring-white"
      data-testid="new-dot"
    >
      <span class="sr-only">{{ t('lines.dot') }}</span>
    </span>
  </NuxtLink>
</template>
