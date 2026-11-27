<script setup lang="ts">
import { z } from 'zod';
import { useRequestLinkMutation } from '~/composables/queries/useAuth';
import type { SignupPrefill } from '~/composables/useSignupPrefill';

// Login without a password: an address, then a link in the mailbox. The
// screen says the same thing whether the address has an account or not.
// Two ways in, the same magic link: log in with an address, or create an
// account with a first name and an address. `next`: the page to come back
// to once logged in (an invitation, a personal page). Once the link is
// sent: where it went, what to do if nothing comes, and another address.
const props = withDefaults(
  defineProps<{
    next?: string | null;
    mode?: 'login' | 'signup';
    /** What the page already knows, to fill the form. */
    initial?: SignupPrefill | null;
    /** A word above the form, gone once the link is sent. */
    intro?: string;
    /** Both ways in, side by side; without, an address is enough. */
    tabs?: boolean;
  }>(),
  { next: null, mode: 'login', initial: null, intro: undefined, tabs: true },
);
const emit = defineEmits<{
  sent: [sent: boolean];
  mode: [mode: 'login' | 'signup'];
}>();
const mode = ref(props.mode);
watch(mode, (value) => emit('mode', value));
const contact = useContact();
const accept = computed(() =>
  around(t('moderation.signup.accept', { link: '\u0000' })),
);
const modes = computed(() => [
  { value: 'login' as const, label: t('auth.login.tabLogin') },
  { value: 'signup' as const, label: t('auth.login.tabSignup') },
]);
const firstName = ref(props.initial?.firstName ?? '');
const { t } = useT();
const errorMessage = useErrorMessage();
/** The request was refused because this client asked too much. */
const tooMany = computed(() => {
  const error = request.error.value as {
    statusCode?: number;
    data?: { statusCode?: number };
  } | null;
  return (error?.data?.statusCode ?? error?.statusCode) === 429;
});
const request = useRequestLinkMutation();

const email = ref(props.initial?.email ?? '');
const valid = computed(
  () =>
    z.email().safeParse(email.value.trim()).success &&
    (mode.value === 'login' ||
      z.string().trim().min(1).safeParse(firstName.value).success),
);
const sent = computed(() => request.isSuccess.value);
watch(sent, (value) => emit('sent', value));
/** « Lien envoyé à … », cut around the address set in bold. */
const sentTo = computed(() => {
  const [before = '', after = ''] = t('auth.login.sentTo', {
    email: '\u0000',
  }).split('\u0000');
  return { before, after };
});
// In the installed app, a code instead of a link (ticket 123): the link
// would open in the browser. In a browser, nothing changes.
const installed = useInstalledApp();
/** The words of the button, which say when it works. */
const submitLabel = computed(() => {
  if (request.isPending.value) return t('auth.login.sending');
  if (mode.value === 'signup') return t('auth.login.signupSubmit');
  if (installed.value) return t('auth.login.submitCode');
  return t('auth.login.submitMine');
});
const devLink = computed(() => request.data.value?.devLink);
const onSubmit = () => {
  if (valid.value) {
    request.mutate({
      email: email.value.trim(),
      next: props.next,
      ...(mode.value === 'signup' ? { firstName: firstName.value.trim() } : {}),
      ...(installed.value ? { code: true } : {}),
    });
  }
};
const onAgain = () => {
  request.reset();
  email.value = '';
};
</script>

<template>
  <AuthLoginCode
    v-if="sent && request.variables.value?.code"
    :email="request.variables.value.email"
    :next="next"
    @other="onAgain"
  />
  <div
    v-else-if="sent"
    class="flex flex-col items-center gap-3.5 text-center"
    role="status"
    data-testid="login-sent"
  >
    <UiEnvelopeSent />
    <div class="flex flex-col gap-1.5">
      <h2 class="font-display text-[22px] leading-[1.2] font-semibold">
        {{ t('auth.login.sentTitle') }}
      </h2>
      <p class="text-[15px] leading-[1.45] text-toned">
        {{ sentTo.before
        }}<strong class="text-highlighted">{{
          request.variables.value?.email
        }}</strong
        >{{ sentTo.after }}
      </p>
    </div>
    <ul
      class="flex self-stretch flex-col border-t border-divider text-left text-sm leading-[1.45] text-toned"
    >
      <li class="flex items-start gap-2.5 py-3">
        <UIcon name="i-lucide-mail" class="mt-px size-[18px] shrink-0" />
        {{ t('auth.login.spamHint') }}
      </li>
      <li class="flex items-start gap-2.5 border-t border-divider py-3">
        <UIcon name="i-lucide-smartphone" class="mt-px size-[18px] shrink-0" />
        {{ t('auth.login.sameDevice') }}
      </li>
    </ul>
    <UButton
      v-if="devLink"
      :to="devLink"
      external
      block
      variant="soft"
      :label="t('auth.login.devLink')"
    />
    <UButton
      block
      variant="outline"
      color="neutral"
      class="h-[46px] justify-center text-[15px] font-bold"
      :label="t('auth.login.again')"
      @click="onAgain"
    />
  </div>
  <form
    v-else
    class="flex flex-col gap-3.5"
    novalidate
    @submit.prevent="onSubmit"
  >
    <p v-if="intro" class="text-[15px] leading-[1.45]">{{ intro }}</p>
    <div
      v-if="tabs"
      class="grid grid-cols-2 gap-1 rounded-2xl bg-peach-100 p-1"
      role="tablist"
    >
      <button
        v-for="item in modes"
        :key="item.value"
        type="button"
        role="tab"
        :aria-selected="mode === item.value"
        class="h-10 rounded-[10px] px-3 text-[15px] transition-colors"
        :class="
          mode === item.value
            ? 'bg-default font-bold text-default shadow-sm'
            : 'font-semibold text-toned'
        "
        @click="mode = item.value"
      >
        {{ item.label }}
      </button>
    </div>
    <UFormField
      v-if="mode === 'signup'"
      :label="t('adminGroup.personForm.firstNameLabel')"
      :help="t('auth.login.firstNameWhoSees')"
      :ui="{
        label: 'text-[15px] font-semibold',
        help: 'text-[13px] text-toned',
      }"
    >
      <UInput
        v-model="firstName"
        autocomplete="given-name"
        size="xl"
        class="w-full"
        :ui="{ base: 'h-14' }"
      />
    </UFormField>
    <UFormField
      :label="t('auth.login.emailLabel')"
      :ui="{
        label: 'text-[15px] font-semibold',
        help: 'text-[13px] text-toned',
      }"
    >
      <UInput
        v-model="email"
        type="email"
        inputmode="email"
        autocomplete="email"
        autocapitalize="none"
        :placeholder="t('auth.login.emailPlaceholder')"
        size="xl"
        class="w-full"
        :ui="{ base: 'h-14' }"
      />
      <!-- One line (Connexion, ticket 125): the address is the one place
           the sentence on who sees it used to be. -->
      <template #help>{{ t('auth.login.emailHelp') }}</template>
    </UFormField>
    <!-- A client that asks too much (maquette TropDeDemandes): what
         happened, then what to do. -->
    <UAlert
      v-if="request.isError.value && tooMany"
      color="error"
      variant="subtle"
      :title="t('auth.login.tooMany')"
      :description="t('auth.login.tooManyHelp')"
      data-testid="login-too-many"
    />
    <UAlert
      v-else-if="request.isError.value"
      color="error"
      variant="subtle"
      :description="errorMessage(request.error.value)"
    />
    <UButton
      type="submit"
      block
      size="xl"
      class="h-14 justify-center font-bold"
      :icon="mode === 'signup' ? 'i-lucide-user-plus' : 'i-lucide-mail'"
      :disabled="!valid || request.isPending.value"
      :loading="request.isPending.value"
      :label="submitLabel"
    />
    <!-- CompteCreerRegles (ticket 132): one sentence with a link, not one
         more box; the page needs the contact address. -->
    <p
      v-if="mode === 'signup' && contact"
      class="text-center text-sm leading-[1.45] text-toned"
      data-testid="login-rules"
    >
      {{ accept[0]
      }}<NuxtLink to="/regles-d-usage" class="font-bold text-primary">{{
        t('moderation.signup.rules')
      }}</NuxtLink
      >{{ accept[1] }}
    </p>
  </form>
</template>
