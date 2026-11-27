<script setup lang="ts">
// One tile of « Qui s'en sert » (ticket 127, V3Admin): the big number
// since the start, what it counts, and the line of the period. A link
// shows its arrow; a tile that leads nowhere has none.
const NuxtLink = resolveComponent('NuxtLink');
defineProps<{
  count: string;
  label: string;
  line: string;
  to?: string;
  /** The arrow: down when the link goes further down the page. */
  arrow?: 'right' | 'down';
}>();
</script>

<template>
  <component
    :is="to ? NuxtLink : 'div'"
    :to="to"
    class="flex items-center gap-1 rounded-2xl bg-default py-3.5 pr-3 pl-4 shadow-card"
  >
    <span class="flex min-w-0 grow flex-col gap-0.5">
      <span class="font-display text-[28px] leading-[1.1] font-bold">{{
        count
      }}</span>
      <span class="text-sm font-bold">{{ label }}</span>
      <span class="text-[13px] text-toned">{{ line }}</span>
    </span>
    <UIcon
      v-if="to"
      :name="
        arrow === 'down' ? 'i-lucide-chevron-down' : 'i-lucide-chevron-right'
      "
      class="size-5 shrink-0 text-dimmed"
      aria-hidden="true"
    />
  </component>
</template>
