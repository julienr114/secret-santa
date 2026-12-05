<script setup lang="ts">
import { comingBirthdays } from '#shared/utils/homeParties';
import { homePanels } from '#shared/utils/homeSections';
import { useHomePartiesQuery } from '~/composables/queries/useHome';
import { useElsewhereQuery } from '~/composables/queries/useLists';

// The home of a logged-in account (docs/spec/v3/accueil-et-creation.md,
// « L'accueil », tickets 205 and 213; V3AccueilOccasions and its five
// siblings): a section per occasion by date, 48 px apart, one for all of
// Christmas of a year, each with what I have to do in it; « Bientôt », the birthdays of my
// people, after the first Christmas; then « Les événements passés » and
// « Ce que j'offre ailleurs ». A new account sees two cards instead. Which
// parties are still on the home after their date, and at which date, the
// server decides (ticket 108).
const { t } = useT();
// « Ce que j'offre ailleurs » (ticket 106), shown once I offer something
// on a public list of an event I am not in: « Le mariage de Karim et
// Sofia · 1 cadeau », or « 3 listes · 5 cadeaux » (docs/spec/v3/lignes.md).
const elsewhere = useElsewhereQuery();
const elsewhereLine = computed(() => {
  const lists = elsewhere.data.value?.lists ?? [];
  const gifts = t('lists.elsewhere.gifts', {
    count: lists.reduce((sum, list) => sum + list.gifts.length, 0),
  });
  if (lists.length === 0) return '';
  return lists.length === 1
    ? `${lists[0]?.title ?? ''} · ${gifts}`
    : `${t('lists.elsewhere.lists', { count: lists.length })} · ${gifts}`;
});
const home = useHomePartiesQuery();
useHead({ title: () => `${t('home.title')} — ${t('common.appName')}` });
const today = new Date().toLocaleDateString('sv-SE');
const data = computed(() => home.data.value);
const parties = computed(() => data.value?.parties ?? []);
// « Les événements passés » (lignes.md): the latest, and how many others.
const pastLine = computed(() => {
  const past = data.value?.past;
  if (!past) return '';
  return past.others === 0
    ? past.latest
    : t('home.pastMore', { name: past.latest, count: past.others });
});
const panels = computed(() => homePanels(parties.value));
/**
 * A key for a panel of the home.
 * @param panel - The panel, or « Bientôt ».
 * @returns What tells it from the others.
 */
const panelKey = (panel: (typeof panels.value)[number]) =>
  panel.kind === 'soon' ? 'soon' : panel.key;
const birthdays = computed(() =>
  comingBirthdays(data.value?.people ?? [], parties.value, today),
);
const empty = computed(
  () => parties.value.length === 0 && birthdays.value.length === 0,
);
const greeting = computed(() =>
  data.value?.firstName
    ? t('home.hello', { name: data.value.firstName })
    : t('home.helloNobody'),
);
</script>

<template>
  <AdminScreen>
    <AdminQueryState
      :pending="home.isPending.value"
      :error="home.error.value"
      :skeleton="['greeting', 'parties']"
      skeleton-gap="sm"
    >
      <div class="flex flex-col gap-0.5 px-1 pt-1">
        <UiPageTitle>{{ greeting }}</UiPageTitle>
        <p v-if="empty" class="text-[15px] text-toned">
          {{ t('home.start') }}
        </p>
      </div>

      <template v-if="empty">
        <UiCard
          v-for="card in ['secretSanta', 'list'] as const"
          :key="card"
          padding="none"
          class="flex flex-col gap-3 p-4.5"
          :data-testid="`home-empty-${card}`"
        >
          <div class="flex items-center gap-3">
            <span
              class="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-linear-150/srgb text-[22px] shadow-[0_3px_8px_rgb(90_40_60/0.18)]"
              :class="
                card === 'list'
                  ? 'from-disc-lilac-from to-disc-lilac-to'
                  : 'from-disc-coral-from to-disc-coral-to'
              "
              aria-hidden="true"
              ><UiEmoji :emoji="card === 'list' ? '📝' : '✉️'"
            /></span>
            <h2 class="font-display text-[22px] leading-tight font-bold">
              {{ t(`home.empty.${card}.title`) }}
            </h2>
          </div>
          <p class="text-[15px] leading-[1.45] text-toned">
            {{ t(`home.empty.${card}.body`) }}
          </p>
          <UButton
            :to="
              card === 'list'
                ? '/e/nouvelle?pour=liste'
                : '/secret-santa/nouveau'
            "
            block
            :color="card === 'list' ? 'neutral' : 'primary'"
            :variant="card === 'list' ? 'outline' : 'solid'"
            class="justify-center"
            :class="card === 'list' ? 'min-h-11' : 'min-h-12'"
            :label="t(`home.empty.${card}.button`)"
          />
        </UiCard>
        <!-- Invited to a wedding without being in any event: what I offer
             there is found all the same (ticket 106). -->
        <UiList v-if="elsewhereLine" class="mt-2.5">
          <UiListItem
            to="/offert-ailleurs"
            icon="i-lucide-gift"
            icon-tone="neutral"
            :title="t('home.elsewhere')"
            :subtitle="elsewhereLine"
            data-testid="home-elsewhere"
          />
        </UiList>
      </template>

      <template v-else>
        <div class="flex flex-col gap-12">
          <template v-for="panel in panels" :key="panelKey(panel)">
            <HomeSection
              v-if="panel.kind === 'panel'"
              :panel="panel"
              :today="today"
            />
            <section
              v-else-if="birthdays.length > 0"
              class="flex flex-col gap-3.5"
              data-testid="home-soon"
            >
              <UiSectionTitle>{{ t('home.soon') }}</UiSectionTitle>
              <HomeBirthday
                v-for="birthday in birthdays"
                :key="birthday.memberId"
                :birthday="birthday"
              />
            </section>
          </template>
        </div>

        <UiList v-if="pastLine || elsewhereLine" class="mt-2.5">
          <UiListItem
            v-if="pastLine"
            to="/evenements-passes"
            icon="i-lucide-clock"
            icon-tone="neutral"
            :title="t('home.past')"
            :subtitle="pastLine"
            data-testid="home-past"
          />
          <UiListItem
            v-if="elsewhereLine"
            to="/offert-ailleurs"
            icon="i-lucide-gift"
            icon-tone="neutral"
            :title="t('home.elsewhere')"
            :subtitle="elsewhereLine"
            data-testid="home-elsewhere"
          />
        </UiList>
      </template>
    </AdminQueryState>
  </AdminScreen>
</template>
