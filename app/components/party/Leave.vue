<script setup lang="ts">
import { leaveNotes } from '#shared/utils/leave';
import {
  useLeavePartyMutation,
  usePartyLeaveQuery,
} from '~/composables/queries/useParty';

// « Quitter Famille Camille » (docs/spec/v3/fete.md, « Quitter »,
// V3FeteQuitter, ticket 207): the row for a member of an occasion, and the
// panel that says what leaves with them and what stays before the gesture.
// An occasion has no page for a member any more: it is in the page of their
// Secret Santa and in the settings of their gift list. The row shows only
// for a member of the occasion, never for its organiser.
const props = defineProps<{
  slug: string;
  /** A quiet line, not a row of a list (the page of my Secret Santa). */
  plain?: boolean;
}>();
const { t, tk } = useT();
const toast = useMessages();
const errorMessage = useErrorMessage();
const { loggedIn } = useUserSession();
const query = usePartyLeaveQuery(
  () => props.slug,
  () => loggedIn.value,
);
const facts = computed(() => query.data.value);
const leave = useLeavePartyMutation(() => props.slug);
const open = ref(false);
const points = computed(() =>
  facts.value
    ? leaveNotes(facts.value).map((note) => ({
        text: tk(`party.leave.${note.key}`, { count: note.count ?? 0 }),
      }))
    : [],
);
/** Leaves the occasion, then goes home, which no longer shows it. */
const onLeave = () =>
  leave.mutate(undefined, {
    onSuccess: async () => {
      const name = facts.value?.name ?? '';
      open.value = false;
      toast.done(t('party.leave.done', { name }));
      await navigateTo('/', { replace: true });
    },
    onError: (error) => toast.failed(errorMessage(error)),
  });
</script>

<template>
  <div v-if="facts">
    <button
      v-if="plain"
      type="button"
      class="flex min-h-11 items-center gap-2.5 px-1.5 pt-3 text-sm font-bold text-toned"
      data-testid="party-leave"
      @click="open = true"
    >
      <UIcon
        name="i-lucide-log-out"
        class="size-4.5 shrink-0"
        aria-hidden="true"
      />
      {{ t('party.leave.row', { name: facts.name }) }}
    </button>
    <UiList v-else>
      <UiListItem
        icon="i-lucide-log-out"
        icon-tone="neutral"
        :title="t('party.leave.row', { name: facts.name })"
        :chevron="true"
        :on-click="() => (open = true)"
        data-testid="party-leave"
      />
    </UiList>
    <UiSheet
      v-model:open="open"
      :title="t('party.leave.title', { name: facts.name })"
      :busy="leave.isPending.value"
    >
      <UiPointList :points="points" />
      <template #footer>
        <UButton
          block
          color="error"
          :loading="leave.isPending.value"
          :label="t('party.leave.confirm')"
          data-testid="party-leave-confirm"
          @click="onLeave"
        />
        <UButton
          block
          color="neutral"
          variant="ghost"
          :label="t('party.leave.stay')"
          @click="open = false"
        />
      </template>
    </UiSheet>
  </div>
</template>
