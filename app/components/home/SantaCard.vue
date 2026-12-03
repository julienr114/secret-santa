<script setup lang="ts">
import type { HomeParty, HomeSanta } from '#server/database/homeParties';
import {
  gameClosing,
  launchOf,
  santaTiles,
  tileRows,
  type SantaTile,
  type WhoWants,
} from '#shared/utils/homeSections';
import { shortDay } from '#shared/utils/dates';
import { daysBetween } from '#shared/utils/homeParties';
import { formatShortDay } from '~/utils/labels';

// A Secret Santa on the home (docs/spec/v3/accueil-et-creation.md, « Un
// Secret Santa », ticket 205): a white card, « SECRET SANTA », the name of
// its occasion and its date; under it pale pink tiles with an emoji on a
// round (my draw ✉️, the game 🕵️, what I organise 📣), two a row at most;
// for its organiser, before the draw, « Lancer le tirage » 🎲 on the yellow
// round of « Organiser » (the same rights); then, after a thin rule, « Qui
// veut quoi ? » (ticket 217): my gift list of this occasion first, then the
// lists of its members, as a carousel. Never whom I draw: only whether I did.
const props = defineProps<{
  party: HomeParty;
  santa: HomeSanta;
  /** « Qui veut quoi ? » of its occasion, in its first card only. */
  who: WhoWants<HomeParty> | null;
}>();
const { t, tk, locale } = useT();
// The day the game ends is read in the zone of the browser.
const mounted = ref(false);
onMounted(() => {
  mounted.value = true;
});
const tiles = computed(() => santaTiles(props.santa));
const rows = computed(() => tileRows(tiles.value));
const launch = computed(() => launchOf(props.santa));
const title = computed(() =>
  props.party.secretSantas.length > 1
    ? `${props.party.name} · ${props.santa.label}`
    : props.party.name,
);
/** A day « 2026-12-25 », where the person is. */
const localDay = (date: Date) => date.toLocaleDateString('sv-SE');
/**
 * The words of a tile's line of colour.
 * @param tile - The tile.
 * @param long - It lies in a line, with room for more.
 * @returns The text, or null when it says nothing.
 */
const textOf = (tile: SantaTile, long: boolean): string | null => {
  const piece = long && tile.textLong ? tile.textLong : tile.text;
  if (!piece) return null;
  if (!piece.day) return tk(piece.key, piece.params);
  if (!mounted.value) return null;
  // « Joue avant le 25 déc. », then, in the last days, « Plus que 3 jours
  // pour jouer ».
  const closing = gameClosing(
    daysBetween(localDay(new Date()), localDay(new Date(piece.day))),
  );
  return closing
    ? tk(closing.key, closing.params)
    : tk(piece.key, { date: shortDay(piece.day, locale.value) });
};
const dotOf = (tile: SantaTile) => (tile.dot ? t('lines.dot') : undefined);
</script>

<template>
  <section
    class="flex flex-col gap-2.5 rounded-[28px] bg-default px-3.5 pt-4.5 pb-3.5 shadow-card"
    data-testid="home-santa"
  >
    <div class="flex items-center justify-between gap-2 px-1 pb-2">
      <span class="flex min-w-0 flex-col gap-px">
        <span
          class="text-[11.5px] font-extrabold tracking-[0.06em] text-toned uppercase"
          >{{ t('home.santa') }}</span
        >
        <span class="font-display text-[17px] leading-tight font-bold">{{
          title
        }}</span>
      </span>
      <span
        v-if="party.date"
        class="shrink-0 text-[13px] font-bold text-toned"
        data-testid="home-santa-date"
        >{{ formatShortDay(party.date, locale) }}</span
      >
    </div>
    <div v-if="rows.pair.length > 0" class="flex gap-2.5">
      <UiToneTile
        v-for="tile in rows.pair"
        :key="tile.kind"
        :to="tile.to"
        :tone="tile.tone"
        :emoji="tile.emoji"
        :title="tk(tile.title.key)"
        :text="textOf(tile, false)"
        :dot="dotOf(tile)"
        :data-testid="`home-tile-${tile.kind}`"
      />
    </div>
    <UiToneTile
      v-for="tile in rows.lines"
      :key="tile.kind"
      variant="line"
      :to="tile.to"
      :tone="tile.tone"
      :emoji="tile.emoji"
      :title="tk(tile.title.key)"
      :text="textOf(tile, true)"
      :dot="dotOf(tile)"
      :data-testid="`home-tile-${tile.kind}`"
    />
    <UiToneTile
      v-if="launch"
      variant="line"
      tone="honey"
      emoji="🎲"
      :to="launch"
      :title="t('home.tile.launch')"
      data-testid="home-launch"
    />
    <HomeWho v-if="who" :who="who" in-card />
  </section>
</template>
