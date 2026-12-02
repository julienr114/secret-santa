<script setup lang="ts">
import type { HomeParty } from '#server/database/homeParties';
import {
  occasionLabel,
  sectionBody,
  sectionWhen,
  type HomePanel,
} from '#shared/utils/homeSections';
import { formatShortDay } from '~/utils/labels';

// A section of the home (docs/spec/v3/accueil-et-creation.md, « L'accueil »,
// tickets 205 and 213): an occasion, or Christmas of a year for all its
// occasions, with what I have to do in it. No tinted panel: a small label in
// capitals by type, the title on the left and the countdown on the right,
// then its elements on the ground of the page, 14 px apart. « Qui veut quoi ? »
// comes first, just under the title (ticket 209), then the cards of its
// Secret Santa, what I organise, my gift list. After the date, only the
// palmarès in white tiles with confetti and « Revoir Noël 2026 » (Q-009).
const props = defineProps<{
  panel: Extract<HomePanel<HomeParty>, { kind: 'panel' }>;
  /** « 2026-12-02 ». */
  today: string;
}>();
const { t, tk, locale } = useT();
const words = useLineText();
const title = computed(() =>
  props.panel.season === null
    ? (props.panel.parties[0]?.name ?? '')
    : t('home.christmas', { year: props.panel.season }),
);
const when = computed(() => {
  const read = sectionWhen(props.panel.date, props.today);
  if (!read) return undefined;
  if (read.kind === 'in') return t('party.inDays', { count: read.days });
  if (read.kind === 'today') return t('party.today');
  if (read.kind === 'ago') return t('home.panel.ago', { count: read.days });
  return formatShortDay(read.date, locale.value);
});
const over = computed(
  () => sectionWhen(props.panel.date, props.today)?.kind === 'ago',
);
const label = computed(() =>
  occasionLabel(props.panel.parties[0]?.category ?? 'other'),
);
const body = computed(() => sectionBody(props.panel.parties));
/** The palmarès of the Secret Santa of the panel, to look at again. */
const palmares = computed(() =>
  props.panel.parties.flatMap((party) =>
    party.secretSantas.flatMap((santa, index) =>
      santa.game?.state === 'palmares'
        ? [
            {
              id: santa.id,
              to: santa.game.to,
              name:
                party.secretSantas.length > 1
                  ? `${party.name} · ${santa.label}`
                  : party.name,
              seed: index + santa.id.length,
            },
          ]
        : [],
    ),
  ),
);
/** A number out of an id, for its confetti. */
const seedOf = (id: string) =>
  [...id].reduce((sum, char) => sum * 31 + char.charCodeAt(0), 7) >>> 0;
const members = (party: HomeParty) =>
  t('party.members', { count: party.members });
</script>

<template>
  <section
    class="flex flex-col gap-3.5"
    :data-key="panel.key"
    data-testid="home-panel"
  >
    <div class="flex flex-col gap-0.5 px-1">
      <span
        class="text-[11.5px] font-extrabold tracking-[0.06em] text-toned uppercase"
        data-testid="panel-label"
        ><UiEmoji :emoji="label.emoji" /> {{ tk(label.key) }}</span
      >
      <div class="flex items-baseline justify-between gap-2">
        <h2 class="font-display text-[22px] leading-[1.15] font-bold">
          {{ title }}
        </h2>
        <span
          v-if="when"
          class="text-sm font-bold whitespace-nowrap text-primary"
          data-testid="panel-when"
          >{{ when }}</span
        >
      </div>
    </div>
    <template v-if="over">
      <div
        v-if="palmares.length > 0"
        class="grid grid-cols-2 gap-2.5 [&>*:last-child:nth-child(odd)]:col-span-2"
      >
        <UiToneTile
          v-for="one in palmares"
          :key="one.id"
          :to="one.to"
          tone="mint"
          ink="palmares"
          emoji="🏆"
          plain
          :title="t('lines.game.palmares')"
          :text="one.name"
          :confetti="seedOf(one.id)"
          data-testid="home-palmares"
        />
      </div>
      <NuxtLink
        to="/evenements-passes"
        class="flex min-h-11 items-center justify-between px-1.5 pt-1 text-sm font-bold text-toned"
        data-testid="home-review"
      >
        {{ t('home.panel.review', { name: title }) }}
        <UIcon
          name="i-lucide-chevron-right"
          class="size-4.5 text-dimmed"
          aria-hidden="true"
        />
      </NuxtLink>
    </template>
    <template v-else>
      <div v-if="body.heads.length > 0" class="mb-1" data-testid="home-heads">
        <h3
          class="mx-1 mb-3 text-xs font-bold tracking-[0.04em] text-toned uppercase"
        >
          {{ t('home.heads.title') }}
        </h3>
        <UiCarousel :label="t('home.heads.title')">
          <HomeHead v-for="head in body.heads" :key="head.id" :head="head" />
        </UiCarousel>
      </div>
      <HomeSantaCard
        v-for="card in body.cards"
        :key="card.santa.id"
        :party="card.party"
        :santa="card.santa"
        :mine="card.mine"
        :write="card.write"
      />
      <UiToneTile
        v-for="party in body.organised"
        :key="`organised-${party.slug}`"
        variant="box"
        tone="honey"
        emoji="📣"
        :to="`/e/${party.slug}`"
        :title="
          panel.season === null
            ? t('home.tile.organise')
            : t('home.panel.organises', { name: party.name })
        "
        :text="members(party)"
        data-testid="home-organised"
      />
      <UiToneTile
        v-for="box in body.boxes"
        :key="`mine-${box.party.slug}`"
        variant="box"
        tone="lilac"
        :to="box.mine.to"
        :title="t(`home.mine.${box.mine.verb}`)"
        :text="words.line(box.mine.line)"
        :dot="box.mine.line.dot ? t('lines.dot') : undefined"
        data-testid="home-mine"
      >
        <template #icon>
          <HomeListIcon :icon="box.mine.icon" :size="40" />
        </template>
      </UiToneTile>
      <HomeWriteBox
        v-for="party in body.writes"
        :key="`write-${party.slug}`"
        :party="party"
      />
      <HomePrepare
        v-for="party in body.prepares"
        :key="`prepare-${party.slug}`"
        :party="party"
      />
      <HomeListCard v-if="body.single" :head="body.single" />
    </template>
  </section>
</template>
