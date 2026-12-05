<script setup lang="ts">
import type { GuessMode } from '#server/utils/guesses';

// The three choices of the game and the sentence of the one chosen (ticket
// 237): shared by the card of the page Préparer and the row of « Lancer le
// tirage ? ». The game only opens from four participants: the places that
// show it check that first.
const mode = defineModel<GuessMode>({ required: true });
const { t } = useT();
const items = computed(() =>
  (['none', 'santa', 'all'] as const).map((value) => ({
    value,
    label: t(`adminEdition.guess.choice.${value}`),
  })),
);
</script>

<template>
  <UiSegmented
    v-model="mode"
    tone="game"
    :items="items"
    :label="t('adminEdition.guess.title')"
    class="grid-cols-[0.7fr_1fr_1.25fr]"
    data-testid="guess-choice"
  />
  <p
    class="px-0.5 text-[13px] leading-[1.4] text-game-ink"
    data-testid="guess-pitch"
  >
    {{ t(`adminEdition.guess.pitch.${mode}`) }}
  </p>
</template>
