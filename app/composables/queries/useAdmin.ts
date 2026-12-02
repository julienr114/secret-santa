import type { Gauge } from '#server/utils/spend';
import type { JobName, JobState, Period } from '#server/utils/dashboard';
import type { GroupOverview } from '#server/utils/overview';
import type { PublicGroup } from '#server/database/groups';
import type { Avatar } from '#server/utils/avatars';
import type { AdminAccount } from '#server/database/quota';
import type { AdminAccountList, AdminList } from '#server/database/adminLists';
import type { MaybeRefOrGetter } from 'vue';
import { keys } from './keys';
import { api, useApiMutation, useApiQuery } from './useApi';

// The super-admin's pages: accounts and every group (README 22.2).

/** How loaded the app is, to weigh a new party. */
export type AppStats = {
  groups: number;
  /** The Secret Santa in progress. */
  active: number;
  /** The parties at 30 active members. */
  fullParties: number;
  load: 'ok' | 'near' | 'over';
};
/** The emergency switches, on or off (tickets 109 and 129). */
export type AppSwitches = {
  newSecretSantas: boolean;
  emails: boolean;
  signups: boolean;
  /** « Suspendre les assistants » (ticket 133). */
  assistants: boolean;
};
/** What to watch today (ticket 129). */
export type AppToday = {
  rateLimited: number;
  loginFailed: number;
  emailsRejected: number;
  serverErrors: number;
  /** The calls of the assistants today (ticket 133). */
  assistantCalls: number;
  refused: number;
  reportedSends: number;
  /** Reports of pages that wait for a decision (ticket 132). */
  openReports: number;
};
/** The caps of the emails, with their gauges (ticket 129). */
export type AppCaps = { emailsDay: Gauge; emailsMonth: Gauge };
/** An account as the admin sees it; `me` marks the logged-in one. */
/** A group of an account, with its members and its draw in progress. */
export type AdminAccountGroup = AdminAccount['groups'][number] & GroupOverview;
export type AdminAccountRow = Omit<AdminAccount, 'groups'> & {
  groups: AdminAccountGroup[];
  me: boolean;
};
/** A group of the app, with its members and its draw in progress. */
export type AdminGroupRow = PublicGroup & GroupOverview;

/** Every account, how loaded the app is, and the emergency switches. */
export const useAdminAccountsQuery = () =>
  useApiQuery<{
    accounts: AdminAccountRow[];
    stats: AppStats;
    switches: AppSwitches;
    today: AppToday;
    caps: AppCaps;
  }>(
    () => keys.adminAccounts(),
    () => '/api/admin/accounts',
  );

/** Changes the profile or the limit of an account, or its access. */
export const useUpdateAccountMutation = () =>
  useApiMutation<
    { ok: true },
    {
      id: string;
      secretSantaLimit?: number;
      disabled?: boolean;
      firstName?: string;
      lastName?: string | null;
      avatarEmoji?: Avatar['emoji'];
      avatarColor?: Avatar['color'];
    }
  >(
    ({ id, ...body }) =>
      api(`/api/admin/accounts/${id}`, { method: 'PATCH', body }),
    () => [keys.adminAccounts()],
  );

/** Turns an emergency switch on or off. */
export const useSwitchMutation = () =>
  useApiMutation<{ ok: true }, Partial<AppSwitches>>(
    (body) => api('/api/admin/switches', { method: 'PATCH', body }),
    () => [
      keys.adminAccounts(),
      keys.adminDashboards(),
      keys.newSecretSanta(),
      keys.emailsPaused(),
    ],
  );

/** Every group of the app. */
export const useAllGroupsQuery = () =>
  useApiQuery<{ groups: AdminGroupRow[] }>(
    () => keys.adminGroups(),
    () => '/api/admin/groups',
  );

/** The dashboard of the super-admin (ticket 127, V3Admin). */
export type AdminDashboard = {
  period: Period;
  figures: {
    accounts: { total: number; fresh: number; active: number };
    events: { total: number; fresh: number; running: number };
    lists: { total: number; fresh: number; shared: number };
    emails: { total: number; fresh: number };
  };
  waiting: { openReports: number; latestReportAt: string | null };
  badge: number;
  watch: {
    atLimit: number;
    fullParties: number;
    rateLimited: number;
    loginFailed: number;
    emailsRejected: number;
    serverErrors: number;
    assistantCalls: number;
    refused: number;
    reportedSends: number;
  };
  caps: {
    emailsDay: Gauge;
    emailsMonth: Gauge;
    requestsDay: Gauge | null;
  };
  switches: AppSwitches;
  jobs: {
    name: JobName;
    state: JobState;
    ranAt: string | null;
    done: number | null;
  }[];
  version: { commit: string; at: string } | null;
};

/** The dashboard, for a period. */
export const useAdminDashboardQuery = (period: MaybeRefOrGetter<Period>) =>
  useApiQuery<AdminDashboard>(
    () => keys.adminDashboard(toValue(period)),
    () => `/api/admin/dashboard?periode=${toValue(period)}`,
  );

/** What waits for a decision, for the badge of the « Admin » tab. */
export const useAdminBadgeQuery = (enabled: MaybeRefOrGetter<boolean>) =>
  useApiQuery<{ count: number }>(
    () => keys.adminBadge(),
    () => '/api/admin/badge',
    enabled,
  );

/** The gift lists an account holds, for its sheet (ticket 202). */
export const useAdminAccountListsQuery = (
  accountId: MaybeRefOrGetter<string>,
) =>
  useApiQuery<{ lists: AdminAccountList[] }>(
    () => keys.adminAccountLists(toValue(accountId)),
    () => `/api/admin/accounts/${toValue(accountId)}/lists`,
  );

/** One gift list for the administration (ticket 202). */
export const useAdminListQuery = (id: MaybeRefOrGetter<string>) =>
  useApiQuery<AdminList>(
    () => keys.adminList(toValue(id)),
    () => `/api/admin/lists/${toValue(id)}`,
  );

/** The super-admin deletes a gift list for everyone, with the reason. */
export const useDeleteAdminListMutation = () =>
  useApiMutation<{ ok: true }, { id: string; reason: string }>(
    ({ id, reason }) =>
      api(`/api/admin/lists/${id}/delete`, {
        method: 'POST',
        body: { reason },
      }),
    () => [keys.adminAccountListsAll(), keys.adminReports(), keys.home()],
  );
