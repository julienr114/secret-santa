<script setup lang="ts">
import type { Tone } from '#shared/utils/homeSections';
import { confettiOf } from '#shared/utils/confetti';
import {
  LAUNCH_GRADIENT,
  TONE_EDGE,
  TONE_INK,
  toneGradient,
} from '~/utils/tones';

// A tile or a box in a soft gradient (ticket 205, docs/spec/v3/accueil-et-
// creation.md): an icon at the line, a title and, in the colour of the
// tone, a line of text only when it says something. `tile` stands in half
// the width of a card, icon above, text under it; `line` takes the whole
// width inside a card, icon, text and chevron; `box` is a line posed on the
// panel, with a band under it. `launch` is « Lancer le tirage », coral
// plain, white text: the one lively call. `confetti` scatters the gold
// tile of a palmarès. A red dot says something is new.
const props = withDefaults(
  defineProps<{
    /** Where it leads, unless it does something else (`onPress`). */
    to?: string;
    onPress?: () => void;
    tone: Tone;
    icon: string;
    title: string;
    text?: string | null;
    variant?: 'tile' | 'line' | 'box';
    /** The words of the dot, for screen readers. */
    dot?: string;
    launch?: boolean;
    /** What tells one gold tile's confetti from another's. */
    confetti?: number;
  }>(),
  {
    to: undefined,
    onPress: undefined,
    text: null,
    variant: 'tile',
    dot: undefined,
    launch: false,
    confetti: undefined,
  },
);
// A string in <component :is> does not resolve global components.
const NuxtLink = resolveComponent('NuxtLink');
const style = computed(() => ({
  backgroundImage: props.launch ? LAUNCH_GRADIENT : toneGradient(props.tone),
}));
const pieces = computed(() =>
  props.confetti === undefined ? [] : confettiOf(props.confetti),
);
const ink = computed(() =>
  props.launch ? 'text-white' : TONE_INK[props.tone],
);
const SHAPES = {
  tile: 'min-w-0 flex-1 flex-col items-start gap-[18px] rounded-[24px] px-3.5 py-4',
  line: 'w-full items-center gap-3 rounded-[24px] px-3.5 py-4',
  box: 'w-full items-center gap-3 rounded-[22px] px-4 py-5',
} as const;
</script>

<template>
  <component
    :is="onPress ? 'button' : NuxtLink"
    :to="onPress ? undefined : to"
    :type="onPress ? 'button' : undefined"
    class="relative flex overflow-hidden text-left transition-[filter] active:brightness-95"
    :class="[SHAPES[variant], variant === 'box' ? (TONE_EDGE[tone] ?? '') : '']"
    :style="style"
    @click="props.onPress?.()"
  >
    <span
      v-for="(piece, index) in pieces"
      :key="index"
      class="absolute rounded-xs opacity-80"
      :style="{
        left: `${piece.left}%`,
        top: `${piece.top}%`,
        width: `${piece.width}px`,
        height: `${piece.height}px`,
        background: piece.color,
        transform: `rotate(${piece.turn}deg)`,
      }"
      aria-hidden="true"
    />
    <UIcon
      :name="icon"
      class="relative size-6 shrink-0"
      :class="ink"
      aria-hidden="true"
    />
    <span
      class="relative flex min-w-0 flex-col gap-px"
      :class="variant === 'tile' ? 'max-w-full' : 'grow'"
    >
      <span
        class="text-[15px] leading-[1.2] text-default"
        :class="[
          launch ? 'font-extrabold text-white' : 'font-bold',
          variant === 'tile' ? 'truncate' : '',
        ]"
        >{{ title }}</span
      >
      <span
        v-if="text"
        class="font-bold"
        :class="[
          launch ? 'text-white/90' : ink,
          variant === 'box' ? 'text-[12.5px]' : 'text-[13px]',
          variant === 'tile' ? 'truncate' : '',
        ]"
        >{{ text }}</span
      >
    </span>
    <UIcon
      v-if="variant !== 'tile'"
      name="i-lucide-chevron-right"
      class="relative size-4.5 shrink-0"
      :class="ink"
      aria-hidden="true"
    />
    <span
      v-if="dot"
      class="absolute top-2.5 right-2.5 size-2.5 rounded-full bg-coral-500 ring-2 ring-white"
      data-testid="new-dot"
    >
      <span class="sr-only">{{ dot }}</span>
    </span>
  </component>
</template>
