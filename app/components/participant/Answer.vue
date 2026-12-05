<script setup lang="ts">
import type { PersonalState } from '~/composables/queries/usePersonal';
import { discGradient } from '~/utils/tones';

// A draw made outside the app (ticket 225, V3SantaHorsAppli, V3SantaHorsAppliDit),
// in place of the envelope. Not answered yet: a card, 🤫 on a coral round,
// « À qui offres-tu un cadeau ? », « Personne d'autre ne le saura, pas même
// Hugo », the button « Dire à qui j'offre ». Answered: their face,
// « C'est noté : tu offres un cadeau à Inès », the tile « Ce qui lui ferait
// plaisir », and a quiet « Corriger ma réponse ».
const props = defineProps<{
  token: string;
  answer: NonNullable<PersonalState['answer']>;
  organizer: string | null;
  organizers: number;
  busy: boolean;
}>();
const emit = defineEmits<{ answer: [] }>();
const { t } = useT();
const secret = computed(() =>
  props.organizer
    ? t('participant.answer.card.secret', { name: props.organizer })
    : t('participant.answer.card.secretOrganizers', {
        count: props.organizers,
      }),
);
</script>

<template>
  <UiCard
    v-if="answer.result"
    as="div"
    padding="none"
    class="flex flex-col items-center gap-3 p-5"
    data-testid="answer-done"
  >
    <div class="flex w-full items-center gap-3">
      <UiAvatar :avatar="answer.result.receiver.avatar" :px="48" />
      <div class="flex min-w-0 flex-col">
        <span class="text-sm text-toned">{{
          t('participant.answer.card.noted')
        }}</span>
        <span
          class="font-display text-[30px] leading-[1.1] font-bold break-words text-primary"
          data-testid="receiver"
          >{{ answer.result.receiver.name }}</span
        >
      </div>
    </div>
    <ParticipantWishTile
      class="self-stretch"
      :token="token"
      :reveal="answer.result"
    />
    <button
      type="button"
      class="min-h-11 p-2 text-[13px] font-semibold text-toned"
      :disabled="busy"
      data-testid="answer-open"
      @click="emit('answer')"
    >
      {{ t('participant.answer.card.fix') }}
    </button>
  </UiCard>
  <UiCard
    v-else
    as="div"
    padding="none"
    class="flex flex-col items-center gap-2 px-5 py-6 text-center"
    data-testid="answer-card"
  >
    <span
      class="flex size-12 items-center justify-center rounded-full text-[24px]"
      :style="{ backgroundImage: discGradient('coral') }"
      aria-hidden="true"
      ><UiEmoji emoji="🤫"
    /></span>
    <span class="text-base font-bold">{{
      t('participant.answer.card.title')
    }}</span>
    <span class="text-[13px] leading-[1.4] text-toned">{{ secret }}</span>
    <UButton
      class="mt-1.5 min-h-11 justify-center rounded-full px-6 font-bold"
      :loading="busy"
      :label="t('participant.answer.card.action')"
      data-testid="answer-open"
      @click="emit('answer')"
    />
  </UiCard>
</template>
