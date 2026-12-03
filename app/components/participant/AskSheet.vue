<script setup lang="ts">
import { useRequestHintsMutation } from '~/composables/queries/usePersonal';

// « Lui demander des idées »: the sheet that says what will happen, then the
// request leaves at once, anonymous, once per draw (README 22.11, ticket
// 110). Shared by the card of the result and the list opened from it
// (ticket 218).
const props = defineProps<{
  /** The personal token of the one who gives. */
  token: string;
  /** The one who is asked. */
  name: string;
  receiverHasEmail: boolean;
  /** Over another sheet (the card of the result), not over a page. */
  nested?: boolean;
}>();
const emit = defineEmits<{ sent: [emailed: boolean] }>();
const open = defineModel<boolean>('open', { required: true });
const { t } = useT();
const organizers = useOrganizers();
const errorMessage = useErrorMessage();
const request = useRequestHintsMutation(() => props.token);
const busy = useBusy(() => request.isPending.value);
const onSend = () =>
  request.mutate(undefined, {
    onSuccess: (data) => {
      open.value = false;
      emit('sent', data.emailed);
    },
  });
</script>

<template>
  <UiSheet
    v-model:open="open"
    :nested="nested"
    :title="t('hints.request.title', { name })"
    :description="
      receiverHasEmail
        ? t('hints.request.bodyEmail', { name })
        : t('hints.request.bodyPage', { name })
    "
    :busy="request.isPending.value"
  >
    <UiNotice
      variant="checklist"
      :items="[
        {
          key: 'anonymous',
          state: 'ok',
          title: t('hints.request.anonymous'),
          detail: t('hints.request.anonymousHelp', { count: organizers }),
        },
        {
          key: 'once',
          state: 'ok',
          title: t('hints.request.once'),
          detail: t('hints.request.onceHelp'),
        },
      ]"
    />
    <template #footer>
      <p
        v-if="request.isError.value"
        class="flex items-start gap-2 text-sm font-medium text-error"
        role="alert"
      >
        <UIcon
          name="i-lucide-circle-alert"
          class="mt-0.5 size-4 shrink-0"
          aria-hidden="true"
        />
        {{ errorMessage(request.error.value) }}
      </p>
      <UButton
        block
        size="xl"
        class="min-h-13 justify-center font-bold"
        :disabled="request.isPending.value"
        :loading="busy"
        :label="busy ? t('hints.request.sending') : t('hints.request.send')"
        @click="onSend"
      />
      <UButton
        block
        variant="ghost"
        color="neutral"
        class="min-h-11.5 justify-center font-semibold"
        :disabled="request.isPending.value"
        :label="t('hints.request.cancel')"
        @click="open = false"
      />
    </template>
  </UiSheet>
</template>
