<script setup lang="ts">
import type { SignupPrefill } from '~/composables/useSignupPrefill';
// The login (ticket 125, maquettes Connexion and ConnexionCreer): a way
// back to the presentation page, the tree and the name, then the two ways
// in laid straight on the page, no card: the tabs, the address and the
// button. The public pages are at the foot. Once the link is sent, only
// the tree and the name stay above it.
const props = defineProps<{
  next?: string | null;
  mode?: 'login' | 'signup';
  initial?: SignupPrefill | null;
}>();
const { t } = useT();
const sent = ref(false);
const signup = ref(props.mode === 'signup');
</script>

<template>
  <AuthScreen back="/">
    <div class="flex flex-col items-center gap-2.5 pt-1.5 text-center">
      <UiIllusTree :label="t('common.appName')" />
      <h1
        class="font-display leading-[1.05] font-bold text-primary"
        :class="signup ? 'text-[26px]' : 'text-[34px]'"
      >
        {{ t('common.appName') }}
      </h1>
    </div>
    <section class="flex flex-col pt-2">
      <AuthEmailLogin
        :next="next"
        :mode="mode"
        :initial="initial"
        @sent="(value) => (sent = value)"
        @mode="(value) => (signup = value === 'signup')"
      />
    </section>
    <HomePublicNav class="mt-auto pt-6" />
  </AuthScreen>
</template>
