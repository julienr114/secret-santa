<script setup lang="ts">
import { CAROUSEL_MIN, fitCut } from '#shared/utils/carousel';

// A row that overflows the edge to say it scrolls (tickets 205 and 217, « Qui
// veut quoi ? »): along with the finger, with the arrows of the keyboard from
// one link to the next, and no bar to see. The links inside it are its
// items (64 px wide at least, 12 px apart); it goes to the edge of its card
// or of the screen (`bleed`, the padding it leaves), so the last item shown
// is cut at the edge, and a gradient wipes the last 16 % while there is more
// to scroll to, and the first 16 % once scrolled (`mask-image`). It goes to
// the edge on both sides: scrolled, what leaves is cut at the edge of the
// card, as on the right (`scroll-padding` keeps the first one at rest where
// it was). Their width is widened a little for all, when
// it takes, so that the last one shown is cut about half whatever the width
// of the phone and of the names (`fitCut`, variable `--carousel-min`). Each
// item catches at the start edge
// (`scroll-snap`). The row clips what leaves it above and below too (an
// overflow on one side clips both): the white ring, the shadow and the red
// dot of a head would be cut, so it has room all round, taken back by
// negative margins (Julien, 2 December 2026: the maquettes cut them, which
// is a mistake).
const props = withDefaults(
  defineProps<{
    label: string;
    /** The space to the edge it goes to: 14 in a card, 16 on the page. */
    bleed?: 14 | 16;
  }>(),
  { bleed: 14 },
);
const root = ref<HTMLElement | null>(null);
/** More to scroll to than the width shows, and the end not reached yet. */
const fading = ref(false);
/** Already scrolled away from the start: the left edge fades too. */
const scrolled = ref(false);
/** Reads where the row stands: the gradient is there while more is to come. */
const measure = () => {
  const row = root.value;
  if (!row) return;
  fading.value = row.scrollWidth - row.clientWidth - row.scrollLeft > 1;
  scrolled.value = row.scrollLeft > 1;
};
/**
 * Widens the elements a little so that one is cut about half at the edge:
 * measured at their least width, then given the width `fitCut` chooses.
 */
const fit = () => {
  const row = root.value;
  if (!row) return;
  row.style.setProperty('--carousel-min', `${CAROUSEL_MIN}px`);
  const widths = Array.from(
    row.children,
    (child) => child.getBoundingClientRect().width,
  );
  row.style.setProperty(
    '--carousel-min',
    `${fitCut(widths, row.clientWidth)}px`,
  );
  measure();
};
onMounted(() => {
  fit();
  const row = root.value;
  if (!row) return;
  // The names may change the width of an element: once the fonts are there,
  // when the screen is turned, when an element comes or goes.
  void document.fonts?.ready.then(fit);
  if (typeof ResizeObserver === 'undefined') return;
  const resized = new ResizeObserver(fit);
  resized.observe(row);
  const changed = new MutationObserver(fit);
  changed.observe(row, { childList: true });
  onBeforeUnmount(() => {
    resized.disconnect();
    changed.disconnect();
  });
});
/** The arrows go from one item to the next, and bring it into view. */
const onKey = (event: KeyboardEvent) => {
  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
  const items = Array.from(
    root.value?.querySelectorAll<HTMLElement>('a, button') ?? [],
  );
  const at = items.findIndex((item) => item === document.activeElement);
  const next = items[at + (event.key === 'ArrowRight' ? 1 : -1)];
  if (!next) return;
  event.preventDefault();
  next.focus();
  next.scrollIntoView({ inline: 'nearest', block: 'nearest' });
};
/** The gradient: 16 % wiped at each edge where more is to scroll to. */
const fade = computed(() => {
  if (!fading.value && !scrolled.value) return undefined;
  const start = scrolled.value ? 'transparent 0%, #000 16%' : '#000 0%';
  const end = fading.value ? '#000 84%, transparent 100%' : '#000 100%';
  return `linear-gradient(90deg, ${start}, ${end})`;
});
const style = computed(() => ({
  maskImage: fade.value,
  WebkitMaskImage: fade.value,
}));
</script>

<template>
  <div
    ref="root"
    role="group"
    :aria-label="label"
    class="-mt-1.5 -mb-3 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pt-1.5 pb-3 [scrollbar-width:none] *:shrink-0 *:snap-start [&::-webkit-scrollbar]:hidden"
    :class="
      props.bleed === 16
        ? '-mx-4 scroll-ps-4 px-4'
        : '-mx-3.5 scroll-ps-3.5 px-3.5'
    "
    :style="style"
    :data-fading="fading"
    @keydown="onKey"
    @scroll.passive="measure"
  >
    <slot />
  </div>
</template>
