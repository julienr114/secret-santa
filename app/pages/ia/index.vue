<script setup lang="ts">
import { useAssistantsQuery } from '~/composables/queries/useAssistants';
import { formatDay } from '~/utils/labels';
import { copyText } from '~/utils/copyText';
import {
  joinPermissions,
  permissionKeysOf,
} from '#shared/utils/assistantPerms';

// « Brancher ton IA » (tickets 183 and 188, BrancherIA, BrancherIAConnecte):
// public, rendered on the server. Two versions of one page: without an
// account (what search engines read), « Il te faut un compte » and the two
// ways in; logged in, the AIs already plugged in and the way to « Mes IA ».
// The rest is the same: the address to copy, examples of requests, the
// questions asked most, and the way to the technical documentation. The two
// links that need the contact address only show with it, as their pages
// answer 404 without it.
const { t, locale } = useT();
const toast = useMessages();
const contact = useContact();
const { loggedIn } = useUserSession();
const query = useAssistantsQuery(loggedIn);
const address = computed(
  () => `${String(useRuntimeConfig().public.baseUrl ?? '')}/mcp`,
);
usePublicSeo({
  path: '/ia',
  title: () => `${t('ia.title')} — ${t('common.appName')}`,
  description: () => t('ia.description'),
});
const question = computed(() => around(t('ia.question', { link: '\u0000' })));
const pluggedLine = (assistant: {
  canWrite: boolean;
  canClaim: boolean;
  canOrganize: boolean;
  createdAt: string;
}) =>
  t('ia.plugged.line', {
    perms: joinPermissions(
      permissionKeysOf(assistant).map((key) => t(`assistant.perms.${key}`)),
      locale.value,
    ),
    date: formatDay(assistant.createdAt, locale.value),
  });
const EXAMPLES = [
  { key: 'lists', bubbles: ['l1', 'l2'] },
  { key: 'gifts', bubbles: ['g1', 'g2'] },
  { key: 'santa', bubbles: ['s1'] },
] as const;
const FAQ = [0, 1, 2, 3, 4, 5, 6] as const;
const onCopy = async () => {
  if (await copyText(address.value)) toast.done(t('ia.copied'));
};
const CARD =
  'flex flex-col gap-3 rounded-[28px] bg-default p-[18px] shadow-card';
</script>

<template>
  <AuthScreen>
    <div class="flex flex-col gap-5">
      <div class="flex flex-col gap-2">
        <UiPageTitle>{{ t('ia.title') }}</UiPageTitle>
        <p class="text-[15px] leading-[1.5]">{{ t('ia.intro') }}</p>
      </div>

      <section :class="CARD" data-testid="ia-address">
        <h2 class="font-display text-xl leading-[1.2] font-semibold">
          {{ t('ia.address') }}
        </h2>
        <div
          class="flex h-13 items-center gap-2 rounded-2xl border border-default bg-muted pr-1.5 pl-3.5"
        >
          <code
            class="min-w-0 grow truncate font-mono text-[13px]"
            data-testid="ia-url"
            >{{ address }}</code
          >
          <UButton
            icon="i-lucide-copy"
            class="size-11 shrink-0 justify-center rounded-2xl"
            :aria-label="t('ia.copy')"
            data-testid="ia-copy"
            @click="onCopy"
          />
        </div>
        <p class="text-sm leading-[1.4] text-toned">{{ t('ia.connector') }}</p>
      </section>

      <section
        v-if="loggedIn"
        :class="CARD"
        data-testid="ia-plugged"
        :aria-busy="query.isPending.value"
      >
        <h2 class="font-display text-xl leading-[1.2] font-semibold">
          {{ t('ia.plugged.title') }}
        </h2>
        <template v-if="query.data.value">
          <ul
            v-if="query.data.value.assistants.length > 0"
            class="flex flex-col gap-2"
          >
            <li
              v-for="assistant in query.data.value.assistants"
              :key="assistant.id"
              class="flex flex-col gap-0.5 py-1"
              data-testid="ia-plugged-one"
            >
              <span class="text-[15px] font-bold">{{
                assistant.name || t('assistant.authorize.defaultName')
              }}</span>
              <span class="text-sm leading-[1.4] text-toned">{{
                pluggedLine(assistant)
              }}</span>
            </li>
          </ul>
          <p
            v-else
            class="text-[15px] text-toned"
            data-testid="ia-plugged-none"
          >
            {{ t('ia.plugged.none') }}
          </p>
        </template>
        <NuxtLink
          to="/compte/assistants"
          class="-mb-1 flex min-h-11 items-center gap-1 border-t border-divider text-[15px] font-bold"
          data-testid="ia-manage"
        >
          {{ t('ia.plugged.manage') }}
          <UIcon
            name="i-lucide-chevron-right"
            class="size-4 text-dimmed"
            aria-hidden="true"
          />
        </NuxtLink>
      </section>
      <section v-else class="flex flex-col gap-2.5" data-testid="ia-account">
        <p class="text-[15px] leading-[1.5]">
          <strong>{{ t('ia.needAccount.title') }}</strong>
          {{ t('ia.needAccount.text') }}
        </p>
        <UButton
          to="/login?mode=signup&next=/ia"
          block
          class="h-13 justify-center rounded-2xl text-[17px] font-bold"
          :label="t('ia.needAccount.create')"
          data-testid="ia-create"
        />
        <UButton
          to="/login?next=/ia"
          block
          variant="outline"
          class="h-12 justify-center rounded-2xl text-base font-bold"
          :label="t('ia.needAccount.login')"
          data-testid="ia-login"
        />
      </section>

      <section :class="CARD" data-testid="ia-examples">
        <h2 class="font-display text-xl leading-[1.2] font-semibold">
          {{ t('ia.examples.title') }}
        </h2>
        <template v-for="group in EXAMPLES" :key="group.key">
          <p
            class="mt-1.5 text-xs font-bold tracking-[0.04em] text-primary uppercase"
          >
            {{ t(`ia.examples.${group.key}`) }}
          </p>
          <span
            v-for="bubble in group.bubbles"
            :key="bubble"
            class="max-w-62.5 self-end rounded-[18px_18px_6px_18px] bg-lilac-800 px-3.5 py-2.5 text-[15px] leading-[1.4] font-bold text-white"
            >{{ t(`ia.examples.${bubble}`) }}</span
          >
        </template>
      </section>

      <section :class="CARD" data-testid="ia-faq">
        <h2 class="font-display text-xl leading-[1.2] font-semibold">
          {{ t('ia.faq.title') }}
        </h2>
        <div class="flex flex-col">
          <div
            v-for="number in FAQ"
            :key="number"
            class="flex flex-col gap-1 border-divider py-2.5 not-first:border-t"
          >
            <span class="text-[15px] font-bold">{{
              t(`ia.faq.q${number}`)
            }}</span>
            <span class="text-[15px] leading-[1.45] text-toned">{{
              t(`ia.faq.a${number}`)
            }}</span>
          </div>
        </div>
      </section>

      <NuxtLink
        to="/ia/outils"
        class="flex min-h-11 items-center gap-1 font-bold text-primary"
        data-testid="ia-tools-link"
      >
        {{ t('ia.tech') }}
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
