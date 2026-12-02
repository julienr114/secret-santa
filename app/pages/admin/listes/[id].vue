<script setup lang="ts">
import { useAdminListQuery } from '~/composables/queries/useAdmin';
import { formatDay } from '~/utils/labels';
import { keys } from '~/composables/queries/keys';
import { useQueryClient } from '@tanstack/vue-query';

// « Une liste de cadeaux », for the administration (ticket 202,
// V3AdminListe), super-admin only: who holds it, where it is seen, how many
// gift ideas it has and how many are ticked (never by whom), the link to see
// it as its members do, and « Supprimer la liste de cadeaux », for everyone,
// with no way back (V3AdminListeSupprimer).
definePageMeta({ middleware: 'admin', layout: 'admin' });
const route = useRoute();
const id = computed(() => String(route.params.id));
const { t, locale } = useT();
const queryClient = useQueryClient();
const leavePage = useLeavePage();
const query = useAdminListQuery(id);
const list = computed(() => query.data.value);
const title = computed(() => list.value?.title || t('lists.resume.untitled'));
useHead({ title: () => `${title.value} — ${t('common.appName')}` });
/** The sheet of the account that holds it, else the accounts. */
const parent = computed(() => {
  const first = list.value?.holders[0];
  return first ? `/admin/comptes/${first.accountId}` : '/admin/comptes';
});
const holderNames = computed(
  () => list.value?.holders.map((h) => h.name) ?? [],
);
const occasionNames = computed(
  () => list.value?.occasions.map((one) => one.name).join(', ') ?? '',
);
const sharing = computed(() =>
  list.value
    ? t(`adminLists.stage.${list.value.stage}`, { names: occasionNames.value })
    : '',
);
const open = ref(false);
/**
 * The list is gone: its page is forgotten, and « Retour » leads to the
 * screen before it, which no longer shows it.
 * @returns Once the page is left.
 */
const onDeleted = async () => {
  const page = `/admin/listes/${id.value}`;
  const back = parent.value;
  queryClient.removeQueries({ queryKey: keys.adminList(id.value) });
  await leavePage(page, back);
};
</script>

<template>
  <AdminScreen :back="parent">
    <AdminQueryState
      :pending="query.isPending.value"
      :error="query.error.value"
      :skeleton="['title', 'list', 'list']"
      :back-to="parent"
    >
      <template v-if="list">
        <div class="flex flex-col gap-1">
          <p class="text-sm text-toned">{{ t('adminLists.kicker') }}</p>
          <UiPageTitle>{{ title }}</UiPageTitle>
          <p class="text-sm text-toned" data-testid="admin-list-meta">
            {{
              t('adminLists.meta', {
                date: formatDay(list.createdAt, locale),
                sharing,
              })
            }}
          </p>
        </div>
        <UiList :title="t('adminLists.brief')">
          <UiListItem
            :to="
              list.holders.length === 1
                ? `/admin/comptes/${list.holders[0]!.accountId}`
                : undefined
            "
            :title="t('adminLists.heldBy')"
            :subtitle="holderNames.join(', ')"
            data-testid="admin-list-holders"
          />
          <UiListItem
            v-if="list.occasions.length > 0"
            :to="
              list.occasions.length === 1
                ? `/e/${list.occasions[0]!.slug}`
                : undefined
            "
            :title="t('adminLists.visibleIn')"
            :subtitle="
              t('adminLists.visibleCount', {
                names: occasionNames,
                count: list.people,
              })
            "
            data-testid="admin-list-occasions"
          />
          <UiListItem
            :title="t('adminLists.ideas', { count: list.ideas })"
            :subtitle="t('adminLists.ticked', { count: list.ticked })"
            data-testid="admin-list-counts"
          />
        </UiList>
        <UiList v-if="list.shareToken" :title="t('adminLists.seeSection')">
          <UiListItem
            :to="`/l/${list.shareToken}`"
            :title="t('adminLists.see')"
            data-testid="admin-list-view"
          />
        </UiList>
        <UiList :title="t('adminLists.deleteSection')">
          <UiListItem
            icon="i-lucide-trash-2"
            tone="danger"
            :title="t('adminLists.delete.row')"
            :subtitle="t('adminLists.delete.help')"
            :chevron="true"
            :on-click="() => (open = true)"
            data-testid="admin-list-delete"
          />
        </UiList>
        <AdminDeleteListSheet
          v-model:open="open"
          :list-id="list.id"
          :title="title"
          :ideas="list.ideas"
          :ticked="list.ticked"
          :holders="holderNames"
          @deleted="onDeleted"
        />
      </template>
    </AdminQueryState>
  </AdminScreen>
</template>
