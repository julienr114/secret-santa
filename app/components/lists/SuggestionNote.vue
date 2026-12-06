<script setup lang="ts">
import type { IdeaLine } from '#server/http/lists';

// What a suggestion says of itself under its text (ticket 249,
// V3ListeIdeeAutreAjoutee): who added it, and that the person does not
// read it yet; once I offer it, what she reads of it, touched to change.
// On the person's own list, nothing: she reads the line itself, not who
// wrote or offers it.
const props = defineProps<{
  idea: IdeaLine;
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
  <div
    v-if="suggestion"
    class="mt-1 flex flex-col items-start gap-0.5 text-[13px] leading-[1.4] text-toned"
    data-testid="suggestion-note"
  >
    <p data-testid="suggestion-by">
      {{ by
      }}<template v-if="!offered && forName">
        · {{ t('lists.suggestion.notSeen', { name: forName }) }}</template
      >
    </p>
    <button
      v-if="sees"
      type="button"
      class="relative flex min-h-6 items-center gap-1.5 text-left after:absolute after:inset-x-0 after:-inset-y-[10px]"
      data-no-drag
      data-testid="suggestion-sees"
      @click="emit('seen')"
    >
      <UIcon
        name="i-lucide-gift"
        class="size-3.5 shrink-0"
        aria-hidden="true"
      />
      {{ sees }}
    </button>
  </div>
</template>
