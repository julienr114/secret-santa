<script setup lang="ts">
// « Tes données, en clair » (ticket 131, Confidentialite, README 22.26):
// public, in plain words, linked from « Mes données ». It needs the contact
// address of the configuration: without it, 404 (Julien, 25 November 2026:
// no page without the address). Its texts are to be read by Julien.
const { t } = useT();
const contact = useContact(true);
useHead({ title: () => `${t('data.privacy.title')} — ${t('common.appName')}` });
const ROWS = ['name', 'email', 'draw', 'list', 'ticks', 'journal'] as const;
const rights = computed(() =>
  around(t('data.privacy.rightsText', { link: '\u0000' })),
);
const cnil = computed(() => around(t('data.privacy.cnil', { link: '\u0000' })));
</script>

<template>
  <AuthScreen>
    <div class="flex flex-col gap-9">
      <div class="flex flex-col gap-3">
        <UiPageTitle>{{ t('data.privacy.title') }}</UiPageTitle>
        <p class="text-base leading-[1.5]">{{ t('data.privacy.intro') }}</p>
      </div>
      <section class="flex flex-col gap-4" data-testid="privacy-knows">
        <UiSectionTitle icon="i-lucide-eye">{{
          t('data.privacy.knows')
        }}</UiSectionTitle>
        <ul class="flex flex-col gap-5">
          <li v-for="row in ROWS" :key="row" class="flex flex-col gap-1">
            <span class="font-bold">{{
              t(`data.privacy.rows.${row}.title`)
            }}</span>
            <span class="text-[15px] leading-[1.5] text-toned">{{
              t(`data.privacy.rows.${row}.text`)
            }}</span>
          </li>
        </ul>
        <p class="text-[15px] leading-[1.45]">{{ t('data.privacy.never') }}</p>
      </section>
      <section class="flex flex-col gap-3">
        <UiSectionTitle icon="i-lucide-server">{{
          t('data.privacy.plainly')
        }}</UiSectionTitle>
        <p class="text-[15px] leading-[1.5]">{{ t('data.privacy.key') }}</p>
      </section>
      <section class="flex flex-col gap-3">
        <UiSectionTitle icon="i-lucide-user-plus">{{
          t('data.privacy.added')
        }}</UiSectionTitle>
        <p class="text-[15px] leading-[1.5]">
          {{ t('data.privacy.addedText') }}
        </p>
      </section>
      <section class="flex flex-col gap-3">
        <UiSectionTitle icon="i-lucide-baby">{{
          t('data.privacy.children')
        }}</UiSectionTitle>
        <p class="text-[15px] leading-[1.5]">
          {{ t('data.privacy.childrenText') }}
        </p>
      </section>
      <section class="flex flex-col gap-3">
        <UiSectionTitle icon="i-lucide-cloud">{{
          t('data.privacy.where')
        }}</UiSectionTitle>
        <p class="text-[15px] leading-[1.5]">
          {{ t('data.privacy.whereText') }}
        </p>
        <p class="text-[15px] leading-[1.5]">
          {{ t('data.privacy.whereNotify') }}
        </p>
        <p class="text-[15px] leading-[1.5]">
          {{ t('data.privacy.whereAssistant') }}
        </p>
      </section>
      <section class="flex flex-col gap-3">
        <UiSectionTitle icon="i-lucide-clock">{{
          t('data.privacy.howLong')
        }}</UiSectionTitle>
        <p class="text-[15px] leading-[1.5]">
          {{ t('data.privacy.howLongText') }}
        </p>
      </section>
      <section class="flex flex-col gap-3">
        <UiSectionTitle icon="i-lucide-shield-check">{{
          t('data.privacy.rights')
        }}</UiSectionTitle>
        <p class="text-[15px] leading-[1.5]">
          {{ rights[0]
          }}<a :href="`mailto:${contact}`" class="font-bold text-primary">{{
            t('data.privacy.rightsLink')
          }}</a
          >{{ rights[1] }}
        </p>
        <p class="text-[15px] leading-[1.5]">
          {{ cnil[0]
          }}<a
            href="https://www.cnil.fr"
            rel="noopener noreferrer"
            class="font-bold text-primary"
            >{{ t('data.cnilLink') }}</a
          >{{ cnil[1] }}
        </p>
      </section>
      <section class="flex flex-col gap-3">
        <UiSectionTitle icon="i-lucide-scale">{{
          t('data.privacy.basis')
        }}</UiSectionTitle>
        <p class="text-[15px] leading-[1.5]">
          {{ t('data.privacy.basisText') }}
        </p>
        <NuxtLink to="/compte/donnees" class="font-bold text-primary">{{
          t('data.privacy.open')
        }}</NuxtLink>
        <NuxtLink to="/mentions-legales" class="text-sm text-toned underline">{{
          t('data.privacy.legal')
        }}</NuxtLink>
      </section>
    </div>
  </AuthScreen>
</template>
