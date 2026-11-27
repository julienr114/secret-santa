<script setup lang="ts">
import type { PartyCategory } from '#shared/utils/categories';

// A line of « Quoi de neuf » (ticket 178, V3QuoiDeNeuf, V3QuoiDeNeufEffacer):
// the tile of its event, the name of the event over the words, the moment
// under them, a red dot while it is not seen, a chevron when it opens
// something. Slid to the left it shows « Effacer »; the same action is a
// real button, reached with the keyboard (which slides the line too) and
// read out by a screen reader.
const props = defineProps<{
  /** What the news says. */
  text: string;
  /** The moment, in words. */
  when?: string;
  /** The event it is about. */
  event: { title: string; emoji: string; category: PartyCategory | null };
  /** Where it opens; none for a thing that is gone. */
  to?: string | null;
  /** Not seen yet: bold, with a red dot. */
  fresh: boolean;
  /** The red dot's words, for a screen reader. */
  dotLabel: string;
  /** « Effacer », and its name for a screen reader. */
  clearLabel: string;
  clearName: string;
}>();
const emit = defineEmits<{ clear: [] }>();

/** The width of what the slide shows. */
const REVEAL = 96;
const NuxtLink = resolveComponent('NuxtLink');
const shift = ref(0);
const dragging = ref(false);
/** The slide happened: the click that ends it opens nothing. */
const slid = ref(false);
const start = ref({ x: 0, shift: 0 });
const onDown = (e: PointerEvent) => {
  start.value = { x: e.clientX, shift: shift.value };
  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  dragging.value = true;
  slid.value = false;
};
const onMove = (e: PointerEvent) => {
  if (!dragging.value) return;
  const dx = e.clientX - start.value.x;
  if (Math.abs(dx) > 8) slid.value = true;
  shift.value = Math.min(0, Math.max(-REVEAL, start.value.shift + dx));
};
const onUp = () => {
  if (!dragging.value) return;
  dragging.value = false;
  // Past half way it stays open; otherwise it closes.
  shift.value = shift.value < -REVEAL / 2 ? -REVEAL : 0;
};
/** The click that ends a slide, or a line left open, opens nothing. */
const onClick = (e: MouseEvent) => {
  if (slid.value || shift.value !== 0) {
    e.preventDefault();
    if (!slid.value) shift.value = 0;
    slid.value = false;
  }
};
</script>

<template>
  <li class="relative overflow-hidden" data-testid="news-line">
    <button
      type="button"
      class="absolute inset-y-0 right-0 flex w-24 flex-col items-center justify-center gap-0.5 bg-primary text-[13px] font-bold text-inverted"
      :aria-label="clearName"
      data-testid="news-clear"
      @focus="shift = -REVEAL"
      @blur="shift = 0"
      @click="emit('clear')"
    >
      <UIcon name="i-lucide-trash-2" class="size-5" aria-hidden="true" />
      <span aria-hidden="true">{{ clearLabel }}</span>
    </button>
    <component
      :is="to ? NuxtLink : 'div'"
      :to="to ?? undefined"
      draggable="false"
      class="relative flex min-h-16 touch-pan-y items-center gap-3 border-t border-divider bg-default px-4 py-2 select-none"
      :class="dragging ? '' : 'transition-transform duration-200'"
      :style="{ transform: `translateX(${shift}px)` }"
      @pointerdown="onDown"
      @pointermove="onMove"
      @pointerup="onUp"
      @pointercancel="onUp"
      @click.capture="onClick"
    >
      <UiEventTile
        :emoji="props.event.emoji"
        :category="props.event.category ?? 'other'"
        :size="36"
      />
      <span class="flex min-w-0 grow flex-col gap-px">
        <span class="truncate text-[13px] font-semibold text-toned">{{
          props.event.title
        }}</span>
        <span
          :class="fresh ? 'font-bold' : 'font-medium'"
          class="text-[15px]"
          >{{ text }}</span
        >
        <span v-if="when" class="text-[13px] leading-[1.35] text-toned">{{
          when
        }}</span>
      </span>
      <template v-if="fresh">
        <span
          class="size-2.25 shrink-0 rounded-full bg-coral-500"
          aria-hidden="true"
          data-testid="new-dot"
        />
        <span class="sr-only">{{ dotLabel }}</span>
      </template>
      <UIcon
        v-if="to"
        name="i-lucide-chevron-right"
        class="size-5 shrink-0 text-dimmed"
        aria-hidden="true"
      />
    </component>
  </li>
</template>
