<script setup lang="ts">
import { stripLocale } from '#shared/utils/localizedPath';
import { formatEventDate } from '#server/utils/rules';
import { instantOf } from '#shared/utils/dates';
import { newPartyDefaults, type PartyCategory } from '#shared/utils/categories';
import {
  newSecretSantaDate,
  newSecretSantaYear,
} from '#shared/utils/newSecretSanta';
import { useCreateEditionMutation } from '~/composables/queries/useGroup';
import { useNewSecretSantaQuery } from '~/composables/queries/useHome';
import {
  useCreatePartyMutation,
  usePartyQuery,
} from '~/composables/queries/useParty';

// « Créer », the first step of a Secret Santa (ticket 243, V3SantaCreer):
// one page, the stepper at « Créer », « Pour quelle occasion ? » in six
// tiles (Noël by default), then the rows Nom (written on its row), Date,
// Budget and Petit mot, each opening its page; « Continuer » makes the
// event (named as the Secret Santa) and the Secret Santa together, then
// opens « Inviter ». For an event that exists (`?evenement=`), its category
// and its date come from it and the tiles are not offered. The game, the
// exclusions and the rest are set after. An account at its limit is sent to
// the screen of the limit, anyone to the screen of the pause while new
// Secret Santa are paused.
definePageMeta({ middleware: 'admin', layout: 'admin' });
const route = useRoute();
const { t, tk, locale } = useT();
const errorMessage = useErrorMessage();
/** The event it is for, or '' while it is made with the Secret Santa. */
const slug = computed(() =>
  typeof route.query.evenement === 'string' ? route.query.evenement : '',
);
const existing = computed(() => slug.value !== '');
const party = usePartyQuery(slug, existing);
const limit = useNewSecretSantaQuery(true);
// Today here, as « Pour quelle occasion ? » reads it.
const today = new Date().toLocaleDateString('sv-SE');
const partyYear = computed(() => party.data.value?.year ?? null);
const startDate = computed(() =>
  newSecretSantaDate(
    partyYear.value,
    party.data.value?.party.usualDate ?? null,
    today,
  ),
);
const draft = useNewEditionDraft(slug);
const year = computed(() =>
  newSecretSantaYear(
    draft.value?.eventDate ?? startDate.value,
    partyYear.value,
    today,
  ),
);
const { previousRules, previousGuessMode, members, pending } = useTakenOver(
  () => (existing.value ? slug.value : ''),
  year,
  existing,
);
useHead({
  title: () => `${t('adminEdition.newEdition.title')} — ${t('common.appName')}`,
});

// Paused, or at the limit, nothing to fill: its own screen says why.
watch(
  () => limit.data.value,
  (data) => {
    if (data?.paused) navigateTo('/secret-santa/pause', { replace: true });
    else if (data?.limitReached) {
      navigateTo('/secret-santa/limite', { replace: true });
    }
  },
  { immediate: true },
);
/** The name a category proposes: « Noël 2026 ». */
const labelOf = (category: PartyCategory, forYear: number) =>
  `${tk(`party.category.${category}`)} ${forYear}`;
/** What a category gives: its day, and the year that day falls in. */
const defaultsOf = (category: PartyCategory) => {
  const date = newPartyDefaults(category, { today }).date ?? '';
  return { date, year: newSecretSantaYear(date, null, today) };
};
// Filled once, when the event and the previous Secret Santa are known (or
// at once for a new event); kept while a row is changed on its page,
// dropped once the form is left.
watch(
  () => (existing.value ? !pending.value && Boolean(party.data.value) : true),
  (ready) => {
    if (!ready || draft.value) return;
    if (!existing.value) {
      const first = defaultsOf('christmas');
      draft.value = {
        category: 'christmas',
        label: labelOf('christmas', first.year),
        eventDate: first.date,
        budget: '',
        guardianMessage: '',
        messageNote: '',
        guessMode: 'none',
      };
      return;
    }
    const category = party.data.value?.party.category ?? 'christmas';
    draft.value = {
      category,
      label: labelOf(category, year.value),
      eventDate: startDate.value,
      budget: previousRules.value?.budget ?? '',
      guardianMessage: '',
      messageNote: previousRules.value?.messageNote ?? '',
      guessMode: previousGuessMode.value,
    };
  },
  { immediate: true },
);
/** A tile chosen refills the name and the day, as the event would. */
const onCategory = (category: PartyCategory) => {
  if (!draft.value) return;
  const given = defaultsOf(category);
  draft.value = {
    ...draft.value,
    category,
    label: labelOf(category, given.year),
    eventDate: given.date,
  };
};
const base = '/secret-santa/nouveau';
const query = computed(() => (slug.value ? `?evenement=${slug.value}` : ''));
onBeforeRouteLeave((to) => {
  if (!stripLocale(to.path).path.startsWith(`${base}/`)) draft.value = null;
});

const none = computed(() => t('adminEdition.newEdition.messageNone'));
/**
 * The name, written on its row (ticket 162): kept in the form until the
 * Secret Santa is created.
 * @param label - The name written.
 * @returns At once.
 */
const onName = async (label: string) => {
  if (draft.value) draft.value.label = label;
};
/** The rows that open their page, after the name, in the mockup's order. */
const rows = computed(() => {
  const d = draft.value;
  if (!d) return [];
  return [
    {
      key: 'date',
      title: t('adminEdition.newEdition.dateLabel'),
      value: d.eventDate
        ? formatEventDate(d.eventDate, locale.value)
        : t('adminEdition.newEdition.dateToChoose'),
    },
    {
      key: 'budget',
      title: t('adminEdition.newEdition.budgetLabel'),
      value: d.budget || none.value,
    },
    {
      key: 'mot',
      title: t('adminEdition.newEdition.messageLabel'),
      value: d.guardianMessage || none.value,
    },
  ];
});
/** The stepper: « Créer » now, the others to come. */
const steps = computed(() =>
  (['create', 'invite', 'draw', 'party'] as const).map((step, index) => ({
    label: t(`adminEdition.screen.steps.${step}`),
    state: index === 0 ? ('current' as const) : ('todo' as const),
    icon: undefined,
  })),
);

const created = ref('');
const target = computed(() => created.value || slug.value);
const createParty = useCreatePartyMutation();
const create = useCreateEditionMutation(target);
const saving = ref(false);
const busy = useBusy(() => saving.value);
const failure = ref<unknown>(null);
/** The end of the guesses: 18 h on the day of the party, here. */
const zone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
/**
 * Makes the event when there is none, then the Secret Santa with the
 * values of its rows, and opens « Inviter ». A Secret Santa that fails
 * after its event was made is tried again on that event.
 * @returns Once it is open.
 */
const onCreate = async () => {
  const d = draft.value;
  if (!d?.eventDate) return;
  saving.value = true;
  failure.value = null;
  try {
    if (!target.value) {
      const made = await createParty.mutateAsync({
        category: d.category,
        name: d.label,
        date: d.eventDate,
        recurring: newPartyDefaults(d.category, { today }).recurring,
      });
      created.value = made.slug;
    }
    const { edition } = await create.mutateAsync({
      label: d.label,
      year: year.value,
      eventDate: d.eventDate,
      budget: d.budget,
      guardianMessage: d.guardianMessage,
      messageNote: d.messageNote,
      guess:
        d.guessMode === 'none' || members.value.length < 4
          ? { mode: 'none' }
          : {
              mode: d.guessMode,
              endsAt: instantOf(d.eventDate, '18:00', zone()),
              timeZone: zone(),
            },
    });
    await navigateTo(`/admin/${target.value}/editions/${edition.id}/inviter`, {
      replace: true,
    });
  } catch (error) {
    failure.value = error;
  } finally {
    saving.value = false;
  }
};
</script>

<template>
  <AdminScreen back="/">
    <AdminQueryState
      :pending="!draft"
      :error="party.error.value"
      :skeleton="['title', 'stepper', 'list']"
      :rows="4"
    >
      <div class="flex flex-col gap-1">
        <UiPageTitle>{{ t('adminEdition.newEdition.title') }}</UiPageTitle>
        <p v-if="draft" class="text-[15px] text-toned">{{ draft.label }}</p>
      </div>
      <UiStepper :steps="steps" :label="t('adminEdition.screen.steps.label')" />
      <PartyCategoryTiles
        v-if="draft && !existing"
        :model-value="draft.category"
        :label="t('party.create.title')"
        @update:model-value="onCategory"
      />
      <UiList data-testid="new-secret-santa">
        <UiInlineTextRow
          v-if="draft"
          :label="t('adminEdition.newEdition.nameRow')"
          :value="draft.label"
          required
          quiet
          :maxlength="60"
          :save="onName"
          data-testid="new-secret-santa-nom"
        />
        <UiListItem
          v-for="row in rows"
          :key="row.key"
          :title="row.title"
          :value="row.value"
          :to="`${base}/${row.key}${query}`"
          :data-testid="`new-secret-santa-${row.key}`"
        />
      </UiList>
      <p class="px-1 text-center text-[13px] leading-[1.4] text-toned">
        {{ t('adminEdition.newEdition.later') }}
      </p>
      <UAlert
        v-if="failure"
        color="error"
        variant="subtle"
        :description="errorMessage(failure)"
      />
      <UiStickyFooter>
        <UButton
          block
          size="xl"
          class="h-13 justify-center text-[17px] font-bold"
          :disabled="saving || !draft?.eventDate"
          :loading="busy"
          :label="
            busy
              ? t('adminEdition.newEdition.creating')
              : t('party.create.continue')
          "
          data-testid="new-secret-santa-submit"
          @click="onCreate"
        />
      </UiStickyFooter>
    </AdminQueryState>
  </AdminScreen>
</template>
