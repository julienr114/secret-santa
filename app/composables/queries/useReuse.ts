import type { ReusableList } from '#server/database/listReuse';
import { keys } from './keys';
import { api, useApiMutation, useApiQuery } from './useApi';

// « Quelle liste de cadeaux ? » (docs/spec/v3/listes.md, ticket 204): the
// lists held in another occasion that could be taken up, from an occasion
// or from my Secret Santa.

export type { ReusableList };

/**
 * The lists I could take up into an occasion.
 * @param slug - The address of the occasion.
 * @param enabled - Held back until it is wanted.
 * @returns The query.
 */
export const useReusableListsQuery = (
  slug: MaybeRefOrGetter<string>,
  enabled: MaybeRefOrGetter<boolean> = true,
) =>
  useApiQuery<ReusableList[]>(
    () => keys.partyReusable(toValue(slug)),
    () => `/api/parties/${toValue(slug)}/reusable-lists`,
    enabled,
  );

/**
 * Takes a list into an occasion: it is in it too, in its state.
 * @param slug - The address of the occasion.
 * @returns The mutation, with the list's id.
 */
export const useReuseListMutation = (slug: MaybeRefOrGetter<string>) =>
  useApiMutation<{ id: string }, string>(
    (list) =>
      api(`/api/parties/${toValue(slug)}/reused-list`, {
        method: 'POST',
        body: { list },
      }),
    () => [keys.group(toValue(slug)), keys.home(), keys.lists()],
  );

/** My list for the event of a draw, and those I could take up instead. */
export type DrawListChoice = { list: string | null; reusable: ReusableList[] };

/**
 * « Ma liste de cadeaux » from my Secret Santa: mine, or what I could
 * take up.
 * @param token - The personal link.
 * @param enabled - Held back until it is wanted.
 * @returns The query.
 */
export const useDrawListQuery = (
  token: MaybeRefOrGetter<string>,
  enabled: MaybeRefOrGetter<boolean> = true,
) =>
  useApiQuery<DrawListChoice>(
    () => keys.drawList(toValue(token)),
    () => `/api/p/${toValue(token)}/list`,
    enabled,
  );

/**
 * Makes « Ma liste de cadeaux » from my Secret Santa: a list taken up
 * (`from`), or a new one.
 * @param token - The personal link.
 * @returns The mutation: the list, and whether it was just made.
 */
export const useDrawListMutation = (token: MaybeRefOrGetter<string>) =>
  useApiMutation<{ id: string; created: boolean }, { from?: string }>(
    (body) => api(`/api/p/${toValue(token)}/list`, { method: 'POST', body }),
    () => [keys.personal(toValue(token)), keys.home(), keys.lists()],
  );
