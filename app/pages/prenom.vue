<script setup lang="ts">
import { z } from 'zod';
import { safeNext } from '#shared/utils/safeNext';
import { useFirstNameMutation } from '~/composables/queries/useAuth';
import { HOME, LOGIN } from '~/composables/queries/useSession';

// « Comment tu t'appelles ? » (ticket 180, V3Prenom): an address proved by
// a link or a code that has no account yet gives its first name here, and
// the account is born with it. Reached before any other page (the
// middleware sends every proved address here), without a way back; then
// the page asked for at the start opens (`?next=`). Without a proved
// address, there is nothing to name: the login page.
const route = useRoute();
const next = computed(() => safeNext(route.query.next));
const { loggedIn, session } = useUserSession();
const pending = computed(() => Boolean(session.value?.pending));
if (loggedIn.value) await navigateTo(next.value ?? HOME, { replace: true });
else if (!pending.value) await navigateTo(LOGIN, { replace: true });
const { t } = useT();
const errorMessage = useErrorMessage();
const save = useFirstNameMutation();
const firstName = ref('');
const valid = computed(
  () => z.string().trim().min(1).safeParse(firstName.value).success,
);
const onSubmit = () => {
  if (!valid.value) return;
  save.mutate(firstName.value.trim(), {
    onSuccess: () => navigateTo(next.value ?? HOME, { replace: true }),
  });
};
useHead({ title: () => `${t('auth.name.title')} — ${t('common.appName')}` });
</script>

<template>
  <AuthScreen>
    <UiPageTitle>{{ t('auth.name.title') }}</UiPageTitle>
    <form
      class="flex flex-col gap-4.5"
      novalidate
      data-testid="first-name-form"
      @submit.prevent="onSubmit"
    >
      <UFormField
        :label="t('auth.name.label')"
        :help="t('auth.name.help')"
        :ui="{
          label: 'text-[15px] font-semibold',
          help: 'text-[13px] text-toned',
        }"
      >
        <UInput
          v-model="firstName"
          autocomplete="given-name"
          autocapitalize="words"
          size="xl"
          class="w-full"
          :ui="{ base: 'h-14' }"
          data-testid="first-name"
        />
      </UFormField>
      <UAlert
        v-if="save.isError.value"
        color="error"
        variant="subtle"
        :title="errorMessage(save.error.value)"
      />
      <UButton
        type="submit"
        block
        size="xl"
        class="h-14 justify-center rounded-2xl font-bold"
        :loading="save.isPending.value"
        :disabled="!valid"
        :label="t('auth.name.submit')"
        data-testid="first-name-submit"
      />
    </form>
    <HomePublicNav class="mt-auto pt-6" />
  </AuthScreen>
</template>
