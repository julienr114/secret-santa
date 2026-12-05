import type { GuessMode } from '#server/utils/guesses';
import { instantOf } from '#shared/utils/dates';
import { useSetGuessMutation } from '~/composables/queries/useEdition';

/**
 * Chooses the game of an edition before its draw (ticket 237): saved at
 * once, the end of the guesses on the day of the party at 18:00 here, the
 * reminder and the news left to their defaults (they are set in the
 * settings of the Secret Santa).
 * @param slug - The event.
 * @param editionId - The Secret Santa.
 * @param eventDate - The day of the party (ISO).
 * @returns The choice to call with a mode, and whether it is saving.
 */
export const useGuessPick = (
  slug: () => string,
  editionId: () => string,
  eventDate: () => string,
) => {
  const save = useSetGuessMutation(computed(slug), computed(editionId));
  const toast = useMessages();
  const errorMessage = useErrorMessage();
  const zone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
  const pick = (mode: GuessMode) =>
    save.mutate(
      mode === 'none'
        ? { mode }
        : {
            mode,
            endsAt: instantOf(eventDate(), '18:00', zone()),
            timeZone: zone(),
          },
      { onError: (error) => toast.failed(errorMessage(error)) },
    );
  return { pick, pending: save.isPending };
};
