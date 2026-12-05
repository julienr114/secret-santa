<script setup lang="ts">
import {
  useListModeMutation,
  type ListMode,
} from '~/composables/queries/useLists';

// « Mode anonyme », the bar on top of a list opened by its link (lot 27
// ter, README 22.20, maquettes ListeVisiteurMes, ListeVisiteurPrenom,
// ListeVisiteurAnonyme, ListeVisiteurTirage): it says the mode before
// one ticks, as a private window does. One line, stuck under the top bar
// while the list scrolls. Off: light, an eye. On: dark aubergine, white
// text, a mask. « ? » unfolds what it means, over the whole width. No
// first name in it: one does not always know who holds the list.
// When the server turned it on because of a draw, a note hangs under the
// bar, over the list and without pushing it: it names nobody, and
// « Compris » takes it away for good on this list. The switch stays free.
// Behind the note, a plum veil covers the whole page, the top bar and the
// tabs included, as behind a sheet (asked by Julien on 20 November 2026:
// the halo of the mockup stopped at the column of the list); only the
// bar and its note stay in the light. It lets every touch through: the
// list stays usable.
// On a list that holds the one I drew, in a Secret Santa still a secret
// (ticket 233), it is on to begin with, and turning it off asks first
// (V3ListeAnonymeAlerte): my first name would show on what I tick for them.
const props = defineProps<{
  token: string;
  mode: NonNullable<ListMode>;
  /**
   * Without an account, the mode is shown on and cannot be changed: it is
   * kept once one logs in (ticket 215, V3ListeTireeSansCompte).
   */
  locked?: boolean;
  /** What the address carried from a draw, sent along (ticket 215). */
  from?: string;
  /** The first name of the one I drew, when the list is about them alone. */
  drawnName?: string | null;
}>();
const { t } = useT();
const toast = useMessages();
const errorMessage = useErrorMessage();
const change = useListModeMutation(
  () => props.token,
  () => props.from ?? '',
);
/** What the switch was just asked, until the list says so itself. */
const asked = ref<boolean | null>(null);
/** Without an account nothing is kept: the choice lives on this page. */
const local = ref<boolean | null>(null);
const on = computed(() => asked.value ?? local.value ?? props.mode.anonymous);
const open = ref(false);
const alert = ref(false);
const setMode = (anonymous: boolean) => {
  if (props.locked) {
    local.value = anonymous;
    return;
  }
  asked.value = anonymous;
  change.mutate(
    { anonymous },
    {
      onError: (error) => toast.failed(errorMessage(error)),
      onSettled: () => {
        asked.value = null;
      },
    },
  );
};
/** Turning it off asks first when it would give me away (ticket 233). */
const onSwitch = (anonymous: boolean) => {
  if (!anonymous && props.mode.warn) {
    alert.value = true;
    return;
  }
  setMode(anonymous);
};
const onDisable = () => {
  alert.value = false;
  setMode(false);
};
/** « Compris »: gone at once, and for good. */
const dismissed = ref(false);
const notice = computed(
  () => props.mode.notice && on.value && !dismissed.value,
);
const onUnderstood = () => {
  dismissed.value = true;
  change.mutate({ noticeSeen: true });
};
</script>

<template>
  <div
    class="sticky top-[calc(3.5rem+env(safe-area-inset-top)+0.5rem)] z-10 -mt-1 rounded-[24px] motion-safe:transition-colors motion-safe:duration-200"
    :class="[
      // Over the veil, which is over everything else.
      notice ? 'z-50' : 'z-10',
      on
        ? 'bg-incognito text-white shadow-[0_4px_14px_color-mix(in_srgb,var(--color-incognito)_30%,transparent)]'
        : 'bg-default ring-1 ring-default',
    ]"
    :data-mode="on ? 'anonymous' : 'named'"
    data-testid="mode-bar"
  >
    <div class="flex min-h-12 items-center gap-2 pr-2 pl-3.5">
      <UIcon
        :name="on ? 'i-lucide-venetian-mask' : 'i-lucide-eye'"
        class="size-5 shrink-0"
        :class="on ? '' : 'text-toned'"
      />
      <span class="min-w-0 grow text-sm font-bold">{{
        t('lists.mode.title')
      }}</span>
      <button
        type="button"
        class="flex size-9 shrink-0 items-center justify-center rounded-full"
        :class="on ? 'text-incognito-soft' : 'text-toned'"
        :aria-expanded="open"
        aria-controls="mode-why"
        :aria-label="t('lists.mode.why')"
        data-testid="mode-why"
        @click="open = !open"
      >
        <UIcon name="i-lucide-circle-help" class="size-5" />
      </button>
      <USwitch
        :model-value="on"
        size="lg"
        :disabled="change.isPending.value"
        :aria-label="t('lists.mode.title')"
        :ui="
          on
            ? {
                base: 'data-[state=checked]:bg-white',
                thumb: 'data-[state=checked]:bg-incognito',
              }
            : {}
        "
        data-testid="mode-switch"
        @update:model-value="onSwitch"
      />
    </div>
    <p
      v-if="open"
      id="mode-why"
      class="px-4 pb-3.5 text-[13px] leading-[1.45]"
      :class="on ? 'text-incognito-soft' : 'text-toned'"
      data-testid="mode-explained"
    >
      {{ on ? t('lists.mode.on') : t('lists.mode.off') }}
    </p>
    <div
      v-if="notice"
      class="absolute inset-x-0 top-full z-10 pt-2.5"
      data-testid="mode-notice"
    >
      <ListsVeilNote
        tone="incognito"
        tip="right"
        name="mode"
        :title="t('lists.mode.noticeTitle')"
        :body="t('lists.mode.noticeBody')"
        @understood="onUnderstood"
      />
    </div>
    <UiSheet
      v-model:open="alert"
      :title="t('lists.mode.offTitle')"
      data-testid="mode-alert"
    >
      <p
        class="text-[15px] leading-normal text-toned"
        data-testid="mode-alert-text"
      >
        {{
          drawnName
            ? t('lists.mode.offBody', { name: drawnName })
            : t('lists.mode.offBodyMany')
        }}
      </p>
      <template #footer>
        <div class="flex flex-col items-center gap-1">
          <button
            type="button"
            class="flex min-h-[52px] w-full items-center justify-center rounded-full bg-incognito text-base font-bold text-white"
            data-testid="mode-alert-stay"
            @click="alert = false"
          >
            {{ t('lists.mode.stay') }}
          </button>
          <button
            type="button"
            class="flex min-h-11 items-center px-2 text-[15px] font-bold text-toned"
            data-testid="mode-alert-off"
            @click="onDisable"
          >
            {{ t('lists.mode.offAnyway') }}
          </button>
        </div>
      </template>
    </UiSheet>
  </div>
</template>
