<script setup lang="ts">
import { listShade } from '~/utils/listShades';
import { personGradient } from '~/utils/stickers';

// The icon of my gift list on the home (ticket 209, docs/spec/v3/accueil-
// et-creation.md, « L'accueil »): the icon of the page of the list in a
// rounded square, straight, in its gradient: the people and the actions are
// round, the lists square. 36 px in a card, 40 px in a box, 52 px (15 px
// round) under « Qui veut quoi ? », 38 px (14 px round) paled inside the
// dashes of a draft (ticket 217).
const props = defineProps<{
  icon: { emoji: string; color: string };
  size: 36 | 38 | 40 | 52;
}>();
/** The rounding of each size. */
const RADIUS = { 36: 16, 38: 14, 40: 18, 52: 15 } as const;
const style = computed(() => ({
  backgroundImage: personGradient(listShade(props.icon.color)),
  borderRadius: `${RADIUS[props.size]}px`,
  width: `${props.size}px`,
  height: `${props.size}px`,
  fontSize: `${Math.round(props.size / 2)}px`,
}));
</script>

<template>
  <span
    class="flex shrink-0 items-center justify-center leading-none shadow-[0_0_0_2px_#ffffff,0_3px_8px_rgb(40_60_90/0.22)]"
    :style="style"
    aria-hidden="true"
    data-testid="home-list-icon"
  >
    <UiEmoji :emoji="icon.emoji" />
  </span>
</template>
