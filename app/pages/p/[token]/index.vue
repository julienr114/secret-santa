<script setup lang="ts">
import { useSeen } from '~/composables/queries/useNews';
import { isIsoDay } from '#server/utils/rules';
import {
  countdown,
  envelopeStage,
  frise,
  gameTile,
  giftBoxState,
  organizerSign,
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
import { useClaimMutation } from '~/composables/queries/useAuth';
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
/** A touch on the envelope: the opening is played, even if the card came out at once before. */
const onTouch = () => {
  instant.value = false;
  onReveal();
};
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
/** Back from a list with the card open: once; « Remettre » then closes it. */
const fromList = ref(route.query.carte === '1');
onMounted(() => {
  mounted.value = true;
});
watch(
  () =>
    mounted.value &&
    // Back from the list of the one I give to (ticket 224): the card is open.
    (after.value || fromList.value) &&
    Boolean(me.value?.revealed) &&
    me.value?.phase !== 'waiting' &&
    !opened.value &&
    !reveal.value,
  (go) => {
    if (!go) return;
    fromList.value = false;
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
const sign = computed(() => {
  const said = organizerSign(me.value?.organizer?.names ?? []);
  return said
    ? t(`participant.home.before.${said.key}`, said.params)
    : t('participant.home.before.sign', { count: organizers.value });
});

const organizerName = computed(() => me.value?.organizer?.name ?? null);
/** The sentence in bold of the welcome without an account (ticket 223). */
const welcomeState = computed(() => {
  const who = organizerName.value;
  const mid = who ?? t('participant.welcome.whoMid');
  const answer = me.value?.answer;
  switch (stage.value) {
    case 'before':
      return t('participant.welcome.before', {
        // A name keeps its capital; « Ton organisateur » follows the colon.
        sign: me.value?.organizer
          ? sign.value
          : sign.value.charAt(0).toLowerCase() + sign.value.slice(1),
      });
    case 'closed':
      return t('participant.welcome.closed');
    case 'answer': {
      if (!answer) return '';
      const waiting = answer.total - answer.answered;
      if (!answer.given) {
        return t('participant.welcome.elsewhere', {
          who: who ?? t('participant.welcome.whoStart'),
          whoMid: mid,
        });
      }
      return waiting > 0
        ? t('participant.welcome.waiting', { count: waiting })
        : '';
    }
    default:
      return '';
  }
});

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
const gift = computed(() => giftBoxState(me.value?.myList ?? null));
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
const showGame = computed(() => !palmares.value && gameText.value !== null);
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
      <!-- Without an account (ticket 223): the timeline on top, then a head
           that welcomes. -->
      <template v-if="!loggedIn">
        <ParticipantFrise
          :steps="timeline.steps"
          :progress="timeline.progress"
          :label="t('participant.home.steps.label')"
        />
        <ParticipantWelcome
          :name="me.firstName"
          :avatar="me.avatar"
          :who="organizerName ?? t('participant.welcome.whoStart')"
          :group="me.groupName"
          :day="after ? '' : partyDay(me.eventDate, locale, false)"
          :countdown="countdownText"
          :note="me.guardianMessage"
          :state="welcomeState"
        >
          <template #aside>
            <ParticipantNotMe
              :token="token"
              :name="me.firstName"
              :who="organizerName ?? t('participant.welcome.whoMid')"
            />
          </template>
        </ParticipantWelcome>
      </template>
      <ParticipantHead
        v-if="loggedIn"
        :title="me.groupName"
        :countdown="countdownText"
        :line="dateLine"
        :note="me.guardianMessage"
      />
      <ParticipantFrise
        v-if="loggedIn"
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
        <!-- Before the draw: the box says so; without an account the welcome
             says it already. -->
        <template v-if="stage === 'before'">
          <UiToneTile
            v-if="loggedIn"
            variant="box"
            inert
            tone="coral"
            emoji="⏳"
            :title="t('participant.home.before.title')"
            :text="sign"
            data-testid="draw-card"
          />
        </template>
        <ParticipantAnswer
          v-else-if="stage === 'answer' && me.answer"
          :token="token"
          :answer="me.answer"
          :organizer="me.organizer?.name ?? null"
          :organizers="organizers"
          :busy="openAnswer.isPending.value"
          @answer="onAnswer"
        />
        <ParticipantEnvelope
          v-else
          :open="out"
          :instant="instant || Boolean(drawn)"
          :busy="revealMutation.isPending.value"
          @touch="onTouch"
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
            :emoji="gift === 'none' ? '✏️' : undefined"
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

      <!-- Without an account: what one adds (ticket 223), then the offer to
           install the app on a phone. -->
      <template v-if="!loggedIn">
        <ParticipantUnlock :next="route.fullPath" />
        <ParticipantInstall />
      </template>
      <UiCard
        v-else-if="me.linked === 'free'"
        padding="lg"
        class="flex flex-col gap-3"
        data-testid="account-invite"
      >
        <p class="font-display text-lg font-bold">
          {{ t('participant.account.title') }}
        </p>
        <p class="text-sm text-muted">
          {{ t('participant.account.bodyClaim') }}
        </p>
        <UButton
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
