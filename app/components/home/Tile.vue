<script setup lang="ts">
import { tileSticker } from '~/utils/stickers';

// The tile of a block of the presentation page (ticket 125, Landing): an
// emoji on a tilted square sticker, 44 px beside the title on a phone,
// 52 px above the text on a large screen. Decorative: the title is beside it.
const SHADES = {
  coral: { bg: '#ffd0c8', ring: '#ff8478' },
  sky: { bg: '#cfe6ff', ring: '#6eb0f2' },
  lilac: { bg: '#e6d6f8', ring: '#b993dd' },
  mint: { bg: '#c6f1e2', ring: '#4fcaa3' },
  amber: { bg: '#ffe2c4', ring: '#f2a65a' },
} as const;
const props = withDefaults(
  defineProps<{
    emoji: string;
    shade: keyof typeof SHADES;
    /** Larger on a large screen. */
    large?: boolean;
  }>(),
  { large: false },
);
const small = computed(() => tileSticker(SHADES[props.shade], 44));
const big = computed(() => tileSticker(SHADES[props.shade], 52));
</script>

<template>
  <span aria-hidden="true">
    <span
      class="flex size-11 shrink-0 items-center justify-center text-[23px] leading-none"
      :class="large ? 'lg:hidden' : ''"
      :style="small"
    >
      <UiEmoji :emoji="emoji" />
    </span>
    <span
      v-if="large"
      class="hidden size-13 shrink-0 items-center justify-center text-[27px] leading-none lg:flex"
      :style="big"
    >
      <UiEmoji :emoji="emoji" />
    </span>
  </span>
</template>
