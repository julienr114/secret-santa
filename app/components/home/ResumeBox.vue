<script setup lang="ts">
import type { HomeParty } from '#server/database/homeParties';

// « Reprendre ma liste de l'an dernier » for an occasion without a Secret
// Santa that comes back (docs/spec/v3/accueil-et-creation.md, tickets 205
// and 209): a white box, ✏️ on a violet round. « Écrire ma liste de
// cadeaux » has no box any more (ticket 230): it is the first line of the
// carousel of the occasion.
const props = defineProps<{ party: HomeParty }>();
const { t } = useT();
const resumeTo = computed(
  () =>
    `/listes/nouvelle?pour=${props.party.slug}&reprendre=${props.party.resume}`,
);
</script>

<template>
  <UiToneTile
    variant="box"
    tone="lilac"
    emoji="✏️"
    :to="resumeTo"
    :title="t('party.lists.resume')"
    data-testid="home-resume"
  />
</template>
