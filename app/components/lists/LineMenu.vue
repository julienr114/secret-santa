<script setup lang="ts">
import type { LineAction } from '#server/utils/suggestions';

// The menu of the handle of a line (docs/spec/v3/listes.md, « La poignée
// de la ligne qu'on écrit », ticket 152; V3ListeLigneMenu,
// V3ListeLigneEtoiles, V3ListeLigneTitre). Under the handle, above it
// when there is no room below. It shows what the line's rights allow
// (ticket 249: `can`, decided by the server), in a fixed order: « Envie »
// and its three stars, « En faire un titre », « Monter », « Descendre »,
// « Déplacer vers… », « Ce que Léo voit » for the one who offers a
// suggestion, then « Supprimer la ligne ». A title has no stars, and
// turns back into an idea. A touch outside or Échap closes it; the arrows
// go from one item to the next.
const props = defineProps<{
  /** What this line allows the one who looks, here and now. */
  can: readonly LineAction[];
  stars: number;
  title: boolean;
  /** What the person sees of the suggestion I offer, in words. */
  seen?: string;
  /** The person a suggestion is for. */
  forName?: string;
  /** Why the line cannot be taken off any more, in words. */
  locked?: string;
  /** Above the handle: no room under it. */
  above: boolean;
}>();
const emit = defineEmits<{
  stars: [count: number];
  title: [];
  insert: [];
  up: [];
  down: [];
  move: [];
  seen: [];
  remove: [];
  close: [];
}>();
const { t } = useT();
const menu = ref<HTMLElement | null>(null);
/** Touching the n-th star gives n; touching the last one lit takes all. */
const allows = (action: LineAction) => props.can.includes(action);
const onStar = (n: number) => emit('stars', n === props.stars ? 0 : n);

const items = () => [
  ...(menu.value?.querySelectorAll<HTMLElement>(
    '[role="menuitem"], [role="menuitemradio"]',
  ) ?? []),
];
const onKey = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    emit('close');
    return;
  }
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
  event.preventDefault();
  const all = items();
  const at = all.indexOf(document.activeElement as HTMLElement);
  const step = event.key === 'ArrowDown' ? 1 : -1;
  all[(at + step + all.length) % all.length]?.focus();
};
/** A touch outside closes it; the handle closes it by itself. */
const onOutside = (event: PointerEvent) => {
  const target = event.target as Node | null;
  if (!menu.value || (target && menu.value.contains(target))) return;
  if (target instanceof Element && target.closest('[data-line-handle]')) {
    return;
  }
  emit('close');
};
onMounted(() => {
  items()[0]?.focus({ preventScroll: true });
  document.addEventListener('pointerdown', onOutside, true);
});
onBeforeUnmount(() =>
  document.removeEventListener('pointerdown', onOutside, true),
);
</script>

<template>
  <div
    ref="menu"
    role="menu"
    :aria-label="t('lists.line.menu')"
    class="absolute right-0 z-30 flex w-[236px] flex-col rounded-2xl bg-default p-1.5 shadow-[0_0_0_1px_var(--color-peach-200),0_12px_28px_rgb(90_40_60/0.22)]"
    :class="above ? 'bottom-full mb-1' : 'top-full mt-1'"
    data-testid="line-menu"
    data-no-drag
    @keydown="onKey"
  >
    <template v-if="!title && allows('wish')">
      <div class="flex flex-col px-2.5 pt-1.5 pb-0.5">
        <UiSectionTitle as="span" bare aria-hidden="true">{{
          t('lists.line.wish')
        }}</UiSectionTitle>
        <div
          class="-ml-2 flex items-center"
          role="group"
          :aria-label="t('lists.line.wish')"
        >
          <button
            v-for="n in 3"
            :key="n"
            type="button"
            role="menuitemradio"
            :aria-checked="stars === n"
            :aria-label="t('lists.line.star', { count: n })"
            class="flex size-11 items-center justify-center rounded-[10px] outline-none focus-visible:bg-muted"
            :class="n <= stars ? 'text-rating' : 'text-rating-off'"
            :data-testid="`line-star-${n}`"
            @click="onStar(n)"
          >
            <UiRatingStar :full="n <= stars" class="size-[22px]" />
          </button>
        </div>
      </div>
      <span class="my-1 h-px bg-divider" aria-hidden="true" />
    </template>
    <button
      v-if="allows('toTitle')"
      type="button"
      role="menuitem"
      class="flex h-11 items-center gap-2.5 rounded-[10px] px-2.5 text-left text-[15px] font-semibold outline-none hover:bg-muted focus-visible:bg-muted"
      data-testid="line-title"
      @click="emit('title')"
    >
      <UIcon
        :name="title ? 'i-lucide-list' : 'i-lucide-heading'"
        class="size-[18px] text-dimmed"
        aria-hidden="true"
      />
      {{ title ? t('lists.line.toIdea') : t('lists.line.toTitle') }}
    </button>
    <button
      v-if="allows('insertBelow')"
      type="button"
      role="menuitem"
      class="flex h-11 items-center gap-2.5 rounded-[10px] px-2.5 text-left text-[15px] font-semibold outline-none hover:bg-muted focus-visible:bg-muted"
      data-testid="line-insert"
      @click="emit('insert')"
    >
      <UIcon
        name="i-lucide-plus"
        class="size-[18px] text-dimmed"
        aria-hidden="true"
      />
      {{ t('lists.line.insertBelow') }}
    </button>
    <button
      v-if="allows('up')"
      type="button"
      role="menuitem"
      class="flex h-11 items-center gap-2.5 rounded-[10px] px-2.5 text-left text-[15px] font-semibold outline-none hover:bg-muted focus-visible:bg-muted"
      data-testid="line-up"
      @click="emit('up')"
    >
      <UIcon
        name="i-lucide-arrow-up"
        class="size-[18px] text-dimmed"
        aria-hidden="true"
      />
      {{ t('lists.line.up') }}
    </button>
    <button
      v-if="allows('down')"
      type="button"
      role="menuitem"
      class="flex h-11 items-center gap-2.5 rounded-[10px] px-2.5 text-left text-[15px] font-semibold outline-none hover:bg-muted focus-visible:bg-muted"
      data-testid="line-down"
      @click="emit('down')"
    >
      <UIcon
        name="i-lucide-arrow-down"
        class="size-[18px] text-dimmed"
        aria-hidden="true"
      />
      {{ t('lists.line.down') }}
    </button>
    <button
      v-if="allows('moveTo')"
      type="button"
      role="menuitem"
      class="flex h-11 items-center gap-2.5 rounded-[10px] px-2.5 text-left text-[15px] font-semibold outline-none hover:bg-muted focus-visible:bg-muted"
      data-testid="line-move"
      @click="emit('move')"
    >
      <UIcon
        name="i-lucide-corner-down-right"
        class="size-[18px] text-dimmed"
        aria-hidden="true"
      />
      {{ t('lists.line.moveTo') }}
    </button>
    <button
      v-if="allows('chooseWhatTheySee')"
      type="button"
      role="menuitem"
      class="flex min-h-11 items-center gap-2.5 rounded-[10px] px-2.5 py-1 text-left text-[15px] font-semibold outline-none hover:bg-muted focus-visible:bg-muted"
      data-testid="line-seen"
      @click="emit('seen')"
    >
      <UIcon
        name="i-lucide-gift"
        class="size-[18px] text-dimmed"
        aria-hidden="true"
      />
      <span class="flex min-w-0 grow flex-col">
        {{ t('lists.suggestion.what', { name: forName ?? '' }) }}
        <span v-if="seen" class="text-[13px] font-normal text-toned">{{
          seen
        }}</span>
      </span>
      <UIcon
        name="i-lucide-chevron-right"
        class="size-4 text-dimmed"
        aria-hidden="true"
      />
    </button>
    <p
      v-if="locked && !allows('delete')"
      class="px-2.5 py-2 text-[13px] leading-[1.4] text-toned"
      data-testid="line-locked"
    >
      {{ locked }}
    </p>
    <span
      v-if="allows('delete') && props.can.length > 1"
      class="my-1 h-px bg-divider"
      aria-hidden="true"
    />
    <button
      v-if="allows('delete')"
      type="button"
      role="menuitem"
      class="flex h-11 items-center gap-2.5 rounded-[10px] px-2.5 text-left text-[15px] font-semibold text-error-ink outline-none hover:bg-muted focus-visible:bg-muted"
      data-testid="line-remove"
      @click="emit('remove')"
    >
      <UIcon name="i-lucide-trash-2" class="size-[18px]" aria-hidden="true" />
      {{ t('lists.line.remove') }}
    </button>
  </div>
</template>
