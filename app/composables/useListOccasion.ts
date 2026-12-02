import { randomListIcon } from '#server/utils/lists';
import { useCreateListMutation } from '~/composables/queries/useLists';
import { api, useApiMutation } from '~/composables/queries/useApi';
import { keys } from '~/composables/queries/keys';
import type { ReusableList } from '~/composables/queries/useReuse';

/**
 * A list and its occasion (docs/spec/v3/listes.md, « Une nouvelle liste »,
 * ticket 216): every place that creates a gift list for an occasion goes
 * through `start`. If I hold a published list in another occasion that
 * could be taken up, the panel « Quelle liste de cadeaux ? » opens over the
 * page I am on (`sheet`, to put in the template with `ListsReuseSheet`);
 * with nothing to take up, the list is made at once, taking the event's
 * name, date and icon, and opens as a draft.
 * @returns `start` (the one door), `createFor`, the state of the `sheet`
 * and `creating`.
 */
export const useListOccasion = () => {
  const create = useCreateListMutation();
  const toast = useMessages();
  const errorMessage = useErrorMessage();
  const open = ref(false);
  const lists = ref<ReusableList[]>([]);
  const slug = ref('');
  const looking = ref(false);
  const taking = useApiMutation<{ id: string }, { slug: string; list: string }>(
    (body) =>
      api(`/api/parties/${body.slug}/reused-list`, {
        method: 'POST',
        body: { list: body.list },
      }),
    (body) => [keys.group(body.slug), keys.home(), keys.lists()],
  );
  /**
   * Makes a new list for an event, and opens it.
   * @param party - The address of the event.
   * @returns Once on the list.
   */
  const createFor = async (party: string) => {
    const { id } = await create.mutateAsync({
      // The server takes the event's icon; this one is only its shape.
      icon: randomListIcon((n) => Math.floor(Math.random() * n)),
      party,
    });
    // Its visit opens on it (ticket 149).
    await navigateTo(`/listes/${id}?visite=creer`);
  };
  /**
   * « Écrire ma liste de cadeaux » for an event: the choice when there is
   * a list to take up, else a new list.
   * @param party - The address of the event.
   * @returns Once the panel is open or the new list is shown.
   */
  const start = async (party: string) => {
    looking.value = true;
    try {
      const found = await api<ReusableList[]>(
        `/api/parties/${party}/reusable-lists`,
      );
      if (found.length === 0) return await createFor(party);
      slug.value = party;
      lists.value = found;
      open.value = true;
    } catch (error) {
      toast.failed(errorMessage(error));
    } finally {
      looking.value = false;
    }
  };
  const take = (list: string) =>
    taking.mutate(
      { slug: slug.value, list },
      {
        onSuccess: ({ id }) => navigateTo(`/listes/${id}`),
        onError: (error) => toast.failed(errorMessage(error)),
      },
    );
  const makeNew = () => createFor(slug.value);
  return {
    start,
    createFor,
    creating: computed(() => create.isPending.value || looking.value),
    sheet: { open, lists, take, create: makeNew },
  };
};
