<script setup lang="ts">
// A pill to choose among a few, side by side (ticket 239): 40 px high, an
// emoji, a face or an icon before the words in the slot, `aria-pressed`.
// At rest white with a thin line; chosen, the line turns primary and
// thickens, with no tinted ground (the one of the new event). `dashed` is
// the pill that opens another way (« Quelqu'un d'autre »), in dashes at
// rest. Not `UiChip`, which is a state shown under a line.
defineProps<{ selected?: boolean; dashed?: boolean }>();
</script>

<template>
  <button
    type="button"
    class="flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold"
    :class="
      selected
        ? 'bg-default ring-2 ring-primary'
        : dashed
          ? 'border border-dashed border-accented text-primary-ink'
          : 'bg-default ring-1 ring-default'
    "
    :aria-pressed="Boolean(selected)"
  >
    <slot />
  </button>
</template>
