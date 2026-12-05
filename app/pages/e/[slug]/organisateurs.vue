<script setup lang="ts">
import { usePartyQuery } from '~/composables/queries/useParty';

// « Organisateurs » (ticket 243): the organisers of an event with a Secret
// Santa, whose settings lead here (« L'événement »); the page « Organiser »
// is not offered to it any more. Adding one is the page of ticket 161.
definePageMeta({ middleware: 'admin', layout: 'admin' });
const { t } = useT();
const route = useRoute();
const slug = computed(() => String(route.params.slug));
const party = usePartyQuery(slug);
const context = useScreenContext(slug);
useHead({
  title: () => context.titleOf(t('adminGroup.organizers.title')),
});
const back = useParent('/');
const parts = computed(() => context.parts.value);
</script>

<template>
  <AdminScreen :back="back">
    <AdminQueryState
      :pending="party.isPending.value"
      :error="party.error.value"
      :skeleton="['title', 'list']"
    >
      <div class="flex flex-col gap-1">
        <UiPageContext :parts="parts" :label="t('common.context')" />
        <UiPageTitle>{{ t('adminGroup.organizers.title') }}</UiPageTitle>
      </div>
      <PartyOrganizers :slug="slug" />
    </AdminQueryState>
  </AdminScreen>
</template>
