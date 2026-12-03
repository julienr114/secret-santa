<script setup lang="ts">
import { LOCALES, type Locale } from '#shared/i18n';

// The three languages, as words at the foot of the presentation page
// (ticket 125, Landing): the current one in bold, the others to touch.
const emit = defineEmits<{ change: [locale: Locale] }>();
const { t, tk, locale, setLocale } = useT();
/**
 * Changes the language of the page.
 * @param code - The language.
 * @returns Nothing.
 */
const choose = (code: Locale) => {
  setLocale(code);
  emit('change', code);
};
</script>

<template>
  <div
    class="flex justify-center gap-4 text-sm text-toned"
    role="group"
    :aria-label="t('landing.footer.languages')"
    data-testid="landing-languages"
  >
    <template v-for="code in LOCALES" :key="code">
      <span
        v-if="code === locale"
        class="flex min-h-11 items-center font-bold text-default"
        aria-current="true"
        >{{ tk(`common.language.${code}`) }}</span
      >
      <button
        v-else
        type="button"
        class="flex min-h-11 items-center"
        :lang="code"
        @click="choose(code)"
      >
        {{ tk(`common.language.${code}`) }}
      </button>
    </template>
  </div>
</template>
