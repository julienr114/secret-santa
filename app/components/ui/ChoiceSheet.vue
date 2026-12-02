<script setup lang="ts" generic="T extends string | number">
// One value among a few, in a sheet (docs/spec/v3/regles-d-ecran.md, « Un
// choix dans un panneau : toucher suffit », ticket 193, V3ChoixLangue): a
// list of buttons, one row each. Touching a row applies the choice and
// closes the sheet: no radio, no « Valider », no « Annuler ». It is closed
// by sliding it down or touching beside, changing nothing. The choice in
// force is bold dark red with a red tick at the end, `aria-current`, and
// the one that has the focus first. A choice that sends or deletes
// something does not belong here: it keeps a confirmation outside the
// sheet.

import type { Choice } from './ChoiceList.vue';
const props = defineProps<{
  title: string;
  description?: string;
  choices: Choice<T>[];
  /** The value in force now. */
  value: T;
}>();
const open = defineModel<boolean>('open', { required: true });
const emit = defineEmits<{ choose: [value: T] }>();
const rows = ref<HTMLElement | null>(null);
/**
 * Applies a row, then closes: the choice is told first, so that whoever
 * listens knows it was not a closing without one.
 * @param choice - The row touched.
 */
const pick = (choice: Choice<T>) => {
  if (choice.disabled) return;
  emit('choose', choice.value);
  open.value = false;
};
// The row in force has the focus when the sheet opens.
watch(open, async (isOpen) => {
  if (!isOpen) return;
  await nextTick();
  window.setTimeout(() => {
    rows.value
      ?.querySelector<HTMLElement>('[aria-current="true"]')
      ?.focus({ preventScroll: true });
  }, 60);
});
</script>

<template>
  <UiSheet v-model:open="open" :title="title" :description="description">
    <div
      ref="rows"
      role="group"
      :aria-label="title"
      class="-mx-4 flex flex-col pb-2"
      data-testid="choice-sheet"
    >
      <button
        v-for="choice in choices"
        :key="choice.value"
        type="button"
        class="flex w-full items-center gap-3.5 px-5 text-left not-first:border-t not-first:border-divider disabled:opacity-50"
        :class="[
          choice.hint || choice.lead
            ? 'min-h-16 text-base'
            : 'min-h-14 text-[17px]',
          choice.value === props.value
            ? 'font-bold text-primary-ink'
            : choice.hint || choice.lead
              ? 'font-semibold text-default'
              : 'font-medium text-default',
        ]"
        :aria-current="choice.value === props.value ? 'true' : undefined"
        :disabled="choice.disabled"
        data-testid="choice-row"
        @click="pick(choice)"
      >
        <UIcon
          v-if="choice.lead"
          :name="choice.lead"
          class="size-5.5 shrink-0"
          :class="choice.value === props.value ? 'text-primary' : 'text-toned'"
          aria-hidden="true"
        />
        <span class="flex min-w-0 grow flex-col gap-0.5 py-2">
          <span>{{ choice.label }}</span>
          <span
            v-if="choice.hint"
            class="text-sm leading-[1.35] font-normal text-toned"
            >{{ choice.hint }}</span
          >
        </span>
        <UIcon
          v-if="choice.icon"
          :name="choice.icon"
          class="size-5 shrink-0 text-toned"
          aria-hidden="true"
        />
        <UIcon
          v-if="choice.value === props.value"
          name="i-lucide-check"
          class="size-5 shrink-0 text-primary"
          aria-hidden="true"
        />
      </button>
    </div>
  </UiSheet>
</template>
