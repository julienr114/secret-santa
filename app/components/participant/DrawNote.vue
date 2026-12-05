<script setup lang="ts">
import { IDEA_TEXT_MAX } from '#server/utils/lists';
import {
  useDeleteDrawNoteMutation,
  useDrawNoteMutation,
} from '~/composables/queries/usePersonal';

// « J'offre autre chose à Inès » without a list (ticket 232,
// V3ListeTireeGoutsSeuls): a note tied to my draw, which only I read. A
// dashed plus and « Note ici ce que tu lui offres »; written, the line says
// « Tu offres hors liste de cadeaux : … » with « Modifier » and
// « Supprimer » in quiet text. On the list of the one I drew, a note
// already written stays at the same place (`only-written`).
const props = defineProps<{
  token: string;
  /** The first name of the one I drew. */
  name: string;
  /** The note as the page was read, or null. */
  note: string | null | undefined;
  /** Shows nothing until a note exists. */
  onlyWritten?: boolean;
}>();
const { t } = useT();
const toast = useMessages();
const errorMessage = useErrorMessage();
const save = useDrawNoteMutation(() => props.token);
const remove = useDeleteDrawNoteMutation(() => props.token);
// What this page changed, over what it was read with.
const changed = ref<{ text: string | null } | null>(null);
const shown = computed(() =>
  changed.value ? changed.value.text : (props.note ?? null),
);
const writing = ref(false);
const text = ref('');
const field = ref<HTMLInputElement | null>(null);
const start = async () => {
  text.value = shown.value ?? '';
  writing.value = true;
  await nextTick();
  field.value?.focus();
};
/** Says the note; an empty line takes it back to what it was. */
const commit = () => {
  const words = text.value.trim();
  writing.value = false;
  if (!words || words === shown.value) return;
  save.mutate(words, {
    onSuccess: () => {
      changed.value = { text: words };
    },
    onError: (error) => {
      writing.value = true;
      toast.failed(errorMessage(error));
    },
  });
};
const onRemove = () =>
  remove.mutate(undefined, {
    onSuccess: () => {
      changed.value = { text: null };
    },
    onError: (error) => toast.failed(errorMessage(error)),
  });
</script>

<template>
  <div
    v-if="writing"
    class="ml-10 flex flex-col gap-1 rounded-[16px] bg-default p-2.5 shadow-line-card"
    data-testid="draw-note-writing"
  >
    <input
      ref="field"
      v-model="text"
      type="text"
      enterkeyhint="done"
      :maxlength="IDEA_TEXT_MAX"
      class="w-full bg-transparent text-base leading-[1.45] font-semibold outline-none"
      :aria-label="t('lists.visitor.offListAction', { name })"
      data-testid="draw-note-field"
      @keydown.enter.prevent="commit"
      @blur="commit"
    />
  </div>
  <div
    v-else-if="shown"
    class="flex flex-col pb-2 pl-[50px]"
    data-testid="draw-note"
  >
    <p class="text-base leading-[1.45]" data-testid="draw-note-text">
      {{ t('lists.visitor.myOffList', { text: shown }) }}
    </p>
    <div class="flex gap-4">
      <button
        type="button"
        class="flex min-h-11 items-center text-sm font-bold text-toned"
        data-testid="draw-note-edit"
        @click="start"
      >
        {{ t('lists.offList.edit') }}
      </button>
      <button
        type="button"
        class="flex min-h-11 items-center text-sm font-bold text-toned"
        :disabled="remove.isPending.value"
        data-testid="draw-note-remove"
        @click="onRemove"
      >
        {{ t('lists.doc.removeLine') }}
      </button>
    </div>
  </div>
  <button
    v-else-if="!onlyWritten"
    type="button"
    class="ml-[9px] flex min-h-11 items-start gap-[19px] py-2.5 text-left"
    data-testid="draw-note-action"
    @click="start"
  >
    <span
      class="relative z-1 mt-px flex size-[22px] shrink-0 items-center justify-center rounded-sm border-2 border-dashed border-accented bg-page text-primary-ink"
      aria-hidden="true"
    >
      <UIcon name="i-lucide-plus" class="size-3.5" />
    </span>
    <span class="min-w-0 grow text-base leading-[1.45]">
      <span class="font-bold text-primary-ink">{{
        t('lists.visitor.offListAction', { name })
      }}</span>
      <span class="block text-[13px] leading-[1.4] text-toned">{{
        t('lists.offList.noteHint')
      }}</span>
    </span>
  </button>
</template>
