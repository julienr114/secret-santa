<script setup lang="ts">
import { clockTime } from '#shared/utils/dates';
import { newsText, newsWhen } from '#shared/utils/news';
import type { NewsLine } from '#server/database/newsPage';
import { api } from '~/composables/queries/useApi';
import { keys } from '~/composables/queries/keys';
import { useNewsQuery } from '~/composables/queries/useNews';
import { useQueryClient } from '@tanstack/vue-query';

// « Quoi de neuf », the tab of the bar at the bottom (tickets 120 and 178,
// docs/spec/v3/accueil-et-creation.md, V3QuoiDeNeuf, V3QuoiDeNeufEffacer):
// one list in the order the news came, the latest on top, each line with
// the tile and the name of its event. A news not seen yet is in bold with
// a red dot; it goes when I open the thing, never by opening this page.
// A line slid to the left, or « Tout effacer », wipes news: they count as
// seen and do not come back, and « Annuler » is at the bottom for a
// moment. At the top, the word of the app, until closed; beside the
// title, « Me prévenir » (ticket 121). Read again on coming back.
definePageMeta({ middleware: 'admin', layout: 'admin' });
const { t, tk, locale } = useT();
const toast = useMessages();
const errorMessage = useErrorMessage();
useHead({
  title: () => `${t('common.tabs.news')} — ${t('common.appName')}`,
});
const page = useNewsQuery();
const lines = computed(() => page.data.value?.lines ?? []);
const note = computed(() => page.data.value?.note ?? null);

// The time is read where the reader is: in the browser only.
const mounted = ref(false);
onMounted(() => {
  mounted.value = true;
});
/**
 * When a news happened: « Aujourd'hui, 9 h 12 », « Hier, 18 h 02 », a
 * day of the week, a date.
 * @param at - When (ISO).
 * @returns The words, empty before the page is in the browser.
 */
const when = (at: string): string => {
  if (!mounted.value) return '';
  const said = newsWhen(at, new Date().toISOString());
  if (said.day === 'today' || said.day === 'yesterday') {
    return t(`news.${said.day}`, { time: clockTime(at, locale.value) });
  }
  const words = new Intl.DateTimeFormat(
    locale.value,
    said.day === 'weekday'
      ? { weekday: 'long' }
      : { day: 'numeric', month: 'short' },
  ).format(new Date(at));
  return words.charAt(0).toUpperCase() + words.slice(1);
};
/**
 * What a news says.
 * @param line - The news.
 * @returns Its words.
 */
const text = (line: NewsLine): string => {
  const { key, params } = newsText(line);
  return tk(key, params);
};

const queryClient = useQueryClient();
const closing = ref(false);
/** Closes the word of the app, for good. */
const closeNote = async () => {
  if (!note.value) return;
  closing.value = true;
  await api('/api/news/note', {
    method: 'POST',
    body: { noteId: note.value.id },
  }).catch(() => undefined);
  await queryClient.invalidateQueries({ queryKey: keys.news() });
  closing.value = false;
};

/** The page, the tab's count and the dots read again. */
const refresh = () =>
  Promise.all(
    [keys.news(), keys.newsCount(), keys.home()].map((queryKey) =>
      queryClient.invalidateQueries({ queryKey }),
    ),
  );
/**
 * Wipes one line, or all of them, with « Annuler » for a moment.
 * @param which - The line, or all of them.
 */
const clear = async (which: { ids: string[] } | { all: true }) => {
  try {
    const done = await api<{ ids: string[]; unseen: string[] }>(
      '/api/news/clear',
      { method: 'POST', body: which },
    );
    await refresh();
    if (done.ids.length === 0) return;
    toast.undo(t('news.cleared', { count: done.ids.length }), async () => {
      await api('/api/news/unclear', {
        method: 'POST',
        body: { ids: done.ids, unseen: done.unseen },
      }).catch((error) => toast.failed(errorMessage(error)));
      await refresh();
    });
  } catch (error) {
    toast.failed(errorMessage(error));
  }
};
</script>

<template>
  <AdminScreen>
    <AdminQueryState
      :pending="page.isPending.value"
      :error="page.error.value"
      :skeleton="['title', 'news']"
      skeleton-gap="md"
    >
      <div class="flex items-center gap-1.5 px-1 pt-1">
        <UiPageTitle class="grow whitespace-nowrap">{{
          t('common.tabs.news')
        }}</UiPageTitle>
        <UButton
          v-if="lines.length > 0"
          color="neutral"
          variant="outline"
          class="h-9 shrink-0 rounded-full px-3 text-[13px] font-bold"
          :label="t('news.clearAll')"
          data-testid="news-clear-all"
          @click="clear({ all: true })"
        />
        <NuxtLink
          to="/compte/me-prevenir"
          class="flex size-11 shrink-0 items-center justify-center rounded-full bg-default text-toned ring-1 ring-default"
          :aria-label="t('news.settings.title')"
          data-testid="news-settings"
        >
          <UIcon
            name="i-lucide-sliders-horizontal"
            class="size-5"
            aria-hidden="true"
          />
        </NuxtLink>
      </div>

      <div
        v-if="note"
        class="flex items-start gap-3 rounded-2xl bg-lilac-100 py-3 pr-1.5 pl-4 text-[15px] text-lilac-800"
        data-testid="news-note"
      >
        <p class="grow pt-1.5">{{ tk(note.key) }}</p>
        <UButton
          icon="i-lucide-x"
          color="neutral"
          variant="ghost"
          class="size-11 shrink-0 justify-center"
          :aria-label="t('news.close')"
          :loading="closing"
          @click="closeNote"
        />
      </div>

      <p v-if="lines.length === 0" class="px-1 text-[15px] text-toned">
        {{ t('news.empty') }}
      </p>

      <ul
        v-else
        class="-mx-4 border-b border-divider bg-default"
        data-testid="news-list"
      >
        <NewsRow
          v-for="line in lines"
          :key="line.id"
          :text="text(line)"
          :when="when(line.at)"
          :event="line.event"
          :to="line.to"
          :fresh="!line.seen"
          :dot-label="t('lines.dot')"
          :clear-label="t('news.clear')"
          :clear-name="t('news.clearLine', { text: text(line) })"
          @clear="clear({ ids: [line.id] })"
        />
      </ul>
    </AdminQueryState>
  </AdminScreen>
</template>
