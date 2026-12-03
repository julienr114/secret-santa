<script setup lang="ts">
import { randomListIcon } from '#server/utils/lists';
import { useCreateListMutation } from '~/composables/queries/useLists';

// « Créer une liste de cadeaux » (README 22.19, maquette V3ListeNouvelle): no form, no
// « Créer » button. A draft is made at once and its document opens. From
// an event (`?pour=`, ticket 106), it takes the event's name, date and
// icon; otherwise an icon drawn at random, the cursor in its name, and
// left without a name and without anyone, the document deletes it. With
// `?reprendre=` (ticket 108, « Reprendre ma liste de l'an dernier »), the
// draft takes the people and the ideas nobody gave of that list.
definePageMeta({ middleware: 'admin', layout: 'admin' });
const { t } = useT();
const errorMessage = useErrorMessage();
const create = useCreateListMutation();
const failure = ref<unknown>(null);
const route = useRoute();
const party =
  typeof route.query.pour === 'string' ? route.query.pour : undefined;
const from =
  typeof route.query.reprendre === 'string' ? route.query.reprendre : undefined;
onMounted(() =>
  create.mutate(
    {
      icon: randomListIcon((n) => Math.floor(Math.random() * n)),
      party,
      from,
      // Me on it already (ticket 221, V3ListeNouvelle).
      withMe: !from,
    },
    {
      // Its visit opens on it (ticket 149), unless taken up from last
      // year's list: it has its people already.
      onSuccess: ({ id }) =>
        navigateTo(
          {
            path: `/listes/${id}`,
            query: {
              ...(party ? {} : { nouvelle: '1' }),
              ...(from ? {} : { visite: 'creer' }),
            },
          },
          { replace: true },
        ),
      onError: (error) => {
        failure.value = error;
      },
    },
  ),
);
</script>

<template>
  <AdminScreen back="/">
    <p v-if="failure" class="text-sm font-medium text-error" role="alert">
      {{ errorMessage(failure) }}
    </p>
    <UiSkeleton
      v-else
      :parts="['title', 'card']"
      :label="t('common.loading')"
    />
  </AdminScreen>
</template>
