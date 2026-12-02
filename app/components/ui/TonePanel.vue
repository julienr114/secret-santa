<script setup lang="ts">
// The tinted panel of an occasion on the home (ticket 205, docs/spec/v3/
// accueil-et-creation.md, « L'accueil »): big rounded corners, its title on
// the left and its date or countdown on the right; what it holds is
// separated by 16 px. What overflows its edge (the carousel) is cut by it.
defineProps<{
  title: string;
  /** « dans 12 jours », « 8 févr. », « c'était il y a 10 jours ». */
  when?: string;
}>();
</script>

<template>
  <section
    class="flex flex-col gap-4 overflow-hidden rounded-[30px] bg-panel px-3 pt-5.5 pb-6"
  >
    <div class="flex items-baseline justify-between gap-2 px-1 pb-0.5">
      <h2 class="font-display text-[22px] leading-[1.15] font-bold">
        {{ title }}
      </h2>
      <span
        v-if="when"
        class="text-sm font-bold whitespace-nowrap text-primary"
        data-testid="panel-when"
        >{{ when }}</span
      >
    </div>
    <slot />
  </section>
</template>
