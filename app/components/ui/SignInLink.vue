<script setup lang="ts">
// « Se connecter », at the right of the top bar of the screens opened
// without an account by a personal link (ticket 215, V3SantaSansCompte,
// V3ListeTireeSansCompte, V3TirageFiniSansCompte): a pill with a border,
// in the place of the icon of the account. It comes back to the screen.
defineProps<{ next: string }>();
const { t } = useT();
</script>

<template>
  <NuxtLink
    :to="`/login?next=${encodeURIComponent(next)}`"
    class="-mr-1 flex min-h-11 items-center justify-self-end"
    data-testid="sign-in-top"
  >
    <span
      class="flex h-8 items-center rounded-full px-[11px] text-[13px] font-bold whitespace-nowrap text-highlighted ring-[1.5px] ring-line-strong"
      >{{ t('lists.sharing.closed.login') }}</span
    >
  </NuxtLink>
</template>
