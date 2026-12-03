<script setup lang="ts">
import type { Reveal } from '~/composables/queries/usePersonal';

// The tile « Ce qui lui ferait plaisir · Ses goûts et ses idées de cadeaux »
// (tickets 212, 218, 225), on the card of the result and on the card of a
// draw made outside the app: it opens their list when there is one, else
// the same page without a list behind it (Q-105).
const props = defineProps<{
  token: string;
  reveal: Pick<Reveal, 'list'>;
}>();
const { t } = useT();
const list = computed(() => props.reveal.list ?? null);
const news = computed(() => list.value?.newIdeas ?? 0);
</script>

<template>
  <UiToneTile
    variant="line"
    tone="lilac"
    :title="t('participant.home.card.wish.title')"
    :text="
      news > 0
        ? t('hints.result.newIdeas', { count: news })
        : t('participant.home.card.wish.text')
    "
    :to="list?.path ?? `/p/${token}/gouts`"
    data-testid="giver-list"
  >
    <template #icon>
      <HomeListIcon :icon="{ emoji: '❄️', color: 'night' }" :size="36" />
    </template>
  </UiToneTile>
</template>
