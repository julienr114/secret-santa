<script setup lang="ts">
import type { HomeParty } from '#server/database/homeParties';
import { usePrepareYearMutation } from '~/composables/queries/useParty';

// « Préparer Noël 2027 » (docs/spec/v3/accueil-et-creation.md, « L'année
// suivante »): two months before an occasion that comes back, its
// organiser recreates the Secret Santa of last year with one touch. A
// white box, its round yellow as everything that is to organise (Q-078,
// Q-090). The same on the
// page « Organiser » (ticket 207).
const props = defineProps<{
  party: Pick<HomeParty, 'slug' | 'category' | 'prepare'>;
}>();
const { t, tk } = useT();
const toast = useMessages();
const errorMessage = useErrorMessage();
const prepare = usePrepareYearMutation(() => props.party.slug);
const label = computed(() =>
  t('home.prepareYear', {
    name: `${tk(`party.category.${props.party.category}`)} ${props.party.prepare}`,
  }),
);
/** Prepares the Secret Santa of the year to come, a failure told in a toast. */
const onPrepare = () =>
  prepare.mutate(undefined, {
    onError: (error) => toast.failed(errorMessage(error)),
  });
</script>

<template>
  <UiToneTile
    variant="box"
    tone="honey"
    lucide="i-lucide-calendar-plus"
    :on-press="onPrepare"
    :title="label"
    data-testid="home-prepare"
  />
</template>
