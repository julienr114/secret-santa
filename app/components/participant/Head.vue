<script setup lang="ts">
import type { Avatar } from '#server/utils/avatars';

// The head of the page of my Secret Santa (ticket 212, V3SantaRecto): the
// small capitals « SECRET SANTA », its name, the countdown in red on the
// right, then « Noël 2026 · ven. 25 déc. ». Then the organiser's word, on one
// line: their face (22 px), their first name in bold, the word; no word, no
// line. A touch opens a long word in full.
defineProps<{
  title: string;
  /** « dans 23 jours », « aujourd'hui », or empty. */
  countdown: string;
  /** « Noël 2026 · ven. 25 déc. » */
  line: string;
  /** The organiser's word, or empty. */
  note: string;
  organizer: { name: string; avatar: Avatar } | null;
}>();
const { t } = useT();
const open = ref(false);
</script>

<template>
  <header class="flex flex-col gap-0.5 px-1">
    <span
      class="mt-1 text-[11.5px] font-extrabold tracking-[0.06em] text-toned uppercase"
      >{{ t('participant.home.header.eyebrow') }}</span
    >
    <div class="flex items-baseline justify-between gap-2">
      <h1 class="font-display text-[30px] leading-[1.1] font-bold break-words">
        {{ title }}
      </h1>
      <span
        v-if="countdown"
        class="text-sm font-bold whitespace-nowrap text-primary"
        data-testid="draw-countdown"
        >{{ countdown }}</span
      >
    </div>
    <span class="mt-1 text-sm text-toned" data-testid="draw-date">{{
      line
    }}</span>
    <button
      v-if="note"
      type="button"
      class="mt-2.5 flex items-start gap-2 text-left"
      :aria-expanded="open"
      data-testid="organizer-note"
      @click="open = !open"
    >
      <UiAvatar
        v-if="organizer"
        :avatar="organizer.avatar"
        :px="22"
        class="mt-px"
      />
      <span
        class="min-w-0 text-sm leading-[1.35] break-words whitespace-pre-line"
        :class="open ? '' : 'line-clamp-1'"
      >
        <b v-if="organizer" class="font-bold">{{ organizer.name }}</b>
        <template v-if="organizer"> · </template>{{ note }}
      </span>
    </button>
  </header>
</template>
