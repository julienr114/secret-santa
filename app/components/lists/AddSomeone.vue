<script setup lang="ts">
import type { ListDocument } from '#server/http/lists';
import { freshAvatar } from '#server/utils/avatars';
import { doubtAbout, type Doubt } from '#shared/utils/samePerson';
import {
  useAddPersonMutation,
  useClaimPersonMutation,
  useDeleteMemberMutation,
  useMakeSingleMutation,
} from '~/composables/queries/useLists';

// « Ajouter quelqu'un » (README 22.19), the same block in a draft and in a
// shared list, at the bottom of the document: my people not on the list
// yet, in pills, then « Quelqu'un d'autre », a first name in a sheet. A
// name touched joins the list with their ideas nobody gave last time
// (nothing says so under the pills: Julien, 19 November 2026).
// Someone added by mistake goes from here (Correction 24, maquettes
// V3ListeNouvelle, ProcheSupprime): the pill of a person who is on none of
// my lists is cut in two, the first name adds, the cross deletes them
// from « Mes proches », at once and with « Annuler ». Under the pills,
// the way to the page « Mes proches ».
const props = defineProps<{
  listId: string;
  family: ListDocument['family'];
  onList: ListDocument['people'];
  /**
   * « Une liste sans personne » (lot 27 bis, maquettes V3ListeNouvelle,
   * ListeSansPersonne). In an empty document, one more pill makes the
   * list one. Under such a list the block is a single pill, « Une
   * personne », which opens the usual choice: the first person added
   * takes the ideas already written, and the list is then by person.
   */
  single?: boolean;
  /** Its name, and whether someone wrote it by hand (ticket 221). */
  title?: string;
  titleEdited?: boolean;
}>();
const emit = defineEmits<{ rename: [] }>();
const { t } = useT();
const errorMessage = useErrorMessage();
const toast = useMessages();
const add = useAddPersonMutation(() => props.listId);
const makeSingle = useMakeSingleMutation(() => props.listId);
/** Under a list without people: « Une personne » was touched. */
const choosing = ref(false);
/** Whether the pills of my people show. */
const picking = computed(() => !props.single || choosing.value);
/** The people on the list: none on a list without people. */
/** Me alone on a list that has a part: the block offers « plusieurs ». */
const alone = computed(() => !props.single && props.onList.length === 1);
const there = computed(() => (props.single ? [] : props.onList));
const onError = (error: unknown) => toast.failed(errorMessage(error));
const claim = useClaimPersonMutation(() => props.listId);
const adding = ref<string | null>(null);
/**
 * A pill with the first name of a person of the list asks first (ticket
 * 203): « Anaïs, c'est toi ? », « Non, ajouter ».
 */
const doubt = ref<(Doubt & { memberId: string }) | null>(null);
const asking = ref(false);
const answer = ref('');
const onTouch = (member: ListDocument['family'][number]) => {
  const found = doubtAbout(member, there.value);
  if (!found) return onAdd(member.id);
  answer.value = '';
  doubt.value = { ...found, memberId: member.id };
  asking.value = true;
};
const onAnswer = (value: string) => {
  const asked = doubt.value;
  if (!asked) return;
  if (value === 'add') return onAdd(asked.memberId);
  // « Oui »: the same person; for me, they are linked to my account.
  if (asked.kind === 'me') claim.mutate(asked.personId, { onError });
};
const answers = computed(() => [
  {
    value: 'yes',
    label: t(
      doubt.value?.kind === 'me'
        ? 'lists.doc.doubtYesMe'
        : 'lists.doc.doubtYesSame',
    ),
  },
  { value: 'add', label: t('lists.doc.doubtNo') },
]);
/** The first name just added: the list took their name too (ticket 221). */
const joined = ref<string | null>(null);
/**
 * « Léo est sur la liste. Elle s'appelle maintenant « Camille et Léo ». »:
 * once the second person is there and the name was never written by hand.
 * Back to one person, nothing is said.
 */
const renamed = computed(() =>
  joined.value &&
  !props.titleEdited &&
  props.title &&
  props.onList.length === 2 &&
  !props.single
    ? t('lists.doc.joined', { name: joined.value, title: props.title })
    : '',
);
const onAdd = (memberId: string) => {
  adding.value = memberId;
  add.mutate(
    { memberId },
    {
      onSuccess: () => {
        joined.value =
          props.family.find((member) => member.id === memberId)?.firstName ??
          null;
      },
      onError,
      onSettled: () => {
        adding.value = null;
      },
    },
  );
};
const sheetOpen = ref(false);
const onNew = (firstName: string) =>
  add.mutate(
    {
      newMember: {
        firstName,
        avatar: freshAvatar(
          [...props.family, ...props.onList.map((p) => p.member)].map(
            (m) => m.avatar,
          ),
          (n) => Math.floor(Math.random() * n),
        ),
      },
    },
    {
      onSuccess: () => {
        sheetOpen.value = false;
        joined.value = firstName;
      },
      onError,
    },
  );

const remove = useDeleteMemberMutation();
const removal = useDelayedRemoval((memberId, done) =>
  remove.mutate(memberId, { onError, onSettled: done }),
);
const shown = computed(() =>
  props.family.filter((member) => member.id !== removal.leaving.value),
);
/** Deleted from here: on none of my lists, and not « Moi ». */
const deletable = (member: ListDocument['family'][number]) =>
  member.lists === 0 && !member.isSelf;
</script>

<template>
  <section
    class="flex flex-col gap-3 border-t border-default pt-5"
    data-testid="add-someone"
  >
    <h2 class="font-display text-[24px] leading-[1.2] font-bold">
      {{ t(alone ? 'lists.doc.severalTitle' : 'lists.doc.addSomeone') }}
    </h2>
    <p
      v-if="alone"
      class="-mt-1.5 text-sm leading-[1.45] text-toned"
      data-testid="several-help"
    >
      {{ t('lists.doc.severalHelp') }}
    </p>
    <div v-if="!picking" class="flex flex-wrap gap-2">
      <button
        type="button"
        class="flex h-11 items-center gap-2 rounded-full border border-dashed border-accented px-4 font-semibold text-primary-ink"
        data-testid="single-add-person"
        @click="choosing = true"
      >
        <UIcon name="i-lucide-plus" class="size-4" />
        {{ t('lists.single.onePerson') }}
      </button>
    </div>
    <div v-else class="flex flex-wrap gap-2">
      <div
        v-for="member in shown"
        :key="member.id"
        class="flex h-11 items-center rounded-full bg-default font-semibold ring-1 ring-default"
        data-testid="family-pill"
      >
        <button
          type="button"
          class="flex h-11 items-center gap-2 pl-1"
          :class="deletable(member) ? 'pr-2' : 'pr-4'"
          :disabled="adding !== null"
          data-testid="family-pill-add"
          @click="onTouch(member)"
        >
          <UiAvatar :avatar="member.avatar" size="sm" />
          {{ member.firstName }}
        </button>
        <button
          v-if="deletable(member)"
          type="button"
          class="flex h-11 w-10 items-center justify-center rounded-r-full border-l border-default text-toned"
          :aria-label="t('lists.doc.deleteMember', { name: member.firstName })"
          data-testid="family-cross"
          @click="
            removal.start(
              member.id,
              t('lists.doc.memberDeleted', { name: member.firstName }),
            )
          "
        >
          <UIcon name="i-lucide-x" class="size-4" />
        </button>
      </div>
      <button
        type="button"
        class="flex h-11 items-center gap-2 rounded-full border border-dashed border-accented px-4 font-semibold text-primary-ink"
        @click="sheetOpen = true"
      >
        <UIcon name="i-lucide-plus" class="size-4" />
        {{ t('lists.doc.someoneElse') }}
      </button>
    </div>
    <div class="flex flex-col gap-1 text-sm leading-[1.45] text-toned">
      <p v-if="single" data-testid="single-sorted">
        {{ t('lists.single.sorted') }}
      </p>
      <p v-if="shown.length === 0 && there.length > 0">
        {{ t('lists.doc.allIn') }}
      </p>
      <button
        v-if="!single && onList.length <= 1"
        type="button"
        class="flex min-h-11 items-center gap-1 self-start text-left font-bold text-primary-ink"
        :disabled="makeSingle.isPending.value"
        data-testid="single-pill"
        @click="makeSingle.mutate(undefined, { onError })"
      >
        {{ t('lists.single.pill') }}
        <UIcon name="i-lucide-chevron-right" class="size-4 shrink-0" />
      </button>
      <NuxtLink
        v-if="picking"
        to="/famille"
        class="flex min-h-11 items-center gap-1 self-start font-bold text-primary-ink"
      >
        {{ t('lists.family.title') }}
        <UIcon name="i-lucide-chevron-right" class="size-4" />
      </NuxtLink>
    </div>
    <p
      v-if="renamed"
      class="flex flex-wrap items-baseline gap-x-2 text-sm leading-[1.45] text-toned"
      data-testid="list-renamed"
    >
      {{ renamed }}
      <button
        type="button"
        class="min-h-11 font-bold text-primary-ink"
        data-testid="list-rename"
        @click="emit('rename')"
      >
        {{ t('lists.doc.rename') }}
      </button>
    </p>
    <UiChoiceSheet
      v-model:open="asking"
      :title="
        t(
          doubt?.kind === 'me'
            ? 'lists.doc.doubtMeTitle'
            : 'lists.doc.doubtSameTitle',
          { name: doubt?.name ?? '' },
        )
      "
      :description="t('lists.doc.doubtOnList', { name: doubt?.name ?? '' })"
      :choices="answers"
      :value="answer"
      @choose="onAnswer"
    />
    <ListsNewPersonSheet
      v-model:open="sheetOpen"
      :loading="add.isPending.value"
      @add="onNew"
    />
  </section>
</template>
