<script setup lang="ts">
// « Les règles d'usage » (ticket 132, Regles), public, short, in plain
// words, linked from « Signaler », from the account creation and from the
// emails of moderation. It needs the contact address of the configuration:
// without it, 404 (Julien, 25 November 2026: no page without the address).
// Its texts are to be read by Julien: this is not legal advice.
const { t } = useT();
const contact = useContact(true);
useHead({
  title: () => `${t('moderation.usage.title')} — ${t('common.appName')}`,
});
const NOT = [
  'illegal',
  'harassment',
  'others',
  'advertising',
  'sensitive',
] as const;
const write = computed(() =>
  around(t('moderation.usage.writeText', { address: '\u0000' })),
);
</script>

<template>
  <AuthScreen>
    <div class="flex flex-col gap-9">
      <div class="flex flex-col gap-3">
        <UiPageTitle>{{ t('moderation.usage.title') }}</UiPageTitle>
        <p class="text-base leading-[1.5]">{{ t('moderation.usage.intro') }}</p>
      </div>
      <section class="flex flex-col gap-3" data-testid="usage-not">
        <UiSectionTitle icon="i-lucide-ban">{{
          t('moderation.usage.not')
        }}</UiSectionTitle>
        <ul class="flex flex-col gap-5">
          <li v-for="rule in NOT" :key="rule" class="flex flex-col gap-1">
            <span class="font-bold">{{
              t(`moderation.rules.${rule}.title`)
            }}</span>
            <span class="text-[15px] leading-[1.5] text-toned">{{
              t(`moderation.rules.${rule}.text`)
            }}</span>
          </li>
        </ul>
      </section>
      <section class="flex flex-col gap-3">
        <UiSectionTitle icon="i-lucide-mail">{{
          t('moderation.usage.emails')
        }}</UiSectionTitle>
        <p class="text-[15px] leading-[1.5]">
          {{ t('moderation.usage.emailsText') }}
        </p>
      </section>
      <section class="flex flex-col gap-3">
        <UiSectionTitle icon="i-lucide-flag">{{
          t('moderation.usage.wrong')
        }}</UiSectionTitle>
        <p class="text-[15px] leading-[1.5]">
          {{ t('moderation.usage.wrongText') }}
        </p>
        <p class="text-[15px] leading-[1.5]">
          {{ t('moderation.usage.wrongNobody') }}
        </p>
      </section>
      <section class="flex flex-col gap-3" data-testid="usage-age">
        <UiSectionTitle icon="i-lucide-user-check">{{
          t('moderation.usage.age')
        }}</UiSectionTitle>
        <p class="text-[15px] leading-[1.5]">
          {{ t('moderation.usage.ageText') }}
        </p>
      </section>
      <section class="flex flex-col gap-3">
        <UiSectionTitle icon="i-lucide-handshake">{{
          t('moderation.usage.owe')
        }}</UiSectionTitle>
        <p class="text-[15px] leading-[1.5]">
          {{ t('moderation.usage.oweText') }}
        </p>
      </section>
      <section class="flex flex-col gap-3">
        <UiSectionTitle icon="i-lucide-message-circle">{{
          t('moderation.usage.write')
        }}</UiSectionTitle>
        <p class="text-[15px] leading-[1.5]">
          {{ write[0]
          }}<a :href="`mailto:${contact}`" class="font-bold text-primary">{{
            contact
          }}</a
          >{{ write[1] }}
        </p>
      </section>
      <p class="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        <NuxtLink to="/confidentialite" class="text-toned underline">{{
          t('moderation.usage.data')
        }}</NuxtLink>
        <NuxtLink to="/mentions-legales" class="text-toned underline">{{
          t('moderation.usage.legal')
        }}</NuxtLink>
      </p>
      <p class="text-[13px] text-muted">{{ t('moderation.usage.updated') }}</p>
    </div>
  </AuthScreen>
</template>
