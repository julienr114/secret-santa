<script setup lang="ts">
import type { ListDocument } from '#server/http/lists';
import { linkLetsIn, narrows, type ListStage } from '#server/utils/listSharing';
import { localizedPath } from '#shared/utils/localizedPath';
import { useSaveSharingMutation } from '~/composables/queries/useLists';

// The bar on top of a list (docs/spec/v3/listes.md, « Le partage d'une
// liste, le plus simple possible », ticket 201; V3PartageBrouillon,
// V3PartageMembres, V3PartageDeux, V3PartageLien): one row, its name and
// its sentence on one line each, cut by « … ». A draft: white, a thick
// grey dashed border, a pencil, « Publier ». « Publier » opens « Publier
// pour… », two rows, and touching one publishes and closes
// (V3PartagePublier). Published: the text of the bar opens « Qui voit la
// liste ? » (V3PartageQui), three rows, the one in force in red with a
// tick; and « Copier le lien ». Opening asks nothing; narrowing asks
// first (« Resserrer le partage »). There is no bar that unrolls.
const props = defineProps<{
  doc: ListDocument;
  /** « Aide à écrire »: the state is read, not changed. */
  readonly?: boolean;
}>();
const { t, locale } = useT();
const toast = useMessages();
const errorMessage = useErrorMessage();
const contact = useContact();
const sharing = computed(() => props.doc.sharing);
const stage = computed(() => sharing.value.stage);
const stopped = computed(() => sharing.value.stopped);
const shared = computed(() =>
  sharing.value.occasions.filter((one) => one.shared),
);
/** The occasions the list is in or would be published in, by name. */
const names = computed(() => sharing.value.occasions.map((one) => one.name));
const save = useSaveSharingMutation(() => props.doc.list.id);
const narrowing = useNarrowing(() => props.doc.list.id);

const title = computed(() => {
  if (stage.value === 'draft') return t('lists.sharing.draft');
  if (stage.value === 'link') return t('lists.sharing.link');
  return shared.value.length === 1
    ? t('lists.sharing.seenBy', { name: shared.value[0]?.name ?? '' })
    : t('lists.sharing.seenByMany', { count: sharing.value.members });
});
const subtitle = computed(() => {
  if (stopped.value) return t('moderation.sharing.stopped');
  if (stage.value === 'draft') return t('lists.sharing.draftHint');
  if (stage.value === 'link') return t('lists.sharing.linkHint');
  return shared.value.length === 1
    ? t('lists.sharing.membersCount', { count: shared.value[0]?.members ?? 0 })
    : shared.value.map((one) => one.name).join(', ');
});
const icon = computed(
  () =>
    ({
      draft: 'i-lucide-pencil',
      members: 'i-lucide-users',
      link: 'i-lucide-globe',
    })[stage.value],
);

/** What the line of the members says, in both sheets. */
const membersRow = computed(() => {
  const occasions = sharing.value.occasions;
  const one = occasions.length === 1 ? occasions[0] : undefined;
  return {
    label: names.value.join(` ${t('lists.share.and')} `),
    hint: one
      ? t('lists.sharing.publishMembers', {
          count: one.members,
          name: one.name,
        })
      : t('lists.sharing.people', { count: sharing.value.members }),
  };
});
const linkRow = computed(() => ({
  value: 'link' as const,
  label: t('lists.sharing.link'),
  hint: t('lists.sharing.linkHint'),
  lead: 'i-lucide-globe',
  disabled: stopped.value !== null,
}));
const publishRows = computed(() => [
  ...(sharing.value.occasions.length > 0
    ? [
        {
          value: 'members' as const,
          ...membersRow.value,
          lead: 'i-lucide-users',
        },
      ]
    : []),
  linkRow.value,
]);
const whoRows = computed(() => [
  {
    value: 'draft' as const,
    label: t('lists.sharing.nobody'),
    hint: t('lists.sharing.nobodyHint'),
    lead: 'i-lucide-lock',
  },
  ...(sharing.value.occasions.length > 0
    ? [
        {
          value: 'members' as const,
          ...membersRow.value,
          lead: 'i-lucide-users',
        },
      ]
    : []),
  linkRow.value,
]);

const publishing = ref(false);
const choosing = ref(false);
const why = ref(false);
// The email and the line of « Quoi de neuf » that say why (`pourquoi`).
const route = useRoute();
const router = useRouter();
onMounted(() => {
  if (stopped.value && route.query.pourquoi) why.value = true;
  // « Publier ma liste de cadeaux » from the home (`publier`): the panel of
  // a draft opens at once, once; the address forgets it.
  if (route.query.publier) {
    if (stage.value === 'draft' && !props.readonly) publishing.value = true;
    const { publier: _asked, ...rest } = route.query;
    router.replace({ query: rest });
  }
});
/** The row touched: opening goes at once, narrowing asks first. */
const onChoose = async (next: ListStage | '') => {
  if (next === '' || next === stage.value) return;
  const apply = () =>
    save.mutateAsync({ stage: next }).catch((error) => {
      toast.failed(errorMessage(error));
    });
  if (!narrows(stage.value, next)) {
    await apply();
    return;
  }
  await narrowing.narrow(
    { stage: next },
    next === 'draft'
      ? {
          title: t('lists.sharing.narrow.toDraft'),
          submit: t('lists.sharing.narrow.toDraftSubmit'),
        }
      : {
          title: t('lists.sharing.narrow.toMembers'),
          submit: t('lists.sharing.narrow.toMembersSubmit'),
        },
    apply,
  );
};

/** The address and « Copier le lien », once the link lets someone in. */
const letsIn = computed(() => linkLetsIn(stage.value));
const url = computed(() =>
  props.doc.list.shareToken && import.meta.client
    ? `${window.location.origin}${localizedPath(`/l/${props.doc.list.shareToken}`, locale.value)}`
    : '',
);
/**
 * The occasion its link makes you join, when it is shared with the members
 * (V3PartageLienCopie, ticket 204): the one the list was made for, else
 * the first it is shared in.
 */
const joined = computed(() =>
  stage.value === 'members'
    ? (shared.value.find((one) => one.id === sharing.value.madeFor) ??
      shared.value[0])
    : undefined,
);
// « Copier le lien » answers where it was touched: « Lien copié. Qui
// l'ouvre rejoint Famille Camille. » for a list shared with the members;
// « Copié », for a moment, for a list anyone with the link opens.
const copied = ref(false);
const onCopy = async () => {
  if (!(await copyText(url.value))) {
    toast.failed(t('lists.share.copyFailed'));
    return;
  }
  if (joined.value) {
    toast.done(t('lists.share.copiedJoin', { name: joined.value.name }));
    return;
  }
  copied.value = true;
  window.setTimeout(() => {
    copied.value = false;
  }, 2000);
};

const BUTTON =
  'relative flex h-9 shrink-0 items-center rounded-full bg-default px-3 text-sm font-bold ring-1 ring-default after:absolute after:inset-x-0 after:-inset-y-1';
</script>

<template>
  <div
    class="sticky top-[calc(3.5rem+env(safe-area-inset-top)+0.5rem)] z-30 -mt-1 before:absolute before:-inset-x-4 before:-top-2 before:bottom-1/2 before:-z-10 before:translate-y-px before:bg-page"
    data-testid="share-bar"
  >
    <div
      class="flex min-h-13 items-center gap-2.5 rounded-[24px] bg-default"
      :class="
        stage === 'draft'
          ? 'border-2 border-dashed border-accented pr-1.5 pl-3'
          : 'pr-2 pl-3.5 shadow-card ring-1 ring-default'
      "
      data-testid="share-card"
    >
      <UIcon
        :name="icon"
        class="size-5 shrink-0"
        :class="stage === 'draft' ? 'text-toned' : 'text-success'"
      />
      <span class="flex min-w-0 grow flex-col" data-testid="share-stage">
        <component
          :is="stage === 'draft' || readonly ? 'span' : 'button'"
          :type="stage === 'draft' || readonly ? undefined : 'button'"
          class="flex min-w-0 items-center gap-1 text-left text-sm font-bold"
          :class="
            stage === 'draft' || readonly
              ? ''
              : 'relative after:absolute after:inset-x-0 after:-inset-y-2'
          "
          :aria-haspopup="stage === 'draft' || readonly ? undefined : 'dialog'"
          data-testid="share-who"
          @click="stage === 'draft' || readonly ? undefined : (choosing = true)"
        >
          <span class="truncate">{{ title }}</span>
          <UIcon
            v-if="stage !== 'draft' && !readonly"
            name="i-lucide-chevron-down"
            class="size-[15px] shrink-0 text-toned"
          />
        </component>
        <button
          v-if="stopped"
          type="button"
          class="truncate text-left text-[13px] leading-[1.3] font-bold text-primary"
          data-testid="share-stopped-open"
          @click="why = true"
        >
          {{ subtitle }}
        </button>
        <span v-else class="truncate text-[13px] leading-[1.3] text-toned">{{
          subtitle
        }}</span>
      </span>
      <button
        v-if="stage === 'draft' && !readonly"
        type="button"
        :class="BUTTON"
        data-testid="share-publish"
        @click="publishing = true"
      >
        {{ t('lists.sharing.publish') }}
      </button>
      <button
        v-else-if="letsIn"
        type="button"
        :class="BUTTON"
        data-testid="copy-link"
        @click="onCopy"
      >
        <span aria-live="polite">{{
          copied ? t('lists.share.copied') : t('lists.sharing.copyLink')
        }}</span>
      </button>
    </div>

    <UiChoiceSheet
      v-model:open="publishing"
      :title="t('lists.sharing.publishTitle')"
      :choices="publishRows"
      value=""
      @choose="onChoose"
    />
    <UiChoiceSheet
      v-model:open="choosing"
      :title="t('lists.sharing.whoTitle')"
      :choices="whoRows"
      :value="stage"
      @choose="onChoose"
    />
    <ListsConfirmSheet
      v-if="narrowing.question.value"
      v-model:open="narrowing.open.value"
      :title="narrowing.question.value.title"
      :text="narrowing.question.value.text"
      :submit="narrowing.question.value.submit"
      :busy="save.isPending.value"
      @confirm="
        async () => {
          await narrowing.question.value?.run();
          narrowing.open.value = false;
        }
      "
    />
    <UiSheet
      v-if="stopped"
      v-model:open="why"
      :title="t('moderation.sharing.stoppedBy')"
    >
      <div class="flex flex-col gap-2" data-testid="share-stopped">
        <p class="text-sm leading-[1.4]" data-testid="share-stopped-why">
          {{ stopped.reason }}
        </p>
        <div v-if="contact" class="flex gap-2 pt-1.5">
          <NuxtLink
            to="/regles-d-usage"
            class="relative flex h-[34px] items-center rounded-[14px] bg-default px-3 text-sm font-bold ring-1 ring-default after:absolute after:inset-x-0 after:-inset-y-1.5"
            >{{ t('moderation.sharing.rules') }}</NuxtLink
          >
          <a
            :href="`mailto:${contact}`"
            class="relative flex h-[34px] items-center rounded-[14px] bg-default px-3 text-sm font-bold ring-1 ring-default after:absolute after:inset-x-0 after:-inset-y-1.5"
            >{{ t('moderation.sharing.contest') }}</a
          >
        </div>
      </div>
    </UiSheet>
  </div>
</template>
