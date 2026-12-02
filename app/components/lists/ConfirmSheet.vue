<script setup lang="ts">
// A question before a step that narrows who sees a list (docs/spec/v3/
// listes.md, « Resserrer le partage »; V3ListeQuiRetirer): what it does,
// who loses the list and who ticked a gift, and one button that takes the
// step. Closing it, by sliding it down or touching beside, cancels: no
// « Annuler ».
defineProps<{
  title: string;
  text: string;
  submit: string;
  busy?: boolean;
}>();
const open = defineModel<boolean>('open', { required: true });
const emit = defineEmits<{ confirm: [] }>();
</script>

<template>
  <UiSheet v-model:open="open" :title="title" :busy="busy">
    <p class="text-[15px] leading-[1.45]" data-testid="share-confirm-text">
      {{ text }}
    </p>
    <template #footer>
      <UButton
        block
        variant="outline"
        class="h-12 justify-center rounded-md text-[15px] font-bold"
        :loading="busy"
        :label="submit"
        data-testid="share-confirm-submit"
        @click="emit('confirm')"
      />
    </template>
  </UiSheet>
</template>
