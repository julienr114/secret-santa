<script setup lang="ts">
import { useSeen } from '~/composables/queries/useNews';
import { shoeSizesShown } from '#shared/utils/memberFields';
import type { IdeaLine, PersonLine } from '#server/http/lists';
import { formatEventDate } from '#server/utils/rules';
import { heldByPart } from '#shared/utils/listHead';
import {
  lineKey,
  useJoinByLinkMutation,
  useFollowMutation,
  useLinkQuery,
  useRemoveOffListMutation,
  useTickMutation,
  useUntickMutation,
} from '~/composables/queries/useLists';
import { keys } from '~/composables/queries/keys';
import { LIST_EDITING } from '~/composables/useListEditing';
import {
  bellTouch,
  toggledFollow,
  type FollowChoice,
  type FollowState,
} from '#server/utils/follows';

// A list by its link (README 22.19, maquettes ListeVisiteur,
// ListeVisiteurMes, ListePlusieursLigne): readable without an account.
// Its tile, name, day and word; who holds it and who sees what; then each
// person, their ideas to tick, the gifts not on the list, and « J'offre
// autre chose à Léo ». Touching a box without an account asks for an
// address first (`/connexion`), and the gift is ticked on coming back
// (`?cocher=`). Whoever figures on the list, linked to their account,
// reads their own section first, « C'est toi », and writes their ideas
// there.
const route = useRoute();
const router = useRouter();
const token = computed(() => String(route.params.token));
const { t, tk, locale } = useT();
const toast = useMessages();
const errorMessage = useErrorMessage();
const { loggedIn } = useUserSession();
// « Retour », for someone logged in: where the list was opened from, or the
// home (docs/spec/v3/navigation.md). Without a session, none.
const back = useParent('/');
// What the address carries from a draw (lot 27 ter): `anonyme` asks for
// the anonymous mode, `p` is the participation of the one who gives,
// signed. Sent along as they are: the server alone decides. Kept on
// this phone while one logs in, since the login comes back without them.
const FROM_KEY = computed(() => `list-from:${token.value}`);
const from = ref(listFromOf(route.query));
/**
 * Opened by the personal link of one who gives (ticket 215): without an
 * account, the screens are those of « Se connecter » (V3ListeTireeSansCompte).
 */
const byLink = computed(() => new URLSearchParams(from.value).has('p'));
const signIn = computed(() => byLink.value && !loggedIn.value);
const query = useLinkQuery(token, from);
onMounted(() => {
  try {
    if (from.value && !loggedIn.value) {
      window.sessionStorage.setItem(FROM_KEY.value, from.value);
      return;
    }
    const kept = window.sessionStorage.getItem(FROM_KEY.value);
    if (!kept || !loggedIn.value) return;
    window.sessionStorage.removeItem(FROM_KEY.value);
    if (from.value) return;
    from.value = kept;
    void nextTick(() => query.refetch());
  } catch {
    // No storage (a private window): the address alone counts.
  }
});
// Its link lets me into its event (ticket 117, « Arriver par le lien »):
// I become a member, by a POST, and the list opens. Once per visit.
const join = useJoinByLinkMutation(token);
const joinTried = ref(false);
watch(
  () => (query.error.value as { statusMessage?: string } | null)?.statusMessage,
  (reason) => {
    if (import.meta.server || reason !== 'list_join' || joinTried.value) {
      return;
    }
    joinTried.value = true;
    join.mutate(undefined, { onError: () => void query.refetch() });
  },
  { immediate: true },
);
const via = computed(() => ({ token: token.value, from: from.value }));
const tick = useTickMutation(via);
const untick = useUntickMutation(via);
const removeOffList = useRemoveOffListMutation(token);
const doc = computed(() => query.data.value);
// The list opened: its news are seen (ticket 120). What was written
// since my visit before this one has a dot (NotifListe), kept from the
// first reading: the page reads the list again while open.
useSeen(() =>
  doc.value ? { target: 'list', targetId: doc.value.list.id } : null,
);
const since = ref<string | null | undefined>(undefined);
watch(
  () => doc.value?.since,
  (value) => {
    if (since.value === undefined && doc.value) since.value = value ?? null;
  },
  { immediate: true },
);
/**
 * Whether an idea came since my last visit.
 * @param idea - The idea.
 * @returns True for a dot.
 */
const isFresh = (idea: IdeaLine) =>
  Boolean(since.value) && idea.createdAt > (since.value ?? '');
// From a result (tickets 107, 136, 218): the page of the one I give to,
// `personne` in the address, their part alone, their tastes and ideas, no
// head of a list; « Voir toute la liste » (`tout`) shows everyone, them
// first, the list as it is. No choice to make between the two (ticket 218).
// A filter only: it changes nothing of who may read what. Arrived another
// way, the whole list.
const drawn = computed(() =>
  Boolean(doc.value && (doc.value.viaDraw || doc.value.draw)),
);
const whole = computed(() => route.query.tout === '1');
const filterOn = computed(() => {
  if (!doc.value || doc.value.single) return null;
  // The right of the draw reads one part: it is the one.
  if (doc.value.viaDraw) return doc.value.people[0] ?? null;
  const who = route.query.personne;
  if (typeof who !== 'string') return null;
  return doc.value.people.find((person) => person.member.id === who) ?? null;
});
/** The page of the one I give to: their part alone, from the draw. */
const drawPage = computed(
  () => drawn.value && filterOn.value !== null && !whole.value,
);
/** The people shown: all of them, or the one filtered on, first. */
const shownPeople = computed(() => {
  const people = doc.value?.people ?? [];
  const focus = filterOn.value;
  if (!focus) return people;
  return drawPage.value
    ? [focus]
    : [focus, ...people.filter((person) => person.id !== focus.id)];
});
/** Where « Voir toute la liste » leads: this address, with `tout`. */
const wholeTo = computed(() => ({
  path: route.path,
  query: { ...route.query, tout: '1' },
}));
/** « Retour »: my page of the Secret Santa, when the list comes from it. */
const backTo = computed(() => {
  const path = doc.value?.draw?.path;
  if (!path)
    return loggedIn.value ? back.value : byLink.value ? '/' : undefined;
  // My page again, the card open (ticket 224).
  if (!whole.value) return `${path}?carte=1`;
  const { tout: _whole, ...rest } = route.query;
  const search = new URLSearchParams(
    Object.entries(rest).flatMap(([key, value]) =>
      typeof value === 'string' ? [[key, value]] : [],
    ),
  ).toString();
  return search ? `${route.path}?${search}` : route.path;
});
/**
 * A list of one person, seen by someone else (ticket 221): the person is
 * the title, no icon, no name of the list, no word of welcome.
 */
const solo = computed(() => {
  const d = doc.value;
  return Boolean(
    d &&
    !d.single &&
    !d.holds &&
    !d.figures &&
    !drawn.value &&
    d.people.length === 1,
  );
});
/** Whether a person is the one the page is about. */
const isHead = (person: PersonLine) =>
  drawPage.value ? person.id === filterOn.value?.id : solo.value;
/** Whether they have an idea of a gift, titles apart. */
const hasIdeas = (person: PersonLine) =>
  person.ideas.some((idea) => !idea.title);
// « Lui demander des idées » (ticket 218): from the list of the one I give
// to, with nothing precise in it. The request leaves from my page of the
// Secret Santa, whose token the list carries.
const askOpen = ref(false);
const askedNow = ref<boolean | null>(null);
const drawToken = computed(
  () => doc.value?.draw?.path.replace('/p/', '') ?? '',
);
const asked = computed(
  () => doc.value?.draw?.requested || askedNow.value !== null,
);
const holder = computed(() => doc.value?.holder.name ?? '');
/** « Tenue par Inès et Hugo »: shown to those who do not hold the list. */
const heldBy = computed(() => {
  const part = heldByPart((doc.value?.holders ?? []).map((one) => one.name));
  return tk(part.key, part.params);
});
const noteText = computed(() => {
  const note = doc.value?.list.note;
  return note?.kind === 'text' ? note.text : '';
});
/**
 * Its day; a list without people also says whose it is (ticket 147).
 * No sentence under the word otherwise: what I offer reads on the
 * lines, my part by « (moi) ».
 */
const dateLine = computed(() => {
  const d = doc.value;
  if (!d) return '';
  const date = d.list.eventDate
    ? t('lists.home.on', {
        date: formatEventDate(d.list.eventDate, locale.value),
      })
    : '';
  if (!d.single || d.holds || !holder.value) return date;
  return date
    ? t('lists.visitor.holderOn', { date, name: holder.value })
    : t('lists.visitor.holder', { name: holder.value });
});
/** « Famille Camille · le 25 décembre », under the one a list is about. */
const soloLine = computed(() => {
  const d = doc.value;
  if (!d) return '';
  if (!d.occasion) return dateLine.value;
  return d.list.eventDate
    ? t('lists.visitor.occasionOn', {
        occasion: d.occasion,
        date: formatEventDate(d.list.eventDate, locale.value),
      })
    : d.occasion;
});
/** « Tenue par … », unless the person holds their own list. */
const soloHeld = computed(() => {
  const d = doc.value;
  const one = d?.people[0];
  return Boolean(
    d &&
    one &&
    d.holders.length > 0 &&
    !(one.holdsOwn && d.holders.length === 1),
  );
});
/** « 6 ans · taille 6 ans, pointure 30 ». */
const details = (person: PersonLine) => {
  const m = person.member;
  const sizes = [
    m.clothingSize ? t('lists.doc.size', { size: m.clothingSize }) : null,
    m.shoeSize
      ? t('lists.doc.shoe', {
          size: shoeSizesShown(m.shoeSize, t('lists.person.field.or')) ?? '',
        })
      : null,
  ].filter(Boolean);
  return [
    m.age === null ? null : t('lists.doc.age', { count: m.age }),
    sizes.length > 0 ? sizes.join(', ') : null,
  ]
    .filter(Boolean)
    .join(' · ');
};

// Live (lot 26): what the others tick or write arrives by itself. A
// visitor is never shown as there, nor told who is.
useListLive(
  () => `/api/l/${token.value}/live`,
  () => [keys.link(token.value)],
);
const onError = (error: unknown) =>
  // Ticked by someone else in the same instant: the first wins, and the
  // box turns to « pris » by itself, without a message (lot 26).
  (error as { statusMessage?: string }).statusMessage === 'taken'
    ? void query.refetch()
    : toast.failed(errorMessage(error));
/**
 * Ticks an idea: at once when logged in, after an address otherwise.
 * @param idea - The idea.
 * @returns Nothing.
 */
const guide = useTickGuide();
/**
 * After a tick of mine: the note on « Tu l'offres › », the first time
 * on this device, never with the note of the anonymous mode (Correction
 * 30): that one comes first.
 * @param ideaId - The idea ticked.
 */
const onTicked = (ideaId: string) => {
  if (!doc.value?.mode?.notice) guide.offer(ideaId);
};
const onTick = (idea: IdeaLine) => {
  if (!loggedIn.value) {
    return navigateTo(
      withListFrom(
        `/l/${token.value}/connexion?cocher=${encodeURIComponent(idea.id)}`,
        from.value,
      ),
    );
  }
  tick.mutate(
    { ideaId: idea.id },
    { onError, onSuccess: () => onTicked(idea.id) },
  );
};

/** The green box of what I give unticks at once, without the sheet. */
const onUntick = (idea: IdeaLine) => untick.mutate(idea.id, { onError });

// Back from the login link: the gift waiting is ticked.
onMounted(async () => {
  const waiting = route.query.cocher;
  if (!waiting || !loggedIn.value) return;
  await query.suspense();
  const idea = doc.value?.people
    .flatMap((p) => p.ideas)
    .find((i) => i.id === waiting);
  if (idea?.view.kind === 'free') {
    tick.mutate(
      { ideaId: idea.id },
      { onError, onSuccess: () => onTicked(idea.id) },
    );
  }
  router.replace({ query: {} });
});

// « Suivre » (ticket 177, V3ListeSuivre, V3ListeSuivreChoisir): one bell
// at the right of the title. It opens the panel of choices; a list with
// one person or none has none, the bell switches and says so. Those who
// hold the list have no bell. Without an account, the bell asks for an
// address first (`/connexion`), and what was touched happens on coming
// back (`?suivre=`).
const followSave = useFollowMutation(token);
/** Whether the bell is there: not for those who hold the list. */
const canFollow = computed(
  () =>
    Boolean(doc.value) &&
    !doc.value?.holds &&
    !doc.value?.viaDraw &&
    (!loggedIn.value || doc.value?.follow !== null),
);
const followState = computed<FollowState>(
  () => doc.value?.follow ?? { kind: 'none' },
);
const followPeople = computed(() =>
  (doc.value?.people ?? []).map((person) => person.id),
);
const followSheet = ref(false);
/**
 * Whether I follow a person.
 * @param id - The person on the list.
 * @returns True when I do, or follow the whole list.
 */
const followsPerson = (id: string) =>
  followState.value.kind === 'list' ||
  (followState.value.kind === 'people' &&
    followState.value.listPersonIds.includes(id));
const followPanel = computed(() =>
  (doc.value?.people ?? []).map((person) => ({
    id: person.id,
    name: person.member.firstName,
  })),
);
/**
 * Saves what I follow.
 * @param choice - The list, or these people.
 * @param message - What to say once saved, if anything.
 */
const saveFollow = (
  choice: FollowChoice,
  message: 'on' | 'off' | null = null,
) =>
  followSave.mutate(choice, {
    onSuccess: () => {
      if (message) toast.done(t(`lists.visitor.follow.${message}`));
    },
    onError: (error) => toast.failed(errorMessage(error)),
  });
/** The bell touched. */
const onBell = () => {
  if (!loggedIn.value) {
    return navigateTo(`/l/${token.value}/connexion?suivre=liste`);
  }
  const touch = bellTouch(followState.value, {
    people: followPeople.value,
    focus: filterOn.value?.id ?? null,
  });
  if (touch.save) saveFollow(touch.save, touch.message);
  followSheet.value = touch.panel;
};
/**
 * A box of the panel touched: the whole list, or a person.
 * @param touched - The list, or the person on it.
 */
const onBox = (
  touched: { kind: 'list' } | { kind: 'person'; listPersonId: string },
) => saveFollow(toggledFollow(followState.value, touched, followPeople.value));
// Back from the login link: the bell is touched again.
onMounted(async () => {
  if (typeof route.query.suivre !== 'string' || !loggedIn.value) return;
  await query.suspense();
  if (canFollow.value) onBell();
  const { suivre: _done, ...rest } = route.query;
  void router.replace({ query: rest });
});

// The sheets: « Changer » and « Se joindre ».
const changing = ref<{ idea: IdeaLine; forName: string } | null>(null);
const joining = ref<{ idea: IdeaLine; forName: string } | null>(null);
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
// The sheets follow the list as it is refetched.
watch(doc, (current) => {
  const fresh = (id: string) =>
    current?.people.flatMap((p) => p.ideas).find((i) => i.id === id);
  if (changing.value) {
    const idea = fresh(changing.value.idea.id);
    changing.value = idea?.mine ? { ...changing.value, idea } : null;
  }
  if (joining.value) {
    const idea = fresh(joining.value.idea.id);
    if (idea) joining.value = { ...joining.value, idea };
  }
});
const onJoin = (idea: IdeaLine, forName: string) => {
  if (!loggedIn.value) return onTick(idea);
  joining.value = { idea, forName };
};

// Someone who figures on the list, linked to their account, writes their
// own ideas in place (lot 25, maquette ListeVueReliee): the same lines as
// in the document of those who hold the list, which ask the page for a
// confirmation and for the sheets.
const confirm = ref<((ok: boolean) => void) | null>(null);
provide(LIST_EDITING, {
  confirmRemove: () =>
    new Promise<boolean>((resolve) => {
      confirm.value = resolve;
    }),
  change: (idea, forName) => {
    changing.value = { idea, forName };
  },
  join: (idea, forName) => onJoin(idea, forName),
  // Nobody leaves a list from its link.
  removePerson: () => undefined,
});
const answerConfirm = (ok: boolean) => {
  confirm.value?.(ok);
  confirm.value = null;
};
const confirmOpen = computed({
  get: () => confirm.value !== null,
  set: (open) => {
    if (!open) answerConfirm(false);
  },
});
/** For whom a gift is: nobody on a list without people. */
/**
 * The lines of a person in the order of the list: the gifts not on it
 * among the ideas, where those who hold it put them (Julien, 24 November
 * 2026); what the order does not name yet comes after.
 */
type VisitorRow =
  | { kind: 'idea'; idea: IdeaLine }
  | { kind: 'gift'; gift: PersonLine['offList'][number] };
const linesOf = (person: PersonLine): VisitorRow[] => {
  const ideas = new Map(person.ideas.map((idea) => [idea.id, idea]));
  const gifts = new Map(person.offList.map((gift) => [gift.id, gift]));
  return [
    ...new Set([...person.lines, ...ideas.keys(), ...gifts.keys()]),
  ].flatMap((id): VisitorRow[] => {
    const idea = ideas.get(id);
    if (idea) return [{ kind: 'idea', idea }];
    const gift = gifts.get(id);
    return gift ? [{ kind: 'gift', gift }] : [];
  });
};
const nameOf = (person: PersonLine) =>
  doc.value?.single ? '' : person.member.firstName;
/** My own section, where I write. */
const writes = (person: PersonLine) =>
  Boolean(doc.value?.figures) && person.mine;
</script>

<template>
  <ListsScreen
    :back="backTo"
    :sign-in="signIn"
    :pending="query.isPending.value"
    :error="query.error.value"
    :skeleton="['doc', 'list']"
  >
    <template v-if="doc">
      <ListsPastBand v-if="doc.past" :band="doc.past" />
      <!-- Logged in, and not one of those who hold the list: the mode,
           said before ticking. -->
      <ListsAnonymousBar
        v-if="doc.mode"
        :token="token"
        :mode="doc.mode"
        :locked="!loggedIn"
        :from="from"
        :drawn-name="filterOn?.member.firstName ?? null"
      />
      <div v-if="!drawPage && !solo" class="flex flex-col gap-2">
        <div class="flex items-center gap-3">
          <ListsTile :icon="doc.list.icon" size="head" />
          <h1
            class="min-w-0 grow font-display text-[28px] leading-[1.1] font-bold"
          >
            {{ doc.list.title }}
          </h1>
          <ListsFollowBell
            v-if="canFollow"
            :on="followState.kind !== 'none'"
            :label="
              t(
                followState.kind !== 'none'
                  ? 'lists.visitor.follow.bellOn'
                  : 'lists.visitor.follow.bell',
              )
            "
            @toggle="onBell"
          />
        </div>
        <p
          v-if="dateLine"
          class="mt-1 text-[15px] text-toned"
          data-testid="visitor-date"
        >
          {{ dateLine }}
        </p>
        <p
          v-if="
            !doc.holds && !doc.single && !doc.viaDraw && doc.holders.length > 0
          "
          class="flex items-center gap-2 text-sm text-toned"
          data-testid="visitor-holders"
        >
          <UiAvatarStack
            :avatars="doc.holders.map((one) => one.avatar)"
            :label="heldBy"
          />
          {{ heldBy }}
        </p>
        <p
          v-if="noteText"
          class="text-base leading-[1.5] whitespace-pre-line"
          data-testid="visitor-note"
        >
          {{ noteText }}
        </p>
        <p
          v-if="doc.holds"
          class="text-sm text-toned"
          data-testid="visitor-sentence"
        >
          {{ t('lists.visitor.youHold') }}
        </p>
        <UButton
          v-if="doc.holds"
          :to="`/listes/${doc.list.id}`"
          variant="outline"
          class="self-start"
          :label="t('lists.visitor.openDoc')"
        />
      </div>

      <section
        v-for="(person, index) in shownPeople"
        :id="`personne-${person.member.id}`"
        :key="person.id"
        class="list-person relative flex scroll-mt-32 flex-col gap-0.5"
        :class="index > 0 ? 'mt-11' : ''"
        data-testid="visitor-person"
      >
        <!-- Two columns and a thread (Correction 30, maquette
             ListeGroupeFil): the icon and the boxes on the left, all the
             text on one edge. -->
        <ListsPersonThread v-if="!doc.single" />
        <!-- From a draw (ticket 218): the page starts from them, their
             face, their name in big, the budget of the Secret Santa. -->
        <header
          v-if="!doc.single && isHead(person)"
          class="flex gap-2.5"
          :class="solo ? 'items-start' : 'items-center'"
        >
          <UiAvatar :avatar="person.member.avatar" :px="40" class="shrink-0" />
          <div class="flex min-w-0 flex-col gap-0.5">
            <h1
              class="font-display text-[30px] leading-[1.1] font-bold break-words"
              :data-testid="solo ? 'solo-person' : 'draw-person'"
            >
              {{ person.member.firstName }}
            </h1>
            <p
              v-if="!solo && doc.budget"
              class="text-sm text-toned"
              data-testid="draw-budget"
            >
              {{ t('participant.home.card.budget', { budget: doc.budget }) }}
            </p>
            <p
              v-if="solo && soloLine"
              class="text-[15px] text-toned"
              data-testid="visitor-date"
            >
              {{ soloLine }}
            </p>
            <p
              v-if="solo && details(person)"
              class="text-sm leading-[1.4] text-toned"
            >
              {{ details(person) }}
            </p>
          </div>
          <ListsFollowBell
            v-if="solo && canFollow"
            class="ml-auto self-center"
            :on="followState.kind !== 'none'"
            :label="
              t(
                followState.kind !== 'none'
                  ? 'lists.visitor.follow.bellOn'
                  : 'lists.visitor.follow.bell',
              )
            "
            @toggle="onBell"
          />
        </header>
        <p
          v-if="solo && soloHeld"
          class="flex items-center gap-2 pt-1 text-sm text-toned"
          data-testid="visitor-holders"
        >
          <UiAvatarStack
            :avatars="doc.holders.map((one) => one.avatar)"
            :label="heldBy"
          />
          {{ heldBy }}
        </p>
        <header
          v-if="!doc.single && !isHead(person)"
          class="flex items-center gap-2.5"
        >
          <UiAvatar :avatar="person.member.avatar" :px="40" class="shrink-0" />
          <div class="flex min-w-0 flex-col gap-0.5">
            <h2 class="font-display text-2xl leading-[1.15] font-bold">
              {{ person.member.firstName }}
              <ListsMeTag v-if="writes(person)" />
            </h2>
            <p
              v-if="!writes(person) && details(person)"
              class="text-sm leading-[1.4] text-toned"
            >
              {{ details(person) }}
            </p>
          </div>
        </header>
        <template v-if="!doc.single">
          <ListsTasteThread
            :member="person.member"
            :mine="writes(person)"
            :airy="isHead(person)"
            :to="writes(person) ? `/famille/${person.member.id}` : undefined"
          />
          <ListsIdeasTitle
            :big="isHead(person)"
            :title="
              isHead(person)
                ? t('lists.thread.ideasTheirs')
                : t('lists.thread.ideas')
            "
          />
          <p
            v-if="
              isHead(person) &&
              hasIdeas(person) &&
              (doc.mode?.anonymous || solo)
            "
            class="pb-2.5 pl-[50px] text-sm leading-[1.4] text-toned"
            data-testid="draw-remind"
          >
            {{
              !doc.mode?.anonymous
                ? t('lists.thread.remindPlain')
                : person.holdsOwn
                  ? t('lists.thread.remindOwn', {
                      name: person.member.firstName,
                    })
                  : t('lists.thread.remind')
            }}
          </p>
          <div
            v-if="isHead(person) && !hasIdeas(person)"
            class="flex flex-col gap-3 pt-1 pb-2 pl-[50px]"
            data-testid="no-idea"
          >
            <p class="text-[15px] leading-[1.4] text-toned">
              {{ t('lists.thread.noIdea') }}
            </p>
            <UiNotice
              v-if="doc.draw && asked"
              variant="positive"
              icon="i-lucide-send"
              data-testid="hints-request-sent"
            >
              <span>
                <strong>{{ t('hints.result.sent') }}</strong>
                {{
                  (askedNow ?? doc.draw.receiverHasEmail)
                    ? t('hints.result.sentEmail', {
                        name: person.member.firstName,
                      })
                    : t('hints.result.sentPage', {
                        name: person.member.firstName,
                      })
                }}
                {{
                  doc.draw.requesterHasEmail
                    ? t('hints.result.willEmail')
                    : t('hints.result.willSee')
                }}
              </span>
            </UiNotice>
            <UiToneTile
              v-else-if="doc.draw"
              variant="box"
              tone="pink"
              emoji="💬"
              :title="t('lists.thread.askTitle')"
              :text="t('lists.thread.askText')"
              :on-press="() => (askOpen = true)"
              data-testid="ask-ideas"
            />
          </div>
          <!-- What I noted without a list stays on their page once they
               publish one (ticket 232). -->
          <ParticipantDrawNote
            v-if="isHead(person) && doc.draw?.note"
            :token="drawToken"
            :name="person.member.firstName"
            :note="doc.draw.note"
            only-written
          />
        </template>
        <TransitionGroup
          v-if="writes(person)"
          tag="ul"
          name="line"
          class="person-lines mt-1.5 flex flex-col"
        >
          <ListsIdeaLine
            v-for="(idea, at) in person.ideas"
            :key="lineKey(idea.id)"
            :via="via"
            :list-person-id="person.id"
            :for-name="person.member.firstName"
            :idea="idea"
            :line="`${person.id}:${at}`"
          />
          <ListsIdeaLine
            key="new"
            :via="via"
            :list-person-id="person.id"
            :for-name="person.member.firstName"
            :idea="null"
            :after="null"
            :placeholder="
              person.ideas.length === 0
                ? t('lists.visitor.ideaForMe')
                : t('lists.visitor.anotherForMe')
            "
            :line="`${person.id}:new`"
          />
        </TransitionGroup>
        <TransitionGroup
          v-else
          tag="ul"
          name="line"
          class="flex flex-col"
          :class="doc.single ? '' : 'person-lines mt-1.5'"
        >
          <template
            v-for="line in linesOf(person)"
            :key="line.kind === 'idea' ? line.idea.id : line.gift.id"
          >
            <ListsVisitorLine
              v-if="line.kind === 'idea'"
              :idea="line.idea"
              :fresh="isFresh(line.idea)"
              @tick="onTick(line.idea)"
              @untick="onUntick(line.idea)"
              @change="changing = { idea: line.idea, forName: nameOf(person) }"
              @join="onJoin(line.idea, nameOf(person))"
            />
            <li
              v-else
              class="list-line relative flex items-start gap-[var(--line-gap,12px)]"
              data-testid="off-list"
            >
              <span
                class="mt-0.5 flex size-[22px] shrink-0 items-center justify-center rounded-sm"
                :class="
                  line.gift.kind === 'mine'
                    ? 'bg-success text-white'
                    : 'bg-line-strong text-highlighted'
                "
                aria-hidden="true"
              >
                <UIcon name="i-lucide-check" class="size-3.5" />
              </span>
              <div class="flex min-w-0 grow flex-col text-base leading-[1.45]">
                <template v-if="line.gift.kind === 'mine'">
                  <span class="font-semibold">{{
                    t('lists.visitor.myOffList', { text: line.gift.text })
                  }}</span>
                  <button
                    type="button"
                    class="flex min-h-11 items-center self-start text-sm font-bold text-toned underline underline-offset-2"
                    @click="removeOffList.mutate(line.gift.id, { onError })"
                  >
                    {{ t('lists.doc.removeLine') }}
                  </button>
                </template>
                <span
                  v-else-if="line.gift.kind === 'holder'"
                  class="text-toned line-through"
                  >{{ t('lists.doc.offList', { text: line.gift.text }) }}
                  <span class="no-underline"
                    >· {{ line.gift.by ?? t('lists.doc.anonymous') }}</span
                  ></span
                >
                <span v-else class="text-toned line-through">{{
                  t('lists.visitor.surprise')
                }}</span>
              </div>
            </li>
          </template>
          <ListsOffListLine
            key="off-list-new"
            :token="token"
            :list-person-id="person.id"
            :for-name="nameOf(person)"
            :holder-name="holder"
            :from="from"
          />
        </TransitionGroup>
      </section>
      <!-- Quiet, at the bottom: the whole list the ideas come from, never
           when only the right of the draw lets in (it reads their part). -->
      <NuxtLink
        v-if="drawPage && !doc.viaDraw && doc.people.length > 1"
        :to="wholeTo"
        class="flex min-h-11 flex-col items-center justify-center gap-0.5 self-center py-1 text-center"
        data-testid="see-whole"
      >
        <span class="text-sm font-semibold text-toned"
          >{{ t('lists.thread.seeAll', { title: doc.list.title }) }}
          <UIcon
            name="i-lucide-chevron-right"
            class="inline size-3.5 align-text-bottom"
            aria-hidden="true"
        /></span>
        <span class="text-[12.5px] text-muted">{{
          t('lists.thread.seeAllText', {
            name: filterOn?.member.firstName ?? '',
          })
        }}</span>
      </NuxtLink>
      <UiReportLink v-if="!doc.holds" via="list" :token="token" />
    </template>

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
      v-if="changing && doc"
      v-model:open="changeOpen"
      :via="via"
      :idea="changing.idea"
      :for-name="changing.forName"
      :holder-name="holder"
      :anonymous-mode="doc.mode?.anonymous ?? false"
    />
    <ListsJoinSheet
      v-if="joining"
      v-model:open="joinOpen"
      :via="via"
      :idea="joining.idea"
      :for-name="joining.forName"
      :anonymous-mode="doc?.mode?.anonymous ?? false"
    />
    <ParticipantAskSheet
      v-if="doc?.draw && filterOn"
      v-model:open="askOpen"
      :token="drawToken"
      :name="filterOn.member.firstName"
      :receiver-has-email="doc.draw.receiverHasEmail"
      @sent="(emailed) => (askedNow = emailed)"
    />
    <ListsFollowSheet
      v-if="canFollow && loggedIn"
      v-model:open="followSheet"
      :people="followPanel"
      :all="followState.kind === 'list'"
      :following="followsPerson"
      @list="onBox({ kind: 'list' })"
      @person="(id) => onBox({ kind: 'person', listPersonId: id })"
    />
  </ListsScreen>
</template>
