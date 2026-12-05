<script setup lang="ts">
import type { HomeParty } from '#server/database/homeParties';

// « Préparer Noël 2027 » (docs/spec/v3/accueil-et-creation.md, « L'année
// suivante »): two months before an occasion that comes back, its
// organiser opens the first step of the Secret Santa again, filled from last
// year's (ticket 243). A
// white box, 🗓️ on the yellow round of everything that is to organise (Q-078,
// Q-090, ticket 213). The same on the page « Organiser » (ticket 207).
const props = defineProps<{
  party: Pick<HomeParty, 'slug' | 'category' | 'prepare'>;
}>();
const { t, tk } = useT();
const label = computed(() =>
  t('home.prepareYear', {
    name: `${tk(`party.category.${props.party.category}`)} ${props.party.prepare}`,
  }),
);
</script>

<template>
  <UiToneTile
    variant="box"
    tone="honey"
    emoji="🗓️"
    :to="`/secret-santa/nouveau?evenement=${party.slug}`"
    :title="label"
    data-testid="home-prepare"
  />
</template>
