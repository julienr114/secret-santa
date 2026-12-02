<script setup lang="ts">
// A row that overflows the edge to say it scrolls (ticket 205, « Qui veut
// quoi ? »): along with the finger, with the arrows of the keyboard from
// one link to the next, and no bar to see. The links inside it are its
// items; the panel around it cuts what goes beyond. The row clips what
// leaves it above and below too (an overflow on one side clips both): the
// white ring, the shadow and the red dot of a head would be cut, so it has
// room all round, taken back by negative margins (Julien, 2 December 2026:
// the maquettes cut them, which is a mistake).
defineProps<{ label: string }>();
const root = ref<HTMLElement | null>(null);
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
</script>

<template>
  <div
    ref="root"
    role="group"
    :aria-label="label"
    class="-mt-1.5 -mr-3 -mb-3 flex gap-2.5 overflow-x-auto overscroll-x-contain pt-1.5 pr-3 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    @keydown="onKey"
  >
    <slot />
  </div>
</template>
