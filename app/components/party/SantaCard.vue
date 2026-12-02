<script setup lang="ts">
import type { PartyPage } from '#server/database/parties';
import {
  organiseTiles,
  tileRows,
  type SantaTile,
} from '#shared/utils/homeSections';
import { shortDay } from '#shared/utils/dates';

// The Secret Santa of the year on the page « Organiser » (docs/spec/v3/
// fete.md, ticket 207, V3Organiser): a white card, its name and the day it
// was drawn; under it « Le suivi » (yellow, how many saw their draw) and
// « Devine qui » (green); then « Les réglages du Secret Santa ». As the card
// of the home, without the draw: that is the page of a participant.
const props = defineProps<{
  slug: string;
  santa: PartyPage['secretSantas'][number];
  /** Several Secret Santas this year: each says its own name. */
  named: boolean;
}>();
const { t, tk, locale } = useT();
// The days are read in the zone of the browser.
const mounted = ref(false);
onMounted(() => {
  mounted.value = true;
});
const rows = computed(() => tileRows(organiseTiles(props.santa)));
const title = computed(() =>
  props.named
    ? props.santa.label
    : t('party.secretSanta.row', { year: props.santa.year }),
);
const drawn = computed(() =>
  mounted.value && props.santa.drawnAt
    ? t('party.organise.drawnOn', {
        date: shortDay(props.santa.drawnAt, locale.value),
      })
    : null,
);
/**
 * The words of a tile's line of colour.
 * @param tile - The tile.
 * @returns The text, or null when it says nothing.
 */
const textOf = (tile: SantaTile): string | null => {
  const piece = tile.text;
  if (!piece) return null;
  if (!piece.day) return tk(piece.key, piece.params);
  return mounted.value
    ? tk(piece.key, { date: shortDay(piece.day, locale.value) })
    : null;
};
const dotOf = (tile: SantaTile) => (tile.dot ? t('lines.dot') : undefined);
</script>

<template>
  <section
    class="flex flex-col gap-2.5 rounded-[28px] bg-default px-3.5 pt-4 pb-3.5 shadow-card"
    data-testid="party-santa"
  >
    <div class="flex items-center justify-between gap-2 px-1 pb-1.5">
      <span class="font-display text-[17px] leading-tight font-bold">{{
        title
      }}</span>
      <span
        v-if="drawn"
        class="shrink-0 text-[13px] font-bold text-toned"
        data-testid="party-santa-drawn"
        >{{ drawn }}</span
      >
    </div>
    <div v-if="rows.pair.length > 0" class="flex gap-2.5">
      <UiToneTile
        v-for="tile in rows.pair"
        :key="tile.kind"
        :to="tile.to"
        :tone="tile.tone"
        :icon="tile.icon"
        :title="tk(tile.title.key)"
        :text="textOf(tile)"
        :dot="dotOf(tile)"
        :data-testid="`party-tile-${tile.kind}`"
      />
    </div>
    <UiToneTile
      v-for="tile in rows.lines"
      :key="tile.kind"
      variant="line"
      :to="tile.to"
      :tone="tile.tone"
      :icon="tile.icon"
      :title="tk(tile.title.key)"
      :text="textOf(tile)"
      :dot="dotOf(tile)"
      :data-testid="`party-tile-${tile.kind}`"
    />
    <NuxtLink
      :to="`/admin/${slug}/editions/${santa.id}/reglages`"
      class="flex min-h-11 items-center justify-between px-1.5 pt-1 text-sm font-bold text-toned"
      data-testid="party-santa-settings"
    >
      {{ t('party.organise.santaSettings') }}
      <UIcon
        name="i-lucide-chevron-right"
        class="size-4.5 text-dimmed"
        aria-hidden="true"
      />
    </NuxtLink>
  </section>
</template>
