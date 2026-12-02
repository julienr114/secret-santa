<script setup lang="ts">
import type {
  HomeMine,
  HomeParty,
  HomeSanta,
} from '#server/database/homeParties';
import {
  launchOf,
  santaTiles,
  tileRows,
  type SantaTile,
} from '#shared/utils/homeSections';
import { shortDay } from '#shared/utils/dates';
import { formatShortDay } from '~/utils/labels';

// A Secret Santa on the home (docs/spec/v3/accueil-et-creation.md, « Un
// Secret Santa », ticket 205): a white card, « SECRET SANTA », the name of
// its occasion and its date; under it pale pink tiles with an emoji on a
// round (my draw ✉️, the game 🕵️, what I organise 📣), two a row at most;
// for its organiser, before the draw, « Lancer le tirage » 🎲; then my gift
// list for this occasion, or the call to write it. Never whom I draw: only
// whether I did.
const props = defineProps<{
  party: HomeParty;
  santa: HomeSanta;
  mine: HomeMine | null;
  /** « Écrire ma liste de cadeaux », my first one of the panel. */
  write: boolean;
}>();
const { t, tk, locale } = useT();
const words = useLineText();
// The day « Devine qui » ends is read in the zone of the browser.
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
  return mounted.value
    ? tk(piece.key, { date: shortDay(piece.day, locale.value) })
    : null;
};
const dotOf = (tile: SantaTile) => (tile.dot ? t('lines.dot') : undefined);
/** « Écrire ma liste de cadeaux » leads to the draw's own page for it. */
const writeTo = computed(() =>
  props.party.resume
    ? `/listes/nouvelle?pour=${props.party.slug}&reprendre=${props.party.resume}`
    : props.santa.mine
      ? `${props.santa.mine.to}/liste`
      : undefined,
);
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
      tone="coral"
      emoji="🎲"
      :to="launch"
      :title="t('home.tile.launch')"
      data-testid="home-launch"
    />
    <UiToneTile
      v-if="mine"
      variant="line"
      tone="lilac"
      :to="mine.to"
      :title="t('lines.list.mine')"
      :text="words.line(mine.line)"
      :dot="mine.line.dot ? t('lines.dot') : undefined"
      data-testid="home-mine"
    >
      <template #icon><HomeListIcon :icon="mine.icon" :size="36" /></template>
    </UiToneTile>
    <UiToneTile
      v-else-if="write && writeTo"
      variant="line"
      tone="lilac"
      emoji="✏️"
      :to="writeTo"
      :title="party.resume ? t('party.lists.resume') : t('home.box.write')"
      :data-testid="party.resume ? 'home-resume' : 'home-write'"
    />
  </section>
</template>
