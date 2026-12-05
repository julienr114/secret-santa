<script setup lang="ts">
// The frame of the screens one reaches before being in: an invitation
// link, a login link. A light top bar (the name of the app in the middle,
// the language on the right, or the menu for someone logged in), then the
// content in one column.
defineProps<{
  /** Where « Retour » leads, at the left of the bar: the login goes back to the presentation page. */
  back?: string;
}>();
const { t, setLocale } = useT();
const { loggedIn } = useUserSession();
useHead({ title: () => t('common.appName') });
</script>

<template>
  <div
    class="flex min-h-dvh flex-col pb-[calc(var(--tab-bar)+env(safe-area-inset-bottom))]"
  >
    <header
      class="grid h-14 shrink-0 grid-cols-[1fr_auto_1fr] items-center px-3 pt-[env(safe-area-inset-top)]"
    >
      <div>
        <NuxtLink
          v-if="back"
          :to="back"
          class="-ml-1 flex size-11 items-center justify-center"
          :aria-label="t('common.actions.back')"
          data-testid="auth-back"
        >
          <UIcon name="i-lucide-chevron-left" class="size-6" />
        </NuxtLink>
      </div>
      <NuxtLink
        to="/"
        class="flex min-h-11 items-center font-display text-lg font-bold text-primary"
        data-testid="auth-home"
      >
        <UiLogoMark class="mr-1.5" />{{ t('common.appName') }}
      </NuxtLink>
      <AppMenu v-if="loggedIn" class="justify-self-end" />
      <LanguageSwitch v-else class="justify-self-end" @change="setLocale" />
    </header>
    <UContainer
      as="main"
      class="flex w-full max-w-md grow flex-col gap-5 pt-4 pb-6"
    >
      <slot />
    </UContainer>
  </div>
</template>
