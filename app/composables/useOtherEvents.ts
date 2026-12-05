import {
  usePartyCandidatesQuery,
  usePartyQuery,
} from '~/composables/queries/useParty';

/**
 * The other events of mine to take people from (ticket 243, 245): the
 * events I organise but this one, and their names on one line.
 * @param slug - The event the people are for.
 * @returns The events, and « Famille Camille, Bureau… ».
 */
export const useOtherEvents = (slug: MaybeRefOrGetter<string>) => {
  const party = usePartyQuery(slug);
  const candidates = usePartyCandidatesQuery();
  const others = computed(() =>
    (candidates.data.value?.parties ?? []).filter(
      (candidate) => candidate.id !== party.data.value?.party.id,
    ),
  );
  const line = computed(() => {
    const names = others.value.map((other) => other.name);
    return names.slice(0, 2).join(', ') + (names.length > 2 ? '…' : '');
  });
  return { others, line };
};
