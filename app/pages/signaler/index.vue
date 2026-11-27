<script setup lang="ts">
import { api, useApiQuery } from '~/composables/queries/useApi';
import {
  REPORT_REASONS,
  REPORT_VIA,
  type ReportVia,
} from '#server/utils/reports';

// « Signaler cette page » (ticket 132, Signaler, SignalerEnvoye), opened by
// the « Signaler » at the foot of a page opened by a link, without an
// account: a reason, a few words, an address to answer, all but the reason
// optional. A page of its own, since it has a field (README 23.3). Nothing
// is changed by sending it: the administrator reads it and decides.
const route = useRoute();
const { t, locale } = useT();
const toast = useMessages();
const errorMessage = useErrorMessage();
useHead({
  title: () => `${t('moderation.report.title')} — ${t('common.appName')}`,
});
const via = computed<ReportVia | null>(() => {
  const value = route.query.via;
  return typeof value === 'string' &&
    (REPORT_VIA as readonly string[]).includes(value)
    ? (value as ReportVia)
    : null;
});
const token = computed(() =>
  typeof route.query.token === 'string' ? route.query.token : '',
);
const target = useApiQuery<{ kind: 'list' | 'party'; label: string }>(
  () => ['report-target', via.value, token.value],
  () =>
    `/api/report?via=${encodeURIComponent(via.value ?? '')}&token=${encodeURIComponent(token.value)}`,
  () => via.value !== null && token.value !== '',
);
const reason = ref<(typeof REPORT_REASONS)[number]>('other');
const choices = computed(() =>
  REPORT_REASONS.map((value) => ({
    value,
    label: t(`moderation.report.reasons.${value}`),
  })),
);
const message = ref('');
const email = ref('');
const sent = ref(false);
const busy = ref(false);
/** Sends the report. */
const send = async () => {
  if (!via.value) return;
  busy.value = true;
  try {
    await api('/api/report', {
      method: 'POST',
      body: {
        via: via.value,
        token: token.value,
        reason: reason.value,
        message: message.value,
        email: email.value,
        locale: locale.value,
      },
    });
    sent.value = true;
  } catch (error) {
    toast.failed(errorMessage(error));
  } finally {
    busy.value = false;
  }
};
const contact = useContact();
</script>

<template>
  <AuthScreen>
    <div v-if="sent" class="flex flex-col gap-4" data-testid="report-sent">
      <span
        class="flex size-14 items-center justify-center rounded-full bg-success-soft text-success-ink"
        aria-hidden="true"
        ><UIcon name="i-lucide-check" class="size-7"
      /></span>
      <UiPageTitle>{{ t('moderation.report.doneTitle') }}</UiPageTitle>
      <p class="text-base leading-[1.5]">{{ t('moderation.report.done') }}</p>
      <p v-if="email" class="text-base leading-[1.5]">
        {{ t('moderation.report.doneAck') }}
      </p>
      <UiNotice variant="info" icon="i-lucide-phone">{{
        t('moderation.report.danger')
      }}</UiNotice>
    </div>
    <div v-else-if="via" class="flex flex-col gap-5">
      <div class="flex flex-col gap-1.5">
        <p v-if="target.data.value" class="text-sm text-toned">
          {{
            t(
              target.data.value.kind === 'list'
                ? 'moderation.report.contextList'
                : 'moderation.report.contextParty',
              { name: target.data.value.label },
            )
          }}
        </p>
        <UiPageTitle>{{ t('moderation.report.title') }}</UiPageTitle>
        <p class="text-base leading-[1.5]">
          {{ t('moderation.report.intro') }}
        </p>
      </div>
      <UiChoiceList
        v-model="reason"
        :choices="choices"
        :label="t('moderation.report.reasonLabel')"
        plain
        data-testid="report-reasons"
      />
      <UiTextField
        id="report-message"
        v-model="message"
        :label="t('moderation.report.message')"
        :hint="t('moderation.report.messageHint')"
        :maxlength="1000"
        :rows="3"
      />
      <UiTextField
        id="report-email"
        v-model="email"
        :label="t('moderation.report.email')"
        :placeholder="t('moderation.report.emailPlaceholder')"
        :hint="t('moderation.report.emailHint')"
        :multiline="false"
        inputmode="email"
        :maxlength="254"
      />
      <UButton
        size="xl"
        block
        class="h-13 justify-center text-[17px] font-bold"
        :loading="busy"
        :label="t('moderation.report.send')"
        data-testid="report-submit"
        @click="send"
      />
      <p v-if="contact" class="text-center text-[15px]">
        <NuxtLink to="/regles-d-usage" class="font-semibold text-primary">{{
          t('moderation.report.rules')
        }}</NuxtLink>
      </p>
    </div>
  </AuthScreen>
</template>
