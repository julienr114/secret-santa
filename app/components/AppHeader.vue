<script setup lang="ts">
import { HOME } from '~/composables/queries/useSession';

// The top bar of every screen frame (AppScreen, ListsScreen): « Retour » on
// the left on screens below the home, the logo in the middle (a link to the
// home for someone logged in), the menu on the right; without an account,
// « Se connecter » (`signIn`) or the language in its place. A screen with a
// `bar` has « Annuler », its title and where it belongs instead. Stuck on
// top, over everything that scrolls under it: the one place where its
// height, border and z-index are set.
const props = defineProps<{
  /** Where « Retour » leads when the page was opened directly. */
  back?: string | null;
  /**
   * A screen of its own, like a form over the edition: « Annuler » on the
   * left, the title and where it belongs in the middle, instead of the
   * logo and the menu.
   */
  bar?: { title: string; context: string; cancel: string };
  /** « Se connecter » in place of the language, without an account. */
  signIn?: boolean;
}>();

const { t, setLocale } = useT();
const { loggedIn } = useUserSession();
const goBack = useGoBack();
const route = useRoute();
const NuxtLink = resolveComponent('NuxtLink');
</script>

<template>
  <header
    class="sticky top-0 z-40 border-b border-default bg-page/90 pt-[env(safe-area-inset-top)] backdrop-blur"
  >
    <!-- The bars span the window; only the content below sits in the
         phone-wide column. -->
    <UContainer
      v-if="bar"
      class="grid h-14 grid-cols-[1fr_auto_1fr] items-center"
    >
      <button
        type="button"
        class="-ml-2 h-11 justify-self-start px-2 text-[15px] font-semibold"
        @click="goBack(props.back ?? HOME)"
      >
        {{ bar.cancel }}
      </button>
      <div class="flex min-w-0 flex-col items-center gap-px text-center">
        <UiPageTitle size="bar" class="truncate">
          {{ bar.title }}
        </UiPageTitle>
        <p class="truncate text-xs leading-[1.2] font-semibold text-toned">
          {{ bar.context }}
        </p>
      </div>
      <div />
    </UContainer>
    <UContainer
      v-else
      class="grid h-14 items-center"
      :class="
        signIn && !loggedIn
          ? 'grid-cols-[2.75rem_1fr_auto]'
          : 'grid-cols-[1fr_auto_1fr]'
      "
    >
      <div>
        <UButton
          v-if="back"
          variant="ghost"
          color="neutral"
          icon="i-lucide-chevron-left"
          class="-ml-2"
          :aria-label="t('common.actions.back')"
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
      <AppMenu v-if="loggedIn" class="-mr-2 justify-self-end" />
      <UiSignInLink v-else-if="signIn" :next="route.fullPath" />
      <LanguageSwitch
        v-else
        class="-mr-2 justify-self-end"
        @change="setLocale"
      />
    </UContainer>
  </header>
</template>
