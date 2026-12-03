<script setup lang="ts">
import type { Reveal } from '~/composables/queries/usePersonal';

// The tile « Ce qui lui ferait plaisir · Ses goûts et ses idées de cadeaux »
// (tickets 212, 218, 225), on the card of the result and on the card of a
// draw made outside the app: their list when there is one, else a panel
// with their tastes and « Lui demander des idées » (Q-105).
const props = defineProps<{
  token: string;
  reveal: Pick<
    Reveal,
    'receiver' | 'list' | 'hints' | 'receiverHasEmail' | 'requesterHasEmail'
  >;
}>();
const { t } = useT();
const sheet = ref(false);
const list = computed(() => props.reveal.list ?? null);
const news = computed(() => list.value?.newIdeas ?? 0);
</script>

<template>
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
</template>
