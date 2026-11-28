<script setup lang="ts">
import {
  useAssistantsQuery,
  useUnplugAssistantMutation,
  type PluggedAssistant,
} from '~/composables/queries/useAssistants';
import { formatDay } from '~/utils/labels';
import { copyText } from '~/utils/copyText';
import { sentenceOf } from '#shared/utils/assistantCalls';

// « Mes IA » (ticket 133, CompteAssistants), from « Mon compte »: the AIs
// plugged to the account with their permissions and « Débrancher », what
// they did in the last 30 days, and the address to give to an AI. The AI
// comes back here by itself to ask; the super-admin alone may paste a key.
definePageMeta({ middleware: 'admin', layout: 'admin' });
const { t, tk, locale } = useT();
const toast = useMessages();
const errorMessage = useErrorMessage();
useHead({ title: () => `${t('assistant.title')} — ${t('common.appName')}` });
const screen = computed(() => ({ back: '/compte' }));

const { user } = useUserSession();
const isSuper = computed(() => user.value?.role === 'super_admin');
const query = useAssistantsQuery();
const unplug = useUnplugAssistantMutation();
const doc = computed(() => query.data.value);

const when = (iso: string) =>
  new Intl.DateTimeFormat(locale.value, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso));
/** « Lire et modifier » : what it was given. */
const permissions = (assistant: PluggedAssistant) =>
  new Intl.ListFormat(locale.value, { type: 'conjunction' }).format([
    t('assistant.perms.read'),
    ...(assistant.canWrite ? [t('assistant.perms.write')] : []),
    ...(assistant.canClaim ? [t('assistant.perms.claim')] : []),
    ...(assistant.canOrganize ? [t('assistant.perms.organize')] : []),
  ]);
const lineOf = (assistant: PluggedAssistant) =>
  t('assistant.line', {
    perms: permissions(assistant),
    date: formatDay(assistant.createdAt, locale.value),
    used: assistant.lastUsedAt
      ? t('assistant.used', { when: when(assistant.lastUsedAt) })
      : t('assistant.neverUsed'),
  });
const sentence = (what: Parameters<typeof sentenceOf>[0]) => {
  const { key, params } = sentenceOf(what);
  return tk(key, params);
};

const onUnplug = (assistant: PluggedAssistant) =>
  unplug.mutate(assistant.id, {
    onSuccess: () => toast.done(t('assistant.unplugged')),
    onError: (error) => toast.failed(errorMessage(error)),
  });
const onCopy = async () => {
  if (doc.value && (await copyText(doc.value.address))) {
    toast.done(t('assistant.copied'));
  }
};
</script>

<template>
  <AdminScreen v-bind="screen">
    <div class="flex flex-col gap-1">
      <UiPageContext
        :parts="[{ label: t('data.eyebrow'), to: '/compte' }]"
        :label="t('common.context')"
      />
      <UiPageTitle>{{ t('assistant.title') }}</UiPageTitle>
      <p class="text-[15px] text-toned">{{ t('assistant.intro') }}</p>
    </div>

    <UiList data-testid="assistants">
      <UiListItem
        v-for="assistant in doc?.assistants ?? []"
        :key="assistant.id"
        :title="assistant.name || t('assistant.authorize.defaultName')"
        :subtitle="lineOf(assistant)"
        :chevron="false"
        data-testid="assistant"
      >
        <template #trailing>
          <UButton
            variant="outline"
            color="neutral"
            class="min-h-11 shrink-0 rounded-full px-3.5 font-bold"
            :loading="
              unplug.isPending.value && unplug.variables.value === assistant.id
            "
            :label="t('assistant.unplug')"
            :aria-label="
              t('assistant.unplugOne', {
                name: assistant.name || t('assistant.authorize.defaultName'),
              })
            "
            data-testid="assistant-unplug"
            @click="onUnplug(assistant)"
          />
        </template>
      </UiListItem>
      <li
        v-if="doc && doc.assistants.length === 0"
        class="px-4 py-3 text-[15px] text-toned"
        data-testid="assistants-none"
      >
        {{ t('assistant.none') }}
      </li>
    </UiList>

    <section class="flex flex-col gap-3" data-testid="assistant-calls">
      <UiSectionTitle>{{ t('assistant.did.title') }}</UiSectionTitle>
      <ul v-if="doc && doc.calls.length > 0" class="flex flex-col gap-3">
        <li v-for="call in doc.calls" :key="call.id" class="flex flex-col">
          <span class="text-[15px] leading-[1.45]">{{
            sentence(call.what)
          }}</span>
          <span class="text-[13px] text-toned">{{ when(call.at) }}</span>
        </li>
      </ul>
      <p v-else class="px-1 text-[15px] text-toned">
        {{ t('assistant.did.none') }}
      </p>
      <p class="px-1 text-sm text-toned">{{ t('assistant.did.note') }}</p>
    </section>

    <section class="flex flex-col gap-3">
      <UiSectionTitle>{{ t('assistant.connect.title') }}</UiSectionTitle>
      <p class="px-1 text-[15px] leading-[1.5]">
        {{ t('assistant.connect.text') }}
      </p>
      <div
        class="flex items-center gap-2 rounded-xl bg-default px-3 ring-1 ring-default"
      >
        <span
          class="min-w-0 grow truncate py-3 font-mono text-sm"
          data-testid="assistant-address"
          >{{ doc?.address }}</span
        >
        <UButton
          variant="ghost"
          color="neutral"
          class="min-h-11 shrink-0 font-bold"
          :label="t('assistant.copy')"
          @click="onCopy"
        />
      </div>
      <UiRestricted v-if="isSuper" :label="t('auth.account.superAdmin')">
        <UButton
          to="/compte/assistants/brancher"
          block
          variant="outline"
          class="min-h-11 justify-center font-bold"
          :label="t('assistant.connect.action')"
          data-testid="assistant-plug"
        />
      </UiRestricted>
    </section>

    <p class="px-1 text-sm text-toned">{{ t('assistant.never') }}</p>
    <NuxtLink
      to="/ia"
      class="flex min-h-11 items-center gap-1 px-1 text-[15px] font-bold text-primary"
      data-testid="assistant-more"
    >
      {{ t('ia.more') }}
      <UIcon name="i-lucide-chevron-right" class="size-4" aria-hidden="true" />
    </NuxtLink>
  </AdminScreen>
</template>
