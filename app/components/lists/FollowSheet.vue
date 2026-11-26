<script setup lang="ts">
// « Me prévenir des nouvelles idées » (ticket 177, V3ListeSuivreChoisir):
// « Toute la liste », then each person in the order of the list, as native
// boxes. Each box applies at once; there is nothing to validate.
defineProps<{
  /** The people of the list, in their order. */
  people: { id: string; name: string }[];
  /** Whether I follow the whole list. */
  all: boolean;
  /** Whether I follow a person (the whole list follows them). */
  following: (id: string) => boolean;
}>();
const open = defineModel<boolean>('open', { required: true });
defineEmits<{ list: []; person: [id: string] }>();
const { t } = useT();
</script>

<template>
  <UiSheet v-model:open="open" :title="t('lists.visitor.follow.title')">
    <div class="-mx-4 flex flex-col pb-2" data-testid="follow-sheet">
      <label
        class="flex min-h-13 cursor-pointer items-center gap-3 px-5 text-base font-bold"
      >
        <span class="grow">{{ t('lists.visitor.follow.wholeList') }}</span>
        <input
          type="checkbox"
          class="tick size-[22px] shrink-0"
          :checked="all"
          data-testid="follow-all"
          @change="$emit('list')"
        />
      </label>
      <label
        v-for="person in people"
        :key="person.id"
        class="flex min-h-13 cursor-pointer items-center gap-3 border-t border-default px-5 text-base font-medium"
      >
        <span class="grow">{{ person.name }}</span>
        <input
          type="checkbox"
          class="tick size-[22px] shrink-0"
          :checked="following(person.id)"
          data-testid="follow-person"
          @change="$emit('person', person.id)"
        />
      </label>
    </div>
  </UiSheet>
</template>
