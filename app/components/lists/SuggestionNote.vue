<script setup lang="ts">
import type { IdeaLine } from '#server/http/lists';
import { namesPart } from '#shared/utils/lines';
import { seesPill } from '#shared/utils/suggestionPills';
import { namesInOne } from '~/utils/givers';

// What a suggestion says of itself under its text (ticket 249,
// V3ListeIdeeAutreAjoutee, ticket 252): who added it, and what the person
// reads of it, touched to change by one who may. Those who hold the list
// and the person read the line itself as its author chose, not this.
const props = defineProps<{
  idea: IdeaLine;
  /** Which pill: who added it, or what the person reads of it. */
  part: 'by' | 'sees';
  /** The person the idea is for; nobody on a list without people. */
  forName: string;
}>();
const emit = defineEmits<{ seen: [] }>();
const { t, tk } = useT();
const suggestion = computed(() => props.idea.suggestion);
/** « Proposée par Lou », « Proposée par toi », « Proposée par quelqu'un ». */
const by = computed(() => {
  const one = suggestion.value;
  if (!one) return '';
  if (one.mine) return t('lists.suggestion.byMe');
  return one.by
    ? t('lists.suggestion.by', { name: one.by })
    : t('lists.suggestion.byAnonymous');
});
/** The author who offers it knows it is theirs: « Tu l'offres » says it. */
const showBy = computed(() => !(suggestion.value?.mine && props.idea.mine));
/** What I chose that they read of it, when I wrote it or I offer it. */
const mineChoice = computed(() =>
  suggestion.value?.mine
    ? suggestion.value.sees
    : (props.idea.mine?.whatTheySee ?? null),
);
/** « Camille et Hugo voient ta proposition »: the words of the pill. */
const sees = computed(() => {
  const one = suggestion.value;
  if (!one || one.hiddenTo.length === 0) return null;
  const pill = seesPill({
    seen: one.theySee,
    mine: mineChoice.value,
    offered: props.idea.mine !== null || props.idea.view.kind !== 'free',
  });
  const names = namesPart('lists.suggestion.names', one.hiddenTo);
  return {
    icon: pill.icon === 'hidden' ? 'i-lucide-gift' : 'i-lucide-eye',
    text: tk(`lists.suggestion.pill.${pill.key}`, {
      names: tk(names.key, names.params),
      who: namesInOne(pill.who, t('lists.share.and')),
      count: one.hiddenTo.length,
    }),
  };
});
/** I may change it: I wrote it, or I offer it. */
const mayChoose = computed(() => props.idea.can.includes('chooseWhatTheySee'));
</script>

<template>
  <!-- Pills of the row under the text (V3ListeIdeeAutreAjoutee): who
       added it, then what the person reads of it. -->
  <UiChip v-if="part === 'by' && showBy" data-testid="suggestion-by">{{
    by
  }}</UiChip>
  <UiChip
    v-else-if="part === 'sees' && sees"
    kind="seen"
    :icon="sees.icon"
    :button="mayChoose"
    :opens="mayChoose"
    :data-no-drag="mayChoose ? '' : undefined"
    data-testid="suggestion-sees"
    @click="mayChoose && emit('seen')"
  >
    {{ sees.text }}
  </UiChip>
</template>
