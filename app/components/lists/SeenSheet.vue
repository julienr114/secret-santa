<script setup lang="ts">
import type { IdeaLine } from '#server/http/lists';
import type { WhatTheySee } from '#server/utils/suggestions';
import {
  type ClaimRoute,
  useChangeClaimMutation,
  useChooseSeenMutation,
} from '~/composables/queries/useLists';

// « Ce qu'Inès voit » (tickets 249 and 252, V3ListeIdeeAutreCeQuElleVoit):
// what those who hold the list and the person read of a suggestion, on
// her list, from the moment it is written. Three choices, touching one is
// enough; « Une surprise » unless chosen. The author chooses on the idea;
// another who offers it chooses on their tick; the most discreet wins. My
// « mode anonyme » closes the first name: it stays hidden.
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
const choose = useChooseSeenMutation(() => props.via);
const author = computed(() => props.idea.suggestion?.mine ?? false);
const chosen = computed<WhatTheySee>(() =>
  author.value
    ? (props.idea.suggestion?.sees ?? 'surprise')
    : (props.idea.mine?.whatTheySee ?? 'surprise'),
);
const anonymous = computed(() =>
  author.value
    ? (props.idea.suggestion?.anonymous ?? false)
    : (props.idea.mine?.anonymous ?? false),
);
const busy = computed(() => change.isPending.value || choose.isPending.value);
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
    const handlers = {
      onSuccess: () => {
        open.value = false;
      },
      onError: (error: Error) => toast.failed(errorMessage(error)),
    };
    if (author.value) {
      choose.mutate({ ideaId: props.idea.id, whatTheySee: value }, handlers);
    } else {
      change.mutate({ ideaId: props.idea.id, whatTheySee: value }, handlers);
    }
  },
});
</script>

<template>
  <UiSheet
    v-model:open="open"
    :title="t('lists.suggestion.what', { name: forName })"
    :description="t('lists.suggestion.whatHint')"
    :busy="busy"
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
