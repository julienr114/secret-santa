<script setup lang="ts">
// The home page, the same address for everyone: the presentation page when
// nobody is logged in (ticket 125), the account's events and lists
// otherwise, with the bar of the two homes (« Tirages », « Listes »,
// README 22.19). The login is at `/login`.
const { loggedIn } = useUserSession();
const { t } = useT();
// For search engines and for sharing the link: it may be indexed (ticket
// 187), with a title, a description and a picture per language, written by
// the server (README 22.23). Only for a visitor: a logged-in account sees
// its home, which stays hidden from the engines.
if (!loggedIn.value) {
  usePublicSeo({
    path: '/',
    title: () => t('landing.title'),
    description: () => t('landing.description'),
  });
}
</script>

<template>
  <div
    v-if="loggedIn"
    class="min-h-dvh pb-[calc(2rem+var(--tab-bar)+env(safe-area-inset-bottom))]"
  >
    <HomeDashboard />
    <!-- Once: install the app, or its notifications (ticket 124). -->
    <ClientOnly><PhoneOffers /></ClientOnly>
  </div>
  <HomeIntro v-else />
</template>
