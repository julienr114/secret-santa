<script setup lang="ts">
// The label above a group of fields or a list: small capitals by default
// (11.5 px, extra bold, spaced out: the style of the V3 screens, ticket
// 239), a real heading (`size="lg"`) for the main sections of a page.
// `tone` is its colour (grey, the primary colour, its ink for a card, the
// pink of the thread of a person), `as` its tag when it is not a heading
// (a line of a list, a word above a title), and `bare` leaves it without
// its side padding for the places that set their own.
withDefaults(
  defineProps<{
    size?: 'sm' | 'lg';
    /** A Lucide icon before the words. */
    icon?: string;
    tone?: 'toned' | 'primary' | 'ink' | 'pink';
    as?: string;
    bare?: boolean;
  }>(),
  { size: 'sm', icon: undefined, tone: 'toned', as: 'h2', bare: false },
);
const TONES = {
  toned: 'text-toned',
  primary: 'text-primary',
  ink: 'text-primary-ink',
  pink: 'text-ink-pink',
} as const;
</script>

<template>
  <h2
    v-if="size === 'lg'"
    class="px-1 pt-2 font-display text-xl font-bold text-default"
    :class="icon ? 'flex items-center gap-2' : ''"
  >
    <UIcon
      v-if="icon"
      :name="icon"
      class="size-5 shrink-0"
      aria-hidden="true"
    />
    <slot />
  </h2>
  <component
    :is="as"
    v-else
    class="font-sans text-[11.5px] font-extrabold tracking-[0.06em] uppercase"
    :class="[
      TONES[tone],
      bare ? '' : 'px-1',
      icon ? 'flex items-center gap-1.5' : '',
    ]"
  >
    <UIcon
      v-if="icon"
      :name="icon"
      class="size-4 shrink-0"
      aria-hidden="true"
    />
    <slot />
  </component>
</template>
