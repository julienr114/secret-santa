<script setup lang="ts">
import type { Avatar } from '#server/utils/avatars';

// Choosing a guess (README 22.17, maquettes DevineChoisir and
// DevineChoisirPaire): the people one may name, the one chosen checked,
// and, for someone already named for another, where the guess comes
// from (« Ton pronostic pour Hugo : le choisir le déplace ici »). « Effacer
// ce pronostic » takes it back. A tap saves.
export type GuessOption = {
  id: string;
  name: string;
  avatar: Avatar;
  /** Already named for someone else: who, as the sheet says it. */
  movedFrom?: string;
};
const props = defineProps<{
  title: string;
  description: string;
  options: GuessOption[];
  /** The person guessed now, if any. */
  current: string | null;
  saving: boolean;
}>();
const open = defineModel<boolean>('open', { required: true });
const emit = defineEmits<{ choose: [giverId: string | null] }>();
const { t } = useT();
const choices = computed(() =>
  props.options.map((option) => ({
    value: option.id,
    label: option.name,
    hint: option.movedFrom,
    avatar: option.avatar,
  })),
);
</script>

<template>
  <UiSheet
    v-model:open="open"
    :title="title"
    :description="description"
    :busy="saving"
  >
    <UiChoiceList
      :model-value="current ?? ''"
      :choices="choices"
      :label="title"
      :disabled="saving"
      data-testid="guess-options"
      @update:model-value="emit('choose', $event)"
    />
    <template #footer>
      <button
        v-if="current"
        type="button"
        class="flex min-h-11 items-center justify-center text-[15px] font-semibold text-toned underline"
        :disabled="saving"
        data-testid="guess-clear"
        @click="emit('choose', null)"
      >
        {{ t('participant.game.clear') }}
      </button>
    </template>
  </UiSheet>
</template>
