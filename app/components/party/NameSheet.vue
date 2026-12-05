<script setup lang="ts">
// « Le nom » (ticket 241, evenement-nom-apercu): the name of an event in a
// sheet, a field prefilled and a line that says the change is written to
// its journal. Empty, « Valider » does nothing.
const props = defineProps<{ name: string; loading?: boolean }>();
const open = defineModel<boolean>('open', { required: true });
const emit = defineEmits<{ save: [name: string] }>();
const { t } = useT();
const typed = ref(props.name);
watch(open, (now) => {
  if (now) typed.value = props.name;
});
const onSubmit = () => {
  const name = typed.value.trim();
  if (name) emit('save', name);
};
</script>

<template>
  <UiSheet
    v-model:open="open"
    :title="t('party.rename.title')"
    :description="t('party.rename.description')"
    :busy="loading"
  >
    <form
      id="party-name-form"
      class="flex flex-col gap-1.5 py-1"
      @submit.prevent="onSubmit"
    >
      <label for="party-name" class="text-[15px] font-semibold">{{
        t('party.rename.label')
      }}</label>
      <UInput
        id="party-name"
        v-model="typed"
        size="xl"
        :maxlength="100"
        autocomplete="off"
        class="w-full"
        :ui="{ base: 'h-12 text-base' }"
        data-testid="party-name-input"
      />
      <p class="text-[13px] text-toned">{{ t('party.rename.note') }}</p>
    </form>
    <template #footer>
      <UButton
        type="submit"
        form="party-name-form"
        block
        size="xl"
        class="h-13 justify-center text-[17px] font-bold"
        :disabled="!typed.trim()"
        :loading="loading"
        :label="t('common.actions.validate')"
        data-testid="party-name-save"
      />
      <UButton
        block
        variant="ghost"
        color="neutral"
        size="xl"
        class="h-11 justify-center font-bold"
        :label="t('common.actions.cancel')"
        @click="open = false"
      />
    </template>
  </UiSheet>
</template>
