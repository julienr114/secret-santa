import { sharingImpact } from '~/composables/queries/useLists';

// « Resserrer le partage » (docs/spec/v3/listes.md, ticket 201): before a
// step that takes the list away from people (back to a draft, from anyone
// with the link to the members, out of an occasion), the server counts who
// would lose it and who ticked a gift. Nobody loses anything: the step
// goes at once. Else a question, one button that takes the step; closing
// it cancels.

/** The question asked, and what the button does. */
export type NarrowQuestion = {
  title: string;
  text: string;
  submit: string;
  run: () => unknown;
};

/**
 * What to ask before a narrower sharing of a list.
 * @param listId - The list.
 * @returns The question while one is asked, and the gesture that asks.
 */
export const useNarrowing = (listId: () => string) => {
  const { t } = useT();
  const toast = useMessages();
  const errorMessage = useErrorMessage();
  const question = ref<NarrowQuestion | null>(null);
  const checking = ref(false);
  /** The sheet of the question: closed, the question is dropped. */
  const open = computed({
    get: () => question.value !== null,
    set: (on) => {
      if (!on) question.value = null;
    },
  });

  /**
   * Asks the server who would lose the list, then runs the step or asks.
   * @param what - The state asked, or the occasion the list leaves.
   * @param words - The title and the button of the question.
   * @param words.title - Its title.
   * @param words.submit - The button.
   * @param run - The step.
   * @returns Once it ran or the question shows.
   */
  const narrow = async (
    what: Parameters<typeof sharingImpact>[1],
    words: { title: string; submit: string },
    run: () => unknown,
  ) => {
    checking.value = true;
    try {
      const { members, claimers } = await sharingImpact(listId(), what);
      if (members === 0 && claimers === 0) {
        await run();
        return;
      }
      const left =
        'leave' in what
          ? t('lists.sharing.narrow.members', { count: members })
          : t('lists.sharing.narrow.stageMembers', { count: members });
      question.value = {
        ...words,
        text: [
          members > 0 && left,
          claimers > 0 &&
            t(
              members > 0
                ? 'lists.sharing.narrow.claimersOf'
                : 'lists.sharing.narrow.claimers',
              { count: claimers },
            ),
        ]
          .filter(Boolean)
          .join(' '),
        run,
      };
    } catch (error) {
      toast.failed(errorMessage(error));
    } finally {
      checking.value = false;
    }
  };
  return { question, open, checking, narrow };
};
