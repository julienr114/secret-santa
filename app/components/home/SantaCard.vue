<script setup lang="ts">
import type {
  HomeMine,
  HomeParty,
  HomeSanta,
} from '#server/database/homeParties';
import {
  gameClosing,
  launchOf,
  santaTiles,
  tileRows,
  type SantaTile,
} from '#shared/utils/homeSections';
import { shortDay } from '#shared/utils/dates';
import { daysBetween } from '#shared/utils/homeParties';
import { formatShortDay } from '~/utils/labels';
import {
  useDrawListMutation,
  useDrawListQuery,
} from '~/composables/queries/useReuse';

// A Secret Santa on the home (docs/spec/v3/accueil-et-creation.md, « Un
// Secret Santa », ticket 205): a white card, « SECRET SANTA », the name of
// its occasion and its date; under it pale pink tiles with an emoji on a
// round (my draw ✉️, the game 🕵️, what I organise 📣), two a row at most;
// for its organiser, before the draw, « Lancer le tirage » 🎲 on the yellow
// round of « Organiser » (the same rights); then my gift list for this
// occasion, headed by its verb (« Modifier », « Publier », « Écrire »).
// Never whom I draw: only whether I did.
const props = defineProps<{
  party: HomeParty;
  santa: HomeSanta;
  mine: HomeMine | null;
  /** « Écrire ma liste de cadeaux », the one of its occasion, where I hold none. */
  write: boolean;
}>();
const { t, tk, locale } = useT();
const words = useLineText();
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
/** My personal link, when I take part. */
const token = computed(() => props.santa.mine?.to.split('/p/')[1] ?? '');
/** « Écrire ma liste de cadeaux » asks first what could be taken up. */
const asking = computed(
  () => props.write && !props.party.resume && token.value !== '',
);
const drawList = useDrawListQuery(token, asking);
const reusable = computed(() => drawList.data.value?.reusable ?? []);
const choosing = ref(false);
const makeList = useDrawListMutation(token);
const toast = useMessages();
const errorMessage = useErrorMessage();
const openList = (made: { id: string; created: boolean }) =>
  navigateTo(`/listes/${made.id}${made.created ? '?visite=secret' : ''}`);
const run = (body: { from?: string }) =>
  makeList.mutate(body, {
    onSuccess: openList,
    onError: (error) => toast.failed(errorMessage(error)),
  });
/**
 * « Écrire ma liste de cadeaux »: what I hold elsewhere opens in place, in
 * the panel « Quelle liste de cadeaux ? » over the home; with nothing to
 * take up, the draw's own page makes the list.
 */
const writeTo = computed(() =>
  props.party.resume
    ? `/listes/nouvelle?pour=${props.party.slug}&reprendre=${props.party.resume}`
    : reusable.value.length > 0 || !token.value
      ? undefined
      : `${props.santa.mine?.to}/liste`,
);
const onWrite = computed(() =>
  reusable.value.length > 0 && !props.party.resume
    ? () => {
        choosing.value = true;
      }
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
      tone="honey"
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
      :title="t(`home.mine.${mine.verb}`)"
      :text="words.line(mine.line)"
      :dot="mine.line.dot ? t('lines.dot') : undefined"
      data-testid="home-mine"
    >
      <template #icon><HomeListIcon :icon="mine.icon" :size="36" /></template>
    </UiToneTile>
    <UiToneTile
      v-else-if="write && (writeTo || onWrite)"
      variant="line"
      tone="lilac"
      emoji="✏️"
      :to="writeTo"
      :on-press="onWrite"
      :title="party.resume ? t('party.lists.resume') : t('home.mine.write')"
      :data-testid="party.resume ? 'home-resume' : 'home-write'"
    />
    <ListsReuseSheet
      v-if="write && reusable.length > 0 && !party.resume"
      v-model:open="choosing"
      :lists="reusable"
      @take="(list) => run({ from: list })"
      @create="run({})"
    />
  </section>
</template>
