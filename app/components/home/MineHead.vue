<script setup lang="ts">
import type { HomeParty } from '#server/database/homeParties';
import type { MeEntry } from '#shared/utils/homeSections';

// My gift list, first element of « Qui veut quoi ? » (docs/spec/v3/accueil-
// et-creation.md, « Un Secret Santa », ticket 217): the icon of the list in a
// rounded square (the people are round), « Ma liste » in bold and, under it,
// « 6 cadeaux », as under the other heads: the long « 6 idées de cadeaux »
// made this one wider than its neighbours (Julien, 3 December 2026).
// - Not written yet: a square in dashes with a red « + », « À écrire » in red.
//   A touch writes it: the panel « Quelle liste de cadeaux ? » opens in place
//   when there is one to take up, else the list is made (`write`).
// - A draft: the icon paled in a square of grey dashes, a small round with
//   the eye crossed out at the bottom right, « Brouillon »; for screen
//   readers « Ma liste de cadeaux, en brouillon : personne ne la voit ».
// It opens my list. 64 px wide at least.
const props = defineProps<{
  entry: MeEntry<HomeParty>;
  /** A list is being made: the touch is held back. */
  busy?: boolean;
}>();
const emit = defineEmits<{ write: [slug: string] }>();
const { t } = useT();
const NuxtLink = resolveComponent('NuxtLink');
const state = computed(() =>
  props.entry.kind === 'write'
    ? 'write'
    : props.entry.mine.draft
      ? 'draft'
      : 'published',
);
/** Where it leads: my list (its « Publier » waits there), or the way to write it. */
const to = computed(() => {
  const { entry } = props;
  if (entry.kind === 'mine') return `/listes/${entry.mine.id}`;
  return entry.party.resume
    ? `/listes/nouvelle?pour=${entry.party.slug}&reprendre=${entry.party.resume}`
    : undefined;
});
const ideas = computed(() =>
  props.entry.kind === 'mine' ? props.entry.mine.ideas : 0,
);
const dot = computed(
  () => props.entry.kind === 'mine' && props.entry.mine.line.dot,
);
const label = computed(() =>
  state.value === 'draft'
    ? t('home.heads.mineDraftLabel')
    : t('home.heads.mineLabel'),
);
const testid = computed(() =>
  state.value !== 'write'
    ? 'home-mine'
    : props.entry.kind === 'write' && props.entry.party.resume
      ? 'home-resume'
      : 'home-write',
);
const onPress = () => {
  if (props.entry.kind === 'write') emit('write', props.entry.party.slug);
};
</script>

<template>
  <component
    :is="to ? NuxtLink : 'button'"
    :to="to"
    :type="to ? undefined : 'button'"
    :disabled="to ? undefined : busy"
    :aria-label="label"
    class="flex min-h-11 min-w-[var(--carousel-min,64px)] shrink-0 flex-col items-center gap-[3px] text-center transition-transform duration-120 ease-out active:scale-95 motion-reduce:active:scale-100"
    :data-testid="testid"
    :data-state="state"
    @click="to ? undefined : onPress()"
  >
    <span class="relative flex h-13 items-center">
      <HomeListIcon
        v-if="entry.kind === 'mine' && state === 'published'"
        :icon="entry.mine.icon"
        :size="52"
      />
      <span
        v-else-if="entry.kind === 'mine'"
        class="relative flex size-13 items-center justify-center rounded-[15px] border-2 border-dashed border-dash-draft"
        aria-hidden="true"
        data-testid="home-mine-draft"
      >
        <span class="flex opacity-55 saturate-50">
          <HomeListIcon :icon="entry.mine.icon" :size="38" />
        </span>
        <span
          class="absolute -right-1.5 -bottom-1.5 flex size-[22px] items-center justify-center rounded-full bg-white shadow-[0_0_0_1px_var(--color-ring-eye)]"
        >
          <UIcon name="i-lucide-eye-off" class="size-[13px] text-toned" />
        </span>
      </span>
      <span
        v-else
        class="flex size-13 items-center justify-center rounded-[15px] border-2 border-dashed border-dash-write"
        aria-hidden="true"
        data-testid="home-mine-empty"
      >
        <UIcon name="i-lucide-plus" class="size-[22px] text-coral-500" />
      </span>
      <span
        v-if="dot"
        class="absolute top-px right-px size-[11px] rounded-full bg-coral-500 ring-2 ring-white"
        data-testid="new-dot"
      >
        <span class="sr-only">{{ t('lines.dot') }}</span>
      </span>
    </span>
    <span class="text-[13px] leading-[1.2] font-extrabold whitespace-nowrap">{{
      t('home.heads.mine')
    }}</span>
    <span v-if="state === 'write'" class="text-xs font-bold text-ink-coral">{{
      t('home.heads.toWrite')
    }}</span>
    <span v-else-if="state === 'draft'" class="text-xs font-bold text-toned">{{
      t('home.heads.draft')
    }}</span>
    <span v-else class="text-xs text-toned">{{
      ideas > 0
        ? t('home.heads.gifts', { count: ideas })
        : t('home.heads.empty')
    }}</span>
  </component>
</template>
