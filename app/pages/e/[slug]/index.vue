<script setup lang="ts">
import { useSeen } from '~/composables/queries/useNews';
import { daysUntil } from '#server/utils/rules';
import {
  CATEGORY_DEFAULTS,
  PARTY_CATEGORIES,
  type PartyCategory,
} from '#shared/utils/categories';
import {
  useOrganizersQuery,
  useRemoveOrganizerMutation,
} from '~/composables/queries/useGroup';
import { useFamilyQuery } from '~/composables/queries/useLists';
import {
  usePartyQuery,
  usePrepareYearMutation,
  useUpdatePartyMutation,
} from '~/composables/queries/useParty';

// « Organiser » (docs/spec/v3/fete.md, ticket 207, V3Organiser,
// V3OrganiserSansSecret): the page of an occasion, for its organiser alone.
// A member has none: the home tells what concerns them, and « Quitter » is
// in the page of their Secret Santa and in the settings of their gift list.
// In its order: the Secret Santa of the year (or the box that creates one,
// or « Préparer Noël 2027 »), the members, the occasion (what the settings
// of the event were: category, date, « Revient chaque année », the years
// over, each saved at once), its organisers, and « Supprimer … » for the
// super-admin.
definePageMeta({ middleware: 'admin', layout: 'admin' });
const { t, tk, locale } = useT();
const route = useRoute();
const slug = computed(() => String(route.params.slug));
const page = usePartyQuery(slug);
// « Retour »: the home, or « Quoi de neuf » when opened from there.
const back = useParent('/');
const data = computed(() => page.data.value);
const toast = useMessages();
const errorMessage = useErrorMessage();
const { user } = useUserSession();
const isSuper = computed(() => user.value?.role === 'super_admin');
// A member has no page here: the home (ticket 207).
const refused = computed(
  () =>
    (page.error.value as { statusCode?: number } | null)?.statusCode === 403,
);
watch(
  refused,
  (yes) => (yes ? navigateTo('/', { replace: true }) : undefined),
  {
    immediate: true,
  },
);
// The event opened: its news are seen (ticket 120).
useSeen(() =>
  data.value ? { target: 'party', targetId: data.value.party.id } : null,
);
useHead({
  title: () =>
    `${t('party.organise.title')} — ${data.value?.party.name ?? ''} — ${t('common.appName')}`,
});

const today = new Date().toLocaleDateString('sv-SE');
/** « 25 décembre · dans 23 jours », and the age of a birthday made for someone. */
const when = computed(() => {
  const date = data.value?.year?.date;
  if (!date) return null;
  const days = daysUntil(date, today);
  const day = new Intl.DateTimeFormat(locale.value, {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(new Date(`${date}T12:00:00Z`));
  const forWhom = data.value?.party.forWhom;
  const age = forWhom?.age
    ? t(forWhom.me ? 'party.age.mine' : 'party.age.theirs', {
        count: forWhom.age,
      })
    : null;
  const countdown =
    days === null
      ? null
      : days === 0
        ? t('party.today')
        : t('party.inDays', { count: days });
  return [day, countdown, age].filter(Boolean).join(' · ');
});

// The Secret Santa of the year, or what takes its place.
const santas = computed(() => data.value?.secretSantas ?? []);
const newSanta = computed(() => `/admin/${slug.value}/editions/nouvelle`);
const prepare = usePrepareYearMutation(slug);
const onPrepare = () =>
  prepare.mutate(undefined, {
    onError: (error) => toast.failed(errorMessage(error)),
  });
const prepareLabel = computed(() =>
  data.value
    ? t('home.prepareYear', {
        name: `${tk(`party.category.${data.value.party.category}`)} ${data.value.prepare}`,
      })
    : '',
);

// « Inviter quelqu'un »: where « Ajouter quelqu'un » of the members leads
// (a Secret Santa being prepared, a list of mine, or a sheet to choose);
// with none, « Membres », which says what to create.
const { places, placeTo, placeTitle, placeWhy } = usePartyPlaces(slug);
// A string in <component :is> does not resolve global components.
const NuxtLink = resolveComponent('NuxtLink');
const asking = ref(false);
const inviteTo = computed(() =>
  places.value.length === 1
    ? placeTo(places.value[0]!)
    : places.value.length === 0
      ? `/e/${slug.value}/membres`
      : undefined,
);

// The occasion: each setting saved at once.
const update = useUpdatePartyMutation(slug);
/** Saves one setting of the occasion, a failure told in a toast. */
const patch = (body: Parameters<typeof update.mutate>[0]) =>
  update.mutate(body, {
    onError: (error) => toast.failed(errorMessage(error)),
  });
const nameOpen = ref(false);
const categoryOpen = ref(false);
/** The new name saved; the sheet closes once it is. */
const onRename = (name: string) =>
  update.mutate(
    { name },
    {
      onSuccess: () => (nameOpen.value = false),
      onError: (error) => toast.failed(errorMessage(error)),
    },
  );
const categoryChoices = computed(() =>
  PARTY_CATEGORIES.map((category) => ({
    value: category,
    label: `${CATEGORY_DEFAULTS[category].emoji} ${tk(`party.category.${category}`)}`,
  })),
);
// « Pour », for a birthday (ticket 118): my people, or « Personne ».
const NOBODY = '';
const forOpen = ref(false);
const family = useFamilyQuery(() => data.value?.party.category === 'birthday');
const forWhom = computed(() => data.value?.party.forWhom ?? null);
const forPerson = computed(() =>
  family.data.value?.members.find(
    (person) => person.id === forWhom.value?.memberId,
  ),
);
const forValue = computed(() => {
  if (!forWhom.value) return t('party.reglages.nobody');
  return forWhom.value.me ? t('party.create.me') : forWhom.value.firstName;
});
const forChoices = computed(() => [
  ...(family.data.value?.members ?? []).map((person) => ({
    value: person.id,
    label: `${person.avatar.emoji} ${person.isSelf ? t('party.create.me') : person.firstName}`,
  })),
  { value: NOBODY, label: t('party.reglages.nobody') },
]);
// The date opens its page (ticket 160): a sheet never carries a field.
const dateValue = computed(() => {
  const date = data.value?.year?.date;
  if (!date) return undefined;
  const day = new Intl.DateTimeFormat(locale.value, {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(new Date(`${date}T12:00:00Z`));
  return data.value?.party.recurring
    ? t('party.reglages.dateValue', { date: day })
    : t('party.reglages.dateValueOnce', { date: day });
});
// « Les années passées · 2025, 2024 »: opens the latest.
const pastYears = computed(() => data.value?.pastYears ?? []);
const pastYearsText = computed(() =>
  pastYears.value.map((past) => past.year).join(', '),
);

// Its organisers: adding is a page (ticket 161); removing asks for a second
// tap.
const organizers = useOrganizersQuery(slug);
const removeOrganizer = useRemoveOrganizerMutation(slug);
const confirmId = ref<string | null>(null);
/**
 * Removes an organiser.
 * @param accountId - Their account.
 * @returns Nothing: the mutation reports by itself.
 */
const onRemove = (accountId: string) =>
  removeOrganizer.mutate(accountId, {
    onSettled: () => {
      confirmId.value = null;
    },
    onError: (error) => toast.failed(errorMessage(error)),
  });
</script>

<template>
  <AdminScreen :back="back">
    <AdminQueryState
      :pending="page.isPending.value || refused"
      :error="refused ? null : page.error.value"
      :skeleton="['organiser']"
    >
      <template v-if="data">
        <div class="flex flex-col gap-0.5 px-1">
          <UiSectionTitle as="span" bare>{{
            t('party.organise.title')
          }}</UiSectionTitle>
          <UiPageTitle>{{ data.party.name }}</UiPageTitle>
          <p
            v-if="when"
            class="text-[15px] font-bold text-primary"
            data-testid="party-when"
          >
            {{ when }}
          </p>
        </div>

        <PartySantaCard
          v-for="santa in santas"
          :key="santa.id"
          :slug="slug"
          :santa="santa"
          :named="santas.length > 1"
        />
        <UiToneTile
          v-if="santas.length === 0 && data.prepare !== null"
          variant="box"
          tone="honey"
          lucide="i-lucide-calendar-plus"
          :on-press="onPrepare"
          :title="prepareLabel"
          data-testid="party-prepare"
        />
        <UiToneTile
          v-else-if="santas.length === 0 && data.canAddSecretSanta"
          variant="box"
          tone="coral"
          emoji="✉️"
          :to="newSanta"
          :title="t('party.secretSanta.organise')"
          :text="t('party.organise.createText')"
          data-testid="party-create-santa"
        />
        <NuxtLink
          v-else-if="santas.length > 0 && data.canAddSecretSanta"
          :to="newSanta"
          class="flex min-h-11 items-center gap-2 px-1.5 text-[15px] font-bold text-primary"
          data-testid="party-another-santa"
        >
          <UIcon name="i-lucide-plus" class="size-4.5" aria-hidden="true" />
          {{ t('party.secretSanta.another') }}
        </NuxtLink>

        <section class="flex flex-col gap-1.5" data-testid="party-members">
          <UiSectionTitle>{{ t('party.organise.members') }}</UiSectionTitle>
          <div
            class="flex flex-col overflow-hidden rounded-[28px] bg-default shadow-[0_3px_0_var(--color-peach-200),0_0_0_1.5px_var(--color-peach-200)]"
          >
            <NuxtLink
              :to="`/e/${slug}/membres`"
              class="flex min-h-16 items-center gap-3 px-4 py-3 transition-colors active:bg-muted"
              data-testid="party-members-row"
            >
              <UiAvatarStack
                :avatars="data.members.avatars"
                :max="5"
                :label="t('party.members', { count: data.members.count })"
              />
              <span class="grow text-[15px] font-bold">{{
                t('party.members', { count: data.members.count })
              }}</span>
              <UIcon
                name="i-lucide-chevron-right"
                class="size-5 shrink-0 text-dimmed"
                aria-hidden="true"
              />
            </NuxtLink>
            <component
              :is="inviteTo ? NuxtLink : 'button'"
              :to="inviteTo"
              :type="inviteTo ? undefined : 'button'"
              class="flex min-h-14 w-full items-center gap-3 border-t border-peach-200 px-4 py-2.5 text-left transition-colors active:bg-muted"
              data-testid="party-invite"
              @click="inviteTo ? undefined : (asking = true)"
            >
              <UIcon
                name="i-lucide-link"
                class="size-5.5 shrink-0 text-lilac-800"
                aria-hidden="true"
              />
              <span class="flex min-w-0 grow flex-col gap-px">
                <span class="text-[15px] font-bold">{{
                  t('party.organise.invite')
                }}</span>
                <span class="text-[13px] text-toned">{{
                  t('party.organise.inviteText')
                }}</span>
              </span>
              <UIcon
                name="i-lucide-chevron-right"
                class="size-5 shrink-0 text-dimmed"
                aria-hidden="true"
              />
            </component>
          </div>
        </section>

        <UiList
          :title="t('party.organise.occasion')"
          data-testid="party-settings"
        >
          <UiListItem
            icon="i-lucide-pencil"
            icon-tone="neutral"
            :title="t('party.reglages.name')"
            :subtitle="data.party.name"
            :chevron="true"
            :busy="update.isPending.value"
            :on-click="() => (nameOpen = true)"
            data-testid="party-name-row"
          />
          <UiListItem
            :title="t('party.reglages.category')"
            :subtitle="tk(`party.category.${data.party.category}`)"
            :chevron="true"
            :busy="update.isPending.value"
            :on-click="() => (categoryOpen = true)"
            data-testid="party-category-row"
          >
            <template #leading>
              <UiEventTile
                :emoji="CATEGORY_DEFAULTS[data.party.category].emoji"
                :category="data.party.category"
                :size="36"
              />
            </template>
          </UiListItem>
          <UiListItem
            v-if="data.party.category === 'birthday'"
            :title="t('party.reglages.forWhom')"
            :value="forValue"
            :emoji="forPerson?.avatar.emoji"
            icon="i-lucide-cake"
            icon-tone="neutral"
            :busy="update.isPending.value"
            :on-click="() => (forOpen = true)"
            data-testid="party-for-whom"
          />
          <UiListItem
            icon="i-lucide-calendar"
            icon-tone="neutral"
            :title="t('party.reglages.date')"
            :subtitle="dateValue"
            :to="`/e/${slug}/reglages/date`"
            data-testid="party-date-row"
          />
          <UiListItem
            icon="i-lucide-refresh-cw"
            icon-tone="neutral"
            :checked="data.party.recurring"
            :title="t('party.reglages.recurring')"
            @update:checked="(on) => patch({ recurring: on })"
          />
          <UiListItem
            v-if="pastYears.length > 0"
            icon="i-lucide-clock"
            icon-tone="neutral"
            :title="t('party.past.years')"
            :subtitle="pastYearsText"
            :to="`/e/${slug}/annees/${pastYears[0]!.year}?depuis=evenement`"
            data-testid="party-past-years"
          />
        </UiList>

        <UiList
          id="organisateurs"
          :title="t('adminGroup.organizers.title')"
          data-testid="organizers"
        >
          <UiListItem
            v-for="organizer in organizers.data.value?.organizers ?? []"
            :key="organizer.accountId"
            :title="organizer.email"
            :subtitle="
              organizer.me ? t('adminGroup.organizers.you') : undefined
            "
          >
            <template v-if="!organizer.me" #trailing>
              <div
                v-if="confirmId === organizer.accountId"
                class="flex shrink-0 items-center gap-1"
              >
                <UButton
                  size="sm"
                  color="error"
                  class="min-h-11"
                  :label="t('adminGroup.organizers.remove')"
                  :loading="removeOrganizer.isPending.value"
                  @click="onRemove(organizer.accountId)"
                />
                <UButton
                  size="sm"
                  variant="ghost"
                  color="neutral"
                  class="min-h-11"
                  :label="t('common.actions.cancel')"
                  @click="confirmId = null"
                />
              </div>
              <UButton
                v-else
                variant="ghost"
                color="neutral"
                icon="i-lucide-x"
                class="-mr-3 size-11 justify-center"
                :aria-label="
                  t('adminGroup.organizers.removeLabel', {
                    email: organizer.email,
                  })
                "
                @click="confirmId = organizer.accountId"
              />
            </template>
          </UiListItem>
          <UiListItem
            icon="i-lucide-plus"
            :title="t('adminGroup.organizers.add')"
            :subtitle="t('adminGroup.organizers.addHint')"
            :to="`/e/${slug}/reglages/organisateur`"
          />
        </UiList>

        <PartyDelete
          v-if="isSuper || data.empty"
          :id="data.party.id"
          :super-admin="isSuper"
          :slug="slug"
          :name="data.party.name"
          :members="data.members.count"
        />

        <PartyNameSheet
          v-model:open="nameOpen"
          :name="data.party.name"
          :loading="update.isPending.value"
          @save="onRename"
        />
        <UiChoiceSheet
          v-model:open="categoryOpen"
          :title="t('party.reglages.category')"
          :choices="categoryChoices"
          :value="data.party.category"
          @choose="
            (category: PartyCategory) => {
              patch({ category });
            }
          "
        />
        <UiChoiceSheet
          v-model:open="forOpen"
          :title="t('party.reglages.forWhom')"
          :choices="forChoices"
          :value="forWhom?.memberId ?? NOBODY"
          @choose="
            (memberId: string) => {
              // Unchanged: another organiser's choice stays.
              if (memberId !== (forWhom?.memberId ?? NOBODY)) {
                patch({ forMemberId: memberId || null });
              }
            }
          "
        />
        <UiSheet v-model:open="asking" :title="t('party.organise.invite')">
          <ul
            class="-mx-4 divide-y divide-divider border-y border-divider"
            data-testid="party-invite-sheet"
          >
            <UiListItem
              v-for="place in places"
              :key="place.id"
              :to="placeTo(place)"
              :icon="
                place.kind === 'santa'
                  ? 'i-lucide-mail'
                  : 'i-lucide-list-checks'
              "
              :icon-tone="place.kind === 'santa' ? 'primary' : 'lilac'"
              :title="placeTitle(place)"
              :subtitle="placeWhy(place)"
              :data-testid="`party-invite-${place.kind}`"
            />
          </ul>
        </UiSheet>
      </template>
    </AdminQueryState>
  </AdminScreen>
</template>
