<script setup lang="ts">
import { useNotMeMutation } from '~/composables/queries/usePersonal';

// « Pas toi ? » (ticket 231, V3SantaPasToi), under « Salut Camille ! » on
// the page without an account: whoever opens the link of someone else says
// so. « Prévenir Hugo » tells the organisers once (a news that leads to the
// line of the person, where their link is sent again); « C'est bien moi »
// closes. Nothing of the draw, no address of the organisers is shown.
const props = defineProps<{
  token: string;
  name: string;
  /** « Hugo », or « ton organisateur ». */
  who: string;
}>();
const { t } = useT();
const toast = useMessages();
const errorMessage = useErrorMessage();
const open = ref(false);
const notMe = useNotMeMutation(() => props.token);
const onWarn = () =>
  notMe.mutate(undefined, {
    onSuccess: () => {
      open.value = false;
      toast.done(t('participant.welcome.notMe.done', { who: props.who }));
    },
    onError: (error) => toast.failed(errorMessage(error)),
  });
</script>

<template>
  <button
    type="button"
    class="flex min-h-11 items-center self-start text-[15px] font-bold text-primary-ink"
    data-testid="not-me"
    @click="open = true"
  >
    {{ t('participant.welcome.notMe.link') }}
  </button>
  <UiSheet
    v-model:open="open"
    :title="t('participant.welcome.notMe.title', { name })"
    :description="t('participant.welcome.notMe.body', { who })"
    :busy="notMe.isPending.value"
  >
    <template #footer>
      <div class="flex flex-col gap-2.5">
        <UButton
          block
          size="xl"
          class="h-12 justify-center font-bold"
          :loading="notMe.isPending.value"
          :label="t('participant.welcome.notMe.warn', { who })"
          data-testid="not-me-warn"
          @click="onWarn"
        />
        <UButton
          block
          size="xl"
          variant="ghost"
          color="neutral"
          class="h-12 justify-center font-bold"
          :label="t('participant.welcome.notMe.itsMe')"
          data-testid="not-me-itsme"
          @click="open = false"
        />
      </div>
    </template>
  </UiSheet>
</template>
