<script setup lang="ts">
// « Mentions légales » (ticket 131): who publishes, who hosts. Public, and
// like « Tes données, en clair » only with the contact address of the
// configuration (404 without it). No mockup: the words are a draft for
// Julien to read.
const { t } = useT();
const contact = useContact(true);
useHead({ title: () => `${t('data.legal.title')} — ${t('common.appName')}` });
const publisher = computed(() =>
  around(t('data.legal.publisherText', { link: '\u0000' })),
);
const SECTIONS = [
  { key: 'host', icon: 'cloud' },
  { key: 'emails', icon: 'mail' },
  { key: 'data', icon: 'shield-check' },
] as const;
</script>

<template>
  <AuthScreen>
    <div class="flex flex-col gap-9">
      <UiPageTitle>{{ t('data.legal.title') }}</UiPageTitle>
      <section class="flex flex-col gap-3">
        <UiSectionTitle icon="i-lucide-user">{{
          t('data.legal.publisher')
        }}</UiSectionTitle>
        <p class="text-[15px] leading-[1.5]">
          {{ publisher[0]
          }}<a :href="`mailto:${contact}`" class="font-bold text-primary">{{
            contact
          }}</a
          >{{ publisher[1] }}
        </p>
      </section>
      <section
        v-for="{ key, icon } in SECTIONS"
        :key="key"
        class="flex flex-col gap-3"
      >
        <UiSectionTitle :icon="`i-lucide-${icon}`">{{
          t(`data.legal.${key}`)
        }}</UiSectionTitle>
        <p class="text-[15px] leading-[1.5]">
          {{ t(`data.legal.${key}Text`) }}
        </p>
      </section>
      <NuxtLink to="/confidentialite" class="font-bold text-primary">{{
        t('data.privacy.title')
      }}</NuxtLink>
    </div>
  </AuthScreen>
</template>
