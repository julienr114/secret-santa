<script setup lang="ts">
import { useSeen } from '~/composables/queries/useNews';
import { namesInOne } from '~/utils/givers';
import type { IdeaLine, PersonLine } from '#server/http/lists';
import { formatEventDate } from '#server/utils/rules';
import { tourKindOf } from '#shared/utils/listTour';
import { stripLocale } from '#shared/utils/localizedPath';
import {
  LIST_COLORS,
  LIST_ICON_GROUP_KEYS,
  LIST_ICON_GROUPS,
  LIST_TITLE_MAX,
  canResumeInto,
  isWorthKeeping,
} from '#server/utils/lists';
import {
  useDeleteListMutation,
  useListQuery,
  useRemovePersonMutation,
  lineIdNow,
  useReorderMutation,
  useCreateListMutation,
  useUntickForMutation,
  useUntickMutation,
  useUpdateListMutation,
} from '~/composables/queries/useLists';
import { useQueryClient } from '@tanstack/vue-query';
import { keys } from '~/composables/queries/keys';
import { api } from '~/composables/queries/useApi';
import { LIST_EDITING } from '~/composables/useListEditing';
import { LIST_SHADES } from '~/utils/listShades';
import {
  applyOrder,
  moveIdea,
  movePerson,
  orderWithIds,
  placeOfIdea,
  sameOrder,
  stepIdea,
  stepPerson,
  withLines,
  type ListOrder,
} from '#shared/utils/reorder';
import type { DropPlace, Lifted } from '~/composables/useListDrag';

// The document of a list, for the one who holds it (README 22.19,
// maquettes V3ListeNouvelle, ListeTeneur, ListeIdee, ListeIcone). A
// document, not a form: the bar of its sharing on top, its state and its
// link (ListsShareBar, tickets 106, 201); then its square tile, its name, its
// day, the word for the family, the people and their ideas, « Ajouter
// quelqu'un ». Every text
// changes by touching it, and is saved as it is left: no « Enregistrer ».
// Left without a name and without anyone, a draft is not kept.
definePageMeta({ middleware: 'admin', layout: 'admin' });
const route = useRoute();
const id = computed(() => String(route.params.id));
// « Retour »: where the list was opened from, or the home
// (docs/spec/v3/navigation.md).
// Opened from my Secret Santa (« Ce qui me ferait plaisir », ticket 224):
// « Retour » leads to my page of it, even with nothing before in the history.
const back = useParent(() => {
  const from = route.query.retour;
  return typeof from === 'string' && /^\/p\/[\w-]+$/.test(from) ? from : '/';
});
const { t, tk, locale } = useT();
const query = useListQuery(id);
const update = useUpdateListMutation(id);
const remove = useDeleteListMutation();
const doc = computed(() => query.data.value);
// The list opened: its news are seen (ticket 120).
useSeen(() => (doc.value ? { target: 'list', targetId: id.value } : null));
const list = computed(() => doc.value?.list);
useHead({
  title: () =>
    `${list.value?.title || t('lists.doc.titlePlaceholder')} — ${t('common.appName')}`,
});

// The name, written in place.
const title = ref('');
watch(
  () => list.value?.title,
  (value) => {
    title.value = value ?? '';
  },
  { immediate: true },
);
const titleField = ref<{ textareaRef?: HTMLTextAreaElement } | null>(null);
const saveTitle = () => {
  const value = title.value.replace(/\s+/g, ' ').trim();
  if (value !== (list.value?.title ?? '')) update.mutate({ title: value });
};
onMounted(async () => {
  await query.suspense();
  if (route.query.nouvelle && !list.value?.title) {
    titleField.value?.textareaRef?.focus();
  }
});

// The visit of a list just made (ticket 149): `?visite=secret|creer`,
// once per account, for one who manages it. The address keeps it: once
// seen, the account says so, and nothing opens again.
// After the visit from « Créer », a note on the first line once the
// first person is added (V3ListeVisiteIdee).
const tour = useListTour();
const queryClient = useQueryClient();
onMounted(async () => {
  await query.suspense();
  const current = doc.value;
  const asked = route.query.visite;
  if (!asked || !current || !list.value) return;
  const kind = tourKindOf(asked, current.tours.visit);
  if (!kind || !current.manages) return;
  // « Repartir d'une liste » is a step only when it shows a list.
  const listId = list.value.id;
  const resume =
    resumable.value && list.value.status !== 'past'
      ? (
          await queryClient
            .ensureQueryData({
              queryKey: [...keys.list(listId), 'resumable'],
              queryFn: () => api<unknown[]>(`/api/lists/${listId}/resumable`),
            })
            .catch(() => [])
        ).length > 0
      : false;
  tour.start(kind, listId, resume);
});
onBeforeUnmount(() => tour.leave());
/**
 * What the visit puts on a person's empty line: the step « Une idée par
 * ligne » on mine, the note of the first line on the first person.
 * @param person - The person.
 * @param index - Their place.
 * @returns The step, the note, or null.
 */
const lineTour = (
  person: PersonLine,
  index: number,
): 'line' | 'firstLine' | null => {
  const first =
    index === 0 &&
    tour.firstLineOf.value === list.value?.id &&
    !doc.value?.tours.firstLine;
  if (first) return 'firstLine';
  return person.member.isSelf ? 'line' : null;
};

// The account just made by the first idea (Q-018, V3ListeCompteCree):
// said once, then gone from the address.
const accountMade = ref(route.query.compte === '1');
const onAccountSeen = () => {
  accountMade.value = false;
  const { compte: _seen, ...rest } = route.query;
  void navigateTo({ query: rest }, { replace: true });
};

// The day, on its page (ticket 160).
const dateLine = computed(() =>
  list.value?.eventDate
    ? t('lists.home.on', {
        date: formatEventDate(list.value.eventDate, locale.value),
      })
    : '',
);

// The icon, on its square tile.
const iconOpen = ref(false);
const families = computed(() =>
  LIST_ICON_GROUP_KEYS.map((key) => ({
    key,
    label: tk(`lists.icon.groups.${key}`),
    emojis: LIST_ICON_GROUPS[key],
  })),
);
const colors = computed(() =>
  LIST_COLORS.map((key) => ({
    key,
    label: tk(`lists.icon.colors.${key}`),
    ...LIST_SHADES[key],
  })),
);
const onIcon = (icon: { emoji: string; color: string }) => {
  iconOpen.value = false;
  update.mutate({ icon });
};

// What a line of the document asks the page: a confirmation before
// deleting an idea someone ticked, and the sheets of what the holder gives.
const confirm = ref<((ok: boolean) => void) | null>(null);
provide(LIST_EDITING, {
  confirmRemove: () =>
    new Promise<boolean>((resolve) => {
      confirm.value = resolve;
    }),
  change: (idea, forName) => {
    changing.value = { idea, forName };
  },
  join: (idea, forName) => {
    joining.value = { idea, forName };
  },
  removePerson: (person) => onRemovePerson(person),
  untickFor: (idea) => onUntickFor(idea),
  who: (idea, forName) => {
    naming.value = { idea, forName };
  },
  canMove: () => people.value.length > 1,
  moveTo: (idea, from) => {
    moving.value = { idea, from };
  },
});

// « Retirer de cette liste » (README 22.19): the person goes at once,
// with « Annuler » in the toast.
const toast = useMessages();
const errorMessage = useErrorMessage();
const removePerson = useRemovePersonMutation(id);
const removal = useDelayedRemoval((personId, done) =>
  removePerson.mutate(personId, { onSettled: done }),
);
// The order of the list (lot 24 ter, README 22.20): ideas and people
// move by dragging, a long press on a phone, a handle with a mouse, or
// from the keyboard and the menu. The screen shows the new order at
// once; the list is read again once it is saved.
const reorder = useReorderMutation(id);
const chosenOrder = ref<ListOrder | null>(null);
/**
 * The order shown until the list read again says the same, a line just
 * written under the id the server gave it as soon as it has one (ticket
 * 166).
 */
const wanted = computed({
  get: () => chosenOrder.value && orderWithIds(chosenOrder.value, lineIdNow),
  set: (order: ListOrder | null) => {
    chosenOrder.value = order;
  },
});
// Live (lot 26, README 22.20): what the others do arrives by itself, and
// those who hold the list see who else is there, and who writes what.
const live = useListLive(
  () => `/api/lists/${id.value}/live`,
  () => [keys.list(id.value)],
  () => doc.value?.holders.find((holder) => holder.me)?.accountId ?? null,
);
/** The others who hold the list and have it open now. */
const here = computed(() => {
  const mine = doc.value?.holders.find((holder) => holder.me)?.accountId;
  return (live.presence.value?.holders ?? []).filter(
    (holder) => holder.accountId !== mine,
  );
});
const hereNames = computed(() => {
  const names = here.value.map((holder) => holder.name);
  return names.length > 1
    ? `${names.slice(0, -1).join(', ')} ${t('lists.share.and')} ${names.at(-1)}`
    : (names[0] ?? '');
});
const visitors = computed(() => live.presence.value?.visitors ?? 0);
// The name of the list, while someone else who holds it writes it.
const titleActive = ref(false);
const { lockedBy: titleLock } = useLiveWriting(
  live,
  () => 'title',
  title,
  titleActive,
  () =>
    (titleField.value as { textareaRef?: HTMLTextAreaElement } | null)
      ?.textareaRef,
);

// « Reprendre cette liste » (lot 27): a new draft, started from this
// one, which does not change.
const again = useCreateListMutation();
const onAgain = () => {
  const current = doc.value;
  if (!current) return;
  again.mutate(
    { icon: current.list.icon, from: current.list.id },
    {
      onSuccess: ({ id: created }) =>
        navigateTo(`/listes/${created}?nouvelle=1`, { replace: true }),
      onError: (error) => toast.failed(errorMessage(error)),
    },
  );
};
// « Décocher » for someone (Correction 25, README 22.19, maquettes
// ListeDecocher, ListeDecocheFait): the tick goes from the screen at
// once, and from the server only once « Annuler » is gone, so that giving
// up puts it back exactly as it was (same person, same way, same date),
// an anonymous one included.
const untickFor = useUntickForMutation(id);
const untickMine = useUntickMutation(() => ({ listId: id.value }));
/** An idea as the list has it now. */
const ideaNow = (ideaId: string) =>
  doc.value?.people.flatMap((p) => p.ideas).find((i) => i.id === ideaId);
// The whole tick goes (Correction 30): each of a group in turn, once
// « Annuler » is gone; mine too, when « Qui l'offre ? » was saved with
// nobody chosen.
const unticking = useDelayedRemoval((ideaId, done) => {
  const idea = ideaNow(ideaId);
  (idea?.claims ?? [])
    .reduce<Promise<unknown>>(
      (before, claim) =>
        before.then(() => untickFor.mutateAsync({ ideaId, claimId: claim.id })),
      Promise.resolve(),
    )
    .then(() => (idea?.mine ? untickMine.mutateAsync(ideaId) : undefined))
    .catch((error: unknown) => toast.failed(errorMessage(error)))
    .finally(done);
});
/**
 * « Qui l'offre ? » saved with nobody chosen (21 November 2026): the idea
 * is unticked, as for someone else, with « Annuler ». Only mine: at once,
 * as the green box does.
 */
const onNobody = (idea: IdeaLine) => {
  if (idea.claims.length > 0) onUntickFor(idea);
  else if (idea.mine) {
    untickMine.mutate(idea.id, {
      onError: (error) => toast.failed(errorMessage(error)),
    });
  }
};
const onUntickFor = (idea: IdeaLine) => {
  const names = idea.claims.flatMap((claim) => (claim.by ? [claim.by] : []));
  unticking.start(
    idea.id,
    names.length === 0
      ? t('lists.doc.untickedAnonymous')
      : t('lists.doc.unticked', {
          name: namesInOne(names, t('lists.share.and')),
        }),
  );
};
/** The line as it will be once the tick that is leaving is gone. */
const withoutLeaving = (idea: IdeaLine): IdeaLine =>
  unticking.leaving.value === idea.id
    ? { ...idea, view: { kind: 'free' }, claims: [] }
    : idea;
const people = computed(() => {
  const there = (doc.value?.people ?? [])
    .filter((p) => p.id !== removal.leaving.value)
    .map((person) =>
      unticking.leaving.value
        ? { ...person, ideas: person.ideas.map(withoutLeaving) }
        : person,
    )
    // A line just written takes the id the server gave it at once, as the
    // order shown does (ticket 166).
    .map((person) => ({
      ...person,
      ideas: person.ideas.map((idea) => ({ ...idea, id: lineIdNow(idea.id) })),
      lines: person.lines.map(lineIdNow),
    }));
  return wanted.value
    ? withLines(
        applyOrder(there, wanted.value, (idea) => idea.id),
        wanted.value,
      )
    : there;
});
/** The order: each person with their lines, ideas and gifts not on the list. */
const orderNow = (): ListOrder =>
  people.value.map((person) => ({ id: person.id, ideas: [...person.lines] }));
// The order shown stays until the list read again says the same: letting
// go of it sooner would put the lines back for an instant, and take the
// line being written from under the keyboard.
watch(doc, (fresh) => {
  if (!wanted.value || !fresh) return;
  const stored = fresh.people.map((person) => ({
    id: person.id,
    ideas: [...person.lines],
  }));
  if (sameOrder(stored, wanted.value)) wanted.value = null;
});
/** What was just moved, said to screen readers. */
const announced = ref('');
/** What a gift not on the list is called, empty for an idea. */
const giftName = (id: string) => {
  const gift = people.value.flatMap((p) => p.offList).find((g) => g.id === id);
  return gift
    ? t('lists.doc.offList', {
        text: gift.kind === 'surprise' ? '' : gift.text,
      })
    : '';
};
const nameOf = (what: Lifted) =>
  what.kind === 'person'
    ? (people.value.find((p) => p.id === what.id)?.member.firstName ?? '')
    : giftName(what.id) ||
      ideaName(
        people.value.flatMap((p) => p.ideas).find((i) => i.id === what.id) ?? {
          text: '',
        },
      );
/**
 * Shows an order and saves it, without a message (Julien, 24 November
 * 2026): only screen readers are told where it went.
 * @param next - The order wanted.
 * @param what - What moved, to say so.
 */
const saveOrder = (next: ListOrder, what: Lifted) => {
  const before = orderNow();
  if (sameOrder(before, next)) return;
  const name = nameOf(what);
  wanted.value = next;
  reorder.mutate(next, {
    onError: (error) => {
      wanted.value = null;
      toast.failed(
        (error as { statusMessage?: string }).statusMessage === 'list_changed'
          ? t('lists.doc.drag.changed')
          : errorMessage(error),
      );
    },
  });
  const place =
    what.kind === 'idea'
      ? placeOfIdea(next, what.id)
      : {
          index: next.findIndex((section) => section.id === what.id),
          count: next.length,
        };
  announced.value = t('lists.doc.drag.placed', {
    name,
    position: (place?.index ?? 0) + 1,
    count: place?.count ?? 0,
  });
};
const board = ref<HTMLElement | null>(null);
/**
 * The ideas someone gives, and the gifts not on the list: they stay with
 * their person (Julien).
 */
const given = computed(
  () =>
    new Set(
      people.value.flatMap((person) => [
        ...person.ideas.flatMap((idea) =>
          idea.view.kind === 'free' ? [] : [idea.id],
        ),
        ...person.offList.map((gift) => gift.id),
      ]),
    ),
);
const leavesPerson = (what: Lifted, place: DropPlace) =>
  given.value.has(what.id) &&
  place.kind === 'idea' &&
  placeOfIdea(orderNow(), what.id)?.personId !== place.personId;
const onDrop = (what: Lifted, place: DropPlace) =>
  saveOrder(
    what.kind === 'idea' && place.kind === 'idea' && !leavesPerson(what, place)
      ? moveIdea(orderNow(), what.id, place)
      : what.kind === 'person' && place.kind === 'person'
        ? movePerson(orderNow(), what.id, place.index)
        : orderNow(),
    what,
  );
const onStep = async (what: Lifted, step: -1 | 1) => {
  saveOrder(
    what.kind === 'idea'
      ? stepIdea(orderNow(), what.id, step, given.value.has(what.id))
      : stepPerson(orderNow(), what.id, step),
    what,
  );
  if (what.kind !== 'idea') return;
  // The line moved under the keyboard, which took the caret from it:
  // once the move shows and the line has let go, writing goes on in it.
  await nextTick();
  window.setTimeout(() => {
    const start = board.value?.querySelector<HTMLElement>(
      `[data-drag="idea"][data-drag-id="${what.id}"] [data-line-start]`,
    );
    if (start instanceof HTMLTextAreaElement) start.focus();
    else start?.click();
  }, 60);
};
const dragging = useListDrag(board, { drop: onDrop, step: onStep });

// « Déplacer vers… » (ticket 152, V3ListeLigneDeplacer): a sheet with the
// other people of the list; the line goes to the end of their part, with
// its tick if it has one.
const moving = ref<{ idea: IdeaLine; from: string } | null>(null);
const movingOpen = computed({
  get: () => moving.value !== null,
  set: (open: boolean) => {
    if (!open) moving.value = null;
  },
});
const moveTargets = computed(() =>
  people.value.filter((person) => person.id !== moving.value?.from),
);
const onSend = (target: PersonLine) => {
  const line = moving.value;
  moving.value = null;
  if (!line) return;
  saveOrder(
    moveIdea(orderNow(), line.idea.id, {
      personId: target.id,
      index: target.lines.filter((id) => id !== line.idea.id).length,
    }),
    { kind: 'idea', id: line.idea.id },
  );
};
/** The card under the finger: what it says, and where the list is. */
const ghost = computed(() => {
  const what = dragging.lifted.value;
  const box = board.value?.getBoundingClientRect();
  if (!what || !box) return null;
  const person =
    what.kind === 'person'
      ? people.value.find((p) => p.id === what.id)
      : undefined;
  return {
    left: box.left,
    width: box.width,
    label: nameOf(what),
    avatar: person?.member.avatar,
    detail: person
      ? t('lists.doc.drag.ideas', {
          count: person.ideas.filter((idea) => !idea.title).length,
        })
      : undefined,
  };
});
/** The people, with the red line where the person lifted would fall. */
const sections = computed(() => {
  const place = dragging.drop.value;
  const lifted = dragging.lifted.value;
  const at = place?.kind === 'person' ? place.index : -1;
  const laid = people.value.reduce<{
    rows: ({ person: PersonLine; index: number } | null)[];
    others: number;
  }>(
    (acc, person, index) => {
      const isLifted = lifted?.kind === 'person' && lifted.id === person.id;
      return {
        rows: [
          ...acc.rows,
          ...(!isLifted && acc.others === at ? [null] : []),
          { person, index },
        ],
        others: acc.others + (isLifted ? 0 : 1),
      };
    },
    { rows: [], others: 0 },
  );
  return at === laid.others ? [...laid.rows, null] : laid.rows;
});
/** « Repartir d'une liste », while nothing is written (Q-032). */
const resumable = computed(() =>
  canResumeInto({
    ideas: people.value.reduce((sum, person) => sum + person.ideas.length, 0),
    single: doc.value?.single ?? false,
  }),
);
const onRemovePerson = (person: PersonLine) =>
  removal.start(
    person.id,
    t('lists.doc.removed', { name: person.member.firstName }),
  );
// The sheets of what the holder gives: « Changer » and « Se joindre », the
// same as by the link (README 22.19). They follow the list as it is
// refetched.
const via = computed(() => ({ listId: id.value }));
const changing = ref<{ idea: IdeaLine; forName: string } | null>(null);
const joining = ref<{ idea: IdeaLine; forName: string } | null>(null);
// « Qui l'offre ? » (21 November 2026): in place of the sheet of what I
// give, for those who hold the list.
const naming = ref<{ idea: IdeaLine; forName: string } | null>(null);
const namingOpen = computed({
  get: () => naming.value !== null,
  set: (open) => {
    if (!open) naming.value = null;
  },
});
const changeOpen = computed({
  get: () => changing.value !== null,
  set: (open) => {
    if (!open) changing.value = null;
  },
});
const joinOpen = computed({
  get: () => joining.value !== null,
  set: (open) => {
    if (!open) joining.value = null;
  },
});
watch(
  () => query.data.value,
  (current) => {
    const fresh = (ideaId: string) =>
      current?.people.flatMap((p) => p.ideas).find((i) => i.id === ideaId);
    if (changing.value) {
      const idea = fresh(changing.value.idea.id);
      changing.value = idea?.mine ? { ...changing.value, idea } : null;
    }
    if (joining.value) {
      const idea = fresh(joining.value.idea.id);
      if (idea) joining.value = { ...joining.value, idea };
    }
    // Someone else ticked or unticked while it was open: it follows.
    if (naming.value) {
      const idea = fresh(naming.value.idea.id);
      naming.value = idea?.who ? { ...naming.value, idea } : null;
    }
  },
);
const confirmOpen = computed({
  get: () => confirm.value !== null,
  set: (open) => {
    if (!open) answerConfirm(false);
  },
});
const answerConfirm = (ok: boolean) => {
  confirm.value?.(ok);
  confirm.value = null;
};

// A draft left with nothing in it goes, once the list itself is left. Left
// before the list was read, the page cannot say whether it is worth keeping:
// it waits for it a moment (ticket 195), and leaves anyway if it does not
// come.
const READ_WAIT_MS = 1500;
const readBeforeLeaving = async () => {
  if (doc.value) return doc.value;
  await Promise.race([
    query.suspense().catch(() => undefined),
    new Promise((resolve) => setTimeout(resolve, READ_WAIT_MS)),
  ]);
  return doc.value;
};
onBeforeRouteLeave(async (to) => {
  const current = await readBeforeLeaving();
  // Its own pages (its message, a person's tastes) are still the list.
  const bare = stripLocale(to.path).path;
  const within =
    bare.startsWith(`/listes/${id.value}/`) || bare.startsWith('/famille/');
  if (
    current &&
    // Deleting a list is for those who manage it.
    current.manages &&
    !within &&
    current.list.status === 'draft' &&
    !isWorthKeeping({
      title: title.value,
      peopleCount: current.people.length,
    })
  ) {
    remove.mutate(current.list.id);
  }
});
</script>

<template>
  <AdminScreen :back="back">
    <AdminQueryState
      :pending="query.isPending.value"
      :error="query.error.value"
      :skeleton="['bar', 'doc', 'list']"
    >
      <template v-if="doc && list">
        <ListsTourStop step="share">
          <ListsShareBar :doc="doc" :readonly="!doc.manages" />
        </ListsTourStop>
        <!-- Those who manage the list find its holders in « Réglages de la
             liste »; a helper, who has no wheel, keeps the line. -->
        <ListsHoldersLine
          v-if="!doc.manages && doc.holders.length > 1"
          :list-id="list.id"
          :holders="doc.holders"
        />
        <!-- Who is there now (lot 26): those who hold the list by their
             first name, the visitors by their number only. -->
        <p
          v-if="here.length > 0 || visitors > 0"
          class="-mt-2 flex flex-wrap items-center gap-x-2 text-sm text-toned"
          data-testid="live-presence"
        >
          <template v-if="here.length > 0">
            <span
              class="size-2 shrink-0 rounded-full bg-success"
              aria-hidden="true"
            />
            <span data-testid="live-here">{{
              t('lists.live.here', { count: here.length, names: hereNames })
            }}</span>
          </template>
          <span v-if="visitors > 0" data-testid="live-visitors">{{
            t('lists.live.visitors', { count: visitors })
          }}</span>
        </p>
        <ListsPastBand v-if="doc.past" :band="doc.past" />

        <ListsTourStop step="name">
          <div class="flex flex-col gap-2">
            <!-- The wheel, opposite the icon, for those who manage the list
                 (« Réglages de la liste », ticket 201). -->
            <div class="flex items-start justify-between">
              <button
                type="button"
                class="relative self-start"
                :aria-label="t('lists.doc.changeIcon')"
                data-testid="list-icon"
                @click="iconOpen = true"
              >
                <ListsTile :icon="list.icon" size="lg" />
                <span
                  class="absolute -right-2 -bottom-2 flex size-7 items-center justify-center rounded-full bg-default ring-1 ring-default"
                  aria-hidden="true"
                >
                  <UIcon name="i-lucide-pencil" class="size-3.5" />
                </span>
              </button>
              <NuxtLink
                v-if="doc.manages"
                :to="`/listes/${list.id}/reglages`"
                class="flex size-11 items-center justify-center rounded-full text-toned"
                :aria-label="t('lists.settings.title')"
                data-testid="list-settings"
              >
                <UIcon name="i-lucide-settings" class="size-[22px]" />
              </NuxtLink>
            </div>
            <ListsLiveLock
              v-if="titleLock"
              :by="titleLock"
              :fallback="t('lists.doc.titlePlaceholder')"
              class="font-display text-[36px] leading-[1.1] font-bold"
            />
            <UTextarea
              v-else
              ref="titleField"
              v-model="title"
              autoresize
              :rows="1"
              :maxlength="LIST_TITLE_MAX"
              variant="none"
              :placeholder="t('lists.doc.titlePlaceholder')"
              :aria-label="t('lists.doc.titleLabel')"
              class="w-full"
              :ui="{
                base: 'overflow-hidden p-0 font-display text-[36px] md:text-[36px] leading-[1.1] font-bold placeholder:text-dimmed',
              }"
              data-testid="list-title"
              @keydown.enter.prevent="($event.target as HTMLElement).blur()"
              @focus="titleActive = true"
              @blur="
                titleActive = false;
                saveTitle();
              "
            />
            <button
              type="button"
              class="self-start text-[15px]"
              :class="
                list.eventDate ? 'text-toned' : 'font-semibold text-primary-ink'
              "
              data-testid="list-date"
              @click="navigateTo(`/listes/${list.id}/date`)"
            >
              {{ dateLine || t('lists.doc.addDate') }}
            </button>
          </div>
        </ListsTourStop>

        <ListsNote :list-id="list.id" :note="list.note" />

        <!-- A list taken up from an old one (lot 27, maquette
             ListeReprise): where it comes from, and what the mark says. -->
        <p
          v-if="doc.resumedFrom"
          class="text-sm leading-[1.45] text-toned"
          data-testid="resumed-from"
        >
          {{
            doc.resumedFrom.year
              ? t('lists.resume.from', {
                  title: `${tk(`party.category.${doc.resumedFrom.year.category}`)} ${doc.resumedFrom.year.year}`,
                })
              : doc.resumedFrom.title
                ? t('lists.resume.from', { title: doc.resumedFrom.title })
                : t('lists.resume.fromUntitled')
          }}
          {{ t('lists.resume.marksBefore') }}
          <UIcon
            name="i-lucide-rotate-ccw"
            class="inline-block size-3.5 align-[-2px]"
            aria-hidden="true"
          />
          {{ t('lists.resume.marksAfter') }}
        </p>
        <!-- A past list is taken up again from here. -->
        <UButton
          v-if="list.status === 'past'"
          variant="outline"
          color="neutral"
          icon="i-lucide-rotate-ccw"
          class="h-12 justify-center self-start px-5 text-base font-bold"
          :loading="again.isPending.value"
          :label="t('lists.resume.again')"
          data-testid="resume-again"
          @click="onAgain"
        />

        <p
          v-if="people.length > 0 && doc.planned > 0"
          class="text-sm text-toned"
        >
          {{ t('lists.doc.plannedHolder', { count: doc.planned }) }}
        </p>

        <!-- The board: what moves by dragging. A long press must lift a
             line, not select its text nor open the browser's menu. -->
        <div
          ref="board"
          class="list-people flex flex-col select-none [-webkit-touch-callout:none]"
          data-testid="drag-board"
        >
          <template v-for="row in sections" :key="row ? row.person.id : 'drop'">
            <div
              v-if="!row"
              class="-my-[30px] h-1 rounded-full bg-primary"
              aria-hidden="true"
              data-testid="drop-line"
            />
            <ListsPersonSection
              v-else
              :list-id="list.id"
              :person="row.person"
              :first="row.index === 0"
              :last="row.index === people.length - 1"
              :single="doc.single"
              :manages="doc.manages"
              :tour-me="row.person.member.isSelf"
              :tour-line="lineTour(row.person, row.index)"
            />
          </template>
        </div>
        <p class="sr-only" aria-live="polite" data-testid="list-announce">
          {{ announced }}
        </p>

        <!-- A list with no idea yet may start from another, people or
             not (Q-032): under the people, before « Ajouter quelqu'un ». -->
        <ListsTourStop v-if="resumable && list.status !== 'past'" step="resume">
          <ListsResumeFrom :list-id="list.id" />
        </ListsTourStop>
        <!-- A list without people keeps the block until it is shared:
             its shape no longer changes then (lot 27 bis). -->
        <ListsTourStop
          v-if="!(doc.single && list.status !== 'draft')"
          step="add"
        >
          <ListsAddSomeone
            :list-id="list.id"
            :family="doc.family"
            :on-list="people"
            :single="doc.single"
          />
        </ListsTourStop>
      </template>
    </AdminQueryState>

    <ListsDragGhost v-if="ghost" :y="dragging.pointer.value.y" v-bind="ghost" />
    <UiIconSheet
      v-if="list"
      v-model:open="iconOpen"
      :initial="list.icon"
      :title="t('lists.doc.iconTitle')"
      :families="families"
      :colors="colors"
      shape="square"
      @validate="onIcon"
    />
    <UiSheet
      v-model:open="confirmOpen"
      :title="t('lists.doc.confirmRemove.title')"
      :description="t('lists.doc.confirmRemove.body')"
    >
      <template #footer>
        <div class="grid grid-cols-2 gap-2.5">
          <UButton
            variant="outline"
            color="neutral"
            class="h-12 justify-center font-semibold"
            :label="t('lists.doc.confirmRemove.keep')"
            @click="answerConfirm(false)"
          />
          <UButton
            color="error"
            class="h-12 justify-center font-bold"
            :label="t('lists.doc.confirmRemove.remove')"
            @click="answerConfirm(true)"
          />
        </div>
      </template>
    </UiSheet>
    <ListsClaimSheet
      v-if="changing"
      v-model:open="changeOpen"
      :via="via"
      :idea="changing.idea"
      :for-name="changing.forName"
    />
    <ListsWhoSheet
      v-if="naming && doc"
      v-model:open="namingOpen"
      :list-id="id"
      :idea="naming.idea"
      :for-name="naming.forName"
      :candidates="doc.candidates"
      @nobody="onNobody"
    />
    <ListsJoinSheet
      v-if="joining"
      v-model:open="joinOpen"
      :via="via"
      :idea="joining.idea"
      :for-name="joining.forName"
    />
    <UiSheet
      :open="accountMade"
      :title="t('lists.accountCreated.title')"
      :description="t('lists.accountCreated.body')"
      @update:open="(open) => !open && onAccountSeen()"
    >
      <template #footer>
        <UButton
          block
          size="xl"
          class="h-13 justify-center text-[17px] font-bold"
          :label="t('lists.accountCreated.ok')"
          data-testid="account-created-ok"
          @click="onAccountSeen"
        />
      </template>
    </UiSheet>
    <UiSheet v-model:open="movingOpen" :title="t('lists.line.moveTitle')">
      <ul
        class="-mx-4 divide-y divide-divider border-y border-divider"
        data-testid="move-sheet"
      >
        <UiListItem
          v-for="person in moveTargets"
          :key="person.id"
          :avatar="person.member.avatar"
          :title="person.member.firstName"
          :chevron="false"
          :on-click="() => onSend(person)"
        />
      </ul>
    </UiSheet>
  </AdminScreen>
</template>
