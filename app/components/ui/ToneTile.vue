<script setup lang="ts">
import type { Tone } from '#shared/utils/homeSections';
import { confettiOf } from '#shared/utils/confetti';
import { OWN_INK, TONE_INK, discGradient } from '~/utils/tones';

// A tile or a box of the home (tickets 205 and 209, docs/spec/v3/accueil-
// et-creation.md, « L'accueil »): an emoji on a round in a vivid gradient, a
// title and, in the ink of its tone, a line of text only when it says
// something. One rule of ground: a pale pink tile in a white card (`tile`,
// half its width, icon above the text; `line`, the whole width, icon, text
// and chevron), a white box posed on the page (`box`). `plain` is a white
// tile posed on the page, with the confetti of a palmarès. Pressed, the
// ground darkens and the tile shrinks to 95 % for about 120 ms; with
// reduced motion, the ground alone. A red dot says something is new.
const props = withDefaults(
  defineProps<{
    /** Where it leads, unless it does something else (`onPress`). */
    to?: string;
    onPress?: () => void;
    tone: Tone;
    /** The emoji of its round; none when the `icon` slot says. */
    emoji?: string;
    title: string;
    text?: string | null;
    variant?: 'tile' | 'line' | 'box';
    /** The words of the dot, for screen readers. */
    dot?: string;
    /** The ink of the line under the title, when it is not its tone's. */
    ink?: keyof typeof OWN_INK;
    /** A white tile on the page, with confetti (a palmarès). */
    plain?: boolean;
    /** What tells one palmarès tile's confetti from another's. */
    confetti?: number;
    /** A box that only tells (no link, no chevron, no pressed effect). */
    inert?: boolean;
  }>(),
  {
    to: undefined,
    onPress: undefined,
    emoji: undefined,
    text: null,
    variant: 'tile',
    dot: undefined,
    ink: undefined,
    plain: false,
    confetti: undefined,
    inert: false,
  },
);
// A string in <component :is> does not resolve global components.
const NuxtLink = resolveComponent('NuxtLink');
const pieces = computed(() =>
  props.confetti === undefined ? [] : confettiOf(props.confetti),
);
const inkClass = computed(() =>
  props.ink ? OWN_INK[props.ink] : TONE_INK[props.tone],
);
const SHAPES = {
  tile: 'min-w-0 flex-1 flex-col items-start gap-3.5 p-3',
  line: 'w-full items-center gap-3 p-3',
  box: 'w-full items-center gap-3 p-3.5',
} as const;
/** The ground, and what it becomes once pressed. */
const GROUND = computed(() =>
  props.plain
    ? 'bg-white shadow-[0_1px_3px_rgb(90_40_60/0.08)] active:bg-box-pressed'
    : props.variant === 'box'
      ? props.inert
        ? 'bg-white shadow-card'
        : 'bg-white shadow-card active:bg-box-pressed'
      : 'bg-tile active:bg-tile-pressed',
);
const round = computed(() =>
  props.variant === 'box' ? 'size-10 text-[20px]' : 'size-9 text-[18px]',
);
</script>

<template>
  <component
    :is="onPress ? 'button' : inert ? 'div' : NuxtLink"
    :to="onPress || inert ? undefined : to"
    :type="onPress ? 'button' : undefined"
    class="relative flex overflow-hidden rounded-[28px] text-left"
    :class="[
      SHAPES[variant],
      GROUND,
      inert
        ? ''
        : 'transition-[transform,background-color] duration-120 ease-out active:scale-95 motion-reduce:active:scale-100',
    ]"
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
    <slot name="icon">
      <span
        class="relative flex shrink-0 items-center justify-center rounded-full leading-none shadow-[0_3px_8px_rgb(90_40_60/0.18)]"
        :class="round"
        :style="{ backgroundImage: discGradient(tone) }"
        aria-hidden="true"
      >
        <UiEmoji v-if="emoji" :emoji="emoji" />
      </span>
    </slot>
    <span
      class="relative flex min-w-0 flex-col gap-px"
      :class="variant === 'tile' ? 'max-w-full' : 'grow'"
    >
      <span
        class="text-[15px] leading-[1.2] font-bold text-default"
        :class="variant === 'tile' ? 'truncate' : ''"
        >{{ title }}</span
      >
      <span
        v-if="text"
        class="leading-tight font-bold"
        :class="[
          inkClass,
          variant === 'box' ? 'text-[12.5px]' : 'text-[13px]',
          variant === 'tile' ? 'truncate' : '',
        ]"
        >{{ text }}</span
      >
    </span>
    <span
      v-if="dot && variant !== 'tile'"
      class="relative size-2.5 shrink-0 rounded-full bg-coral-500"
      data-testid="new-dot"
    >
      <span class="sr-only">{{ dot }}</span>
    </span>
    <UIcon
      v-if="variant !== 'tile' && !inert"
      name="i-lucide-chevron-right"
      class="relative size-4.5 shrink-0 text-dimmed"
      aria-hidden="true"
    />
    <!-- A half tile has no chevron: its dot is at the top right, on the line of its icon. -->
    <span
      v-if="dot && variant === 'tile'"
      class="absolute top-[25px] right-3.5 size-2.5 rounded-full bg-coral-500"
      data-testid="new-dot"
    >
      <span class="sr-only">{{ dot }}</span>
    </span>
  </component>
</template>
