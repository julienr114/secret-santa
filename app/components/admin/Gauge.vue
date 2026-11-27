<script setup lang="ts">
// A cap and where it stands (ticket 127, V3Admin): the name and « 62 sur
// 100 » on one line, a bar under it, green and coral from 70 %.
defineProps<{
  name: string;
  /** « 62 sur 100 », already written. */
  value: string;
  /** Whole percent of the cap, for the bar and for screen readers. */
  percent: number;
  /** At or past 70 %. */
  warn: boolean;
  /** « Emails, aujourd'hui : 62 % du plafond ». */
  label: string;
}>();
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <div class="flex items-baseline justify-between gap-3 text-[15px]">
      <span class="font-semibold">{{ name }}</span>
      <span class="text-toned">{{ value }}</span>
    </div>
    <div
      role="img"
      :aria-label="label"
      class="h-2 overflow-hidden rounded-full bg-track"
    >
      <span
        class="block h-full rounded-full"
        :class="warn ? 'bg-primary' : 'bg-success'"
        :style="{ width: `${Math.min(Math.max(percent, 1), 100)}%` }"
      />
    </div>
  </div>
</template>
