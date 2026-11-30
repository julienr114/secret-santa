import {
  isLocale,
  santaKey,
  translateKey,
  type Locale,
  type MessageKey,
  type Params,
} from '#shared/i18n';

// The language of the interface (plan v7, ticket 189): it is in the
// address, French at the root and `/en/…`, `/de/…` for the others, and the
// module `@nuxtjs/i18n` reads it from there. The visitor's choice is kept
// in the cookie `locale`, and the browser's language is read once, at the
// root, when nothing was chosen. On a personal page, an old link without
// prefix goes to the address of the participant's language (usePersonal).
// Texts live in shared/i18n.

export const useLocale = () => {
  const i18n = useNuxtApp().$i18n;
  const locale = computed<Locale>(() =>
    isLocale(i18n.locale.value) ? i18n.locale.value : 'fr',
  );
  /**
   * Changes the language: goes to the same page in the other language and
   * remembers the choice on this device.
   */
  const setLocale = (next: Locale) => {
    void i18n.setLocale(next);
  };
  return { locale, setLocale };
};

/**
 * `t` for keys known at compile time (checked against the dictionaries),
 * `tk` for keys built at run time (`common.status.${status}`).
 * @param options - `christmas`, on a screen of one party: outside a
 * Christmas party, a text that says « Père Noël » reads its variant
 * (docs/spec/v3/vocabulaire.md).
 * @returns The two, the language and a way to change it.
 */
export const useT = (
  options: { christmas?: MaybeRefOrGetter<boolean> } = {},
) => {
  const { locale, setLocale } = useLocale();
  const keyOf = (key: string) =>
    options.christmas === undefined
      ? key
      : santaKey(key, toValue(options.christmas));
  const t = (key: MessageKey, params?: Params): string =>
    translateKey(locale.value, keyOf(key), params);
  const tk = (key: string, params?: Params): string =>
    translateKey(locale.value, keyOf(key), params);
  return { t, tk, locale, setLocale };
};
