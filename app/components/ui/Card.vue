<script setup lang="ts">
import type { Component } from 'vue';

// A white surface on the page, with its peach edge and band, for what stands apart from
// the lists: the state of an edition, a result, a milestone.
withDefaults(
  defineProps<{
    /** A tag, or a component (a link). */
    as?: string | Component;
    /** Inner spacing: `md` for compact blocks, `lg` for a centred message. */
    padding?: 'none' | 'md' | 'lg';
  }>(),
  { as: 'section', padding: 'md' },
);
/** Tailwind class of each inner spacing. */
const PADDINGS = { none: '', md: 'p-4', lg: 'p-6' };
</script>

<template>
  <component
    :is="as"
    class="rounded-2xl bg-default shadow-card"
    :class="PADDINGS[padding]"
  >
    <slot />
  </component>
</template>
