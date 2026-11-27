<script setup lang="ts">
// The label above a group of fields or a list: small capitals by
// default, a real heading (`size="lg"`) for the main sections of a page.
withDefaults(
  defineProps<{
    size?: 'sm' | 'lg';
    /** A Lucide icon before the words. */
    icon?: string;
  }>(),
  { size: 'sm', icon: undefined },
);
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
  <h2
    v-else
    class="px-1 font-sans text-xs font-bold tracking-[0.04em] text-toned uppercase"
    :class="icon ? 'flex items-center gap-1.5' : ''"
  >
    <UIcon
      v-if="icon"
      :name="icon"
      class="size-4 shrink-0"
      aria-hidden="true"
    />
    <slot />
  </h2>
</template>
