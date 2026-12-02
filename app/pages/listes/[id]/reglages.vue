<script setup lang="ts">
import { linkLetsIn } from '#server/utils/listSharing';
import {
  useLeaveOccasionMutation,
  useListQuery,
  useShareListMutation,
} from '~/composables/queries/useLists';

// « Réglages de la liste » (docs/spec/v3/listes.md, ticket 201,
// V3ListeReglages), for those who manage the list: « Ceux qui la tiennent »,
// « Elle est visible dans » (a row per occasion, with « Retirer », which
// asks first like any narrowing), « Changer de lien », and « Supprimer la
// liste » in red, which leads to the page that says what is lost. For a
// member of an occasion, « Quitter … » (ticket 207).
definePageMeta({ middleware: 'admin', layout: 'admin' });
const route = useRoute();
const id = computed(() => String(route.params.id));
const { t } = useT();
const toast = useMessages();
const errorMessage = useErrorMessage();
const query = useListQuery(id);
const doc = computed(() => query.data.value);
const leave = useLeaveOccasionMutation(id);
const renew = useShareListMutation(id);
const narrowing = useNarrowing(() => id.value);
const back = computed(() => `/listes/${id.value}`);
useHead({
  title: () => `${t('lists.settings.title')} — ${t('common.appName')}`,
});
const context = computed(() =>
  doc.value?.list.title
    ? [{ label: doc.value.list.title, to: back.value }]
    : [],
);
const holders = computed(() =>
  (doc.value?.holders ?? [])
    .filter((holder) => holder.level === 'manage')
    .map((holder) => holder.name)
    .join(', '),
);
/** The occasions the members of which see the list. */
const shared = computed(() =>
  (doc.value?.sharing.occasions ?? []).filter((one) => one.shared),
);
const canRenew = computed(() =>
  doc.value ? linkLetsIn(doc.value.sharing.stage) : false,
);

/**
 * « Retirer »: the list leaves the occasion, once those who lose it are
 * told.
 * @param occasion - The occasion.
 * @param occasion.id - Its id.
 * @param occasion.name - Its name.
 * @returns Once asked or done.
 */
const onLeave = (occasion: { id: string; name: string }) =>
  narrowing.narrow(
    { leave: occasion.id },
    {
      title: t('lists.sharing.narrow.title', { name: occasion.name }),
      submit: t('lists.sharing.narrow.submit'),
    },
    () =>
      leave
        .mutateAsync(occasion.id)
        .catch((error) => toast.failed(errorMessage(error))),
  );

const renewing = ref(false);
const onRenew = () =>
  renew.mutate(
    { ask: 'renew' },
    {
      onSuccess: () => {
        toast.done(t('lists.share.changed'));
        renewing.value = false;
      },
      onError: (error) => toast.failed(errorMessage(error)),
    },
  );
</script>

<template>
  <AdminScreen :back="back">
    <AdminQueryState
      :pending="query.isPending.value"
      :error="query.error.value"
      :skeleton="['title', 'list', 'card']"
    >
      <template v-if="doc && doc.manages">
        <div class="flex flex-col gap-1">
          <UiPageContext :parts="context" :label="t('common.context')" />
          <UiPageTitle>{{ t('lists.settings.title') }}</UiPageTitle>
        </div>

        <UiList>
          <UiListItem
            icon="i-lucide-users"
            icon-tone="neutral"
            :title="t('lists.settings.holders')"
            :subtitle="holders"
            :to="`/listes/${id}/teneurs`"
            data-testid="settings-holders"
          />
        </UiList>

        <UiList
          v-if="shared.length > 0"
          :title="t('lists.settings.visibleIn')"
          data-testid="settings-occasions"
        >
          <UiListItem
            v-for="occasion in shared"
            :key="occasion.id"
            :title="occasion.name"
            :subtitle="t('lists.sharing.people', { count: occasion.members })"
            :chevron="false"
            :data-testid="`settings-occasion-${occasion.slug}`"
          >
            <template #leading>
              <UiEventTile
                :emoji="occasion.emoji ?? '🎁'"
                :category="occasion.category"
                :size="36"
              />
            </template>
            <template #trailing>
              <button
                type="button"
                class="relative flex min-h-11 items-center px-1 text-[15px] font-bold text-primary-ink"
                :disabled="narrowing.checking.value || leave.isPending.value"
                :aria-label="
                  t('lists.settings.removeFrom', { name: occasion.name })
                "
                data-testid="settings-leave"
                @click="onLeave(occasion)"
              >
                {{ t('lists.settings.remove') }}
              </button>
            </template>
          </UiListItem>
        </UiList>

        <UiList v-if="canRenew">
          <UiListItem
            icon="i-lucide-link"
            icon-tone="neutral"
            :title="t('lists.sharing.changeLink')"
            :subtitle="t('lists.settings.changeLinkHint')"
            :on-click="() => (renewing = true)"
            chevron
            data-testid="settings-renew"
          />
        </UiList>

        <!-- « Quitter Famille Camille », for each occasion I am a member of
             and do not organise (ticket 207): an occasion has no page for a
             member. -->
        <PartyLeave
          v-for="occasion in doc.sharing.occasions"
          :key="occasion.id"
          :slug="occasion.slug"
        />

        <UiList>
          <UiListItem
            icon="i-lucide-trash-2"
            tone="danger"
            :title="t('lists.delete.row')"
            :to="`/listes/${id}/supprimer`"
            data-testid="list-remove"
          />
        </UiList>
      </template>
    </AdminQueryState>

    <ListsConfirmSheet
      v-if="narrowing.question.value"
      v-model:open="narrowing.open.value"
      :title="narrowing.question.value.title"
      :text="narrowing.question.value.text"
      :submit="narrowing.question.value.submit"
      :busy="leave.isPending.value"
      @confirm="
        async () => {
          await narrowing.question.value?.run();
          narrowing.open.value = false;
        }
      "
    />
    <ListsConfirmSheet
      v-model:open="renewing"
      :title="t('lists.sharing.renew.title')"
      :text="t('lists.sharing.renew.body')"
      :submit="t('lists.sharing.renew.submit')"
      :busy="renew.isPending.value"
      @confirm="onRenew"
    />
  </AdminScreen>
</template>
