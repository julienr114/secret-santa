<script setup lang="ts">
// A group of the page of my Secret Santa (ticket 212): a small title in
// capitals, or none, then boxes posed on the page, no panel around them.
defineProps<{ title?: string }>();
</script>

<template>
  <section class="flex flex-col gap-2.5">
    <UiSectionTitle v-if="title" class="flex min-h-[34px] items-center">
      {{ title }}
    </UiSectionTitle>
    <slot />
  </section>
</template>
