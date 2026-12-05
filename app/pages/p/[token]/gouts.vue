<script setup lang="ts">
import {
  useOpenDrawQuery,
  usePersonalQuery,
  useResultMutation,
  type Reveal,
} from '~/composables/queries/usePersonal';

// The page of the one I give to when they have no published list (ticket
// 218, Q-105, V3ListeTireeGoutsSeuls): the same page as the list opened from
// the draw, with no list behind it: their face, their name in big, the
// budget, their tastes (those of their « Moi » card), « Ses idées de
// cadeaux » (the ones left before the V3, if any), and « Lui demander des
// idées ». Nothing to open further: no « Voir toute la liste ».
const route = useRoute();
const token = computed(() => String(route.params.token));
const personal = usePersonalQuery(token);
const { t } = useT();
const opened = ref<Reveal | null>(null);
const failure = ref<unknown>(null);
const result = useResultMutation(token);
// A draw made elsewhere: the one they named is in the page already. Else
// the result is read again, not counted (the touch of the envelope counts).
const elsewhere = computed(() => personal.data.value?.answer?.result ?? null);
// The draw revealed to the whole group: read from there, nothing to touch.
const drawRevealed = computed(
  () =>
    Boolean(personal.data.value?.drawRevealed) &&
    personal.data.value?.phase !== 'waiting',
);
const openDraw = useOpenDrawQuery(token, () => drawRevealed.value);
onMounted(() => {
  if (personal.data.value?.answer?.result || drawRevealed.value) return;
  result.mutate(undefined, {
    onSuccess: (data) => {
      opened.value = data;
    },
    onError: (error) => {
      failure.value = error;
    },
  });
});
const reveal = computed(() => {
  const named = elsewhere.value;
  const state = personal.data.value;
  if (named && state) return { ...named, budget: state.budget };
  return drawRevealed.value ? (openDraw.data.value ?? null) : opened.value;
});
const askOpen = ref(false);
const askedNow = ref<boolean | null>(null);
const hints = computed(() => reveal.value?.hints ?? null);
const asked = computed(
  () => Boolean(hints.value?.requested) || askedNow.value !== null,
);
const member = computed(() => ({
  firstName: reveal.value?.receiver.name ?? '',
  answers: hints.value?.portrait.answers ?? {},
  texts: hints.value?.portrait.texts ?? {},
}));
const ideas = computed(() => hints.value?.ideas ?? []);
</script>

<template>
  <ParticipantScreen
    :token="token"
    :back="`/p/${token}?carte=1`"
    :pending="!reveal && !failure"
    :error="failure ?? personal.error.value"
    :skeleton="['title', 'list']"
  >
    <section
      v-if="reveal"
      class="list-person relative flex flex-col gap-0.5"
      data-testid="draw-listless"
    >
      <ListsPersonThread />
      <header class="flex items-center gap-2.5">
        <UiAvatar :avatar="reveal.receiver.avatar" :px="40" class="shrink-0" />
        <div class="flex min-w-0 flex-col gap-0.5">
          <h1
            class="font-display text-[30px] leading-[1.1] font-bold break-words"
            data-testid="draw-person"
          >
            {{ reveal.receiver.name }}
          </h1>
          <p
            v-if="reveal.budget"
            class="text-sm text-toned"
            data-testid="draw-budget"
          >
            {{ t('participant.home.card.budget', { budget: reveal.budget }) }}
          </p>
        </div>
      </header>
      <ListsTasteThread :member="member" airy show-empty />
      <ListsIdeasTitle big :title="t('lists.thread.ideasTheirs')" />
      <div
        class="flex flex-col gap-3 pt-1 pb-2 pl-[50px]"
        data-testid="no-idea"
      >
        <ParticipantWishList v-if="ideas.length > 0" :wishes="ideas" />
        <template v-else>
          <p class="text-[15px] leading-[1.4] text-toned">
            {{ t('lists.thread.noIdea') }}
          </p>
          <UiNotice
            v-if="hints && asked"
            variant="positive"
            icon="i-lucide-send"
            data-testid="hints-request-sent"
          >
            <span>
              <strong>{{ t('hints.result.sent') }}</strong>
              {{
                (askedNow ?? reveal.receiverHasEmail)
                  ? t('hints.result.sentEmail', { name: reveal.receiver.name })
                  : t('hints.result.sentPage', { name: reveal.receiver.name })
              }}
              {{
                reveal.requesterHasEmail
                  ? t('hints.result.willEmail')
                  : t('hints.result.willSee')
              }}
            </span>
          </UiNotice>
          <UiToneTile
            v-else-if="hints"
            variant="box"
            tone="pink"
            emoji="💬"
            :title="t('lists.thread.askTitle')"
            :text="t('lists.thread.askText')"
            :on-press="() => (askOpen = true)"
            data-testid="ask-ideas"
          />
        </template>
        <ParticipantDrawNote
          :token="token"
          :name="reveal.receiver.name"
          :note="reveal.note"
        />
      </div>
    </section>
    <ParticipantAskSheet
      v-if="reveal"
      v-model:open="askOpen"
      :token="token"
      :name="reveal.receiver.name"
      :receiver-has-email="reveal.receiverHasEmail"
      @sent="(emailed) => (askedNow = emailed)"
    />
  </ParticipantScreen>
</template>
