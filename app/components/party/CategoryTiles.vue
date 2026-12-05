<script setup lang="ts">
import {
  CATEGORY_DEFAULTS,
  PARTY_CATEGORIES,
  type PartyCategory,
} from '#shared/utils/categories';

// « Pour quelle occasion ? »: the six categories in tiles, one chosen (the
// creation of an event, ticket 243 for a Secret Santa).
defineProps<{ modelValue: PartyCategory | null; label: string }>();
const emit = defineEmits<{ 'update:modelValue': [category: PartyCategory] }>();
const { tk } = useT();
</script>

<template>
  <div role="radiogroup" :aria-label="label" class="grid grid-cols-3 gap-2">
    <button
      v-for="category in PARTY_CATEGORIES"
      :key="category"
      type="button"
      role="radio"
      :aria-checked="modelValue === category"
      class="flex min-h-20 flex-col items-center justify-center gap-1 rounded-2xl bg-default text-sm font-semibold ring-1 ring-default"
      :class="modelValue === category ? 'ring-2 ring-primary' : ''"
      :data-testid="`category-${category}`"
      @click="emit('update:modelValue', category)"
    >
      <UiEmoji :emoji="CATEGORY_DEFAULTS[category].emoji" class="text-2xl" />
      {{ tk(`party.category.${category}`) }}
    </button>
  </div>
</template>
