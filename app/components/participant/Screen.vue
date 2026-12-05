<script setup lang="ts">
import type { Locale } from '#shared/i18n';
import { useSaveLanguageMutation } from '~/composables/queries/usePersonal';
import { HOME } from '~/composables/queries/useSession';
import type { SkeletonPart } from '~/components/ui/Skeleton.vue';

// One participant screen: a light top bar (back on the left, the name of
// the app in the middle, the language on the right, or the menu for
// someone logged in: README 22.21), then the content, or the loading and
// refused-link states. For someone logged in, the name of the app
// leads back to their home. The title stays neutral: messaging apps preview
// these links (README 11).
const props = defineProps<{
  token: string;
  back?: string;
  pending: boolean;
  error: unknown;
  /** The shape of the screen while it loads. */
  skeleton?: SkeletonPart[];
  /**
   * « Se connecter » in place of the language, without an account (ticket
   * 215, V3SantaSansCompte): the page of my Secret Santa by my link.
   */
  signIn?: boolean;
  /** The page of my Secret Santa: 28 px between its groups (ticket 212). */
  airy?: boolean;
}>();
const route = useRoute();
const { t, setLocale } = useT();
const { loggedIn } = useUserSession();
const goBack = useGoBack();
const errorMessage = useErrorMessage();
// A string in <component :is> does not resolve global components.
const NuxtLink = resolveComponent('NuxtLink');
useHead({ title: () => t('common.appName') });

// With a valid link the choice is saved as the participant's preference
// (page, messages and emails); on a refused link it only changes the
// language of this screen.
const saveLanguage = useSaveLanguageMutation(() => props.token);
const onSaveLanguage = (locale: Locale) => {
  if (!props.error) saveLanguage.mutate(locale);
};
const onLanguage = (locale: Locale) => {
  setLocale(locale);
  onSaveLanguage(locale);
};
</script>

<template>
  <!-- At least the window's height, so a sticky footer rests at the
       bottom of a short screen. -->
  <div
    class="flex min-h-[100dvh] flex-col pb-[calc(2rem+var(--tab-bar)+env(safe-area-inset-bottom))]"
  >
    <header class="pt-[env(safe-area-inset-top)]">
      <UContainer
        class="grid h-14 items-center"
        :class="
          signIn && !loggedIn
            ? 'grid-cols-[0_1fr_auto]'
            : 'grid-cols-[1fr_auto_1fr]'
        "
      >
        <div>
          <UButton
            v-if="back && !error"
            variant="ghost"
            color="neutral"
            icon="i-lucide-chevron-left"
            :aria-label="t('common.actions.back')"
            class="-ml-2"
            @click="goBack(back)"
          />
        </div>
        <component
          :is="loggedIn ? NuxtLink : 'span'"
          :to="loggedIn ? HOME : undefined"
          class="truncate font-display text-lg font-bold text-primary"
          :class="signIn && !loggedIn ? 'justify-self-start' : ''"
          ><UiLogoMark class="mr-1.5" />{{ t('common.appName') }}</component
        >
        <AppMenu
          v-if="loggedIn"
          class="-mr-2 justify-self-end"
          @language="onSaveLanguage"
        />
        <div v-else class="flex items-center justify-self-end">
          <UiSignInLink v-if="signIn" :next="route.fullPath" />
          <!-- Without an account the language is at the foot of the page
               (Q-097, as the presentation page). -->
          <LanguageSwitch v-if="!signIn" class="-mr-2" @change="onLanguage" />
        </div>
      </UContainer>
    </header>
    <UContainer
      as="main"
      class="flex w-full max-w-md grow flex-col pb-5"
      :class="airy ? 'gap-7 pt-2' : 'gap-6 pt-4'"
    >
      <div
        v-if="error"
        class="flex flex-col items-center gap-3 py-12 text-center"
      >
        <UiEnvelopeLocked />
        <h1 class="font-display text-2xl font-bold">
          {{ t('participant.invalid.title') }}
        </h1>
        <p class="text-muted" role="alert">{{ errorMessage(error) }}</p>
      </div>
      <UiSkeleton
        v-else-if="pending"
        :parts="skeleton ?? ['title', 'card']"
        :rows="2"
        :label="t('common.loading')"
      />
      <slot v-else />
    </UContainer>
    <UContainer v-if="signIn && !loggedIn" as="footer" class="max-w-md pb-2">
      <HomeLanguages @change="onSaveLanguage" />
    </UContainer>
  </div>
</template>
