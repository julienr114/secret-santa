<script setup lang="ts">
import { useQueryClient } from '@tanstack/vue-query';
import { api, useApiQuery } from '~/composables/queries/useApi';
import { formatDay } from '~/utils/labels';
import type { Decision } from '#server/utils/reports';

// « Signalement » (ticket 132, AdminSignalement), for super-admins only:
// what is reported and by whom (never who, only whether an address was
// left), the page and who wrote it, then the decision: close, stop the
// public link of a list, cut the emails of an event, or suspend the
// account, with the reason the author reads. Nothing is erased, and a
// decision can be taken back.
definePageMeta({ middleware: 'admin', layout: 'admin' });
const route = useRoute();
const id = computed(() => String(route.params.id));
const { t, tk, locale } = useT();
const toast = useMessages();
const errorMessage = useErrorMessage();
const goBack = useGoBack();
const queryClient = useQueryClient();
useHead({
  title: () => `${t('moderation.admin.title')} — ${t('common.appName')}`,
});
type Detail = {
  report: {
    id: string;
    kind: 'list' | 'party';
    label: string;
    reason: string;
    message: string;
    hasReply: boolean;
    status: string;
    decisionReason: string | null;
    decidedAt: string | null;
    createdAt: string;
  };
  owner: {
    name: string;
    email: string;
    createdAt: string;
    disabled: boolean;
  } | null;
  before: number;
  shareToken: string | null;
  decisions: Exclude<Decision, 'reopen'>[];
  /** False for a deleted list: it cannot be brought back. */
  reopenable: boolean;
};
const query = useApiQuery<Detail>(
  () => ['admin', 'reports', id.value],
  () => `/api/admin/reports/${id.value}`,
);
const detail = computed(() => query.data.value);
const decided = computed(() => detail.value?.report.status !== 'open');
const decision = ref<Exclude<Decision, 'reopen'>>('close');
const reason = ref('');
const ownerName = computed(
  () => detail.value?.owner?.name || t('moderation.admin.ownerGone'),
);
const choices = computed(() =>
  (detail.value?.decisions ?? []).map((value) => ({
    value,
    label: t(`moderation.admin.decisions.${value}`, { name: ownerName.value }),
  })),
);
const busy = ref(false);
/**
 * Takes the decision, or takes it back.
 * @param what - The decision, or `reopen`.
 */
const send = async (what: Decision) => {
  busy.value = true;
  try {
    await api(`/api/admin/reports/${id.value}/decision`, {
      method: 'POST',
      body: { decision: what, reason: reason.value },
    });
    toast.done(
      t(
        what === 'reopen'
          ? 'moderation.admin.reopened'
          : 'moderation.admin.saved',
      ),
    );
    reason.value = '';
    await queryClient.invalidateQueries({ queryKey: ['admin', 'reports'] });
    // A deleted list leaves the sheets of its holders (ticket 202).
    if (what === 'delete_list') {
      await queryClient.invalidateQueries({ queryKey: ['admin', 'lists'] });
    }
    // The decision is made: back to the queue, the screen before.
    if (what !== 'reopen') await goBack('/admin/signalements');
  } catch (error) {
    toast.failed(errorMessage(error));
  } finally {
    busy.value = false;
  }
};
const needsReason = computed(() => decision.value !== 'close');
/** What the decision leaves, said before a gesture that is not undone. */
const note = computed(() =>
  decision.value === 'delete_list'
    ? ('moderation.admin.irreversible' as const)
    : detail.value?.report.kind === 'list'
      ? ('moderation.admin.reversible' as const)
      : ('moderation.admin.reversibleParty' as const),
);
</script>

<template>
  <AdminScreen back="/admin/signalements">
    <AdminQueryState
      :pending="query.isPending.value"
      :error="query.error.value"
      :skeleton="['title', 'list']"
    >
      <template v-if="detail">
        <div class="flex flex-col gap-1">
          <p class="text-sm text-toned">
            {{
              t('moderation.admin.sentence', {
                date: formatDay(detail.report.createdAt, locale),
              })
            }}
          </p>
          <UiPageTitle>{{
            t(
              detail.report.kind === 'list'
                ? 'moderation.admin.kindList'
                : 'moderation.admin.kindParty',
              { name: detail.report.label },
            )
          }}</UiPageTitle>
        </div>
        <section class="flex flex-col gap-1.5" data-testid="report-what">
          <UiSectionTitle>{{ t('moderation.admin.reported') }}</UiSectionTitle>
          <p class="font-bold">
            {{ tk(`moderation.report.reasons.${detail.report.reason}`) }}
          </p>
          <p
            v-if="detail.report.message"
            class="text-[15px] leading-[1.5] whitespace-pre-line"
          >
            « {{ detail.report.message }} »
          </p>
          <p class="text-sm text-toned">
            {{
              t(
                detail.report.hasReply
                  ? 'moderation.admin.withReply'
                  : 'moderation.admin.withoutReply',
              )
            }}
          </p>
        </section>
        <UiList :title="t('moderation.admin.page')">
          <UiListItem
            :title="
              detail.owner
                ? t('moderation.admin.heldBy', { name: ownerName })
                : t('moderation.admin.ownerGone')
            "
            :subtitle="
              detail.owner
                ? t('moderation.admin.ownerMeta', {
                    date: formatDay(detail.owner.createdAt, locale),
                    history:
                      detail.before === 0
                        ? t('moderation.admin.noHistory')
                        : t('moderation.admin.history', {
                            count: detail.before,
                          }),
                  })
                : undefined
            "
          />
          <UiListItem
            v-if="detail.shareToken"
            :to="`/l/${detail.shareToken}`"
            :title="t('moderation.admin.viewList')"
            data-testid="report-view"
          />
        </UiList>
        <section
          v-if="decided"
          class="flex flex-col gap-3"
          data-testid="report-decided"
        >
          <UiSectionTitle>{{ t('moderation.admin.decision') }}</UiSectionTitle>
          <p class="text-[15px]">
            {{
              t('moderation.admin.decidedOn', {
                date: formatDay(detail.report.decidedAt ?? '', locale),
                status: tk(`moderation.admin.status.${detail.report.status}`),
              })
            }}
          </p>
          <p
            v-if="detail.report.decisionReason"
            class="text-[15px] leading-[1.5] text-toned"
          >
            {{ detail.report.decisionReason }}
          </p>
          <UButton
            v-if="detail.reopenable"
            variant="outline"
            color="neutral"
            size="xl"
            block
            class="h-13 justify-center font-bold"
            :loading="busy"
            :label="t('moderation.admin.reopen')"
            data-testid="report-reopen"
            @click="send('reopen')"
          />
        </section>
        <section v-else class="flex flex-col gap-4">
          <UiSectionTitle>{{ t('moderation.admin.decision') }}</UiSectionTitle>
          <UiChoiceList
            v-model="decision"
            :choices="choices"
            :label="t('moderation.admin.decision')"
            plain
            data-testid="report-decisions"
          />
          <UiTextField
            v-if="needsReason"
            id="report-reason"
            v-model="reason"
            :label="t('moderation.admin.reasonLabel', { name: ownerName })"
            :hint="t('moderation.admin.reasonHint', { name: ownerName })"
            :rows="3"
            :maxlength="1000"
          />
          <UButton
            size="xl"
            block
            class="h-13 justify-center text-[17px] font-bold"
            :loading="busy"
            :disabled="needsReason && reason.trim() === ''"
            :label="t(`moderation.admin.submit.${decision}`)"
            data-testid="report-decide"
            @click="send(decision)"
          />
          <p v-if="needsReason" class="text-sm leading-[1.45] text-toned">
            {{ t(note) }}
          </p>
        </section>
      </template>
    </AdminQueryState>
  </AdminScreen>
</template>
