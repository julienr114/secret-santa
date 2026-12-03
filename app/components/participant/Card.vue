<script setup lang="ts">
import type { Reveal } from '~/composables/queries/usePersonal';

// The card laid on the opened envelope (ticket 212, V3SantaRecto): « Tu
// offres un cadeau à », their face, their name in big, the budget, a tile
// « Ce qui lui ferait plaisir » (their list when there is one, else their
// goûts and ideas in a panel; the list itself is the ticket 218), then,
// until the party, « Remettre dans l'enveloppe », a quiet link with the eye
// crossed out. The name is where the focus goes once it is open: a screen
// reader hears « Tu offres un cadeau à Inès ».
const props = defineProps<{
  token: string;
  reveal: Reveal;
  /** The party has come: the card stays open, nothing to put back. */
  past: boolean;
}>();
const emit = defineEmits<{ putBack: [] }>();
const { t } = useT();
const head = ref<HTMLElement | null>(null);
const sheet = ref(false);
defineExpose({ focus: () => head.value?.focus({ preventScroll: true }) });
const list = computed(() => props.reveal.list ?? null);
const news = computed(() => list.value?.newIdeas ?? 0);
</script>

<template>
  <div
    class="flex flex-col items-center gap-1.5 px-4 pt-[22px] pb-1.5"
    data-testid="draw-card"
  >
    <div
      ref="head"
      tabindex="-1"
      class="flex flex-col items-center gap-1.5 outline-none"
      data-testid="receiver-head"
    >
      <span class="text-sm text-toned">{{
        t('participant.reveal.youGiveTo')
      }}</span>
      <UiAvatar :avatar="reveal.receiver.avatar" :px="72" />
      <span
        class="font-display text-[38px] leading-none font-bold break-words text-primary"
        data-testid="receiver"
        >{{ reveal.receiver.name }}</span
      >
    </div>
    <span
      v-if="reveal.budget"
      class="text-sm font-bold break-words"
      data-testid="draw-budget"
      >{{ t('participant.home.card.budget', { budget: reveal.budget }) }}</span
    >
    <div class="mt-2.5 self-stretch">
      <UiToneTile
        v-if="list || reveal.hints"
        variant="line"
        tone="lilac"
        :title="t('participant.home.card.wish.title')"
        :text="
          news > 0
            ? t('hints.result.newIdeas', { count: news })
            : t('participant.home.card.wish.text')
        "
        :to="list?.path"
        :on-press="list ? undefined : () => (sheet = true)"
        data-testid="giver-list"
      >
        <template #icon>
          <HomeListIcon :icon="{ emoji: '❄️', color: 'night' }" :size="36" />
        </template>
      </UiToneTile>
    </div>
    <button
      v-if="!past"
      type="button"
      class="inline-flex min-h-11 items-center gap-1.5 p-2 text-[13px] font-semibold text-toned"
      data-testid="put-back"
      @click="emit('putBack')"
    >
      <UIcon name="i-lucide-eye-off" class="size-[15px]" aria-hidden="true" />
      {{ t('participant.home.card.putBack') }}
    </button>
    <UiSheet
      v-if="!list && reveal.hints"
      v-model:open="sheet"
      :title="t('participant.home.card.wish.title')"
    >
      <ParticipantGiverHints
        :token="token"
        :reveal="{ ...reveal, hints: reveal.hints }"
      />
    </UiSheet>
  </div>
</template>
