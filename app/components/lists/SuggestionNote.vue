<script setup lang="ts">
import type { IdeaLine } from '#server/http/lists';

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
const { t } = useT();
const suggestion = computed(() => props.idea.suggestion);
/** « Ajoutée par Lou », « Ajoutée par toi », « Ajoutée par quelqu'un ». */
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
/** « Inès voit une surprise »: what the person reads of it, for everyone who reads it whole. */
const sees = computed(() => {
  const seen = suggestion.value?.theySee;
  if (!seen) return '';
  const what =
    seen.kind === 'surprise'
      ? t('lists.suggestion.seesSurprise')
      : seen.kind === 'gift'
        ? t('lists.suggestion.seesGift')
        : t('lists.suggestion.seesGiftAndName');
  return t('lists.suggestion.sees', { name: props.forName, what });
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
    icon="i-lucide-gift"
    :button="mayChoose"
    :data-no-drag="mayChoose ? '' : undefined"
    data-testid="suggestion-sees"
    @click="mayChoose && emit('seen')"
  >
    {{ sees }}
  </UiChip>
</template>
