<script setup lang="ts">
import { linkLetsIn } from '#server/utils/listSharing';
import { LIST_TITLE_MAX } from '#server/utils/lists';
import { formatEventDate } from '#server/utils/rules';
import {
  useLeaveOccasionMutation,
  useListQuery,
  useShareListMutation,
  useUpdateListMutation,
} from '~/composables/queries/useLists';

// « Réglages de la liste » (docs/spec/v3/listes.md, ticket 201,
// V3ListeReglages), for those who manage the list: « Nom », « Icône » and
// « Date » first (ticket 221: a list of one person has no head to change
// them from; « Renommer » opens the name, `?nom=1`), « Ceux qui la tiennent »,
// « Elle est visible dans » (a row per occasion, with « Retirer », which
// asks first like any narrowing), « Changer de lien », and « Supprimer la
// liste » in red, which leads to the page that says what is lost. For a
// member of an occasion, « Quitter … » (ticket 207).
definePageMeta({ middleware: 'admin', layout: 'admin' });
const route = useRoute();
const id = computed(() => String(route.params.id));
const { t, locale } = useT();
const toast = useMessages();
const errorMessage = useErrorMessage();
const query = useListQuery(id);
const doc = computed(() => query.data.value);
const leave = useLeaveOccasionMutation(id);
const renew = useShareListMutation(id);
const update = useUpdateListMutation(id);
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
const list = computed(() => doc.value?.list);
const dateValue = computed(() =>
  list.value?.eventDate
    ? formatEventDate(list.value.eventDate, locale.value)
    : '',
);

// The name, in a sheet; the icon, in its own.
const nameOpen = ref(route.query.nom === '1');
const name = ref('');
watch(nameOpen, (now) => {
  if (now) name.value = list.value?.title ?? '';
});
// Opened by the address (« Renommer »), before the list is read.
watch(
  () => list.value?.title,
  (title) => {
    if (nameOpen.value && !name.value) name.value = title ?? '';
  },
  { immediate: true },
);
const onName = () =>
  update.mutate(
    { title: name.value.replace(/\s+/g, ' ').trim() },
    {
      onSuccess: () => (nameOpen.value = false),
      onError: (error) => toast.failed(errorMessage(error)),
    },
  );
const iconOpen = ref(false);
const { families, colors } = useListIcons();
const onIcon = (icon: { emoji: string; color: string }) =>
  update.mutate(
    { icon },
    {
      onSuccess: () => (iconOpen.value = false),
      onError: (error) => toast.failed(errorMessage(error)),
    },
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

        <UiList v-if="list">
          <UiListItem
            :title="t('lists.settings.name')"
            :value="list.title"
            :on-click="() => (nameOpen = true)"
            chevron
            data-testid="settings-name"
          />
          <UiListItem
            :title="t('lists.settings.icon')"
            :on-click="() => (iconOpen = true)"
            chevron
            data-testid="settings-icon"
          >
            <template #trailing>
              <ListsTile :icon="list.icon" size="sm" flat />
            </template>
          </UiListItem>
          <UiListItem
            :title="t('lists.settings.date')"
            :value="dateValue || t('lists.doc.addDate')"
            :to="`/listes/${id}/date`"
            data-testid="settings-date"
          />
        </UiList>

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

    <UiSheet v-model:open="nameOpen" :title="t('lists.doc.titleLabel')">
      <form id="list-name-form" class="py-1" @submit.prevent="onName">
        <UInput
          v-model="name"
          size="xl"
          :maxlength="LIST_TITLE_MAX"
          autocomplete="off"
          :placeholder="t('lists.doc.titlePlaceholder')"
          :aria-label="t('lists.doc.titleLabel')"
          class="w-full"
          :ui="{ base: 'h-12 text-base' }"
          data-testid="settings-name-field"
        />
      </form>
      <template #footer>
        <UButton
          type="submit"
          form="list-name-form"
          block
          size="xl"
          class="h-12 justify-center font-bold"
          :loading="update.isPending.value"
          :label="t('common.actions.save')"
          data-testid="settings-name-save"
        />
      </template>
    </UiSheet>
    <UiIconSheet
      v-if="list"
      v-model:open="iconOpen"
      :initial="list.icon"
      :title="t('lists.doc.iconTitle')"
      :families="families"
      :colors="colors"
      shape="square"
      @validate="onIcon"
    />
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
