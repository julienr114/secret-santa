<script setup lang="ts">
import type { GuessMode } from '#server/utils/guesses';

// « Devine qui », the card of the page Préparer once four people are there
// (docs/spec/v3/secret-santa.md, ticket 237; V3TirageNouveauQui,
// V3TirageNouveauSans): the light green card of the game, the loupe, three
// choices on the card itself, and a sentence that changes with the choice.
const mode = defineModel<GuessMode>({ required: true });
const { t } = useT();
</script>

<template>
  <section
    class="flex flex-col gap-3 rounded-[28px] bg-game-tint px-4 pt-3.5 pb-4 shadow-[0_0_0_1.5px_var(--color-game-ring)]"
    data-testid="guess-card"
  >
    <div class="flex items-center gap-3">
      <span
        class="flex size-[38px] shrink-0 items-center justify-center rounded-full bg-mint-500 text-white"
        aria-hidden="true"
      >
        <UIcon name="i-lucide-search" class="size-[19px]" />
      </span>
      <div class="flex flex-col gap-px">
        <h2 class="font-display text-lg font-bold">
          {{ t('adminEdition.guess.title') }}
        </h2>
        <p class="text-[13px] leading-[1.35] text-game-ink">
          {{ t('adminEdition.guess.tagline') }}
        </p>
      </div>
    </div>
    <AdminGuessPicker v-model="mode" />
  </section>
</template>
