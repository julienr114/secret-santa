<script setup lang="ts">
import { PERMISSION_ORDER } from '#server/utils/assistantDoc';
import { copyText } from '~/utils/copyText';

// « Brancher ton IA » (ticket 183, BrancherIA): public, rendered on the
// server, asks nothing. The address to give to an AI, what it may do and
// never do, and the way to the detail of the tools. The two links that
// need the contact address (« Tes données, en clair » and the question)
// only show with it, as their pages answer 404 without it.
const { t } = useT();
const toast = useMessages();
const contact = useContact();
const address = computed(
  () => `${String(useRuntimeConfig().public.baseUrl ?? '')}/mcp`,
);
usePublicSeo({
  path: '/ia',
  title: () => `${t('ia.title')} — ${t('common.appName')}`,
  description: () => t('ia.description'),
});
const question = computed(() => around(t('ia.question', { link: '\u0000' })));
const NEVER = ['draw', 'email', 'send', 'delete'] as const;
const ICON_OF = {
  read: 'i-lucide-eye',
  write: 'i-lucide-pencil',
  claim: 'i-lucide-hand-heart',
  organize: 'i-lucide-calendar-plus',
} as const;
const onCopy = async () => {
  if (await copyText(address.value)) toast.done(t('ia.copied'));
};
</script>

<template>
  <AuthScreen>
    <div class="flex flex-col gap-9">
      <div class="flex flex-col gap-3">
        <UiPageTitle>{{ t('ia.title') }}</UiPageTitle>
        <p class="text-base leading-[1.5]">{{ t('ia.intro') }}</p>
      </div>
      <section class="flex flex-col gap-3" data-testid="ia-address">
        <UiSectionTitle icon="i-lucide-link">{{
          t('ia.address')
        }}</UiSectionTitle>
        <div
          class="flex items-center gap-2 rounded-xl bg-default px-3 ring-1 ring-default"
        >
          <code
            class="min-w-0 grow break-all py-3 font-mono text-sm"
            data-testid="ia-url"
            >{{ address }}</code
          >
          <UButton
            variant="ghost"
            color="neutral"
            icon="i-lucide-copy"
            class="size-11 shrink-0 justify-center"
            :aria-label="t('ia.copy')"
            data-testid="ia-copy"
            @click="onCopy"
          />
        </div>
        <dl class="flex flex-col gap-1 text-[15px] leading-[1.45]">
          <div class="flex gap-2">
            <dt class="text-toned">{{ t('ia.protocol') }}</dt>
            <dd class="font-semibold">{{ t('ia.protocolValue') }}</dd>
          </div>
          <div class="flex gap-2">
            <dt class="text-toned">{{ t('ia.connection') }}</dt>
            <dd class="font-semibold">{{ t('ia.connectionValue') }}</dd>
          </div>
        </dl>
      </section>
      <section class="flex flex-col gap-3" data-testid="ia-can">
        <UiSectionTitle icon="i-lucide-sparkles">{{
          t('ia.can')
        }}</UiSectionTitle>
        <p class="text-[15px] leading-[1.5] text-toned">
          {{ t('ia.canHint') }}
        </p>
        <ul class="flex flex-col gap-4">
          <li
            v-for="permission in PERMISSION_ORDER"
            :key="permission"
            class="flex items-start gap-3"
          >
            <UIcon
              :name="ICON_OF[permission]"
              class="mt-0.5 size-5 shrink-0 text-toned"
              aria-hidden="true"
            />
            <span class="flex flex-col gap-0.5">
              <span class="font-bold">{{
                t(`assistant.perms.${permission}`)
              }}</span>
              <span class="text-[15px] leading-[1.45] text-toned">{{
                t(`assistant.permHint.${permission}`)
              }}</span>
            </span>
          </li>
        </ul>
      </section>
      <section class="flex flex-col gap-3" data-testid="ia-never">
        <UiSectionTitle icon="i-lucide-ban">{{
          t('ia.never.title')
        }}</UiSectionTitle>
        <ul class="flex flex-col gap-4">
          <li v-for="one in NEVER" :key="one" class="flex flex-col gap-0.5">
            <span class="font-bold">{{ t(`ia.never.${one}`) }}</span>
            <span class="text-[15px] leading-[1.45] text-toned">{{
              t(`ia.never.${one}Text`)
            }}</span>
          </li>
        </ul>
      </section>
      <section class="flex flex-col gap-3">
        <UiSectionTitle icon="i-lucide-shield-check">{{
          t('ia.data')
        }}</UiSectionTitle>
        <p class="text-[15px] leading-[1.5]">{{ t('ia.dataText') }}</p>
        <NuxtLink
          v-if="contact"
          to="/confidentialite"
          class="flex min-h-11 items-center gap-1 font-bold text-primary"
          data-testid="ia-privacy"
        >
          {{ t('data.privacy.title') }}
          <UIcon
            name="i-lucide-chevron-right"
            class="size-4"
            aria-hidden="true"
          />
        </NuxtLink>
      </section>
      <NuxtLink
        to="/ia/outils"
        class="flex min-h-11 items-center gap-1 font-bold text-primary"
        data-testid="ia-tools-link"
      >
        {{ t('ia.tools') }}
        <UIcon
          name="i-lucide-chevron-right"
          class="size-4"
          aria-hidden="true"
        />
      </NuxtLink>
      <p
        v-if="contact"
        class="text-[15px] leading-[1.45] text-toned"
        data-testid="ia-contact"
      >
        {{ question[0]
        }}<a :href="`mailto:${contact}`" class="font-bold text-primary">{{
          contact
        }}</a
        >{{ question[1] }}
      </p>
      <HomePublicNav />
    </div>
  </AuthScreen>
</template>
