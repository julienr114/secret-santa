<script setup lang="ts">
import { useQueryClient } from '@tanstack/vue-query';
import { api, useApiMutation } from '~/composables/queries/useApi';
import { LOGIN } from '~/composables/queries/useSession';

// « Supprimer mon compte » (ticket 131, README 22.26): a page, not a
// panel; what goes and what stays, then the word to write. Irreversible:
// the button only wakes once the word is there. The events keep a first
// name and nothing else.
definePageMeta({ middleware: 'admin', layout: 'admin' });
const { t } = useT();
const toast = useMessages();
const errorMessage = useErrorMessage();
const { clear } = useUserSession();
const queryClient = useQueryClient();
useHead({ title: () => `${t('data.delete.title')} — ${t('common.appName')}` });
const screen = computed(() => ({ back: '/compte/donnees' }));

const word = computed(() => t('data.delete.word'));
const typed = ref('');
const ready = computed(
  () => typed.value.trim().toLowerCase() === word.value.toLowerCase(),
);
/** The events that keep the deletion from going through. */
const blocking = ref<string[]>([]);
const remove = useApiMutation<{ ok: true }>(() =>
  api('/api/auth/delete-account', { method: 'POST', body: { confirm: true } }),
);
const onDelete = () =>
  remove.mutate(undefined, {
    onSuccess: async () => {
      await clear();
      queryClient.clear();
      toast.done(t('data.delete.done'));
      await navigateTo(LOGIN, { replace: true });
    },
    onError: (error) => {
      const data = (error as { data?: { data?: { parties?: string[] } } }).data
        ?.data;
      blocking.value = data?.parties ?? [];
      if (blocking.value.length === 0) toast.failed(errorMessage(error));
    },
  });
</script>

<template>
  <AdminScreen v-bind="screen">
    <div class="flex flex-col gap-1">
      <UiPageContext
        :parts="[
          { label: t('data.eyebrow'), to: '/compte' },
          { label: t('data.title'), to: '/compte/donnees' },
        ]"
        :label="t('common.context')"
      />
      <UiPageTitle>{{ t('data.delete.title') }}</UiPageTitle>
    </div>
    <div class="flex flex-col gap-3 text-base leading-[1.5]">
      <p>{{ t('data.delete.erased') }}</p>
      <p>{{ t('data.delete.kept') }}</p>
    </div>
    <div class="flex flex-col gap-2">
      <label for="delete-word" class="text-sm font-bold">{{
        t('data.delete.wordLabel', { word })
      }}</label>
      <UInput
        id="delete-word"
        v-model="typed"
        size="xl"
        autocomplete="off"
        autocapitalize="none"
        data-testid="delete-word"
      />
    </div>
    <p
      v-if="blocking.length > 0"
      class="text-sm font-medium text-error"
      role="alert"
      data-testid="delete-blocked"
    >
      {{
        t('data.delete.lastOrganiser', {
          parties: blocking.join(', '),
        })
      }}
    </p>
    <UButton
      block
      size="xl"
      color="error"
      class="min-h-12 justify-center font-bold"
      :disabled="!ready"
      :loading="remove.isPending.value"
      :label="t('data.delete.confirm')"
      data-testid="delete-confirm"
      @click="onDelete"
    />
  </AdminScreen>
</template>
