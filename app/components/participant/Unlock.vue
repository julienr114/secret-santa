<script setup lang="ts">
// « Débloque encore plus avec un compte » (ticket 223): what an account adds,
// for someone who plays without one, and « Se connecter », the same pill as
// the top bar, which leads to the same place.
defineProps<{ next: string }>();
const { t } = useT();
const rows = [
  { emoji: '📱', key: 'app' },
  { emoji: '🔔', key: 'news' },
  { emoji: '🎁', key: 'list' },
  { emoji: '🎉', key: 'create' },
] as const;
</script>

<template>
  <UiCard
    as="div"
    padding="none"
    class="flex flex-col gap-3 p-5"
    data-testid="unlock"
  >
    <p class="font-display text-lg font-bold">
      {{ t('participant.unlock.title') }}
    </p>
    <ul class="flex flex-col gap-2.5">
      <li
        v-for="row in rows"
        :key="row.key"
        class="flex items-start gap-3 text-[14px] leading-[1.4]"
      >
        <span class="w-6 shrink-0 text-center text-[18px]" aria-hidden="true"
          ><UiEmoji :emoji="row.emoji"
        /></span>
        <span>{{ t(`participant.unlock.${row.key}`) }}</span>
      </li>
    </ul>
    <UiSignInLink
      :next="next"
      class="self-start"
      data-testid="unlock-sign-in"
    />
  </UiCard>
</template>
