<script setup lang="ts">
import { useApiQuery } from '~/composables/queries/useApi';
import { formatDay } from '~/utils/labels';

// « Signalements » (ticket 132, AdminSignalements), for super-admins only:
// the reports of pages opened by a link, the latest first, those to handle
// and those handled; kept a year with the decision taken. Rien n'est
// effacé sur un simple signalement.
definePageMeta({ middleware: 'admin', layout: 'admin' });
const { t, tk, locale } = useT();
useHead({
  title: () => `${t('moderation.admin.title')} — ${t('common.appName')}`,
});
type Line = {
  id: string;
  kind: 'list' | 'party';
  label: string;
  reason: string;
  status: string;
  createdAt: string;
  decidedAt: string | null;
  others: number;
};
const query = useApiQuery<{ reports: Line[] }>(
  () => ['admin', 'reports'],
  () => '/api/admin/reports',
);
const waiting = computed(() =>
  (query.data.value?.reports ?? []).filter((line) => line.status === 'open'),
);
const handled = computed(() =>
  (query.data.value?.reports ?? []).filter((line) => line.status !== 'open'),
);
/**
 * What names a report.
 * @param line - The report.
 * @returns « Liste « Noël » », or the event.
 */
const nameOf = (line: Line) =>
  t(
    line.kind === 'list'
      ? 'moderation.admin.kindList'
      : 'moderation.admin.kindParty',
    { name: line.label },
  );
/**
 * Its reason and its day.
 * @param line - The report.
 * @returns « Publicité · 12 novembre ».
 */
const whenOf = (line: Line) =>
  t('moderation.admin.when', {
    reason: tk(`moderation.report.reasons.${line.reason}`),
    date: formatDay(line.decidedAt ?? line.createdAt, locale.value),
  });
</script>

<template>
  <AdminScreen back="/admin">
    <div class="flex flex-col gap-1.5">
      <UiPageTitle>{{ t('moderation.admin.title') }}</UiPageTitle>
      <p class="text-[15px] leading-[1.45] text-toned">
        {{ t('moderation.admin.intro') }}
      </p>
    </div>
    <AdminQueryState
      :pending="query.isPending.value"
      :error="query.error.value"
      :skeleton="['list']"
    >
      <p
        v-if="(query.data.value?.reports.length ?? 0) === 0"
        class="px-1 text-[15px] text-toned"
        data-testid="reports-none"
      >
        {{ t('moderation.admin.none') }}
      </p>
      <UiList
        v-if="waiting.length > 0"
        :title="`${t('moderation.admin.open')} · ${waiting.length}`"
        data-testid="reports-open"
      >
        <UiListItem
          v-for="line in waiting"
          :key="line.id"
          :to="`/admin/signalements/${line.id}`"
          :title="nameOf(line)"
          :subtitle="whenOf(line)"
          :value="
            line.others > 0
              ? t('moderation.admin.count', { count: line.others + 1 })
              : t('moderation.admin.fresh')
          "
          data-testid="report-line"
        />
      </UiList>
      <UiList
        v-if="handled.length > 0"
        :title="t('moderation.admin.done')"
        :footer="t('moderation.admin.footer')"
        data-testid="reports-done"
      >
        <UiListItem
          v-for="line in handled"
          :key="line.id"
          :to="`/admin/signalements/${line.id}`"
          :title="nameOf(line)"
          :subtitle="whenOf(line)"
          :value="tk(`moderation.admin.status.${line.status}`)"
          muted
          data-testid="report-line"
        />
      </UiList>
    </AdminQueryState>
  </AdminScreen>
</template>
