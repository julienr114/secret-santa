<script setup lang="ts">
// A group of the page of my Secret Santa (ticket 212): a small title in
// capitals, or none, then boxes posed on the page, no panel around them.
defineProps<{ title?: string }>();
</script>

<template>
  <section class="flex flex-col gap-2.5">
    <h2
      v-if="title"
      class="flex min-h-[34px] items-center px-1 text-[11.5px] font-extrabold tracking-[0.06em] text-toned uppercase"
    >
      {{ title }}
    </h2>
    <slot />
  </section>
</template>
