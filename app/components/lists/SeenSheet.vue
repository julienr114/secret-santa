<script setup lang="ts">
import type { IdeaLine } from '#server/http/lists';
import type { WhatTheySee } from '#server/utils/suggestions';
import { namesPart } from '#shared/utils/lines';
import { choiceKey } from '#shared/utils/suggestionPills';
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
const { t, tk } = useT();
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
/** « Comme Camille et Hugo, qui tiennent sa liste » when several hold it. */
const description = computed(() => {
  const held = props.idea.suggestion?.heldBy ?? [];
  if (held.length < 2) return t('lists.suggestion.whatHint');
  const part = namesPart('lists.suggestion.names', held);
  return tk('lists.suggestion.whatHintWith', {
    names: tk(part.key, part.params),
    count: held.length,
  });
});
const offered = computed(() => props.idea.mine !== null);
const choices = computed(() =>
  (['surprise', 'gift', 'gift_and_name'] as const).map((value) => {
    const key = choiceKey(value, offered.value);
    const locked = value === 'gift_and_name' && anonymous.value;
    return {
      value,
      label: t(`lists.suggestion.choice.${key}`),
      hint: locked
        ? t('lists.suggestion.anonymousLocked')
        : t(`lists.suggestion.hint.${key}`, { name: props.forName }),
      disabled: locked,
    };
  }),
);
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
    :description="description"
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
