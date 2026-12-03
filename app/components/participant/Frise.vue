<script setup lang="ts">
import type { FriseStep } from '#server/utils/personal';
import { discGradient } from '~/utils/tones';

// The timeline of the page of my Secret Santa (ticket 212, V3SantaRecto), on
// the whole width: Invitation · Tirage fait (« Tirage · bientôt » before) ·
// Jour J, the labels to the left, the middle and the right. Done: a green
// round with a check; current: a coral round with ✉️; to come: a pale pink
// round, full, with 🎄 in colour. A draw made outside the app: « Tirage hors
// appli » with 📝 (ticket 225). The line is green up to the current step.
// It shows where things stand; it is not a navigation.
defineProps<{
  steps: FriseStep[];
  /** How far the line is green, in percent. */
  progress: 0 | 50 | 100;
  label: string;
}>();
const { t } = useT();
/** Where each step stands, from the left to the right. */
const SIDES = [
  'items-start text-left',
  'items-center text-center',
  'items-end text-right',
] as const;
</script>

<template>
  <div class="relative px-1" data-testid="frise">
    <div
      aria-hidden="true"
      class="absolute top-[15px] right-[19px] left-[19px] h-[3px] rounded-xs"
      :style="{
        background: `linear-gradient(90deg, var(--color-disc-mint-to) ${progress}%, var(--color-frise-line) ${progress}%)`,
      }"
    />
    <ol class="relative flex" :aria-label="label">
      <li
        v-for="(step, index) in steps"
        :key="step.key"
        class="relative z-1 flex flex-1 flex-col gap-1.5"
        :class="SIDES[index]"
        :aria-current="step.state === 'current' ? 'step' : undefined"
        :data-state="step.state"
      >
        <span
          v-if="step.state === 'done'"
          class="flex size-[30px] items-center justify-center rounded-full text-[15px] font-extrabold text-white"
          :style="{ backgroundImage: discGradient('mint') }"
          aria-hidden="true"
          >✓</span
        >
        <span
          v-else-if="step.state === 'current'"
          class="flex size-[30px] items-center justify-center rounded-full text-[15px] shadow-[0_0_0_4px_var(--color-frise-halo)]"
          :style="{ backgroundImage: discGradient('coral') }"
          aria-hidden="true"
        >
          <UiEmoji :emoji="step.label === 'answer' ? '📝' : '✉️'" />
        </span>
        <span
          v-else
          class="flex size-[30px] items-center justify-center rounded-full bg-frise-todo text-sm"
          aria-hidden="true"
        >
          <UiEmoji emoji="🎄" />
        </span>
        <span
          class="text-[12.5px] leading-[1.2] font-bold"
          :class="
            step.state === 'done'
              ? 'text-ink-mint'
              : step.state === 'current'
                ? 'text-primary'
                : 'text-toned'
          "
          >{{ t(`participant.home.steps.${step.label}`) }}</span
        >
      </li>
    </ol>
  </div>
</template>
