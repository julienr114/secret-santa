<script setup lang="ts">
import type { Reveal } from '~/composables/queries/usePersonal';
import { giverPortrait, portraitTexts } from '#shared/utils/hints';

// « Pour t'aider à choisir », under the result (docs/spec/v3/
// secret-santa.md, « Le résultat », V3TirageVersListe): her tastes, in
// sentences (« Inès préfère : »…) and texts, from her « Moi » card; the
// ideas she left before the V3 when she has no account. With nothing at
// all, « Inès n'a encore rien écrit. » and « Lui demander des idées »,
// once per draw: a sheet says what will happen, then the request leaves
// at once, anonymous, even once the draw is revealed (ticket 110).
const props = defineProps<{
  token: string;
  reveal: Pick<
    Reveal,
    'receiver' | 'list' | 'receiverHasEmail' | 'requesterHasEmail'
  > & { hints: NonNullable<Reveal['hints']> };
}>();
const { t, tk } = useT();
const sentNow = ref<boolean | null>(null);

const hints = computed(() => props.reveal.hints);
const name = computed(() => props.reveal.receiver.name);
const said = computed(() =>
  giverPortrait(hints.value.portrait.answers, hints.value.mode),
);
/** Second hand and surprise, in one paragraph. */
const sentences = computed(() =>
  [
    said.value.secondHand &&
      tk(`hints.giver.secondHand.${said.value.secondHand}`),
    said.value.surprise &&
      tk(`hints.giver.surprise.${said.value.surprise}`, { name: name.value }),
  ]
    .filter(Boolean)
    .join(' '),
);
const answered = computed(
  () =>
    said.value.prefers.length > 0 ||
    Boolean(sentences.value) ||
    said.value.indifferent.length > 0,
);
const texts = computed(() => portraitTexts(hints.value.portrait.texts));
const ideas = computed(() => hints.value.ideas);
const empty = computed(
  () => !answered.value && texts.value.length === 0 && ideas.value.length === 0,
);
/** Asked now, or earlier in this draw. */
const requested = computed(
  () => hints.value.requested || sentNow.value !== null,
);
/** Whether the receiver got an email: known for sure once just sent. */
const emailed = computed(() => sentNow.value ?? props.reveal.receiverHasEmail);
const sheetOpen = ref(false);
</script>

<template>
  <div class="flex flex-col gap-3.5" data-testid="giver-hints">
    <div class="flex flex-col gap-0.5">
      <div class="flex items-center gap-2">
        <h2 class="font-display text-xl font-bold">
          {{ t('hints.result.title') }}
        </h2>
      </div>
    </div>
    <template v-if="!empty">
      <div
        v-if="answered"
        class="flex flex-col gap-1.5 text-[15px] leading-[1.45]"
        data-testid="giver-portrait"
      >
        <template v-if="said.prefers.length > 0">
          <p>{{ t('hints.giver.prefers', { name }) }}</p>
          <ul class="flex list-disc flex-col gap-0.5 pl-5">
            <li v-for="line in said.prefers" :key="line.question">
              {{ tk(`hints.giver.choices.${line.question}.${line.answer}`) }}
            </li>
          </ul>
        </template>
        <p v-if="sentences">{{ sentences }}</p>
        <p
          v-for="question in said.indifferent"
          :key="question"
          class="text-toned"
        >
          {{
            t('hints.giver.indifferent', {
              subject: tk(`hints.giver.subjects.${question}`),
            })
          }}
        </p>
      </div>
      <div v-for="block in texts" :key="block.key" class="flex flex-col gap-1">
        <p class="text-xs font-bold tracking-[0.04em] text-toned uppercase">
          {{ tk(`hints.texts.${block.key}.giver`) }}
        </p>
        <p class="leading-[1.45] break-words">{{ block.text }}</p>
      </div>
      <div v-if="ideas.length > 0" class="flex flex-col gap-1">
        <p class="text-xs font-bold tracking-[0.04em] text-toned uppercase">
          {{ t('hints.ideas.giver') }}
        </p>
        <ParticipantWishList :wishes="ideas" class="mt-1" />
      </div>
    </template>
    <UiNotice
      v-else-if="requested"
      variant="positive"
      icon="i-lucide-send"
      data-testid="hints-request-sent"
    >
      <span>
        <strong>{{ t('hints.result.sent') }}</strong>
        {{
          emailed
            ? t('hints.result.sentEmail', { name })
            : t('hints.result.sentPage', { name })
        }}
        {{
          reveal.requesterHasEmail
            ? t('hints.result.willEmail')
            : t('hints.result.willSee')
        }}
      </span>
    </UiNotice>
    <template v-else>
      <p class="text-[15px] leading-[1.45] text-toned">
        {{ t('hints.result.nothing', { name }) }}
      </p>
      <UButton
        block
        size="xl"
        variant="outline"
        icon="i-lucide-message-circle-question"
        class="min-h-12 justify-center font-bold"
        :label="t('hints.result.ask')"
        @click="sheetOpen = true"
      />
      <p class="-mt-1.5 text-center text-[13px] leading-[1.4] text-toned">
        {{ t('hints.result.askHint') }}
      </p>
    </template>

    <ParticipantAskSheet
      v-model:open="sheetOpen"
      nested
      :token="token"
      :name="name"
      :receiver-has-email="reveal.receiverHasEmail"
      @sent="(emailed) => (sentNow = emailed)"
    />
  </div>
</template>
