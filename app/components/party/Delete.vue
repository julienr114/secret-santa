<script setup lang="ts">
import { useDashboardQuery } from '~/composables/queries/useGroup';
import { useDeleteEmptyPartyMutation } from '~/composables/queries/useParty';

// « Supprimer Famille Camille » (docs/spec/v3/fete.md, ticket 207,
// V3Organiser): the last row of the page « Organiser », in red, a
// full-width list. For the super-admin, « Réservé au super-admin » (Q-081)
// and the whole sheet of the group (`delete.post.ts`). For an organiser,
// only an event with nothing in it (ticket 241): « Il n'a ni Secret Santa
// ni liste », a sheet that asks once, and the server checks it again.
const props = defineProps<{
  id: string;
  slug: string;
  name: string;
  members: number;
  /** The super-admin's deletion, with its rules. */
  superAdmin: boolean;
}>();
const { t } = useT();
const toast = useMessages();
const errorMessage = useErrorMessage();
const dashboard = useDashboardQuery(
  () => props.slug,
  () => props.superAdmin,
);
const deleting = ref(false);
const remove = useDeleteEmptyPartyMutation(() => props.slug);
const onDelete = () =>
  remove.mutate(undefined, {
    onSuccess: () => navigateTo('/', { replace: true }),
    onError: (error) => toast.failed(errorMessage(error)),
  });
</script>

<template>
  <UiList>
    <UiListItem
      icon="i-lucide-trash-2"
      tone="danger"
      :title="t('party.organise.delete', { name })"
      :subtitle="
        superAdmin
          ? t('party.organise.deleteText')
          : t('party.organise.deleteEmptyText')
      "
      :chevron="true"
      :on-click="() => (deleting = true)"
      data-testid="party-delete"
    />
  </UiList>
  <AdminDeleteGroupSheet
    v-if="superAdmin"
    v-model:open="deleting"
    :group-id="id"
    :slug="slug"
    :name="name"
    :person-count="members"
    :edition-count="dashboard.data.value?.editions.length ?? 0"
  />
  <UiSheet
    v-else
    v-model:open="deleting"
    :title="t('party.deleteEmpty.title', { name })"
    :description="
      members > 1
        ? t('party.deleteEmpty.body', { count: members })
        : t('party.deleteEmpty.alone')
    "
    :busy="remove.isPending.value"
  >
    <template #footer>
      <UButton
        block
        color="error"
        size="xl"
        class="h-13 justify-center text-[17px] font-bold"
        :loading="remove.isPending.value"
        :label="t('common.actions.delete')"
        data-testid="party-delete-confirm"
        @click="onDelete"
      />
      <UButton
        block
        variant="ghost"
        color="neutral"
        size="xl"
        class="h-11 justify-center font-bold"
        :label="t('common.actions.cancel')"
        @click="deleting = false"
      />
    </template>
  </UiSheet>
</template>
