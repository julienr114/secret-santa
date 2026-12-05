<script setup lang="ts">
import type { Avatar } from '#server/utils/avatars';
import type { NoticeItem } from '~/components/ui/Notice.vue';
import { stackOf } from '#shared/utils/lists';
import { gamePossible, type GuessMode } from '#server/utils/guesses';

// "Lancer le tirage ?": what is about to be drawn (the participants, the
// rules, that everyone gets their link by email, who of the group is
// left out) and that it is final, then
// "Tirer au sort" or "Pas encore". With four people and no game, a row
// « Le jeu » offers it a last time (ticket 237): « Ajouter » opens the three
// choices on the spot, and the choice is saved at the touch.
const props = defineProps<{
  slug: string;
  editionId: string;
  avatars: Avatar[];
  exclusionCount: number;
  /** First names of active people of the group left out of the edition. */
  missing: string[];
  /** First names of those the app cannot email: their link goes by hand. */
  unreached: string[];
  /** « Devine qui » is on, and a draw of three turns it off. */
  gameOff?: boolean;
  /** The game chosen so far, and the day of the party (ticket 237). */
  guessMode: GuessMode;
  /** The end of the guesses (instant) and its zone, once a game is chosen. */
  guessEndsAt?: string | null;
  guessTimeZone?: string | null;
  eventDate: string;
  loading: boolean;
}>();
const open = defineModel<boolean>('open', { required: true });
const guessPick = useGuessPick(
  () => props.slug,
  () => props.editionId,
  () => props.eventDate,
);
/** « Ajouter » touched: the row is open, and stays so whatever is chosen. */
const adding = ref(false);
const chosen = ref<GuessMode | null>(null);
const shownMode = computed(() => chosen.value ?? props.guessMode);
const onGuess = (mode: GuessMode) => {
  chosen.value = mode;
  guessPick.pick(mode);
};
watch(open, (isOpen) => {
  if (isOpen) return;
  adding.value = false;
  chosen.value = null;
});
watch(
  () => props.guessMode,
  () => {
    chosen.value = null;
  },
);
/** « Le jeu : Qui offre à qui ? », and until when: a game already chosen. */
const gameChosen = computed(() => {
  if (props.guessMode === 'none' || !gamePossible(props.avatars.length)) {
    return null;
  }
  const at = props.guessEndsAt ? new Date(props.guessEndsAt) : null;
  const zone = props.guessTimeZone ?? undefined;
  return {
    title: t('adminEdition.guess.chosenLine', {
      game: t(`adminEdition.guess.choice.${props.guessMode}`),
    }),
    detail: at
      ? t('adminEdition.guess.until', {
          date: new Intl.DateTimeFormat(locale.value, {
            day: 'numeric',
            month: 'long',
            timeZone: zone,
          }).format(at),
          time: new Intl.DateTimeFormat(locale.value, {
            hour: 'numeric',
            timeZone: zone,
          }).format(at),
        })
      : undefined,
  };
});
const gameRow = computed(
  () =>
    props.eventDate !== '' &&
    gamePossible(props.avatars.length) &&
    (adding.value || props.guessMode === 'none'),
);
const emit = defineEmits<{ confirm: [] }>();
const { t, locale } = useT();
const busy = useBusy(() => props.loading);

const missingNames = computed(() => {
  const { shown, more } = stackOf(props.missing, 3);
  const list = new Intl.ListFormat(locale.value, { type: 'conjunction' });
  return more > 0
    ? t('adminEdition.screen.drawSheet.andOthers', {
        names: shown.join(', '),
        count: more,
      })
    : list.format(shown);
});
/** Au tirage, l'application prévient chacun (ticket 169). */
const emailsLine = computed(() => {
  const count = props.unreached.length;
  if (count > 0 && count === props.avatars.length) {
    return {
      title: t('adminEdition.screen.drawSheet.emailsNone'),
      detail: t('adminEdition.screen.drawSheet.emailsNoneDetail'),
    };
  }
  const title = t('adminEdition.screen.drawSheet.emails');
  if (count === 0) {
    return { title, detail: t('adminEdition.screen.drawSheet.emailsDetail') };
  }
  return {
    title,
    detail:
      count === 1
        ? t('adminEdition.screen.drawSheet.emailsButOne', {
            name: props.unreached[0] ?? '',
          })
        : t('adminEdition.screen.drawSheet.emailsButMany', { count }),
  };
});
const items = computed<NoticeItem[]>(() => [
  {
    key: 'people',
    state: 'ok',
    title: t('adminEdition.screen.drawSheet.peopleAndRules', {
      count: props.avatars.length,
    }),
    detail:
      props.exclusionCount > 0
        ? t('adminEdition.screen.drawSheet.rulesDetail', {
            count: props.exclusionCount,
          })
        : t('adminEdition.screen.drawSheet.rulesDetailNone'),
  },
  ...(gameChosen.value && !adding.value
    ? [{ key: 'gameChosen', state: 'ok' as const, ...gameChosen.value }]
    : []),
  ...(gameRow.value
    ? [
        {
          key: 'game',
          state: 'game' as const,
          open: adding.value,
          title: t('adminEdition.guess.title'),
          ...(adding.value ? {} : { detail: t('adminEdition.guess.without') }),
        },
      ]
    : []),
  {
    key: 'emails',
    state: 'ok',
    ...emailsLine.value,
  },
  ...(props.missing.length === 0
    ? []
    : [
        props.missing.length === 1
          ? {
              key: 'missing',
              state: 'warning' as const,
              title: t('adminEdition.screen.drawSheet.missingOne', {
                name: props.missing[0] ?? '',
              }),
              detail: t('adminEdition.screen.drawSheet.missingOneDetail'),
            }
          : {
              key: 'missing',
              state: 'warning' as const,
              title: t('adminEdition.screen.drawSheet.missingMany', {
                count: props.missing.length,
              }),
              detail: t('adminEdition.screen.drawSheet.missingManyDetail', {
                names: missingNames.value,
              }),
            },
      ]),
]);
</script>

<template>
  <UiSheet
    v-model:open="open"
    :title="t('adminEdition.screen.drawSheet.title')"
    :description="t('adminEdition.screen.drawSheet.description')"
    :busy="loading"
  >
    <div class="flex flex-col gap-4 py-2" data-testid="draw-sheet">
      <UiNotice variant="checklist" :items="items">
        <template #trailing="{ item }">
          <button
            v-if="item.key === 'game' && !adding"
            type="button"
            class="flex min-h-11 shrink-0 items-center gap-0.5 pl-2 text-[15px] font-bold text-game-ink"
            data-testid="draw-game-add"
            @click="adding = true"
          >
            {{ t('adminEdition.guess.add') }}
            <UIcon
              name="i-lucide-chevron-right"
              class="size-4"
              aria-hidden="true"
            />
          </button>
          <UiAvatarStack
            v-else-if="item.key === 'people'"
            :avatars="avatars"
            :label="item.title"
            class="shrink-0"
          />
        </template>
        <template #below="{ item }">
          <template v-if="item.key === 'game' && adding">
            <AdminGuessPicker
              :model-value="shownMode"
              @update:model-value="onGuess"
            />
          </template>
        </template>
        <template #detail="{ item }">
          <NuxtLink
            v-if="item.key === 'missing'"
            :to="`/admin/${slug}/editions/${editionId}/ajouter`"
            class="text-[13px] font-bold underline"
            >{{ t('adminEdition.screen.drawSheet.seeAndAdd') }}</NuxtLink
          >
        </template>
      </UiNotice>
      <UiNotice variant="info" icon="i-lucide-lock">
        {{ t('adminEdition.screen.drawSheet.final') }}
      </UiNotice>
      <UiNotice
        v-if="gameOff"
        variant="info"
        icon="i-lucide-search"
        data-testid="draw-game-off"
      >
        {{ t('adminEdition.screen.drawSheet.gameOff') }}
      </UiNotice>
    </div>
    <template #footer>
      <UButton
        block
        icon="i-lucide-sparkle"
        class="h-13 justify-center text-[17px] font-bold"
        :disabled="loading"
        :loading="busy"
        :label="
          busy
            ? t('adminEdition.screen.drawSheet.drawing')
            : t('adminEdition.screen.drawSheet.confirm')
        "
        @click="emit('confirm')"
      />
      <UButton
        block
        variant="ghost"
        color="neutral"
        class="h-[46px] justify-center font-semibold"
        :disabled="loading"
        :label="t('adminEdition.screen.drawSheet.notYet')"
        @click="open = false"
      />
    </template>
  </UiSheet>
</template>
