<script setup lang="ts">
import type { IdeaLine } from '#server/http/lists';
import type { WhatTheySee } from '#server/utils/suggestions';
import {
  type ClaimRoute,
  useChangeClaimMutation,
} from '~/composables/queries/useLists';

// « Ce qu'Inès voit » (ticket 249, V3ListeIdeeAutreCeQuElleVoit): what the
// person reads of a suggestion once I offer it, on her own list. Three
// choices, touching one is enough; « Une surprise » unless chosen. With
// others, each chooses their own and the most discreet wins. My « mode
// anonyme » closes the first name: it stays hidden.
const props = defineProps<{
  via: ClaimRoute;
  idea: IdeaLine;
  /** The person the idea is for. */
  forName: string;
}>();
const open = defineModel<boolean>('open', { required: true });
const { t } = useT();
const toast = useMessages();
const errorMessage = useErrorMessage();
const change = useChangeClaimMutation(() => props.via);
const chosen = computed<WhatTheySee>(
  () => props.idea.mine?.whatTheySee ?? 'surprise',
);
const anonymous = computed(() => props.idea.mine?.anonymous ?? false);
const choices = computed(() => [
  {
    value: 'surprise' as const,
    label: t('lists.suggestion.surprise'),
    hint: t('lists.suggestion.surpriseText'),
  },
  {
    value: 'gift' as const,
    label: t('lists.suggestion.gift'),
    hint: `${ideaName(props.idea)} · ${t('lists.suggestion.giftFrom')}`,
  },
  {
    value: 'gift_and_name' as const,
    label: t('lists.suggestion.giftAndName'),
    hint: anonymous.value
      ? t('lists.suggestion.anonymousLocked')
      : ideaName(props.idea),
    disabled: anonymous.value,
  },
]);
const pick = computed<WhatTheySee>({
  get: () => chosen.value,
  set: (value) => {
    if (value === chosen.value) return;
    change.mutate(
      { ideaId: props.idea.id, whatTheySee: value },
      {
        onSuccess: () => {
          open.value = false;
        },
        onError: (error) => toast.failed(errorMessage(error)),
      },
    );
  },
});
</script>

<template>
  <UiSheet
    v-model:open="open"
    :title="t('lists.suggestion.what', { name: forName })"
    :description="t('lists.suggestion.whatHint')"
    :busy="change.isPending.value"
  >
    <div class="flex flex-col gap-4 py-1" data-testid="seen-sheet">
      <UiChoiceList
        v-model="pick"
        :choices="choices"
        :label="t('lists.suggestion.what', { name: forName })"
        data-testid="seen-choices"
      />
    </div>
  </UiSheet>
</template>
