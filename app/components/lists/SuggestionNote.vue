<script setup lang="ts">
import type { IdeaLine } from '#server/http/lists';

// What a suggestion says of itself under its text (ticket 249,
// V3ListeIdeeAutreAjoutee): who added it, and that the person does not
// read it yet; once I offer it, what she reads of it, touched to change.
// On the person's own list, nothing: she reads the line itself, not who
// wrote or offers it.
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
const offered = computed(() => Boolean(suggestion.value?.theySee));
/** « Inès voit une surprise », for the one who offers it. */
const sees = computed(() => {
  const seen = suggestion.value?.theySee;
  if (!seen || !props.idea.mine) return '';
  const what =
    seen.kind === 'surprise'
      ? t('lists.suggestion.seesSurprise')
      : seen.kind === 'gift'
        ? t('lists.suggestion.seesGift')
        : t('lists.suggestion.seesGiftAndName');
  return t('lists.suggestion.sees', { name: props.forName, what });
});
</script>

<template>
  <!-- Pills of the row under the text (V3ListeIdeeAutreAjoutee): who
       added it, then what the person reads of it. -->
  <UiChip v-if="part === 'by' && showBy" data-testid="suggestion-by">
    {{ by
    }}<template v-if="!offered && forName">
      · {{ t('lists.suggestion.notSeen', { name: forName }) }}</template
    >
  </UiChip>
  <UiChip
    v-else-if="part === 'sees' && sees"
    kind="seen"
    icon="i-lucide-gift"
    button
    data-no-drag
    data-testid="suggestion-sees"
    @click="emit('seen')"
  >
    {{ sees }}
  </UiChip>
</template>
