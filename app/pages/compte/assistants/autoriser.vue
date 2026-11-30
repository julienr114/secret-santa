<script setup lang="ts">
import {
  useAnswerAuthorizeMutation,
  useAuthorizeRequestQuery,
} from '~/composables/queries/useAssistants';
import { LOGIN } from '~/composables/queries/useSession';

// « Brancher ton IA ? » (ticket 133, AssistantAutoriser): where an AI
// sends the person once it asked to be connected (`/authorize`). The
// person logs in as usual, reads what it asks and where they will go
// back to, keeps or leaves out « Modifier » and « Cocher pour moi »
// (« Lire » is always there), and decides. « Autoriser » and « Refuser »
// send the AI back with its code, or its refusal: nothing to copy.
definePageMeta({
  layout: 'admin',
  middleware: (to) => {
    const { loggedIn } = useUserSession();
    if (!loggedIn.value) {
      return navigateTo(`${LOGIN}?next=${encodeURIComponent(to.fullPath)}`, {
        replace: true,
      });
    }
    return undefined;
  },
});
const { t } = useT();
const toast = useMessages();
const errorMessage = useErrorMessage();
const route = useRoute();
useHead({
  title: () => `${t('assistant.authorize.title')} — ${t('common.appName')}`,
});
const screen = computed(() => ({ back: '/compte/assistants' }));
const contact = useContact();
const { shown } = useProfileSaver();
const who = computed(() =>
  [shown.value.firstName, shown.value.lastName].filter(Boolean).join(' '),
);

const demande = computed(() =>
  typeof route.query.demande === 'string' ? route.query.demande : '',
);
const request = useAuthorizeRequestQuery(demande);
/** What is allowed: « Lire » is always there. */
// « Organiser » is the only one off at the start.
const granted = reactive({
  read: true,
  write: true,
  claim: true,
  organize: false,
});
const answer = useAnswerAuthorizeMutation();
/** Set once an answer is sent: the page leaves for the AI. */
const leaving = ref(false);
const decide = (decision: 'allow' | 'deny') =>
  answer.mutate(
    {
      demande: demande.value,
      decision,
      write: granted.write,
      claim: granted.claim,
      organize: granted.organize,
    },
    {
      onSuccess: ({ redirectTo }) => {
        leaving.value = true;
        window.location.assign(redirectTo);
      },
      onError: (error) => toast.failed(errorMessage(error)),
    },
  );
const PERMISSIONS = ['read', 'write', 'claim', 'organize'] as const;
</script>

<template>
  <AdminScreen v-bind="screen">
    <template v-if="request.data.value">
      <div class="flex flex-col gap-1">
        <p v-if="who" class="text-sm text-toned">
          {{ t('assistant.authorize.connected', { name: who }) }}
        </p>
        <UiPageTitle>{{ t('assistant.authorize.title') }}</UiPageTitle>
        <p class="text-[15px] leading-[1.5]" data-testid="assistant-asks">
          {{
            t('assistant.authorize.asks', {
              name:
                request.data.value.name || t('assistant.authorize.defaultName'),
            })
          }}
        </p>
        <p class="text-sm text-toned" data-testid="assistant-place">
          {{
            t('assistant.authorize.place', { place: request.data.value.place })
          }}
        </p>
      </div>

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
          :loading="answer.isPending.value || leaving"
          :label="t('assistant.authorize.allow')"
          data-testid="assistant-allow"
          @click="decide('allow')"
        />
        <UButton
          block
          variant="ghost"
          color="neutral"
          class="min-h-11 justify-center"
          :disabled="answer.isPending.value || leaving"
          :label="t('assistant.authorize.refuse')"
          data-testid="assistant-refuse"
          @click="decide('deny')"
        />
      </div>
      <p v-if="contact" class="text-center text-sm">
        <NuxtLink to="/confidentialite" class="text-toned underline">{{
          t('assistant.authorize.data')
        }}</NuxtLink>
      </p>
    </template>

    <template v-else-if="request.isError.value || demande === ''">
      <UiPageTitle>{{ t('assistant.authorize.title') }}</UiPageTitle>
      <UiNotice variant="caution" data-testid="assistant-gone">
        {{ t('assistant.authorize.gone') }}
      </UiNotice>
    </template>
  </AdminScreen>
</template>
