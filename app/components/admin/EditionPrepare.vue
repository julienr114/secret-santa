<script setup lang="ts">
import { fullName } from '#server/utils/people';
import type { Participant } from '#server/database/editions';
import { sortParticipants } from '#server/utils/editions';
import { listView } from '#shared/utils/lists';
import { gamePossible, type GuessMode } from '#server/utils/guesses';
import type { Avatar } from '#server/utils/avatars';
import {
  useAddParticipantMutation,
  type DrawCheck,
} from '~/composables/queries/useEdition';

// Step 1 of an edition, "Préparer": what to do now (check the list, then
// start the draw), the participants, and what can be done if wished
// (let people know before the draw, exclusions, « Réglages de l'édition »,
// README 22.16). Nothing about sending:
// the follow-up starts with the draw (README 13.2). Under the draw, « Le
// tirage a déjà été fait ailleurs ? » (README 22.12).
/** Someone of the event who is not in this draw, and why they might be. */
export type NotInDraw = {
  id: string;
  name: string;
  avatar: Avatar;
  /** Played in the previous Secret Santa of the event. */
  lastYear: boolean;
};
const props = defineProps<{
  slug: string;
  editionId: string;
  participants: Participant[];
  check: DrawCheck | undefined;
  /** Active people of the event left out of this draw (ticket 243). */
  notInDraw: NotInDraw[];
  exclusionCount: number;
  /** The game chosen so far, and the day of the party (ticket 237). */
  guessMode: GuessMode;
  eventDate: string;
}>();
const emit = defineEmits<{ draw: []; elsewhere: [] }>();
const { t, tk, locale } = useT();
const errorMessage = useErrorMessage();
const toast = useMessages();

const occasion = useOccasionName(() => props.slug);
// The game is offered once four people are there, and chosen at once.
const guessPick = useGuessPick(
  () => props.slug,
  () => props.editionId,
  () => props.eventDate,
);
const gameOffered = computed(
  () => gamePossible(props.participants.length) && props.eventDate !== '',
);
/** What the card shows: the choice just made, until the page says it too. */
const chosen = ref<GuessMode | null>(null);
const shownMode = computed(() => chosen.value ?? props.guessMode);
const onGuess = (mode: GuessMode) => {
  chosen.value = mode;
  guessPick.pick(mode);
};
watch(
  () => props.guessMode,
  () => {
    chosen.value = null;
  },
);
const base = computed(() => `/admin/${props.slug}/editions/${props.editionId}`);
const sorted = computed(() =>
  sortParticipants(props.participants, 'preparing'),
);
/**
 * The line under a participant before the draw: whether they left hints,
 * the language of their messages when it is not the organiser's, and last
 * « Inscription par le lien » (ticket 246).
 * @param p - The participant.
 * @returns The line, or undefined when there is nothing to say.
 */
const subtitleOf = (p: Participant) =>
  [
    p.hasHints && t('hints.state.left'),
    p.language !== locale.value &&
      tk(`adminEdition.screen.prepare.messagesIn.${p.language}`),
    p.joinedBy === 'link' && t('adminEdition.screen.prepare.joinedByLink'),
  ]
    .filter(Boolean)
    .join(' · ') || undefined;
const empty = computed(() => props.participants.length === 0);
const problem = computed(() =>
  props.check && !props.check.ready ? props.check.problem : null,
);
/** The people the draw cannot place, each with why, and their icon. */
const blockedPeople = computed(() => {
  const avatarOf = (name: string) =>
    props.participants.find((p) => p.firstName === name)?.avatar;
  return [
    ...(problem.value?.blocked ?? []).map((name) => ({
      name,
      avatar: avatarOf(name),
      why: t('adminEdition.screen.impossible.blocked'),
    })),
    ...(problem.value?.constrained ?? []).map((name) => ({
      name,
      avatar: avatarOf(name),
      why: t('adminEdition.screen.impossible.constrained'),
    })),
  ];
});
const problemHelp = computed(() =>
  problem.value?.reason === 'no_solution'
    ? t('adminEdition.screen.impossible.help', {
        count: props.participants.length,
      })
    : errorMessage({ statusMessage: problem.value?.reason }),
);

// Past ten people, a search; past twelve, the list folds after six rows.
const SEARCH_FROM = 10;
const SHOWN = 6;
const query = ref('');
const expanded = ref(false);
const searchable = computed(() => props.participants.length > SEARCH_FROM);
const view = computed(() =>
  listView(sorted.value, {
    query: query.value,
    expanded: expanded.value,
    shown: SHOWN,
    nameOf: fullName,
  }),
);
const add = useAddParticipantMutation(
  () => props.slug,
  () => props.editionId,
);
/** Who is being put back in the draw, until the page says so. */
const adding = ref<string | null>(null);
const onAdd = (personId: string) => {
  adding.value = personId;
  add.mutate(personId, {
    onSettled: () => {
      adding.value = null;
    },
    onError: (error) => toast.failed(errorMessage(error)),
  });
};
</script>

<template>
  <UiActionCard
    v-if="empty"
    :eyebrow="t('adminEdition.screen.now')"
    :title="t('adminEdition.screen.empty.title')"
    data-testid="action-card"
  >
    <template #illustration><UiIllusSeats /></template>
    <p class="text-sm leading-[1.45] text-toned">
      {{ t('adminEdition.screen.empty.body', { name: occasion }) }}
    </p>
    <template #action>
      <UButton
        :to="`${base}/ajouter`"
        block
        size="xl"
        icon="i-lucide-user-plus"
        class="h-12 justify-center font-bold"
        :ui="{ leadingIcon: 'size-5' }"
        :label="t('adminEdition.screen.prepare.add')"
      />
      <UButton
        :to="`${base}/inviter`"
        block
        variant="ghost"
        class="h-11 justify-center text-[15px] font-semibold text-primary-ink"
        :label="t('adminEdition.screen.empty.invite')"
      />
    </template>
  </UiActionCard>
  <UiActionCard
    v-else-if="problem"
    :eyebrow="t('adminEdition.screen.impossible.eyebrow')"
    tone="warning"
    :title="t('adminEdition.screen.impossible.title')"
    data-testid="action-card"
  >
    <ul
      v-if="blockedPeople.length"
      class="divide-y divide-warning-ring rounded-xl bg-warning-tint text-sm leading-[1.45] text-warning-ink ring-1 ring-warning-ring"
    >
      <li
        v-for="person in blockedPeople"
        :key="person.name"
        class="flex items-center gap-2.5 px-3 py-2.5"
      >
        <UiAvatar v-if="person.avatar" :avatar="person.avatar" size="sm" />
        <span
          ><strong class="text-alert-ink">{{ person.name }}</strong> :
          {{ person.why }}</span
        >
      </li>
    </ul>
    <p class="text-sm leading-[1.45] text-toned" role="alert">
      {{ problemHelp }}
    </p>
    <template #action>
      <UButton
        :to="`${base}/exclusions`"
        block
        size="xl"
        class="h-12 justify-center font-bold"
        :label="t('adminEdition.screen.impossible.exclusions')"
      />
      <UButton
        :to="`${base}/ajouter`"
        block
        variant="ghost"
        class="h-11 justify-center text-[15px] font-semibold text-primary-ink"
        :label="t('adminEdition.screen.prepare.add')"
      />
    </template>
    <template #footer>
      <button
        type="button"
        class="flex min-h-13 w-full items-center justify-between gap-2 px-5 text-left text-[15px] font-bold text-primary-ink active:bg-muted"
        data-testid="elsewhere-link"
        @click="emit('elsewhere')"
      >
        {{ t('adminEdition.answers.elsewhereLink') }}
        <UIcon
          name="i-lucide-chevron-right"
          class="size-4.5 shrink-0"
          aria-hidden="true"
        />
      </button>
    </template>
  </UiActionCard>
  <UiActionCard
    v-else
    :eyebrow="t('adminEdition.screen.now')"
    :title="t('adminEdition.screen.prepare.title')"
    :help="t('adminEdition.screen.prepare.help')"
    data-testid="action-card"
  >
    <USkeleton v-if="!check" class="h-5 w-3/4 rounded bg-skeleton" />
    <p v-else class="flex items-start gap-2 text-sm text-muted">
      <UIcon
        name="i-lucide-check"
        class="mt-0.5 size-4 shrink-0 text-success"
      />
      {{
        t('adminEdition.screen.prepare.ready', {
          count: check.participantCount,
        })
      }}
    </p>
    <template #action>
      <UButton
        block
        size="xl"
        class="h-12 justify-center font-bold"
        :ui="{ leadingIcon: 'size-5' }"
        icon="i-lucide-sparkle"
        :disabled="!check?.ready"
        :label="t('adminEdition.screen.prepare.action')"
        @click="emit('draw')"
      />
    </template>
    <template #footer>
      <button
        type="button"
        class="flex min-h-13 w-full items-center justify-between gap-2 px-5 text-left text-[15px] font-bold text-primary-ink active:bg-muted"
        data-testid="elsewhere-link"
        @click="emit('elsewhere')"
      >
        {{ t('adminEdition.answers.elsewhereLink') }}
        <UIcon
          name="i-lucide-chevron-right"
          class="size-4.5 shrink-0"
          aria-hidden="true"
        />
      </button>
    </template>
  </UiActionCard>

  <AdminGuessChoice
    v-if="gameOffered"
    :model-value="shownMode"
    @update:model-value="onGuess"
  />

  <section class="flex flex-col gap-1.5" data-testid="participants">
    <UiSectionTitle>{{
      empty
        ? t('adminEdition.screen.empty.list')
        : t('common.count.participants', { count: participants.length })
    }}</UiSectionTitle>
    <UiSearchField
      v-if="searchable"
      v-model="query"
      class="mb-1.5"
      :label="t('adminEdition.screen.lists.search')"
      :clear-label="t('adminEdition.screen.lists.clear')"
    />
    <UiList>
      <li v-if="empty" class="px-4 py-3 text-sm text-muted">
        {{ t('adminEdition.screen.empty.none') }}
      </li>
      <li
        v-else-if="view.shown.length === 0"
        class="px-4 py-3 text-sm text-muted"
      >
        {{ t('adminEdition.screen.lists.noMatch') }}
      </li>
      <UiFoldedRows
        :fold="view"
        :key-of="(p) => p.participationId"
        :avatar-of="(p) => p.avatar"
        :more-label="(count) => t('adminEdition.screen.lists.more', { count })"
        :collapse-label="t('adminEdition.screen.lists.collapse')"
        @more="expanded = true"
        @collapse="expanded = false"
      >
        <template #row="{ item: p }">
          <UiListItem
            :avatar="p.avatar"
            :to="`/e/${slug}/membres/${p.id}`"
            :title="fullName(p)"
            :subtitle="subtitleOf(p)"
          />
        </template>
      </UiFoldedRows>
      <UiListItem
        v-if="!empty"
        :to="`${base}/ajouter`"
        icon="i-lucide-user-plus"
        :title="t('adminEdition.screen.prepare.add')"
        :subtitle="t('adminEdition.inviteStep.addHint')"
        data-testid="prepare-add"
      />
      <UiListItem
        v-if="!empty"
        :to="`${base}/inviter`"
        icon="i-lucide-link"
        :title="t('adminEdition.screen.empty.invite')"
        :subtitle="t('adminEdition.addParticipants.inviteHint')"
        data-testid="prepare-invite"
      />
    </UiList>
  </section>

  <section
    v-if="notInDraw.length > 0"
    class="flex flex-col gap-1.5"
    data-testid="not-in-draw"
  >
    <UiSectionTitle>{{
      t('adminEdition.screen.prepare.notInDraw')
    }}</UiSectionTitle>
    <UiList>
      <UiListItem
        v-for="person in notInDraw"
        :key="person.id"
        :avatar="person.avatar"
        :title="person.name"
        :subtitle="
          person.lastYear
            ? t('adminEdition.screen.prepare.lastYear')
            : t('adminEdition.screen.prepare.eventMember')
        "
      >
        <template #trailing>
          <UButton
            variant="ghost"
            class="min-h-11 font-bold"
            :loading="adding === person.id"
            :label="t('common.actions.add')"
            :data-testid="`not-in-draw-add-${person.id}`"
            @click="onAdd(person.id)"
          />
        </template>
      </UiListItem>
    </UiList>
    <p class="px-1 text-[13px] leading-[1.4] text-toned">
      {{ t('adminEdition.screen.prepare.notInDrawNote') }}
    </p>
  </section>

  <UiList :title="t('adminEdition.screen.prepare.optional')">
    <UiListItem
      :to="`${base}/emails?type=invitation`"
      icon="i-lucide-mail"
      icon-tone="neutral"
      :title="t('adminEdition.screen.prepare.notifyBefore')"
      :subtitle="t('adminEdition.screen.prepare.notifyBeforeHint')"
    />
    <UiListItem
      :to="`${base}/exclusions`"
      icon="i-lucide-ban"
      icon-tone="neutral"
      :title="t('adminEdition.screen.prepare.exclusions')"
      :subtitle="
        exclusionCount > 0
          ? t('adminEdition.screen.prepare.exclusionsCount', {
              count: exclusionCount,
            })
          : t('adminEdition.screen.prepare.exclusionsNone')
      "
    />
    <AdminEditionSettingsRow :slug="slug" :edition-id="editionId" />
  </UiList>
</template>
