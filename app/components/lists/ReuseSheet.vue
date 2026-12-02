<script setup lang="ts">
import { forWhom } from '#shared/utils/lines';
import { panelIcons } from '#shared/utils/lists';
import type { ReusableList } from '~/composables/queries/useReuse';

// « Quelle liste de cadeaux ? » (V3TirageReprendre, V3ListeReprendre,
// docs/spec/v3/listes.md, ticket 204): when I hold a list in another
// occasion, the panel that asks which list to put here. « Reprendre une
// liste de cadeaux », one row per list, then « Créer une nouvelle liste
// de cadeaux ». Touching a row is enough: no « Continuer ». A row shows
// the icons of all the people of the list, 3 at most, or 2 and « +N ».
defineProps<{ lists: ReusableList[] }>();
const open = defineModel<boolean>('open', { required: true });
const emit = defineEmits<{ take: [id: string]; create: [] }>();
const { t } = useT();
const { part } = useLineText();

/** « Pour Léo, Zoé et moi · Chez Mamie »: whom it is for, where it is. */
const subtitle = (list: ReusableList): string =>
  [
    ...(forWhom(list.people) ? [part(forWhom(list.people)!)] : []),
    list.occasions.join(', '),
  ]
    .filter(Boolean)
    .join(' · ');

const ROW = 'flex min-h-16 w-full items-center gap-3.5 px-5 py-2 text-left';
/** Touching a row applies it and closes: the choice is told first. */
const pick = (run: () => void) => {
  run();
  open.value = false;
};
</script>

<template>
  <UiSheet v-model:open="open" :title="t('lists.reuse.title')">
    <div
      role="group"
      :aria-label="t('lists.reuse.title')"
      class="-mx-4 flex flex-col pb-2"
      data-testid="reuse-sheet"
    >
      <p
        class="px-5 pt-3 pb-1.5 text-xs font-bold tracking-[0.04em] text-toned uppercase"
      >
        {{ t('lists.reuse.take') }}
      </p>
      <button
        v-for="list in lists"
        :key="list.id"
        type="button"
        :class="[ROW, 'border-t border-divider']"
        data-testid="reuse-list"
        @click="pick(() => emit('take', list.id))"
      >
        <span class="flex shrink-0 items-center">
          <UiAvatar
            v-for="(avatar, index) in panelIcons(list.avatars).shown"
            :key="index"
            :avatar="avatar"
            :px="30"
            flat
            class="ring-2 ring-default"
            :class="index > 0 ? '-ml-2.5' : ''"
          />
          <span
            v-if="panelIcons(list.avatars).more > 0"
            class="-ml-2.5 flex size-7.5 items-center justify-center rounded-full bg-divider text-xs font-bold text-toned ring-2 ring-default"
            aria-hidden="true"
            >+{{ panelIcons(list.avatars).more }}</span
          >
        </span>
        <span class="flex min-w-0 grow flex-col gap-0.5">
          <span class="text-base font-semibold">{{
            list.title || t('lists.resume.untitled')
          }}</span>
          <span class="text-sm leading-[1.35] text-toned">{{
            subtitle(list)
          }}</span>
        </span>
      </button>
      <button
        type="button"
        :class="[ROW, 'border-t border-divider']"
        data-testid="reuse-create"
        @click="pick(() => emit('create'))"
      >
        <span
          class="flex size-9 shrink-0 items-center justify-center rounded-full border-[1.5px] border-dashed border-primary text-primary"
          aria-hidden="true"
        >
          <UIcon name="i-lucide-plus" class="size-[18px]" />
        </span>
        <span class="text-base font-semibold">{{
          t('lists.reuse.create')
        }}</span>
      </button>
    </div>
  </UiSheet>
</template>
