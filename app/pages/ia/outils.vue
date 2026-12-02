<script setup lang="ts">
import {
  PERMISSION_ORDER,
  TOOL_DOC,
  toolsOf,
} from '#server/utils/assistantDoc';

// « Les outils de ton IA » (ticket 183, BrancherIAOutils): public, rendered
// on the server. The source is `docs/spec/v3/ia-la-doc.md`; the list of the
// tools is the one the server builds `tools/list` from (`TOOL_DOC`), so the
// page and the server cannot drift apart. The technical names do not
// translate; what each does and its example do.
const { t, tk } = useT();
const contact = useContact();
const address = computed(
  () => `${String(useRuntimeConfig().public.baseUrl ?? '')}/mcp`,
);
usePublicSeo({
  path: '/ia/outils',
  title: () => `${t('ia.outils.title')} — ${t('common.appName')}`,
  description: () =>
    t('ia.outils.description', { count: Object.keys(TOOL_DOC).length }),
});
const question = computed(() => around(t('ia.question', { link: '\u0000' })));
const WORDS = ['list', 'line', 'claim', 'occasion'] as const;
const REFUSALS = [
  ['not_found', 'notFound'],
  ['not_allowed', 'notAllowed'],
  ['refused', 'refused'],
  ['limit', 'limit'],
  ['paused', 'paused'],
] as const;
const LIMITS = ['limitText', 'limitDay', 'limitClaim', 'limitNever'] as const;
/** What a tool asks, « listId, personId, text, stars… »: the needed ones first. */
const asked = (name: keyof typeof TOOL_DOC) => {
  const { required, optional } = TOOL_DOC[name].asks;
  const all = [...required, ...optional];
  return all.length > 0 ? all.join(', ') : '';
};
</script>

<template>
  <AuthScreen>
    <div class="flex flex-col gap-9">
      <div class="flex flex-col gap-3">
        <p
          class="px-1 font-sans text-xs font-bold tracking-[0.04em] text-toned uppercase"
          data-testid="ia-eyebrow"
        >
          {{ t('ia.outils.eyebrow') }}
        </p>
        <UiPageTitle>{{ t('ia.outils.title') }}</UiPageTitle>
        <p class="text-base leading-[1.5]">{{ t('ia.outils.intro') }}</p>
        <p class="text-base leading-[1.5]">{{ t('ia.outils.intro2') }}</p>
        <!-- What `/ia` no longer says (ticket 188): where, how, and the way
             in. -->
        <dl
          class="flex flex-col gap-1.5 text-[15px] leading-[1.45]"
          data-testid="ia-context"
        >
          <div class="flex flex-col">
            <dt class="text-toned">{{ t('ia.outils.address') }}</dt>
            <dd class="font-mono text-[13px] break-all">{{ address }}</dd>
          </div>
          <div class="flex flex-col">
            <dt class="text-toned">{{ t('ia.outils.protocol') }}</dt>
            <dd>{{ t('ia.outils.protocolValue') }}</dd>
          </div>
          <div class="flex flex-col">
            <dt class="text-toned">{{ t('ia.outils.connection') }}</dt>
            <dd>{{ t('ia.outils.connectionValue') }}</dd>
          </div>
        </dl>
      </div>
      <section class="flex flex-col gap-3" data-testid="ia-words">
        <UiSectionTitle icon="i-lucide-book-open">{{
          t('ia.outils.words')
        }}</UiSectionTitle>
        <ul class="flex flex-col gap-4">
          <li v-for="word in WORDS" :key="word" class="flex flex-col gap-0.5">
            <span class="font-bold">{{ t(`ia.outils.${word}`) }}</span>
            <span class="text-[15px] leading-[1.45] text-toned">{{
              t(`ia.outils.${word}Text`)
            }}</span>
          </li>
        </ul>
      </section>
      <section
        v-for="permission in PERMISSION_ORDER"
        :key="permission"
        class="flex flex-col gap-3"
        :data-testid="`ia-tools-${permission}`"
      >
        <UiSectionTitle icon="i-lucide-wrench">{{
          t(`assistant.perms.${permission}`)
        }}</UiSectionTitle>
        <ul class="flex flex-col gap-5">
          <li
            v-for="name in toolsOf(permission)"
            :key="name"
            class="flex flex-col gap-1"
            data-testid="ia-tool"
          >
            <code class="w-fit font-mono text-[15px] font-bold">{{
              name
            }}</code>
            <span class="text-[15px] leading-[1.45]">{{
              tk(`ia.tool.${name}.does`)
            }}</span>
            <span
              v-if="asked(name)"
              class="text-[14px] leading-[1.4] text-toned"
              >{{ t('ia.outils.asks')
              }}<code class="font-mono">{{ asked(name) }}</code></span
            >
            <span class="text-[15px] leading-[1.45] text-toned italic">{{
              tk(`ia.tool.${name}.example`)
            }}</span>
          </li>
        </ul>
      </section>
      <p class="text-[15px] leading-[1.5]">{{ t('ia.outils.prepares') }}</p>
      <section class="flex flex-col gap-3" data-testid="ia-limits">
        <UiSectionTitle icon="i-lucide-gauge">{{
          t('ia.outils.limits')
        }}</UiSectionTitle>
        <ul class="flex flex-col gap-2 text-[15px] leading-[1.5]">
          <li v-for="limit in LIMITS" :key="limit">
            {{ t(`ia.outils.${limit}`) }}
          </li>
        </ul>
      </section>
      <section class="flex flex-col gap-3" data-testid="ia-refusals">
        <UiSectionTitle icon="i-lucide-octagon-x">{{
          t('ia.outils.refusals')
        }}</UiSectionTitle>
        <ul class="flex flex-col gap-3">
          <li
            v-for="[code, key] in REFUSALS"
            :key="code"
            class="flex flex-col gap-0.5"
          >
            <code class="w-fit font-mono text-[15px] font-bold">{{
              code
            }}</code>
            <span class="text-[15px] leading-[1.45] text-toned">{{
              t(`ia.outils.${key}`)
            }}</span>
          </li>
        </ul>
      </section>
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
