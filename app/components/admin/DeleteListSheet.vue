<script setup lang="ts">
import { useDeleteAdminListMutation } from '~/composables/queries/useAdmin';
import { lostNotice } from '#shared/utils/adminLists';
import { namesInOne } from '~/utils/givers';

// « Supprimer « Noël 2026 » ? » (ticket 202, V3AdminListeSupprimer), the
// panel of the super-admin: what is lost for everyone, who is told by email,
// the reason they read (required), then « Supprimer ». The way back out of
// the panel cancels; nothing else asks again.
const props = defineProps<{
  listId: string;
  title: string;
  ideas: number;
  ticked: number;
  /** The first names of those who hold the list. */
  holders: string[];
}>();
const emit = defineEmits<{ deleted: [] }>();
const open = defineModel<boolean>('open', { required: true });
const { t } = useT();
const errorMessage = useErrorMessage();
const toast = useMessages();
const remove = useDeleteAdminListMutation();
const busy = useBusy(() => remove.isPending.value);
const reason = ref('');
watch(open, (opened) => {
  if (!opened) return;
  reason.value = '';
  remove.reset();
});
const names = computed(() => namesInOne(props.holders, t('adminLists.and')));
const lost = computed(() => {
  const notice = lostNotice(props.ideas, props.ticked);
  return notice.parts
    ? t(notice.key, {
        ideas: t('adminLists.delete.lostIdea', { count: notice.parts.ideas }),
        ticked: t('adminLists.delete.lostTicked', {
          count: notice.parts.ticked,
        }),
      })
    : t(notice.key, { count: notice.count });
});
const description = computed(() =>
  [
    lost.value,
    props.holders.length > 0
      ? t('adminLists.delete.told', {
          count: props.holders.length,
          names: names.value,
        })
      : '',
  ]
    .filter(Boolean)
    .join(' '),
);
const ready = computed(() => reason.value.trim() !== '');
/**
 * Deletes the list for everyone, then tells the page.
 * @returns Nothing: the mutation reports by itself.
 */
const onDelete = () =>
  ready.value &&
  remove.mutate(
    { id: props.listId, reason: reason.value.trim() },
    {
      onSuccess: () => {
        open.value = false;
        toast.done(t('adminLists.delete.done'));
        emit('deleted');
      },
      onError: (error) => toast.failed(errorMessage(error)),
    },
  );
</script>

<template>
  <UiSheet
    v-model:open="open"
    :title="t('adminLists.delete.title', { title })"
    :description="description"
    :busy="remove.isPending.value"
    :ui="{ description: 'text-base leading-[1.45] text-default' }"
  >
    <UFormField
      :label="t('adminLists.delete.reason', { names })"
      :ui="{ label: 'text-[15px] font-semibold' }"
    >
      <UTextarea
        v-model="reason"
        :rows="3"
        :maxlength="1000"
        size="xl"
        class="w-full"
      />
    </UFormField>
    <template #footer>
      <UButton
        block
        color="error"
        size="xl"
        class="h-12 justify-center text-base font-bold"
        :disabled="!ready || remove.isPending.value"
        :loading="busy"
        :label="t('adminLists.delete.confirm')"
        data-testid="list-delete-confirm"
        @click="onDelete"
      />
    </template>
  </UiSheet>
</template>
