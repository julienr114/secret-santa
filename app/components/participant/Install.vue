<script setup lang="ts">
// « Mets Under the Tree sur ton écran d'accueil » (tickets 124, 223): a box on
// my page without an account, only in the browser of a phone (never in the
// installed app, nor on a computer), and no more once closed or used on this
// phone (the memory of the home).
const device = usePhone();
const KEY = 'utt-install-offered';
const { t } = useT();
const open = ref(false);
const seen = ref(true);
onMounted(() => {
  try {
    seen.value = Boolean(localStorage.getItem(KEY));
  } catch {
    seen.value = true;
  }
});
const remember = () => {
  seen.value = true;
  try {
    localStorage.setItem(KEY, '1');
  } catch {
    // No storage: the box simply comes back.
  }
};
watch(open, (now) => {
  if (!now) remember();
});
</script>

<template>
  <template v-if="device.installWay.value">
    <UiToneTile
      v-if="!seen"
      variant="box"
      tone="lilac"
      emoji="📲"
      :title="t('phone.install.title')"
      :text="t('phone.install.why')"
      :on-press="() => (open = true)"
      data-testid="install-row"
    />
    <PhoneInstallSheet
      v-model:open="open"
      :way="device.installWay.value"
      @install="device.install().then(() => (open = false))"
    />
  </template>
</template>
