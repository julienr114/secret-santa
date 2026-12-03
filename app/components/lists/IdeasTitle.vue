<script setup lang="ts">
// The title of the ideas on the thread of a person (ticket 218): `big` for
// a page that starts from them (« Ses idées de cadeaux », a 🎁 round on the
// thread, V3ListeTireeGouts), `small` in a full list (« IDÉES DE CADEAUX »,
// small pink capitals, V3ListeCompleteGouts).
defineProps<{ title: string; big?: boolean }>();
</script>

<template>
  <p
    v-if="big"
    class="ml-[5px] flex items-center gap-[15px] pt-7 pb-2.5"
    data-testid="ideas-title"
  >
    <span
      class="relative z-1 flex size-[30px] shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#ffd76a,#ff963a)] text-[15px] shadow-[0_0_0_3px_var(--color-taste-ring)]"
      aria-hidden="true"
      ><UiEmoji emoji="🎁"
    /></span>
    <span class="font-display text-xl leading-[1.2] font-bold">{{
      title
    }}</span>
  </p>
  <p
    v-else
    class="pt-3.5 pb-0.5 pl-[50px] text-[11.5px] font-extrabold tracking-[0.06em] text-ink-pink uppercase"
    data-testid="ideas-title"
  >
    {{ title }}
  </p>
</template>
