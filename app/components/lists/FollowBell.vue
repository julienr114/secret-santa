<script setup lang="ts">
// The bell of a list, at the right of its title (ticket 177,
// V3ListeSuivre): empty and grey, I follow nothing; full and red, I follow
// something. A round of 44 px to touch, said as « Suivre cette liste » or
// « Ce que tu suis sur cette liste ».
defineProps<{
  /** Whether I follow something on the list. */
  on: boolean;
  /** Its name, for those who do not see it. */
  label: string;
}>();
defineEmits<{ toggle: [] }>();
</script>

<template>
  <button
    type="button"
    class="flex size-11 shrink-0 items-center justify-center rounded-full bg-default"
    :class="
      on ? 'text-primary ring-1 ring-primary' : 'text-muted ring-1 ring-default'
    "
    :aria-pressed="on"
    :aria-label="label"
    data-testid="follow-bell"
    @click="$emit('toggle')"
  >
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      :fill="on ? 'currentColor' : 'none'"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0" />
    </svg>
  </button>
</template>
