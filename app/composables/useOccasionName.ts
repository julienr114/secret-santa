import { useDashboardQuery } from '~/composables/queries/useGroup';

/**
 * The name of an occasion, for the texts of its organiser: they say it
 * between quotation marks instead of « l'événement » (ticket 226).
 * @param slug - The occasion.
 * @returns Its name, empty while it loads.
 */
export const useOccasionName = (slug: MaybeRefOrGetter<string>) => {
  const dashboard = useDashboardQuery(slug);
  return computed(() => dashboard.data.value?.group.name ?? '');
};
