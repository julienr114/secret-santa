<script setup lang="ts">
import {
  useAdminDashboardQuery,
  useSwitchMutation,
  type AdminDashboard,
  type AppSwitches,
} from '~/composables/queries/useAdmin';
import { PERIODS, percentOf, type Period } from '#server/utils/dashboard';
import { agoOf, daysBefore } from '#shared/utils/when';

// The administration, for super-admins only (docs/spec/v3/administration.md,
// V3Admin, ticket 127): who uses the app over a period, what waits for a
// decision and what is only to watch, the caps, the emergency switches,
// what runs by itself with the version online, and the tools. Nothing is
// counted by person.
definePageMeta({ middleware: 'admin', layout: 'admin' });
const { t, tk, locale } = useT();
useHead({ title: () => `${t('auth.admin.title')} — ${t('common.appName')}` });
const screen = computed(() => ({ back: '/' }));

const period = ref<Period>('7d');
const query = useAdminDashboardQuery(period);
// Changing the period keeps the last figures on screen until the new ones
// arrive, rather than a skeleton.
const last = shallowRef<AdminDashboard>();
watch(
  () => query.data.value,
  (value) => {
    if (value) last.value = value;
  },
  { immediate: true },
);
const data = computed(() => query.data.value ?? last.value);
const periodItems = computed(() =>
  PERIODS.map((value) => ({
    value,
    label: t(`auth.admin.periods.${value}`),
  })),
);

// The times are written in the zone of the person who reads: after the
// page is there, never on the server.
const now = ref<string | null>(null);
onMounted(() => {
  now.value = new Date().toISOString();
});
const number = (value: number) =>
  new Intl.NumberFormat(locale.value).format(value);
const clock = (iso: string) =>
  new Intl.DateTimeFormat(locale.value, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(iso));
const dayName = (iso: string) =>
  new Intl.DateTimeFormat(locale.value, {
    day: 'numeric',
    month: 'long',
  }).format(new Date(iso));
/** Today, yesterday or earlier, in the zone of the reader. */
const dayOf = (iso: string): 'today' | 'yesterday' | 'earlier' => {
  const days = daysBefore(
    iso,
    now.value ?? iso,
    -new Date().getTimezoneOffset(),
  );
  return days <= 0 ? 'today' : days === 1 ? 'yesterday' : 'earlier';
};
const ago = (iso: string) => {
  const span = agoOf(iso, now.value ?? iso);
  return new Intl.RelativeTimeFormat(locale.value, {
    numeric: 'auto',
    style: 'short',
  }).format(-span.value, span.unit);
};

const tiles = computed(() => {
  const figures = data.value?.figures;
  if (!figures) return [];
  return [
    {
      key: 'accounts',
      total: figures.accounts.total,
      fresh: figures.accounts.fresh,
      detail: figures.accounts.active,
      to: '/admin/comptes',
    },
    {
      key: 'events',
      total: figures.events.total,
      fresh: figures.events.fresh,
      detail: figures.events.running,
      to: '/admin/groupes',
    },
    {
      key: 'lists',
      total: figures.lists.total,
      fresh: figures.lists.fresh,
      detail: figures.lists.shared,
    },
    {
      key: 'emails',
      total: figures.emails.total,
      fresh: figures.emails.fresh,
      detail: 0,
      to: '#plafonds',
      arrow: 'down' as const,
    },
  ];
});

const errorMessage = useErrorMessage();
const toast = useMessages();
const switches = useSwitchMutation();
/** The switches as just tapped, until the server has them. */
const tapped = ref<Partial<AppSwitches>>({});
/**
 * Whether a switch is on, as tapped or as the server has it.
 * @param name - The switch.
 * @returns True when on.
 */
const isOn = (name: keyof AppSwitches) =>
  tapped.value[name] ?? data.value?.switches[name] ?? false;
/**
 * Turns an emergency switch on or off (tickets 109 and 129).
 * @param name - The switch.
 * @param on - Its new state.
 * @returns Nothing: errors are told in a toast.
 */
const onSwitch = (name: keyof AppSwitches, on: boolean) => {
  tapped.value = { ...tapped.value, [name]: on };
  switches.mutate(
    { [name]: on },
    {
      onSettled: () => {
        const { [name]: _done, ...rest } = tapped.value;
        tapped.value = rest;
      },
      onError: (error) => toast.failed(errorMessage(error)),
    },
  );
};
/** Where the requests of the day and the spend of the month are read. */
const CLOUDFLARE_DASHBOARD = 'https://dash.cloudflare.com/';
const EMERGENCY = [
  {
    name: 'emails',
    title: 'pauseEmails',
    help: 'pauseEmailsHelp',
    testid: 'pause-emails',
  },
  {
    name: 'signups',
    title: 'pauseSignups',
    help: 'pauseSignupsHelp',
    testid: 'pause-signups',
  },
  {
    name: 'assistants',
    title: 'pauseAssistants',
    help: 'pauseAssistantsHelp',
    testid: 'pause-assistants',
  },
  {
    name: 'newSecretSantas',
    title: 'pauseSecretSantas',
    help: 'pauseSecretSantasHelp',
    testid: 'pause-secret-santas',
  },
] as const;

/** What is only to watch: numbers, nothing waits. */
const watched = computed(() => {
  const w = data.value?.watch;
  if (!w) return [];
  return [
    {
      key: 'atLimitCount',
      count: w.atLimit,
      to: '/admin/comptes',
      id: 'at-limit',
    },
    {
      key: 'fullParties',
      count: w.fullParties,
      to: '/admin/groupes',
      id: 'full-parties',
    },
    { key: 'rateLimited', count: w.rateLimited, id: 'rateLimited' },
    { key: 'loginFailed', count: w.loginFailed, id: 'loginFailed' },
    { key: 'refused', count: w.refused, id: 'refused' },
    {
      key: 'reportedSends',
      count: w.reportedSends,
      to: '/admin/envois-signales',
      id: 'reported',
    },
    { key: 'emailsRejected', count: w.emailsRejected, id: 'emailsRejected' },
    { key: 'serverErrors', count: w.serverErrors, id: 'serverErrors' },
    { key: 'assistantCalls', count: w.assistantCalls, id: 'assistantCalls' },
  ];
});

/** The gauges of the caps, those of Cloudflare only when it is read. */
const gauges = computed(() => {
  const caps = data.value?.caps;
  if (!caps) return [];
  const used = (
    name: string,
    key: string,
    gauge: AdminDashboard['caps']['emailsDay'] & object,
  ) => ({
    key,
    name,
    gauge,
    value: t('auth.admin.capValue', {
      used: number(gauge.used),
      cap: number(gauge.cap),
    }),
  });
  const money = new Intl.NumberFormat(locale.value, {
    style: 'currency',
    currency: 'USD',
  });
  return [
    used(t('auth.admin.emailsDay'), 'emailsDay', caps.emailsDay),
    used(t('auth.admin.emailsMonth'), 'emailsMonth', caps.emailsMonth),
    ...(caps.requestsDay
      ? [used(t('auth.admin.requestsDay'), 'requestsDay', caps.requestsDay)]
      : []),
    ...(caps.spendMonth
      ? [
          {
            key: 'spendMonth',
            name: t('auth.admin.spendMonth'),
            gauge: caps.spendMonth.gauge,
            value: t('auth.admin.capValue', {
              used: money.format(caps.spendMonth.gauge.used),
              cap: money.format(caps.spendMonth.gauge.cap),
            }),
          },
        ]
      : []),
  ];
});
const spendAsOf = computed(() => {
  const spend = data.value?.caps.spendMonth;
  return spend
    ? t('auth.admin.spendAsOf', {
        date: dayName(`${spend.asOf}T12:00:00.000Z`),
      })
    : undefined;
});

/** The line of a task: when it last ran, and what it did. */
const jobLine = (job: AdminDashboard['jobs'][number]) => {
  if (job.state === 'never' || !job.ranAt || now.value === null) {
    return job.state === 'never' ? t('auth.admin.jobLine.never') : '';
  }
  const time = clock(job.ranAt);
  const date = dayName(job.ranAt);
  const day = dayOf(job.ranAt);
  const when =
    job.state === 'late'
      ? t('auth.admin.jobLine.late', { date, time })
      : job.state === 'failed'
        ? t(`auth.admin.jobLine.failed.${day}`, { date, time })
        : t(`auth.admin.jobLine.ok.${day === 'earlier' ? 'yesterday' : day}`, {
            time,
          });
  return job.done === null
    ? when
    : `${when} · ${t(`auth.admin.jobUnits.${job.name}`, {
        count: job.done,
        n: number(job.done),
      })}`;
};
const deployed = computed(() => {
  const version = data.value?.version;
  if (!version || now.value === null) return '';
  return t(`auth.admin.deployed.${dayOf(version.at)}`, {
    commit: version.commit,
    time: clock(version.at),
    date: dayName(version.at),
  });
});
const reportsAgo = computed(() => {
  const at = data.value?.waiting.latestReportAt;
  return at && now.value !== null
    ? t('auth.admin.reportsLatest', { ago: ago(at) })
    : undefined;
});
</script>

<template>
  <AdminScreen v-bind="screen">
    <UiPageTitle>{{ t('auth.admin.title') }}</UiPageTitle>
    <AdminQueryState
      :pending="!data && query.isPending.value"
      :error="data ? null : query.error.value"
      :skeleton="['card', 'card', 'list']"
      :rows="3"
    >
      <template v-if="data">
        <section class="flex flex-col gap-2.5" data-testid="usage">
          <UiSectionTitle icon="i-lucide-users">{{
            t('auth.admin.usage')
          }}</UiSectionTitle>
          <div class="grid grid-cols-2 gap-2.5">
            <AdminUsageTile
              v-for="tile in tiles"
              :key="tile.key"
              :to="tile.to"
              :arrow="tile.arrow"
              :count="number(tile.total)"
              :label="tk(`auth.admin.tiles.${tile.key}`, { count: tile.total })"
              :line="
                tk(`auth.admin.tilesLine.${tile.key}`, {
                  count: tile.detail,
                  n: number(tile.detail),
                  fresh: number(tile.fresh),
                })
              "
              :data-testid="`tile-${tile.key}`"
            />
          </div>
          <UiSegmented
            v-model="period"
            :items="periodItems"
            :label="t('auth.admin.period')"
            data-testid="period"
          />
          <p class="px-1 text-[13px] text-toned">
            {{ t(`auth.admin.periodHint.${period}`) }}
          </p>
        </section>

        <section class="flex flex-col gap-1.5" data-testid="watch">
          <UiSectionTitle icon="i-lucide-eye">
            <span class="flex items-center gap-2">
              {{ t('auth.admin.watch') }}
              <UiCountBadge
                v-if="data.badge > 0"
                :count="data.badge"
                :label="t('common.tabs.adminCount', { count: data.badge })"
              />
            </span>
          </UiSectionTitle>
          <ul
            class="-mx-4 divide-y divide-default border-y border-default bg-default sm:mx-0 sm:overflow-hidden sm:rounded-lg sm:border"
          >
            <UiListItem
              to="/admin/signalements"
              :title="t('moderation.admin.title')"
              :subtitle="reportsAgo"
              :value="
                data.waiting.openReports > 0
                  ? undefined
                  : number(data.waiting.openReports)
              "
              strong
              data-testid="watch-reports"
            >
              <template v-if="data.waiting.openReports > 0" #trailing>
                <UiCountBadge
                  :count="data.waiting.openReports"
                  :label="
                    t('common.tabs.adminCount', {
                      count: data.waiting.openReports,
                    })
                  "
                />
              </template>
            </UiListItem>
            <UiListItem
              v-for="line in watched"
              :key="line.key"
              :to="line.to"
              :chevron="Boolean(line.to)"
              :title="tk(`auth.admin.${line.key}`)"
              :value="number(line.count)"
              :data-testid="`watch-${line.id}`"
            />
          </ul>
        </section>

        <section
          id="plafonds"
          class="flex scroll-mt-4 flex-col gap-1.5"
          data-testid="caps"
        >
          <UiSectionTitle icon="i-lucide-gauge">{{
            t('auth.admin.caps')
          }}</UiSectionTitle>
          <UiCard class="flex flex-col gap-4">
            <AdminGauge
              v-for="one in gauges"
              :key="one.key"
              :name="one.name"
              :value="one.value"
              :percent="percentOf(one.gauge.used, one.gauge.cap)"
              :warn="one.gauge.warn"
              :label="
                t('auth.admin.gaugeLabel', {
                  name: one.name,
                  percent: percentOf(one.gauge.used, one.gauge.cap),
                })
              "
              :data-testid="`cap-${one.key}`"
            />
          </UiCard>
          <p class="px-1 text-xs text-muted">
            {{ t('auth.admin.capsHint') }}
            <template v-if="spendAsOf">{{ spendAsOf }}</template>
          </p>
          <!-- Q-039: without the token of Cloudflare, its numbers are read
               on its own dashboard. -->
          <ul
            v-if="!data.caps.requestsDay"
            class="-mx-4 divide-y divide-default border-y border-default bg-default sm:mx-0 sm:overflow-hidden sm:rounded-lg sm:border"
          >
            <UiListItem
              :to="CLOUDFLARE_DASHBOARD"
              icon="i-lucide-external-link"
              icon-tone="neutral"
              :title="t('auth.admin.cloudflare')"
              :subtitle="t('auth.admin.cloudflareHelp')"
              data-testid="cap-cloudflare"
            />
          </ul>
        </section>

        <UiList
          :title="t('auth.admin.emergency')"
          :footer="t('auth.admin.emergencyHint')"
        >
          <UiListItem
            v-for="one in EMERGENCY"
            :key="one.name"
            :checked="isOn(one.name)"
            :title="t(`auth.admin.${one.title}`)"
            :subtitle="t(`auth.admin.${one.help}`)"
            :busy="switches.isPending.value && one.name in tapped"
            :data-testid="one.testid"
            @update:checked="(on) => onSwitch(one.name, Boolean(on))"
          />
        </UiList>

        <UiList :title="t('auth.admin.tasks')" data-testid="tasks">
          <UiListItem
            v-for="job in data.jobs"
            :key="job.name"
            :title="t(`auth.admin.jobs.${job.name}`)"
            :subtitle="jobLine(job)"
            :icon="
              job.state === 'ok'
                ? 'i-lucide-check'
                : job.state === 'never'
                  ? 'i-lucide-clock'
                  : 'i-lucide-triangle-alert'
            "
            :icon-tone="job.state === 'never' ? 'neutral' : 'primary'"
            :chevron="false"
            :tone="
              job.state === 'late' || job.state === 'failed'
                ? 'danger'
                : 'default'
            "
            :data-testid="`job-${job.name}`"
            :data-state="job.state"
          />
          <UiListItem
            v-if="data.version"
            icon="i-lucide-tag"
            icon-tone="neutral"
            :title="t('auth.admin.version')"
            :subtitle="deployed"
            :chevron="false"
            data-testid="version"
          />
        </UiList>

        <UiList :title="t('auth.admin.tools')">
          <UiListItem
            to="/admin/guide-de-style"
            icon="i-lucide-sliders-horizontal"
            icon-tone="neutral"
            :title="t('auth.admin.styleGuide')"
            :subtitle="t('auth.admin.styleGuideHint')"
          />
        </UiList>
      </template>
    </AdminQueryState>
  </AdminScreen>
</template>
