<script setup lang="ts">
import {
  usePartyCandidatesQuery,
  usePartyQuery,
} from '~/composables/queries/useParty';
import { useEditionQuery } from '~/composables/queries/useGroup';

// « Inviter », the second step of a Secret Santa (ticket 243,
// V3SantaInviter): the stepper at « Inviter », the message to share with
// the link (opened for the organiser, who has nothing to ask for), a row
// for the link's settings, then « Ou ajoute-les toi-même »: add people, or
// take those of another event of mine. « Continuer » opens the follow-up;
// people can be invited until the draw.
definePageMeta({ middleware: 'admin', layout: 'admin' });
const route = useRoute();
const { t } = useT();
const slug = computed(() => String(route.params.slug));
const id = computed(() => String(route.params.id));
const base = computed(() => `/admin/${slug.value}/editions/${id.value}`);
const edition = useEditionQuery(slug, id);
const party = usePartyQuery(slug);
const label = computed(
  () =>
    edition.data.value?.edition.label ??
    t('adminEdition.general.editionFallback'),
);
useHead({
  title: () =>
    `${t('adminEdition.inviteStep.title')} — ${label.value} — ${t('common.appName')}`,
});
const { code, message, url, mutation, preparing, open, copy, share } =
  useInviteShare(slug, id);
// The link is closed by default: the organiser here asks for it by being
// here, once the Secret Santa is known to be prepared.
watch(
  () => [preparing.value, edition.data.value?.invite?.code] as const,
  ([isPreparing, existing]) => {
    if (
      edition.data.value &&
      isPreparing &&
      !existing &&
      !mutation.isPending.value
    ) {
      open();
    }
  },
  { immediate: true },
);
// Another event of mine to take people from, when there is one.
const candidates = usePartyCandidatesQuery();
const others = computed(() =>
  (candidates.data.value?.parties ?? []).filter(
    (candidate) => candidate.id !== party.data.value?.party.id,
  ),
);
const othersLine = computed(() => {
  const names = others.value.map((other) => other.name);
  return names.slice(0, 2).join(', ') + (names.length > 2 ? '…' : '');
});
/** The stepper: « Inviter » now, « Créer » done. */
const steps = computed(() =>
  (['create', 'invite', 'draw', 'party'] as const).map((step, index) => ({
    label: t(`adminEdition.screen.steps.${step}`),
    state:
      index === 0
        ? ('done' as const)
        : index === 1
          ? ('current' as const)
          : ('todo' as const),
    icon: undefined,
  })),
);
</script>

<template>
  <AdminScreen :back="base">
    <AdminQueryState
      :pending="edition.isPending.value"
      :error="edition.error.value"
      :skeleton="['title', 'stepper', 'card', 'list']"
      :rows="2"
    >
      <div class="flex flex-col gap-1">
        <UiPageContext
          :parts="[{ label, to: base }]"
          :label="t('common.context')"
        />
        <UiPageTitle>{{ t('adminEdition.inviteStep.title') }}</UiPageTitle>
        <p class="text-[15px] text-toned">
          {{ t('adminEdition.inviteStep.description') }}
        </p>
      </div>
      <UiStepper :steps="steps" :label="t('adminEdition.screen.steps.label')" />
      <UiCard
        padding="md"
        class="flex flex-col gap-3"
        data-testid="invite-card"
      >
        <UiMessageBubble
          v-if="code"
          :text="message"
          :link="url"
          class="max-w-[96%]"
          data-testid="invite-message"
        />
        <USkeleton v-else class="h-24 w-full rounded-2xl bg-skeleton" />
        <UButton
          block
          size="xl"
          icon="i-lucide-share-2"
          class="h-12 justify-center font-bold"
          :ui="{ leadingIcon: 'size-5' }"
          :disabled="!code"
          :label="t('adminEdition.invite.shareLink')"
          @click="share"
        />
        <UButton
          block
          variant="ghost"
          icon="i-lucide-copy"
          class="h-11 justify-center text-[15px] font-semibold text-primary-ink"
          :disabled="!code"
          :label="t('adminEdition.invite.copyMessage')"
          @click="copy"
        />
      </UiCard>
      <UiList>
        <UiListItem
          icon="i-lucide-settings-2"
          icon-tone="neutral"
          :title="t('adminEdition.inviteStep.settings')"
          :to="`${base}/invitation`"
          data-testid="invite-settings"
        />
      </UiList>
      <UiList :title="t('adminEdition.inviteStep.orAdd')">
        <UiListItem
          :to="`${base}/ajouter`"
          icon="i-lucide-user-plus"
          :title="t('adminEdition.screen.prepare.add')"
          :subtitle="t('adminEdition.inviteStep.addHint')"
          data-testid="invite-add"
        />
        <UiListItem
          v-if="others.length > 0"
          :to="`${base}/reprendre`"
          icon="i-lucide-users"
          :title="t('party.take.row')"
          :subtitle="othersLine"
          data-testid="invite-take"
        />
      </UiList>
      <UiStickyFooter>
        <div class="flex flex-col items-center gap-1.5">
          <UButton
            block
            size="xl"
            class="h-13 justify-center text-[17px] font-bold"
            :label="t('party.create.continue')"
            data-testid="invite-continue"
            @click="navigateTo(base)"
          />
          <p class="text-center text-[13px] leading-[1.4] text-toned">
            {{ t('adminEdition.inviteStep.later') }}
          </p>
        </div>
      </UiStickyFooter>
    </AdminQueryState>
  </AdminScreen>
</template>
