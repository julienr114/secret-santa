<script setup lang="ts">
import {
  useOrganizersQuery,
  useRemoveOrganizerMutation,
} from '~/composables/queries/useGroup';

// The organisers of an event, and « Ajouter un organisateur » (ticket 161):
// on the page « Organiser » of an event with no Secret Santa, and on its own
// page for the others (ticket 243), where « Organisateurs » of the settings
// leads.
const props = defineProps<{ slug: string }>();
const { t } = useT();
const toast = useMessages();
const errorMessage = useErrorMessage();
// Its organisers: adding is a page (ticket 161); removing asks for a second
// tap.
const organizers = useOrganizersQuery(() => props.slug);
const removeOrganizer = useRemoveOrganizerMutation(() => props.slug);
const confirmId = ref<string | null>(null);
/**
 * Removes an organiser.
 * @param accountId - Their account.
 * @returns Nothing: the mutation reports by itself.
 */
const onRemove = (accountId: string) =>
  removeOrganizer.mutate(accountId, {
    onSettled: () => {
      confirmId.value = null;
    },
    onError: (error) => toast.failed(errorMessage(error)),
  });
</script>

<template>
  <UiList
    id="organisateurs"
    :title="t('adminGroup.organizers.title')"
    data-testid="organizers"
  >
    <UiListItem
      v-for="organizer in organizers.data.value?.organizers ?? []"
      :key="organizer.accountId"
      :title="organizer.email"
      :subtitle="organizer.me ? t('adminGroup.organizers.you') : undefined"
    >
      <template v-if="!organizer.me" #trailing>
        <div
          v-if="confirmId === organizer.accountId"
          class="flex shrink-0 items-center gap-1"
        >
          <UButton
            size="sm"
            color="error"
            class="min-h-11"
            :label="t('adminGroup.organizers.remove')"
            :loading="removeOrganizer.isPending.value"
            @click="onRemove(organizer.accountId)"
          />
          <UButton
            size="sm"
            variant="ghost"
            color="neutral"
            class="min-h-11"
            :label="t('common.actions.cancel')"
            @click="confirmId = null"
          />
        </div>
        <UButton
          v-else
          variant="ghost"
          color="neutral"
          icon="i-lucide-x"
          class="-mr-3 size-11 justify-center"
          :aria-label="
            t('adminGroup.organizers.removeLabel', {
              email: organizer.email,
            })
          "
          @click="confirmId = organizer.accountId"
        />
      </template>
    </UiListItem>
    <UiListItem
      icon="i-lucide-plus"
      :title="t('adminGroup.organizers.add')"
      :subtitle="t('adminGroup.organizers.addHint')"
      :to="`/e/${slug}/reglages/organisateur`"
    />
  </UiList>
</template>
