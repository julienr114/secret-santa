<script setup lang="ts">
import type { HomeParty } from '#server/database/homeParties';
import type { WhoWants } from '#shared/utils/homeSections';
import { useListOccasion } from '~/composables/useListOccasion';

// « Qui veut quoi ? » (docs/spec/v3/accueil-et-creation.md, « Un Secret
// Santa » and « Qui veut quoi ? », tickets 205 and 217): the carousel of the
// gift lists of an occasion, mine first, that goes to the edge to say it
// scrolls. In the card of a Secret Santa it comes after a thin rule, under
// its tiles; without a Secret Santa it is at the top of the section, on the
// ground. Under it, while my list is a draft with at least one gift, the tile
// « Personne ne voit ta liste » · « Publier ma liste de cadeaux », which opens
// the list with its panel « Publier » (and goes once it is published). My
// list not written yet opens « Quelle liste de cadeaux ? » in place, or makes
// the list (`useListOccasion`, ticket 216): one entry per occasion.
const props = defineProps<{
  who: WhoWants<HomeParty>;
  /** In the white card of a Secret Santa, else on the ground of the page. */
  inCard: boolean;
}>();
const { t } = useT();
const { start, sheet, creating } = useListOccasion();
/** Where « Publier ma liste de cadeaux » leads: the list, its panel open. */
const publishTo = computed(() => {
  const { me } = props.who;
  return me?.kind === 'mine' && !me.again && me.mine.draft && me.mine.ideas > 0
    ? me.mine.to
    : null;
});
</script>

<template>
  <div
    :class="inCard ? 'mt-2 border-t border-home-rule pt-3.5' : 'mb-1'"
    data-testid="home-heads"
  >
    <h3
      class="mx-1 mb-3 text-xs font-bold tracking-[0.04em] text-toned uppercase"
    >
      {{ t('home.heads.title') }}
    </h3>
    <UiCarousel :label="t('home.heads.title')" :bleed="inCard ? 14 : 16">
      <HomeMineHead
        v-if="who.me"
        :entry="who.me"
        :busy="creating"
        @write="start"
      />
      <HomeHead v-for="head in who.heads" :key="head.id" :head="head" />
    </UiCarousel>
  </div>
  <UiToneTile
    v-if="publishTo"
    :variant="inCard ? 'line' : 'box'"
    tone="coral"
    :to="publishTo"
    :title="t('home.hidden')"
    :text="t('home.mine.publish')"
    :class="inCard ? 'mt-0.5' : ''"
    data-testid="home-publish"
  >
    <template #icon>
      <span
        class="flex size-9 shrink-0 items-center justify-center rounded-full bg-white shadow-[0_0_0_1.5px_var(--color-ring-hidden)]"
        aria-hidden="true"
      >
        <UIcon name="i-lucide-eye-off" class="size-[18px] text-toned" />
      </span>
    </template>
  </UiToneTile>
  <ListsReuseSheet
    v-if="who.me?.kind === 'write'"
    v-model:open="sheet.open.value"
    :lists="sheet.lists.value"
    @take="sheet.take"
    @create="sheet.create"
  />
</template>
