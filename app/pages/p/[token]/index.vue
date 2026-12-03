<script setup lang="ts">
import { useSeen } from '~/composables/queries/useNews';
import { isIsoDay } from '#server/utils/rules';
import {
  countdown,
  envelopeStage,
  frise,
  gameTile,
  giftBoxState,
  partyDay,
} from '#server/utils/personal';
import { shortDay } from '#shared/utils/dates';
import { COUNT_FROM } from '#server/utils/nudges';
import {
  useOpenAnswerMutation,
  useOpenDrawQuery,
  usePersonalQuery,
  useRevealMutation,
  useSaveAnswerMutation,
  type AnswerChoice,
  type AnswerPayload,
  type Reveal,
} from '~/composables/queries/usePersonal';
import {
  useClaimMutation,
  useRequestLinkMutation,
} from '~/composables/queries/useAuth';
import { useListOccasion } from '~/composables/useListOccasion';

// The page of my Secret Santa (ticket 212, docs/spec/v3/secret-santa.md,
// « La page de mon Secret Santa : l'enveloppe »). Opening it shows nothing
// secret and counts nothing: the person I give to is not in the page, nor in
// what the server sends for it, until the envelope is touched (the request
// « reveal », counted and told to nobody). Then the card comes out of the
// envelope; it goes back in on « Remettre dans l'enveloppe », and by itself on
// leaving the page (it lives in this component's state only). Once the party
// has come the card stays open. Once the organiser has revealed the draw
// (README 22.18) nothing is secret: the card is open at once.
const route = useRoute();
const token = computed(() => String(route.params.token));
const personal = usePersonalQuery(token);
// « Retour », for someone logged in: where the page was opened from, or the
// home (docs/spec/v3/navigation.md). Opened by its link without a session,
// none.
const { loggedIn } = useUserSession();
const parent = useParent('/');
const back = computed(() => (loggedIn.value ? parent.value : undefined));
// My page opened: its news are seen (ticket 120).
useSeen(() => ({ token: token.value, target: 'santa' }));
useOrganizersOf(() => personal.data.value?.organizers);
const me = computed(() => personal.data.value);
const { t, tk, locale } = useT();
const organizers = useOrganizers();
const errorMessage = useErrorMessage();
const toast = useMessages();

// The card: the result in this component's state, gone when leaving or
// reloading the page. `shown` is the card being out of the envelope; it
// goes false at « Remettre dans l'enveloppe », and the result is dropped
// when the envelope is closed again.
const revealMutation = useRevealMutation(token);
const reveal = ref<Reveal | null>(null);
const shown = ref(false);
/** The card is already out when the page shows: a fade, no opening. */
const instant = ref(false);
const onReveal = () =>
  revealMutation.mutate(undefined, {
    onSuccess: (data) => {
      reveal.value = data;
      shown.value = true;
    },
    onError: (error) => toast.failed(errorMessage(error)),
  });
const onPutBack = () => {
  shown.value = false;
};
const onClosed = () => {
  if (!shown.value) reveal.value = null;
};
// The page follows the edition by itself: a result still on screen when
// the guardian cancels the draw is no longer valid.
watch(
  () => me.value?.phase,
  (phase) => {
    if (phase === 'waiting') {
      reveal.value = null;
      shown.value = false;
    }
  },
);

/** The draw is revealed: visible to the whole group (README 22.18). */
const opened = computed(
  () => Boolean(me.value?.drawRevealed) && me.value?.phase !== 'waiting',
);
const openDrawQuery = useOpenDrawQuery(token, () => opened.value);
const drawn = computed(() =>
  opened.value ? (openDrawQuery.data.value ?? null) : null,
);
/** What the card shows: the revealed draw, or my result. */
const result = computed(() => drawn.value ?? reveal.value);

const today = new Date().toLocaleDateString('sv-SE');
/** The party has come, or the edition is closed: the past tense. */
const after = computed(() => {
  const state = me.value;
  if (!state) return false;
  if (state.phase === 'closed') return true;
  return isIsoDay(state.eventDate) && today >= state.eventDate;
});
// The party has come and I already discovered my result: the card is out
// when the page shows, nothing is secret from me any more. Someone who did
// not look yet still has the envelope to touch.
const mounted = ref(false);
onMounted(() => {
  mounted.value = true;
});
watch(
  () =>
    mounted.value &&
    // Back from the list of the one I give to (ticket 224): the card is open.
    (after.value || route.query.carte === '1') &&
    Boolean(me.value?.revealed) &&
    me.value?.phase !== 'waiting' &&
    !opened.value &&
    !reveal.value,
  (go) => {
    if (!go) return;
    instant.value = true;
    onReveal();
  },
  { immediate: true },
);

const stage = computed(() =>
  me.value
    ? envelopeStage({
        phase: me.value.phase,
        answering: Boolean(me.value.answer),
        shown: shown.value || Boolean(drawn.value),
        after: after.value,
      })
    : 'before',
);
/** The card is out of the envelope. */
const out = computed(() => stage.value === 'recto' || stage.value === 'after');
const card = ref<{ focus: () => void } | null>(null);
/** The opening ends: the focus goes to the name. */
const onOpened = () => {
  void nextTick(() => card.value?.focus());
};

// The head of the page.
const timeline = computed(() =>
  frise({
    phase: me.value?.phase ?? 'waiting',
    answering: Boolean(me.value?.answer),
    after: after.value,
    revealed: opened.value,
  }),
);
const countdownText = computed(() => {
  const left = after.value ? null : countdown(me.value?.eventDate, today);
  if (!left) return '';
  return left.kind === 'today'
    ? t('participant.home.header.today')
    : t('participant.home.header.inDays', { count: left.days });
});
const dateLine = computed(() => {
  const state = me.value;
  if (!state) return '';
  const day = partyDay(state.eventDate, locale.value, after.value);
  if (!day) return state.editionLabel;
  return t(
    after.value
      ? 'participant.home.header.past'
      : 'participant.home.header.date',
    { label: state.editionLabel, day },
  );
});

// « Avant le tirage »: « Hugo te fera signe », or « Ton organisateur… ».
const sign = computed(() =>
  me.value?.organizer
    ? t('participant.home.before.signName', { name: me.value.organizer.name })
    : t('participant.home.before.sign', { count: organizers.value }),
);

// A draw made elsewhere (README 22.12): saying who they give to, or
// seeing and correcting it. The answer is loaded only when asked for, and
// forgotten when the sheets close.
const openAnswer = useOpenAnswerMutation(token);
const saveAnswer = useSaveAnswerMutation(token);
const answerStep = ref<'choose' | 'confirm' | null>(null);
const answerChosen = ref<AnswerChoice | null>(null);
const answerData = ref<AnswerPayload | null>(null);
watch(answerStep, (open) => {
  if (open) return;
  answerChosen.value = null;
  answerData.value = null;
});
/**
 * Loads who they may name and their answer, then opens the list, or the
 * confirmation on their current answer.
 * @returns Nothing: the mutation reports by itself.
 */
const onAnswer = () =>
  openAnswer.mutate(undefined, {
    onSuccess: (data) => {
      answerData.value = data;
      answerChosen.value = data.receiver;
      answerStep.value = data.receiver ? 'confirm' : 'choose';
    },
    onError: (error) => toast.failed(errorMessage(error)),
  });
/**
 * Saves their answer, then closes the sheets.
 * @param personId - The person they give to.
 * @returns Nothing: the mutation reports by itself.
 */
const onConfirmAnswer = (personId: string) =>
  saveAnswer.mutate(personId, {
    onSuccess: () => {
      answerStep.value = null;
      toast.done(t('participant.answer.saved'));
    },
    onError: (error) => toast.failed(errorMessage(error)),
  });

// « Ce qui me ferait plaisir » (« Pour moi »): my gift list for the event.
// Mine, logged in, with nothing written yet: the list is made here, or the
// panel « Quelle liste de cadeaux ? » opens over the page when I hold a list
// elsewhere (`useListOccasion`, ticket 216), never a redirection to open it.
// Otherwise it opens my list (a first idea can make the account, Q-018).
const { start, sheet, creating } = useListOccasion();
const gift = computed(() =>
  giftBoxState(me.value?.myList ?? null, loggedIn.value),
);
const giftStarts = computed(
  () => gift.value === 'none' && me.value?.linked === 'mine',
);
// Come by the address of my list with a list to take up: the panel opens
// here, over the page (the address is cleaned).
watch(
  () => [route.query.liste, giftStarts.value] as const,
  ([asked, starts]) => {
    if (asked !== 'choisir' || !starts) return;
    void navigateTo(
      { query: { ...route.query, liste: undefined } },
      { replace: true },
    );
    void start(me.value?.partySlug ?? '');
  },
  { immediate: true },
);
const giftText = computed(() => t(`participant.home.gift.${gift.value}`));

// « Qui m'offre ? » (README 22.17): a tile in « Pour moi » while one plays;
// the palmarès, once it is out, at the top.
const guess = computed(() => me.value?.guess ?? null);
const gameTitle = computed(() =>
  t(
    guess.value?.mode === 'all'
      ? 'participant.game.titleAll'
      : 'participant.game.titleSanta',
  ),
);
const palmares = computed(() =>
  Boolean(guess.value?.revealed && guess.value.palmares),
);
const gameText = computed(() => {
  const at = gameTile(guess.value);
  if (!at || !guess.value) return null;
  if (at === 'play' && guess.value.endsAt) {
    return t('home.tile.play', {
      date: shortDay(guess.value.endsAt, locale.value),
    });
  }
  return tk(`participant.home.tiles.game.${at}`);
});
/** The tile of the game is done: my guess is made. */
const gamePlayed = computed(() => gameTile(guess.value) === 'played');
/** « 4 sur 8 ont joué », from two players. */
const gameCount = computed(() => {
  const count = guess.value?.count;
  return count && count.played >= COUNT_FROM
    ? tk('participant.home.tiles.game.count', {
        count: count.played,
        total: count.total,
      })
    : '';
});
// « Pour moi »: two half tiles side by side while there is a game to play
// (V3SantaRecto); one box on a line otherwise (V3SantaAvant, V3SantaApres,
// V3SantaSansCompte).
/** My list is no longer written once the Secret Santa is closed. */
const showGift = computed(() => me.value?.status !== 'closed');
/** « Qui m'offre ? » is played from my page, not by a link alone. */
const showGame = computed(
  () => loggedIn.value && !palmares.value && gameText.value !== null,
);
const halves = computed(() => showGift.value && showGame.value);
/** What my half tile says: the ideas and who sees them, or the state. */
const giftHalf = computed(() => {
  const ideas = me.value?.myListIdeas ?? 0;
  if (gift.value === 'mine' && ideas > 0) {
    return {
      state: tk('lines.list.ideas', { count: ideas }),
      more:
        me.value?.myList === 'link'
          ? t('participant.home.gift.seenBy.link')
          : t('participant.home.gift.seenBy.members', {
              party: me.value?.groupName ?? '',
            }),
      done: true,
    };
  }
  return { state: giftText.value, more: '', done: false };
});
/** The palmarès, until it is watched; then the answers, on the game page. */
const palmaresPath = computed(() =>
  guess.value?.seen
    ? `/p/${token.value}/devine`
    : `/p/${token.value}/devine/palmares`,
);
const journalAlerts = computed(() => me.value?.journalAlerts ?? 0);

// Keeping the draw in an account: sign up from here and come back, then
// add the draw to the account (only if nobody else's address is on it).
const claim = useClaimMutation(token);
const onClaim = () =>
  claim.mutate(undefined, {
    onSuccess: () => toast.done(t('participant.account.added')),
    onError: (error) => toast.failed(errorMessage(error)),
  });
// With an address given by the organiser, one tap sends the login link: the
// account is created with this first name, and the draw is in it. Without
// one, the account form opens with the first name filled in.
const signup = useRequestLinkMutation();
const onSignup = () =>
  me.value?.email &&
  signup.mutate({
    email: me.value.email,
    firstName: me.value.firstName,
    next: `/p/${token.value}`,
  });
const prefill = useSignupPrefill();
const onCreate = () => {
  prefill.value = { firstName: me.value?.firstName ?? '', email: '' };
};
</script>

<template>
  <ParticipantScreen
    :token="token"
    :back="back"
    :pending="personal.isPending.value"
    :error="personal.error.value"
    :skeleton="['santa']"
    sign-in
    airy
  >
    <template v-if="me">
      <ParticipantHead
        :title="me.groupName"
        :countdown="countdownText"
        :line="dateLine"
        :note="me.guardianMessage"
        :organizer="me.organizer"
      />
      <ParticipantFrise
        :steps="timeline.steps"
        :progress="timeline.progress"
        :label="t('participant.home.steps.label')"
      />

      <ParticipantRevealedBanner
        v-if="opened && drawn && !after"
        :revealed-at="drawn.revealedAt"
        :revealed-by="drawn.revealedBy"
        :journal-path="`/p/${token}/journal`"
      />

      <ParticipantGroup v-if="palmares && guess" :title="gameTitle">
        <div class="flex gap-2.5">
          <UiToneTile
            :to="palmaresPath"
            tone="mint"
            emoji="🏆"
            plain
            ink="palmares"
            :confetti="1"
            :title="t('participant.home.palmares.title')"
            :text="
              guess.seen
                ? t('participant.home.tiles.game.answers')
                : t('participant.home.palmares.text')
            "
            data-testid="palmares-tile"
          />
        </div>
      </ParticipantGroup>

      <ParticipantGroup :title="t('participant.home.groups.give')">
        <UiToneTile
          v-if="stage === 'before'"
          variant="box"
          inert
          tone="coral"
          emoji="⏳"
          :title="t('participant.home.before.title')"
          :text="sign"
          data-testid="draw-card"
        />
        <UiToneTile
          v-else-if="stage === 'answer'"
          variant="box"
          tone="coral"
          emoji="✉️"
          :title="
            me.answer?.given
              ? t('participant.answer.card.savedTitle')
              : t('participant.answer.card.title')
          "
          :text="
            me.answer?.given
              ? t('participant.answer.card.review')
              : t('participant.answer.card.action')
          "
          :on-press="onAnswer"
          data-testid="answer-open"
        />
        <ParticipantEnvelope
          v-else
          :open="out"
          :instant="instant || Boolean(drawn)"
          :busy="revealMutation.isPending.value"
          @touch="onReveal"
          @opened="onOpened"
          @closed="onClosed"
        >
          <ParticipantCard
            v-if="result"
            ref="card"
            :token="token"
            :reveal="result"
            :past="after || Boolean(drawn)"
            @put-back="onPutBack"
          />
        </ParticipantEnvelope>
      </ParticipantGroup>

      <ParticipantDrawLines
        v-if="drawn && opened"
        :santa="drawn.santa"
        :past="after"
        :all-path="`/p/${token}/tirage`"
      />

      <ParticipantGroup
        v-if="showGift || showGame"
        :title="t('participant.home.groups.me')"
      >
        <div v-if="halves" class="flex items-stretch gap-2.5">
          <ParticipantHalf
            tone="lilac"
            :emoji="gift === 'none' ? '✏️' : undefined"
            :title="t('participant.home.gift.title')"
            :state="giftHalf.state"
            :more="giftHalf.more"
            :done="giftHalf.done"
            :to="giftStarts ? undefined : `/p/${token}/liste`"
            :on-press="
              giftStarts && !creating
                ? () => start(me?.partySlug ?? '')
                : undefined
            "
            data-testid="my-list"
          >
            <template
              v-if="(gift === 'draft' || gift === 'mine') && me?.myListIcon"
              #icon
            >
              <HomeListIcon :icon="me.myListIcon" :size="36" />
            </template>
          </ParticipantHalf>
          <ParticipantHalf
            tone="mint"
            emoji="🕵️"
            :to="`/p/${token}/devine`"
            :title="gameTitle"
            :state="gameText ?? ''"
            :more="gameCount"
            :done="gamePlayed"
            data-testid="game-tile"
          />
        </div>
        <template v-else>
          <UiToneTile
            v-if="showGift"
            variant="box"
            tone="lilac"
            :emoji="gift === 'none' || gift === 'account' ? '✏️' : undefined"
            :title="t('participant.home.gift.title')"
            :text="giftText"
            :to="giftStarts ? undefined : `/p/${token}/liste`"
            :on-press="
              giftStarts && !creating
                ? () => start(me?.partySlug ?? '')
                : undefined
            "
            data-testid="my-list"
          >
            <template
              v-if="(gift === 'draft' || gift === 'mine') && me?.myListIcon"
              #icon
            >
              <HomeListIcon :icon="me.myListIcon" :size="40" />
            </template>
          </UiToneTile>
          <UiToneTile
            v-if="showGame"
            variant="box"
            tone="mint"
            emoji="🕵️"
            :to="`/p/${token}/devine`"
            :title="gameTitle"
            :text="gameText ?? ''"
            data-testid="game-tile"
          />
        </template>
      </ParticipantGroup>

      <ParticipantGroup v-if="loggedIn">
        <UiToneTile
          variant="box"
          tone="slate"
          emoji="📜"
          :to="`/p/${token}/journal`"
          :title="t('participant.home.journal.title')"
          :text="
            journalAlerts > 0
              ? t('participant.home.journal.alerts', { count: journalAlerts })
              : t('participant.home.journal.text')
          "
          :dot="journalAlerts > 0 ? t('lines.dot') : undefined"
          data-testid="journal-row"
        />
        <!-- « Quitter Famille Camille » (ticket 207): an occasion has no page
             for a member, so it is here. -->
        <PartyLeave v-if="me.linked === 'mine'" :slug="me.partySlug" plain />
      </ParticipantGroup>

      <UiCard
        v-if="me.linked === null || me.linked === 'free'"
        padding="lg"
        class="flex flex-col gap-3"
        data-testid="account-invite"
      >
        <p class="font-display text-lg font-bold">
          {{ t('participant.account.title') }}
        </p>
        <p class="text-sm text-muted">
          {{
            me.linked === null
              ? t('participant.account.body')
              : t('participant.account.bodyClaim')
          }}
        </p>
        <template v-if="me.linked === null && me.email">
          <p
            v-if="signup.isSuccess.value"
            class="text-sm font-medium"
            role="status"
          >
            {{ t('participant.account.sent', { email: me.email }) }}
          </p>
          <UButton
            v-if="signup.data.value?.devLink"
            :to="signup.data.value.devLink"
            external
            block
            variant="soft"
            :label="t('auth.login.devLink')"
          />
          <UButton
            v-if="!signup.isSuccess.value"
            block
            variant="soft"
            icon="i-lucide-mail"
            :loading="signup.isPending.value"
            :label="t('participant.account.sendTo', { email: me.email })"
            @click="onSignup"
          />
        </template>
        <UButton
          v-else-if="me.linked === null"
          :to="`/login?mode=signup&next=/p/${token}`"
          block
          variant="soft"
          icon="i-lucide-user-plus"
          :label="t('participant.account.create')"
          @click="onCreate"
        />
        <UButton
          v-else
          block
          variant="soft"
          icon="i-lucide-link"
          :loading="claim.isPending.value"
          :label="t('participant.account.claim')"
          @click="onClaim"
        />
      </UiCard>
      <ParticipantAnswerSheets
        v-if="answerData"
        v-model:step="answerStep"
        v-model:chosen="answerChosen"
        :choices="answerData.choices"
        :saving="saveAnswer.isPending.value"
        @confirm="onConfirmAnswer"
      />
      <ListsReuseSheet
        v-if="giftStarts"
        v-model:open="sheet.open.value"
        :lists="sheet.lists.value"
        @take="sheet.take"
        @create="sheet.create"
      />
      <UiReportLink via="personal" :token="token" />
    </template>
  </ParticipantScreen>
</template>
