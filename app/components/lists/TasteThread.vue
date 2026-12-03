<script setup lang="ts">
import {
  hasTastes,
  startedWithCapital,
  tastesOf,
  type TasteLine,
} from '#shared/utils/tasteLines';

// The tastes of a person, on the thread of their part of a list (ticket
// 218, maquettes V3ListeTireeGouts, V3ListeCompleteGouts, V3MaListeSantaVide):
// « SES GOÛTS » (« MES GOÛTS » for me) in small pink capitals, a line for
// each clear-cut answer with its round on the thread, then « EN CE MOMENT »,
// « À ÉVITER » without a round, the text on the same edge. The same for
// everyone, me included. Nothing written: the pink box « Ajouter des
// goûts » on the thread, or nothing when it is not for me to ask (`to`).
// The thread itself belongs to the section that holds this.
const props = defineProps<{
  member: {
    firstName: string;
    answers: Readonly<Record<string, string | null>>;
    texts: Readonly<Record<string, string | null>>;
  };
  mine?: boolean;
  /** Where « Ajouter des goûts » leads: their card. Without, no box. */
  to?: string;
  /** The airy rhythm of a page that starts from them (draw, my list). */
  airy?: boolean;
  /** Nothing written: « Pas encore écrits. » under the title (Q-105). */
  showEmpty?: boolean;
}>();
const { t, tk } = useT();
const tastes = computed(() => tastesOf(props.member));
const filled = computed(() => hasTastes(tastes.value));
/**
 * The sentence of a line.
 * @param line - A clear-cut answer.
 * @returns What it says, in the third person, or the first for me.
 */
const sentence = (line: TasteLine) => {
  if (line.question === 'surprise') {
    return props.mine
      ? t(`lists.thread.mineSurprise.${line.answer}`)
      : tk(`hints.giver.surprise.${line.answer}`, {
          name: props.member.firstName,
        });
  }
  if (line.question === 'secondHand') {
    return tk(`hints.giver.secondHand.${line.answer}`);
  }
  return startedWithCapital(
    tk(`hints.giver.choices.${line.question}.${line.answer}`),
  );
};
/** « Ce qui me servirait » for me, « Ce qui lui servirait » otherwise. */
const heading = (key: string) =>
  props.mine && key === 'wouldHelp'
    ? tk('hints.texts.wouldHelp.title')
    : tk(`hints.texts.${key}.giver`);
const row = computed(() => (props.airy ? 'py-[11px]' : 'py-2'));
</script>

<template>
  <ul
    v-if="filled"
    class="m-0 flex list-none flex-col p-0 pl-[9px]"
    data-testid="taste-thread"
  >
    <li
      class="pt-[22px] pb-0.5 pl-[41px] text-[11.5px] font-extrabold tracking-[0.06em] text-ink-pink uppercase"
      data-testid="taste-title"
    >
      {{ mine ? t('lists.thread.mine') : t('lists.thread.theirs') }}
    </li>
    <li
      v-for="line in tastes.lines"
      :key="line.question"
      class="flex items-center gap-[15px] text-base leading-[1.4]"
      :class="row"
      data-testid="taste-line"
    >
      <span
        class="relative z-1 -ml-1 flex size-[30px] shrink-0 items-center justify-center rounded-full bg-taste-soft text-[15px] shadow-[0_0_0_3px_var(--color-taste-ring)]"
        aria-hidden="true"
        ><UiEmoji :emoji="line.icon"
      /></span>
      <span class="min-w-0 break-words">{{ sentence(line) }}</span>
    </li>
    <li
      v-for="text in tastes.texts"
      :key="text.key"
      class="pl-[41px] text-base leading-[1.4]"
      :class="row"
      data-testid="taste-text"
    >
      <span class="flex flex-col gap-px">
        <span
          class="text-[11.5px] font-extrabold tracking-[0.06em] text-ink-pink uppercase"
          >{{ heading(text.key) }}</span
        >
        <span class="mt-[3px] break-words whitespace-pre-line">{{
          text.text
        }}</span>
      </span>
    </li>
  </ul>
  <ul
    v-else-if="showEmpty"
    class="m-0 flex list-none flex-col p-0 pl-[9px]"
    data-testid="taste-thread"
  >
    <li
      class="pt-[22px] pb-0.5 pl-[41px] text-[11.5px] font-extrabold tracking-[0.06em] text-ink-pink uppercase"
      data-testid="taste-title"
    >
      {{ mine ? t('lists.thread.mine') : t('lists.thread.theirs') }}
    </li>
    <li
      class="pl-[41px] text-[15px] leading-[1.4] text-toned"
      :class="row"
      data-testid="taste-none"
    >
      {{ t('lists.thread.noTastes') }}
    </li>
  </ul>
  <NuxtLink
    v-else-if="to"
    :to="to"
    class="relative z-1 mt-2.5 mb-0.5 ml-3 flex items-center gap-2.5 rounded-[14px] bg-taste-box py-2 pr-3 text-left active:bg-box-pressed"
    data-testid="add-tastes"
  >
    <span
      class="flex size-7 shrink-0 items-center justify-center rounded-full bg-white text-sm shadow-[0_0_0_3px_var(--color-taste-box)]"
      aria-hidden="true"
      ><UiEmoji emoji="💬"
    /></span>
    <span class="flex min-w-0 grow flex-col">
      <span class="text-sm font-bold">{{ t('lists.thread.addTastes') }}</span>
      <span class="text-[12.5px] font-bold text-ink-pink">{{
        t('lists.thread.addTastesText')
      }}</span>
    </span>
    <UIcon
      name="i-lucide-chevron-right"
      class="size-[18px] text-toned"
      aria-hidden="true"
    />
  </NuxtLink>
</template>
