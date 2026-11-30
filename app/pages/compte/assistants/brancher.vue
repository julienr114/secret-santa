<script setup lang="ts">
import {
  useAssistantsQuery,
  usePlugAssistantMutation,
} from '~/composables/queries/useAssistants';
import { copyText } from '~/utils/copyText';

// « Essayer avec une clé » (ticket 133, Q-051: B): the super-admin plugs an
// AI by a key to paste, to try the server (with Claude Code for instance).
// Everyone else is sent by their AI to `autoriser`, by the redirection.
// The same permissions (« Lire » is always there, the two others are
// ticked and can be left out); « Autoriser » shows the key, once.
definePageMeta({
  layout: 'admin',
  middleware: async () => {
    const { loggedIn, user, fetch } = useUserSession();
    if (!loggedIn.value) return navigateTo('/login', { replace: true });
    if (user.value?.role === 'member') await fetch();
    return user.value?.role === 'super_admin'
      ? undefined
      : navigateTo('/compte/assistants', { replace: true });
  },
});
const { t } = useT();
const toast = useMessages();
const errorMessage = useErrorMessage();
useHead({
  title: () => `${t('assistant.authorize.keyTitle')} — ${t('common.appName')}`,
});
const screen = computed(() => ({ back: '/compte/assistants' }));
const contact = useContact();
const { shown } = useProfileSaver();
const who = computed(() =>
  [shown.value.firstName, shown.value.lastName].filter(Boolean).join(' '),
);

const name = ref(t('assistant.authorize.defaultName'));
/** What is allowed: « Lire » is always there. */
// « Organiser » is the only one off at the start.
const granted = reactive({
  read: true,
  write: true,
  claim: true,
  organize: false,
});
const plug = usePlugAssistantMutation();
const assistants = useAssistantsQuery();
/** The key given at the end, shown once. */
const key = ref<string | null>(null);
const onAllow = () =>
  plug.mutate(
    {
      name: name.value.trim() || t('assistant.authorize.defaultName'),
      write: granted.write,
      claim: granted.claim,
      organize: granted.organize,
    },
    {
      onSuccess: (done) => {
        key.value = done.token;
      },
      onError: (error) => toast.failed(errorMessage(error)),
    },
  );
const onCopy = async (text: string) => {
  if (await copyText(text)) toast.done(t('assistant.copied'));
};
const PERMISSIONS = ['read', 'write', 'claim', 'organize'] as const;
</script>

<template>
  <AdminScreen v-bind="screen">
    <template v-if="key === null">
      <div class="flex flex-col gap-1">
        <p v-if="who" class="text-sm text-toned">
          {{ t('assistant.authorize.connected', { name: who }) }}
        </p>
        <UiPageTitle>{{ t('assistant.authorize.keyTitle') }}</UiPageTitle>
      </div>

      <label class="flex flex-col gap-1.5">
        <span class="px-1 text-sm font-bold">{{
          t('assistant.authorize.nameLabel')
        }}</span>
        <UInput
          v-model="name"
          size="xl"
          :maxlength="40"
          data-testid="assistant-name"
        />
      </label>

      <fieldset
        class="flex flex-col divide-y divide-default overflow-hidden rounded-2xl bg-default ring-1 ring-default"
        data-testid="assistant-permissions"
      >
        <legend class="sr-only">{{ t('assistant.authorize.group') }}</legend>
        <label
          v-for="permission in PERMISSIONS"
          :key="permission"
          class="flex min-h-15 cursor-pointer items-center gap-3 px-4 py-2"
        >
          <input
            v-model="granted[permission]"
            type="checkbox"
            class="tick size-6 shrink-0"
            :disabled="permission === 'read'"
            :data-testid="`assistant-perm-${permission}`"
          />
          <span class="flex min-w-0 flex-col">
            <span class="font-semibold">{{
              t(`assistant.perms.${permission}`)
            }}</span>
            <span class="text-[13px] text-toned">{{
              t(`assistant.permHint.${permission}`)
            }}</span>
          </span>
        </label>
      </fieldset>

      <section class="flex flex-col gap-3">
        <UiSectionTitle>{{ t('assistant.authorize.never') }}</UiSectionTitle>
        <ul class="flex flex-col gap-3 text-[15px] leading-[1.45]">
          <li class="flex items-start gap-3">
            <UIcon
              name="i-lucide-ban"
              class="mt-0.5 size-5 shrink-0 text-primary"
              aria-hidden="true"
            />
            <span
              ><strong>{{ t('assistant.authorize.neverDraw') }}</strong>
              {{ t('assistant.authorize.neverDrawText') }}</span
            >
          </li>
          <li class="flex items-start gap-3">
            <UIcon
              name="i-lucide-ban"
              class="mt-0.5 size-5 shrink-0 text-primary"
              aria-hidden="true"
            />
            <span>{{ t('assistant.authorize.neverTicks') }}</span>
          </li>
          <li class="flex items-start gap-3">
            <UIcon
              name="i-lucide-ban"
              class="mt-0.5 size-5 shrink-0 text-primary"
              aria-hidden="true"
            />
            <span>{{ t('assistant.authorize.neverActs') }}</span>
          </li>
        </ul>
      </section>

      <UiNotice variant="caution">
        <strong>{{ t('assistant.authorize.leaves') }}</strong>
        {{ t('assistant.authorize.leavesText') }}
      </UiNotice>

      <div class="flex flex-col gap-2">
        <UButton
          block
          size="xl"
          class="min-h-12 justify-center font-bold"
          :loading="plug.isPending.value"
          :label="t('assistant.authorize.allow')"
          data-testid="assistant-allow"
          @click="onAllow"
        />
        <UButton
          block
          variant="ghost"
          color="neutral"
          class="min-h-11 justify-center"
          to="/compte/assistants"
          :label="t('assistant.authorize.refuse')"
          data-testid="assistant-refuse"
        />
      </div>
      <p v-if="contact" class="text-center text-sm">
        <NuxtLink to="/confidentialite" class="text-toned underline">{{
          t('assistant.authorize.data')
        }}</NuxtLink>
      </p>
    </template>

    <template v-else>
      <UiPageTitle>{{ t('assistant.authorize.done') }}</UiPageTitle>
      <section class="flex flex-col gap-2" data-testid="assistant-key">
        <UiSectionTitle>{{ t('assistant.authorize.key') }}</UiSectionTitle>
        <div
          class="flex items-center gap-2 rounded-xl bg-default px-3 ring-1 ring-default"
        >
          <span
            class="min-w-0 grow break-all py-3 font-mono text-sm"
            data-testid="assistant-token"
            >{{ key }}</span
          >
          <UButton
            variant="ghost"
            color="neutral"
            class="min-h-11 shrink-0 font-bold"
            :label="t('assistant.copy')"
            @click="onCopy(key)"
          />
        </div>
        <p class="px-1 text-sm text-toned">
          {{ t('assistant.authorize.keyHint') }}
        </p>
      </section>
      <section class="flex flex-col gap-2">
        <UiSectionTitle>{{ t('assistant.connect.address') }}</UiSectionTitle>
        <div
          class="flex items-center gap-2 rounded-xl bg-default px-3 ring-1 ring-default"
        >
          <span class="min-w-0 grow truncate py-3 font-mono text-sm">{{
            assistants.data.value?.address
          }}</span>
          <UButton
            variant="ghost"
            color="neutral"
            class="min-h-11 shrink-0 font-bold"
            :label="t('assistant.copy')"
            @click="onCopy(assistants.data.value?.address ?? '')"
          />
        </div>
      </section>
      <UButton
        to="/compte/assistants"
        block
        size="xl"
        class="min-h-12 justify-center font-bold"
        :label="t('assistant.authorize.finish')"
        data-testid="assistant-finish"
      />
    </template>
  </AdminScreen>
</template>
