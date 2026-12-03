<script setup lang="ts">
import type { Tone } from '#shared/utils/homeSections';
import { TONE_INK, discGradient } from '~/utils/tones';

// A half tile of « Pour moi » (ticket 212, V3SantaRecto): a white tile on the
// page, two side by side, the icon above, the title, then one or two lines
// of state, the first in the ink of its tone, the second grey. Pressed, the
// ground darkens and the tile shrinks to 95 % (with reduced motion, the
// ground alone), as the tiles of the home.
const props = withDefaults(
  defineProps<{
    to?: string;
    onPress?: () => void;
    tone: Tone;
    /** The emoji of its round; none when the `icon` slot says. */
    emoji?: string;
    title: string;
    /** What it says of its state, in the ink of its tone. */
    state: string;
    /** What it adds, grey. */
    more?: string;
    /** A tick before the state: it is done. */
    done?: boolean;
  }>(),
  { to: undefined, onPress: undefined, emoji: undefined, more: '' },
);
// A string in <component :is> does not resolve global components.
const NuxtLink = resolveComponent('NuxtLink');
</script>

<template>
  <component
    :is="onPress ? 'button' : NuxtLink"
    :to="onPress ? undefined : to"
    :type="onPress ? 'button' : undefined"
    class="flex min-w-0 flex-1 flex-col items-start gap-3 rounded-[28px] bg-white p-3.5 text-left shadow-card transition-[transform,background-color] duration-120 ease-out active:scale-95 active:bg-box-pressed motion-reduce:active:scale-100"
    @click="props.onPress?.()"
  >
    <slot name="icon">
      <span
        class="flex size-9 shrink-0 items-center justify-center rounded-full text-[18px] leading-none shadow-[0_3px_8px_rgb(90_40_60/0.18)]"
        :style="{ backgroundImage: discGradient(tone) }"
        aria-hidden="true"
      >
        <UiEmoji v-if="emoji" :emoji="emoji" />
      </span>
    </slot>
    <span class="flex min-w-0 flex-col gap-[3px]">
      <span
        class="text-base leading-[1.2] font-bold break-words text-default"
        >{{ title }}</span
      >
      <span
        class="text-[13px] leading-[1.35] font-bold break-words"
        :class="TONE_INK[tone]"
        ><span v-if="done" aria-hidden="true">✓ </span>{{ state }}</span
      >
      <span
        v-if="more"
        class="text-[13px] leading-[1.35] break-words text-toned"
        >{{ more }}</span
      >
    </span>
  </component>
</template>
