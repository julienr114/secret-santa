<script setup lang="ts">
// One screen of a logged-in account. One top bar: "Retour" on the left on
// screens below the home (back to wherever the user came from, or to
// `back` when the page was opened directly), the logo in the middle (a
// link to the home) and the menu on the right (`AppMenu`); a screen with a
// `bar` has « Annuler », its title and where it belongs instead.
defineProps<{
  back?: string | null;
  /**
   * A screen of its own, like a form over the edition: the bar shows
   * « Annuler » on the left, the title and where it belongs in the middle,
   * instead of the logo and the menu.
   */
  bar?: { title: string; context: string; cancel: string };
}>();
</script>

<template>
  <!-- At least the window's height (less the layout's bottom padding), so a
       sticky footer rests at the bottom of a short screen. -->
  <div
    class="flex min-h-[calc(100dvh-2rem-var(--tab-bar)-env(safe-area-inset-bottom))] flex-col"
  >
    <AppHeader :back="back" :bar="bar" />
    <UContainer as="main" class="flex w-full max-w-md grow flex-col gap-6 py-5">
      <slot />
    </UContainer>
  </div>
</template>
