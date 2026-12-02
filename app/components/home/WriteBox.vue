<script setup lang="ts">
import type { HomeParty } from '#server/database/homeParties';
import {
  useReusableListsQuery,
  useReuseListMutation,
} from '~/composables/queries/useReuse';

// « Écrire ma liste de cadeaux » for an occasion without a Secret Santa
// (docs/spec/v3/accueil-et-creation.md, « Ma liste de cadeaux, hors
// Secret Santa », ticket 205): a violet box. A list held in another
// occasion is offered first (« Quelle liste de cadeaux ? », ticket 204);
// the list of last year when the occasion comes back, as « Reprendre ma
// liste de l'an dernier ».
const props = defineProps<{ party: HomeParty }>();
const { t } = useT();
const toast = useMessages();
const errorMessage = useErrorMessage();
const slug = computed(() => props.party.slug);
const reusableQuery = useReusableListsQuery(slug);
const reusable = computed(() => reusableQuery.data.value ?? []);
const choosing = ref(false);
const reuse = useReuseListMutation(slug);
const onTake = (list: string) =>
  reuse.mutate(list, {
    onError: (error) => toast.failed(errorMessage(error)),
  });
const created = computed(() => `/listes/nouvelle?pour=${props.party.slug}`);
const onCreate = () => navigateTo(created.value);
const resumeTo = computed(() =>
  props.party.resume
    ? `${created.value}&reprendre=${props.party.resume}`
    : undefined,
);
/** A list held elsewhere is offered before a new one is made. */
const choose = () => {
  choosing.value = true;
};
</script>

<template>
  <UiToneTile
    v-if="resumeTo"
    variant="box"
    tone="lilac"
    icon="i-lucide-list-checks"
    :to="resumeTo"
    :title="t('party.lists.resume')"
    data-testid="home-resume"
  />
  <template v-else>
    <UiToneTile
      variant="box"
      tone="lilac"
      icon="i-lucide-list-checks"
      :to="reusable.length > 0 ? undefined : created"
      :on-press="reusable.length > 0 ? choose : undefined"
      :title="t('home.box.write')"
      data-testid="home-write"
    />
    <ListsReuseSheet
      v-if="reusable.length > 0"
      v-model:open="choosing"
      :lists="reusable"
      @take="onTake"
      @create="onCreate"
    />
  </template>
</template>
