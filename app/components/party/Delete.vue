<script setup lang="ts">
import { useDashboardQuery } from '~/composables/queries/useGroup';

// « Supprimer Famille Camille · Pour tous ses membres » (docs/spec/v3/
// fete.md, ticket 207, V3Organiser): the last row of the page « Organiser »,
// in red, a full-width list. Deleting an event stays for the super-admin,
// as the server decides (`delete.post.ts`): the row is in its dashed frame.
const props = defineProps<{
  id: string;
  slug: string;
  name: string;
  members: number;
}>();
const { t } = useT();
const dashboard = useDashboardQuery(() => props.slug);
const deleting = ref(false);
</script>

<template>
  <UiRestricted :label="t('auth.account.superAdmin')" flush>
    <ul>
      <UiListItem
        icon="i-lucide-trash-2"
        tone="danger"
        :title="t('party.organise.delete', { name })"
        :subtitle="t('party.organise.deleteText')"
        :chevron="true"
        :on-click="() => (deleting = true)"
        data-testid="party-delete"
      />
    </ul>
  </UiRestricted>
  <AdminDeleteGroupSheet
    v-model:open="deleting"
    :group-id="id"
    :slug="slug"
    :name="name"
    :person-count="members"
    :edition-count="dashboard.data.value?.editions.length ?? 0"
  />
</template>
