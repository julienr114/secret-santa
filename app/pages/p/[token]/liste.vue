<script setup lang="ts">
import { useRequestLinkMutation } from '~/composables/queries/useAuth';
import { api } from '~/composables/queries/useApi';
import { usePersonalQuery } from '~/composables/queries/usePersonal';

// « Ma liste de cadeaux », from my Secret Santa (tickets 107, 201): logged
// in with my address, my list for the event opens at once, the one I hold
// where I figure, or a new one, a draft, with me on it already, first
// (V3ListeSecretNouvelle, ticket 136). With the address the organiser gave and
// no account yet, the first thing written, an idea or a taste (« En ce
// moment »), makes the account, opens its session and the list (Q-018,
// V3ListeCompteCree). Otherwise the address first
// (V3ListeAdresse): one to type, or the known one when it already has an
// account, confirmed by the link it receives, which brings back here.
const route = useRoute();
const token = computed(() => String(route.params.token));
const { t } = useT();
const errorMessage = useErrorMessage();
const { loggedIn } = useUserSession();
const query = usePersonalQuery(token);
const me = computed(() => query.data.value);
const failure = ref<unknown>(null);
// Opening my list before anything shows, or writing the first idea from
// the screen shown: only the first goes through the skeleton.
const opening = ref(false);
const writing = ref(false);
const back = computed(() => `/p/${token.value}`);

/** My list is not made yet: its empty page, and my « Moi » card (Q-106). */
const empty = ref<{ self: string | null } | null>(null);
/**
 * Makes my list for the event with its first idea, and opens it.
 * @returns Once on it.
 */
const onMyFirstIdea = async () => {
  if (!myIdea.value.trim()) return;
  writing.value = true;
  try {
    const { id } = await api<{ id: string; created: boolean }>(
      `/api/p/${token.value}/list`,
      { method: 'POST', body: { text: myIdea.value.trim() } },
    );
    // Made here: its visit opens on it (ticket 149).
    await navigateTo(`/listes/${id}?retour=${back.value}&visite=secret`, {
      replace: true,
    });
  } catch (error) {
    failure.value = error;
    writing.value = false;
  }
};
const myIdea = ref('');
/**
 * My list for the event if I have one; else nothing is made: the page of
 * my list says what it will hold (Q-106), and the first idea makes it.
 * @returns Once on a list, or on its empty page.
 */
const findMine = async () => {
  opening.value = true;
  try {
    const found = await api<{
      list: string | null;
      reusable: { id: string }[];
      self: string | null;
    }>(`/api/p/${token.value}/list`);
    if (found.list) {
      await navigateTo(`/listes/${found.list}?retour=${back.value}`, {
        replace: true,
      });
      return;
    }
    // A list held in another occasion could be taken up: the panel
    // « Quelle liste de cadeaux ? » is on the page of the draw (ticket 204).
    if (found.reusable.length > 0) {
      await navigateTo(`/p/${token.value}?liste=choisir`, { replace: true });
      return;
    }
    empty.value = { self: found.self };
    opening.value = false;
  } catch (error) {
    failure.value = error;
    opening.value = false;
  }
};
onMounted(() => {
  if (loggedIn.value) void findMine();
});

const email = ref('');
watch(
  () => me.value?.email,
  (known) => {
    if (known && !email.value) email.value = known;
  },
  { immediate: true },
);
const ask = useRequestLinkMutation();
/** The first idea makes the account: an address known, no account yet. */
const firstIdea = computed(
  () => Boolean(me.value?.email) && !me.value?.emailHasAccount,
);
const idea = ref('');
/** « En ce moment », a taste of the « Moi » card: it counts too. */
const lately = ref('');
const written = computed(() =>
  Boolean(idea.value.trim() || lately.value.trim()),
);
const { fetch: refreshSession } = useUserSession();
/**
 * Writes the first idea: the account, its session and the list are made,
 * and the list opens with the message of the account made.
 * @returns Once on the list.
 */
const onFirstIdea = async () => {
  writing.value = true;
  try {
    const { id } = await api<{ id: string }>(
      `/api/p/${token.value}/first-idea`,
      {
        method: 'POST',
        body: { text: idea.value.trim(), lately: lately.value.trim() },
      },
    );
    await refreshSession();
    await navigateTo(`/listes/${id}?compte=1&retour=${back.value}`, {
      replace: true,
    });
  } catch (error) {
    failure.value = error;
    writing.value = false;
  }
};
const onSend = () =>
  ask.mutate({
    email: email.value.trim(),
    firstName: me.value?.firstName,
    next: `/p/${token.value}/liste`,
  });
</script>

<template>
  <ParticipantScreen
    :token="token"
    :back="back"
    :pending="query.isPending.value || opening"
    :error="query.error.value"
    :skeleton="['title', 'card']"
  >
    <UAlert
      v-if="failure"
      color="error"
      variant="subtle"
      :description="errorMessage(failure)"
    />
    <!-- My list, the first time (V3MaListeSantaVide): nothing is made until
         the first idea. -->
    <section
      v-else-if="me && loggedIn && empty"
      class="list-person relative flex flex-col gap-0.5"
      data-testid="my-list-empty"
    >
      <ListsPersonThread />
      <header class="flex items-center gap-2.5">
        <UiAvatar :avatar="me.avatar" :px="40" class="shrink-0" />
        <div class="flex min-w-0 flex-col gap-0.5">
          <h1 class="font-display text-[26px] leading-[1.1] font-bold">
            {{ t('participant.myList.emptyTitle') }}
          </h1>
          <p class="text-sm text-toned">
            {{ t('participant.myList.emptyText') }}
          </p>
        </div>
      </header>
      <UiSectionTitle
        as="p"
        bare
        tone="pink"
        class="pt-[22px] pb-0.5 pl-[50px]"
      >
        {{ t('lists.thread.mine') }}
      </UiSectionTitle>
      <NuxtLink
        :to="empty.self ? `/famille/${empty.self}` : '/famille'"
        class="relative z-1 mt-2.5 mb-0.5 ml-3 flex items-center gap-2.5 rounded-[14px] bg-taste-box py-2 pr-3 text-left active:bg-box-pressed"
        data-testid="say-tastes"
      >
        <span
          class="flex size-7 shrink-0 items-center justify-center rounded-full bg-white text-sm shadow-[0_0_0_3px_var(--color-taste-box)]"
          aria-hidden="true"
          ><UiEmoji emoji="💬"
        /></span>
        <span class="flex min-w-0 grow flex-col">
          <span class="text-sm font-bold">{{
            t('participant.myList.tastesTitle')
          }}</span>
          <span class="text-[12.5px] font-bold text-ink-pink">{{
            t('participant.myList.tastesText')
          }}</span>
        </span>
        <UIcon
          name="i-lucide-chevron-right"
          class="size-[18px] text-toned"
          aria-hidden="true"
        />
      </NuxtLink>
      <ListsIdeasTitle big :title="t('lists.thread.ideasMine')" />
      <div class="flex flex-col gap-1.5 pl-[50px]">
        <UiTextField
          id="my-first-idea"
          v-model="myIdea"
          :multiline="false"
          :maxlength="200"
          :label="t('participant.myList.ideaPlaceholder')"
          :disabled="writing"
          @keydown.enter.prevent="onMyFirstIdea"
        />
        <p class="text-[13px] leading-[1.4] text-toned">
          {{ t('participant.myList.ideaHint') }}
        </p>
      </div>
    </section>
    <div v-else-if="me && loggedIn" class="flex flex-col gap-4">
      <p class="text-sm font-semibold text-toned">
        {{ me.groupName }} · {{ me.editionLabel }}
      </p>
      <UiPageTitle>{{ t('hints.list.title') }}</UiPageTitle>
    </div>
    <div
      v-else-if="me && firstIdea"
      class="flex flex-col gap-4"
      data-testid="list-first-idea"
    >
      <p class="text-sm font-semibold text-toned">
        {{ me.groupName }} · {{ me.editionLabel }}
      </p>
      <UiPageTitle>{{ t('hints.list.title') }}</UiPageTitle>
      <UiTextField
        id="list-first-idea"
        v-model="idea"
        :maxlength="200"
        :label="t('participant.myList.ideaLabel')"
      />
      <UiTextField
        id="list-first-taste"
        v-model="lately"
        multiline
        :maxlength="300"
        :label="t('hints.texts.lately.title')"
        :placeholder="t('hints.texts.lately.placeholder')"
      />
      <UButton
        block
        size="xl"
        class="h-13 justify-center text-[17px] font-bold"
        :disabled="!written"
        :loading="writing"
        :label="t('participant.myList.add')"
        @click="onFirstIdea"
      />
      <p class="text-sm text-toned">
        {{ t('participant.myList.accountNote', { email: me.email ?? '' }) }}
      </p>
    </div>
    <div v-else-if="me" class="flex flex-col gap-4" data-testid="list-address">
      <p class="text-sm font-semibold text-toned">
        {{ me.groupName }} · {{ me.editionLabel }}
      </p>
      <UiPageTitle>{{ t('participant.myList.title') }}</UiPageTitle>
      <p
        v-if="ask.isSuccess.value"
        class="text-[15px] leading-[1.45]"
        role="status"
        data-testid="list-address-sent"
      >
        {{ t('participant.myList.sent', { email: email.trim() }) }}
      </p>
      <template v-else>
        <UiTextField
          id="list-address"
          v-model="email"
          inputmode="email"
          :multiline="false"
          :placeholder="t('participant.myList.placeholder')"
          :label="t('participant.myList.label')"
        />
        <UButton
          block
          size="xl"
          class="h-13 justify-center text-[17px] font-bold"
          :loading="ask.isPending.value"
          :disabled="!email.trim()"
          :label="t('participant.myList.submit')"
          @click="onSend"
        />
        <p class="text-sm text-toned">{{ t('participant.myList.confirm') }}</p>
      </template>
    </div>
  </ParticipantScreen>
</template>
