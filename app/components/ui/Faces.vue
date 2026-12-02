<script setup lang="ts">
import type { Avatar } from '#server/utils/avatars';
import { headFaces } from '#shared/utils/homeSections';

// The icons of the people a list is for or held by, as a head of the
// home (ticket 205, « Qui veut quoi ? »): one alone at its size, or two
// overlapping at 40 px with « +N » for the others. Decorative: the name is
// written beside it.
const props = withDefaults(
  defineProps<{
    faces: Avatar[];
    /** The size of one alone: 52 under a head, 44 in a card. */
    size?: 52 | 44;
  }>(),
  { size: 52 },
);
const stack = computed(() => headFaces(props.faces));
const duo = computed(() => stack.value.shown.length > 1);
/** Where the second of two icons starts. */
const SECOND = { 52: 20, 44: 22 } as const;
</script>

<template>
  <span
    v-if="!duo"
    class="flex shrink-0 items-center"
    :style="{ height: `${size}px` }"
    aria-hidden="true"
  >
    <UiAvatar :avatar="stack.shown[0] ?? null" :px="size" />
  </span>
  <span
    v-else
    class="relative block shrink-0"
    :style="{ width: '62px', height: `${size}px` }"
    aria-hidden="true"
  >
    <span
      v-for="(avatar, index) in stack.shown"
      :key="index"
      class="absolute"
      :style="{
        left: `${index === 0 ? 0 : SECOND[size]}px`,
        top: size === 52 ? '6px' : '2px',
      }"
    >
      <UiAvatar :avatar="avatar" :px="40" />
    </span>
    <span
      v-if="stack.more > 0"
      class="absolute -right-1 bottom-0 flex size-6 items-center justify-center rounded-full bg-peach-100 text-[11px] font-bold text-toned ring-2 ring-white"
      >+{{ stack.more }}</span
    >
  </span>
</template>
