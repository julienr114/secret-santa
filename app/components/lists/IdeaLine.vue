<script setup lang="ts">
import { useQueryClient } from '@tanstack/vue-query';
import type { IdeaLine } from '#server/http/lists';
import { keys } from '~/composables/queries/keys';
import {
  useCreateIdeaMutation,
  useDeleteIdeaMutation,
  useTickMutation,
  useUntickMutation,
  useUpdateIdeaMutation,
  type ClaimRoute,
} from '~/composables/queries/useLists';
import { AVATAR_SHADES } from '~/utils/avatars';
import { choiceKey, SUGGESTION_EMOJI } from '#shared/utils/suggestionPills';
import { ideaChips, namesInOne } from '~/utils/givers';
import { asAddress, ideaName, linkHost, shownAddress } from '~/utils/ideaLink';
import { splitIdea } from '#server/utils/lists';
import type { LineAction } from '#server/utils/suggestions';

// One line of a person's ideas, written where it shows (README 22.19 and
// 22.20, maquettes ListeIdee, ListeIdeeLien, ListeIdeeLienFait): its box,
// its text and its link, and, for the holder, who gives it. Without a
// text, the name of its site takes its place, and is touched to write it
// (ticket 140). The holder
// ticks too, their « Moi » included: the box gives the idea alone,
// touched again it unticks. What they give says so under it, as by the
// link: « Tu l'offres › », which opens its sheet; a gift given by several
// is joined from here too. The grey box of someone else's tick unticks it
// at once, for those who may (Correction 30).
// Touched, the text turns into a field, in a white card that moves
// neither the box nor the text (ticket 144); the return key saves it and
// goes to the next line, touching elsewhere saves it too; a line left empty
// goes, and so does a line with nothing in it when the erase key is
// pressed again, the caret going up to the line above. Nothing sits above
// the keyboard: while one is in the line, its
// actions are under it, as text links. « Ajouter un lien » extends the
// line with « : » and a field for the address; once set, the address is
// the word « lien », with « Changer le lien » and « Retirer le lien »
// under it. No « Supprimer »: a line emptied goes. Without an idea, the empty line at the end,
// « Une autre idée… », where a new one is written. Where the list is
// held, a line moves: lifted by a long press, pulled by its handle with a
// mouse, or `Alt` + an arrow while it is written (lot 24 ter).
// One handle, on the right (ticket 152): in the card of the line being
// written, and on any line a mouse hovers. A touch or a click opens its
// menu (the stars, « En faire un titre », « Monter », « Descendre »,
// « Déplacer vers… », « Supprimer la ligne »); a long press, or the mouse
// pulled, moves the line. A title has no box: a dot on the thread, its
// text bold. The stars are read at the end of the text.
const props = defineProps<{
  /** Where the list is written: its document, or its link. */
  via: ClaimRoute;
  listPersonId: string;
  /** Who receives the ideas of this line. */
  forName: string;
  /** The idea, or null for the empty line at the end. */
  idea: IdeaLine | null;
  /** The idea the new line comes after. */
  after?: string | null;
  placeholder?: string;
  /** Where the line is, for « retour » to find the next one. */
  line: string;
  /**
   * The visit of a new list on this empty line (ticket 149): the step
   * « Une idée par ligne », or the note of the first line.
   */
  tour?: 'line' | 'firstLine' | null;
  /** First or last of the person's lines: no « Monter », no « Descendre ». */
  first?: boolean;
  last?: boolean;
  /**
   * The empty line of someone else's part (ticket 249, « Une autre idée
   * pour Inès… »): what is written is a suggestion, and its box is ticked
   * when I want to offer it.
   */
  suggest?: boolean;
  /**
   * The empty line opened under an idea by « Insérer une ligne » (ticket
   * 250): it takes the focus at once, saves on return and closes.
   */
  inserting?: boolean;
}>();
const { t } = useT();
const editing = useListEditing();
// Moved by dragging, where the list is held (lot 24 ter); not by its link.
const drag = useListDragging();
const liftedHere = computed(
  () =>
    Boolean(props.idea) &&
    drag?.lifted.value?.kind === 'idea' &&
    drag.lifted.value.id === props.idea?.id,
);
const via = computed(() => props.via);
const create = useCreateIdeaMutation(via);
const update = useUpdateIdeaMutation(via);
const remove = useDeleteIdeaMutation(via);
const tick = useTickMutation(via);
const untick = useUntickMutation(via);
const toast = useMessages();
const errorMessage = useErrorMessage();
const queryClient = useQueryClient();
const afterRelease = usePointerHeld();
/** The handle of the line, and its menu (ticket 152). */
const handle = ref<HTMLElement | null>(null);
const menuOpen = ref(false);
const menuAbove = ref(false);
/** Opens the menu under the handle, above it when the screen ends. */
const toggleMenu = () => {
  if (menuOpen.value) {
    menuOpen.value = false;
    return;
  }
  const box = handle.value?.getBoundingClientRect();
  menuAbove.value = Boolean(
    box && box.bottom + 360 > window.innerHeight && box.top > 360,
  );
  menuOpen.value = true;
};
/**
 * Closes the menu; after a choice that keeps one in the line, the
 * keyboard comes back.
 * @param back - Whether writing goes on in the line.
 */
const closeMenu = async (back = false) => {
  menuOpen.value = false;
  if (!back) return;
  await nextTick();
  if (writing.value) field.value?.focus();
  else handle.value?.focus();
};
/**
 * The stars and the title show at once: the line changes in the page's
 * data at the gesture (ticket 166), a failure says so.
 */
const stars = computed(() => props.idea?.stars ?? 0);
const onStars = (count: number) => {
  if (!props.idea) return;
  update.mutate({ ideaId: props.idea.id, stars: count });
  void closeMenu(true);
};
const onTitle = () => {
  if (!props.idea) return;
  update.mutate({ ideaId: props.idea.id, title: !props.idea.title });
  void closeMenu(true);
};
const onStepLine = (step: -1 | 1) => {
  void closeMenu();
  if (props.idea && drag) drag.step({ kind: 'idea', id: props.idea.id }, step);
};
const canMove = computed(
  () =>
    !claimed.value &&
    Boolean(editing.moveTo) &&
    (editing.canMove?.(props.listPersonId) ?? false),
);
/**
 * What the menu offers: the rights the server gave the line (ticket 249),
 * less what the place of the line on the screen takes away.
 */
const menuCan = computed<LineAction[]>(() =>
  (props.idea?.can ?? []).filter((action) => {
    switch (action) {
      case 'up':
        return Boolean(drag) && !props.first;
      case 'down':
        return Boolean(drag) && !props.last;
      case 'moveTo':
        return canMove.value;
      case 'toTitle':
        return Boolean(props.idea?.title) || !claimed.value;
      case 'wish':
        return !props.idea?.title;
      case 'chooseWhatTheySee':
        return Boolean(props.idea?.suggestion);
      case 'delete':
      case 'insertBelow':
        return true;
      default:
        return false;
    }
  }),
);
/** The text can be written over: a suggestion is its author's alone. */
const canEdit = computed(() => props.idea?.can.includes('edit') ?? true);
/** What the person, or one who holds the list, reads of a suggestion. */
const seenOne = computed(() => props.idea?.seen ?? null);
/** « Une surprise », or the gift itself, in the place of the text. */
const seenName = computed(() =>
  seenOne.value?.kind === 'surprise'
    ? seenOne.value.count > 1
      ? t('lists.suggestion.surprises', { count: seenOne.value.count })
      : t('lists.suggestion.surprise')
    : name.value,
);
/** Under it: who, as much as the choice of those who offer it says. */
const seenText = computed(() => {
  const seen = seenOne.value;
  if (!seen) return '';
  if (seen.kind === 'surprise') {
    if (props.idea?.seenToPerson) return t('lists.suggestion.surpriseText');
    return props.forName
      ? t('lists.suggestion.surpriseTextFor', { name: props.forName })
      : t('lists.suggestion.surpriseTextOther');
  }
  const by = seen.by
    ? t('lists.suggestion.by', { name: seen.by })
    : t('lists.suggestion.byAnonymous');
  return seen.offeredBy.length > 0
    ? `${by}${t('lists.suggestion.offeredBy', {
        names: namesInOne(seen.offeredBy, t('lists.share.and')),
      })}`
    : by;
});
const seeing = ref(false);
/** What I chose that they read of it, in words, for the menu. */
const seenChoice = computed(() => {
  const suggestion = props.idea?.suggestion;
  const choice =
    (suggestion?.mine ? suggestion.sees : props.idea?.mine?.whatTheySee) ??
    'surprise';
  return t(
    `lists.suggestion.choice.${choiceKey(choice, (props.idea?.mine ?? null) !== null)}`,
  );
});
/** Why the author of a suggestion cannot take it off any more. */
const lockedDelete = computed(() => {
  const idea = props.idea;
  if (!idea?.suggestion?.mine || idea.can.includes('delete')) return '';
  const first = chips.value.givers[0]?.name;
  return first
    ? t('lists.suggestion.cannotDelete', { name: first })
    : t('lists.suggestion.cannotDeleteAnonymous');
});
const onInsert = async () => {
  await closeMenu();
  if (!props.idea) return;
  // The line being written is saved and closed: the new one takes the focus.
  if (writing.value) {
    await save();
    leave();
  }
  insertAfter.value = props.idea.id;
};
const onMoveTo = () => {
  void closeMenu();
  if (props.idea) editing.moveTo?.(props.idea, props.listPersonId);
};
const onSeen = () => {
  void closeMenu();
  seeing.value = true;
};
const onRemoveLine = async () => {
  void closeMenu();
  await removeIdea();
  leave();
};

const row = ref<HTMLElement | null>(null);
const listTour = useListTour();
const tourStop = useTourStop(
  () => (props.tour === 'line' ? 'line' : null),
  row,
);
/** The note of the first line, while nothing is written on it. */
const firstLineNote = computed(() => props.tour === 'firstLine');
const field = ref<HTMLTextAreaElement | null>(null);
/** The copy of the text under its field, which gives the field its height. */
const mirror = ref<HTMLElement | null>(null);
const linkField = ref<HTMLInputElement | null>(null);
const writing = ref(false);
/** The caret is in the field of the link. */
const linkFocused = ref(false);
/** What is written in the field of the link is not an address. */
const linkError = ref(false);
const draft = ref('');
/** The box of the empty line of someone else's part is ticked. */
const ticking = ref(false);
/** What is written, on one line: a text pasted may come with line breaks. */
const written = computed(() => draft.value.replace(/\s+/g, ' ').trim());
const address = ref('');
const view = computed(() => props.idea?.view ?? { kind: 'free' as const });
/** In a gift given by several, with me in it. */
const inGroup = computed(() => view.value.kind === 'group' && view.value.mine);
/** What I give, alone or with others: a green tick, the text in bold. */
const mine = computed(() => view.value.kind === 'mine' || inGroup.value);
/** A gift given by several that I may still join. */
const openGroup = computed(
  () => view.value.kind === 'group' && !view.value.closed && !view.value.mine,
);
const taken = computed(
  () =>
    view.value.kind === 'taken' ||
    (view.value.kind === 'group' && view.value.closed),
);
/**
 * Someone gives it: it neither becomes a title nor goes to another
 * person (Julien, 24 November 2026).
 */
const claimed = computed(() => view.value.kind !== 'free');
/** Whether the box does something: give, give up, change or join. */
const boxActive = computed(
  () =>
    Boolean(props.idea) &&
    !seenOne.value &&
    (view.value.kind === 'free' || mine.value || openGroup.value),
);
/**
 * The box: ticks alone, unticks, or opens the sheet of a group. Ticked by
 * someone else, for those who may untick for them (Correction 25), it
 * unticks at once, the whole tick of a group included, with « Annuler »
 * in the message (Correction 30, maquette ListeDecocherCase).
 */
const onBox = () => {
  if (!props.idea && props.suggest) {
    ticking.value = !ticking.value;
    if (!writing.value) void start();
    return;
  }
  // A suggestion read as chosen (a surprise) is not ticked from here: the
  // gift is a mark, not a box (ticket 252).
  if (!props.idea || lockedBy.value || seenOne.value) return;
  if (!boxActive.value) {
    if (claims.value.length > 0) editing.untickFor?.(props.idea);
    return;
  }
  const onError = (error: unknown) =>
    // Ticked by someone else in the same instant: the first wins, and
    // the box turns to « pris » by itself, without a message (lot 26).
    (error as { statusMessage?: string }).statusMessage === 'taken'
      ? void Promise.all([
          queryClient.invalidateQueries({ queryKey: keys.lists() }),
          queryClient.invalidateQueries({ queryKey: ['l'] }),
        ])
      : toast.failed(errorMessage(error));
  // What I give unticks at once, without the sheet (Julien, 20 November
  // 2026); the sheet opens from the pill of my state.
  if (mine.value) untick.mutate(props.idea.id, { onError });
  else if (openGroup.value) editing.join(props.idea, props.forName);
  else {
    const ideaId = props.idea.id;
    tick.mutate({ ideaId }, { onError, onSuccess: () => guide.offer(ideaId) });
  }
};
// After the first tick on this device (Correction 30, maquette
// ListeCocheGuide): the line stays in the light over the veil, its note
// pointed at « Tu l'offres › ».
const guide = useTickGuide();
const guided = computed(
  () =>
    Boolean(props.idea) &&
    guide.pointed.value === props.idea?.id &&
    mine.value &&
    !writing.value,
);
onBeforeUnmount(() => {
  if (guided.value) guide.understood();
});
/** The ticks of others that the one looking may take off. */
const claims = computed(() =>
  editing.untickFor ? (props.idea?.claims ?? []) : [],
);
// Under the idea, aligned to its text (Corrections 28 and 29, maquettes
// ListeTeneur, ListeDecocher): its link on a line of its own, the name
// of the site in italics; then one row of pills, the others who give it
// by first name, my own state in one pill, « Se joindre » last.
const chips = computed(() => ideaChips(view.value, Boolean(editing.untickFor)));
const host = computed(() => (props.idea?.url ? linkHost(props.idea.url) : ''));
/** Its name: its text, or the name of its site when it has only a link
 * (ticket 140). */
const name = computed(() => (props.idea ? ideaName(props.idea) : ''));
/** The first names of the others who give it, in one go. */
const giverNames = computed(() =>
  namesInOne(
    chips.value.givers.map((pill) => pill.name ?? t('lists.doc.anonymous')),
    t('lists.share.and'),
  ),
);
/** « Se joindre à Mamie et Tonton pour Vélo 16 pouces ». */
const joinLabel = computed(() =>
  giverNames.value
    ? t('lists.chips.joinWith', {
        names: giverNames.value,
        idea: name.value,
      })
    : t('lists.chips.joinIdea', { idea: name.value }),
);
/**
 * « Qui l'offre ? » (21 November 2026): for those who hold the list, the
 * first names under an idea someone gives are touched, and so is my
 * state; not an anonymous tick (nobody knows whose it is).
 */
const whoOpens = computed(() => Boolean(editing.who && props.idea?.who));
/** My state opens « Qui l'offre ? » where it may, the sheet of what I give otherwise. */
const onMine = () => {
  if (!props.idea) return;
  if (whoOpens.value) editing.who?.(props.idea, props.forName);
  else editing.change(props.idea, props.forName);
};
/** « Offert par Mamie et Tonton », for a screen reader. */
const givenBy = computed(() =>
  giverNames.value ? t('lists.doc.givenBy', { names: giverNames.value }) : '',
);
/** « Décocher : coché par Mamie et Tonton », the name of the grey box. */
const untickForLabel = computed(() => {
  const names = claims.value.flatMap((claim) => (claim.by ? [claim.by] : []));
  return names.length > 0
    ? t('lists.doc.untickFor', {
        names: namesInOne(names, t('lists.share.and')),
      })
    : t('lists.doc.untickForAnonymous');
});

// Live (lot 26, maquette ListeLiveTeneur): while someone else who holds
// the list writes this line, it is theirs: tinted with the light colour
// of their icon, their icon and « Hugo écrit… » under it, their caret at
// its end; it cannot be touched, and nothing to do on it is offered
// (who gives it, « Se joindre », « Changer »: Julien, 20 November 2026). It is free again when they validate
// or leave it, or after 30 seconds without a key. What they type
// shows as they type it (Julien, 20 November 2026).
const live = useListLiveLine();
const lockedBy = computed(() =>
  props.idea
    ? (live?.writingBy(props.idea.id, props.listPersonId) ?? null)
    : null,
);
const lockShade = computed(() =>
  lockedBy.value?.avatar ? AVATAR_SHADES[lockedBy.value.avatar.color] : null,
);
/** What names this line to the others: its idea, or « a new one ». */
const liveKey = computed(() =>
  props.idea ? props.idea.id : `new:${props.listPersonId}`,
);
/** Says what I am typing: a new line only once it has a letter. */
const sayWriting = () => {
  // What is typed for a suggestion never travels (ticket 249).
  if (!live || !writing.value || props.suggest || props.idea?.suggestion) {
    return;
  }
  if (props.idea || draft.value.trim()) {
    live.writing(
      liveKey.value,
      draft.value,
      field.value?.selectionStart ?? draft.value.length,
      props.listPersonId,
    );
  } else live.idle();
};
watch(writing, (on) => {
  if (!live) return;
  if (on) sayWriting();
  else live.idle();
});
watch(draft, sayWriting);
onBeforeUnmount(() => {
  if (writing.value) live?.idle();
});
// A text that changes shows it by a short movement, not on arrival: only
// a text other than the one the line settled with (ticket 168: putting
// the class on the text already there played it on every line, 0.4 s
// after the list opened).
const settledOn = ref<string | null>(null);
onMounted(() => {
  if (props.inserting) void start();
  window.setTimeout(() => {
    settledOn.value = name.value;
  }, 400);
});
const changedSince = computed(
  () => settledOn.value !== null && name.value !== settledOn.value,
);

/**
 * Starts writing the line.
 * @returns Once the field has the focus.
 */
const { loggedIn } = useUserSession();
const start = async () => {
  if (lockedBy.value || (props.idea && !canEdit.value)) return;
  // A suggestion needs an account: the address first, then back here.
  if (props.suggest && !props.idea && !loggedIn.value) {
    const route = props.via;
    if ('token' in route) {
      await navigateTo(
        withListFrom(`/l/${route.token}/connexion`, route.from ?? ''),
      );
    }
    return;
  }
  draft.value = props.idea?.text ?? draft.value;
  address.value = shownAddress(props.idea?.url ?? '') || address.value;
  linkError.value = false;
  writing.value = true;
  await nextTick();
  field.value?.focus();
  // The caret at the end, wherever the line was entered from.
  field.value?.setSelectionRange(draft.value.length, draft.value.length);
};
defineExpose({ start });

/** Leaves the line: nothing is being written any more. */
const insertAfter = useLineInsert();
const leave = () => {
  if (props.inserting) insertAfter.value = null;
  writing.value = false;
  linkFocused.value = false;
  linkError.value = false;
  address.value = '';
};

/**
 * Deletes the idea, after asking when someone already ticked it.
 * @returns Once done, or given up.
 */
const removeIdea = async () => {
  if (!props.idea) {
    draft.value = '';
    return;
  }
  if (view.value.kind !== 'free' && !(await editing.confirmRemove())) return;
  remove.mutate(props.idea.id);
};

/**
 * The link as it would be saved: the address written, null when the
 * field is empty, and `false` when what is written is not an address.
 * @returns The address, null, or false.
 */
const linkWritten = (): string | null | false => {
  const typed = address.value.trim();
  return typed ? (asAddress(typed) ?? false) : null;
};
/**
 * Saves the text and the link of the line together: a new idea, a
 * change, or nothing. What is not an address is not saved: the link
 * stays as it was.
 * @returns False when the idea itself went (nothing left in it).
 */
const save = async (): Promise<boolean> => {
  const text = written.value;
  const link = linkWritten();
  if (props.idea) {
    const url = link === false ? props.idea.url : link;
    if (!text && !url) {
      await removeIdea();
      return false;
    }
    const patch = {
      ...(text === props.idea.text ? {} : { text }),
      ...(url === props.idea.url ? {} : { url }),
    };
    if (Object.keys(patch).length > 0) {
      update.mutate({ ideaId: props.idea.id, ...patch });
    }
    return true;
  }
  const url = link || null;
  if (text || url) {
    // Shown at once, under an id of its own until the server gives one
    // (ticket 166).
    create.mutate({
      listPersonId: props.listPersonId,
      text,
      ...(url ? { url } : {}),
      after: props.after ?? null,
      tempId: `new-${crypto.randomUUID()}`,
      ...(props.suggest ? { suggest: { ticked: ticking.value } } : {}),
    });
    draft.value = '';
    address.value = '';
    ticking.value = false;
  }
  return true;
};
/**
 * Leaves the line, saving it.
 * @param next - Whether to go on to the next line (the return key).
 * @returns Once saved.
 */
const commit = async (next: boolean) => {
  if (linkWritten() === false) toast.failed(t('lists.doc.linkInvalid'));
  await save();
  if (props.inserting) {
    leave();
    return;
  }
  if (next && !props.idea) return;
  // The return key goes on to the line below.
  const below = next ? neighbour(1) : undefined;
  leave();
  if (below) enter(below);
};

/**
 * The return key in the field of the link: saved, and back to the text.
 * What is not an address keeps the field open, marked, and saves
 * nothing.
 * @returns Once the text has the focus.
 */
const onLinkEnter = async () => {
  if (linkWritten() === false) {
    linkError.value = true;
    return;
  }
  if (!(await save())) {
    leave();
    return;
  }
  await nextTick();
  field.value?.focus();
};
/**
 * An address pasted in the text goes at once to the field of the link,
 * which is in sight (README 22.20; Correction 29); the text keeps the
 * rest. Not when the field already has an address: it is not replaced.
 * @param event - The paste.
 */
const onPaste = (event: ClipboardEvent) => {
  const pasted = event.clipboardData?.getData('text') ?? '';
  const input = field.value;
  if (!input || address.value.trim() || !/https?:\/\//i.test(pasted)) return;
  const split = splitIdea(
    `${draft.value.slice(0, input.selectionStart)}${pasted}${draft.value.slice(input.selectionEnd)}`,
  );
  if (!split?.url) return;
  event.preventDefault();
  draft.value = split.text;
  address.value = shownAddress(split.url);
};
/**
 * The cross « Retirer le lien »: the field is emptied, and saved with
 * the line.
 * @returns Once the field has the focus.
 */
const clearLink = async () => {
  address.value = '';
  linkError.value = false;
  await nextTick();
  linkField.value?.focus();
};
/**
 * How high the row of a character of the text is, read on its copy.
 * @param at - The place of the character.
 * @returns Its top on the screen, 0 when unknown.
 */
const rowTop = (at: number): number => {
  const text = mirror.value?.firstChild;
  if (!(text instanceof Text)) return 0;
  const from = Math.min(at, text.length - 1);
  const range = document.createRange();
  range.setStart(text, from);
  range.setEnd(text, from + 1);
  return Math.round(range.getBoundingClientRect().top);
};
/**
 * The line above or below this one, of this person or the next.
 * @param step - -1 for the line above, 1 for the one below.
 * @returns Its row, or undefined at either end of the document.
 */
const neighbour = (step: -1 | 1): HTMLElement | undefined => {
  if (!row.value) return undefined;
  const all = [...document.querySelectorAll<HTMLElement>('[data-line]')];
  return all[all.indexOf(row.value) + step];
};
/**
 * Starts writing another line, from its row.
 * @param target - The row of the line.
 */
const enter = (target: HTMLElement) => {
  const starter = target.querySelector<HTMLElement>('[data-line-start]');
  if (starter instanceof HTMLTextAreaElement) starter.focus();
  else starter?.click();
};
/** The line is asking before it goes: the erase key waits. */
const erasing = ref(false);
/**
 * The arrows and the tab key: on to the line above or below, of this
 * person or the next, saving this one. An arrow moves in the text first,
 * and only leaves from its first or last row; at either end of the
 * document the key does what it always does.
 * @param event - The key pressed.
 * @param step - -1 for the line above, 1 for the one below.
 * @param fromEdge - Whether the caret must be on the row at that edge.
 * @returns Once the other line has the focus.
 */
const onMove = async (
  event: KeyboardEvent,
  step: -1 | 1,
  fromEdge: boolean,
) => {
  const input = field.value;
  if (event.isComposing || !input || !row.value) return;
  // `Alt` + an arrow moves the idea itself, one place up or down.
  if (event.altKey) {
    if (!fromEdge || !props.idea || !drag) return;
    event.preventDefault();
    drag.step({ kind: 'idea', id: props.idea.id }, step);
    return;
  }
  const target = neighbour(step);
  if (!target) return;
  if (fromEdge) {
    const [caret, edge] =
      step < 0
        ? [input.selectionStart, 0]
        : [input.selectionEnd, input.value.length];
    if (rowTop(caret) !== rowTop(edge)) return;
  }
  event.preventDefault();
  await commit(false);
  enter(target);
};

/**
 * The erase key in a line with nothing in it, as in a document: the line
 * goes, and the caret is at the end of the one above. The empty line at
 * the end only goes up. An idea someone ticked asks first, as always.
 * @param event - The key pressed, or what it was about to erase.
 * @returns Once the line above has the focus.
 */
const onErase = async (event: Event) => {
  if (!writing.value || erasing.value || draft.value !== '') return;
  if ('isComposing' in event && event.isComposing) return;
  if (address.value.trim()) return;
  event.preventDefault();
  const target = neighbour(-1);
  if (props.idea) {
    erasing.value = true;
    const sure = view.value.kind === 'free' || (await editing.confirmRemove());
    erasing.value = false;
    if (!sure) return;
    remove.mutate(props.idea.id);
  }
  leave();
  if (target) enter(target);
};

/** Échap on a line being inserted: nothing is created. */
const onCancelInsert = (event: Event) => {
  if (!props.inserting) return;
  event.preventDefault();
  draft.value = '';
  address.value = '';
  leave();
};
/**
 * The focus leaves a field of the line: saved, unless it went to another
 * part of the same line (the address, a link under it).
 * @param event - The loss of focus.
 */
const onFocusOut = (event: FocusEvent) => {
  if (!writing.value) return;
  // Only the fields count: the text touched to start writing is a button
  // that goes as the field comes, and loses the focus too.
  if (event.target !== field.value && event.target !== linkField.value) return;
  const to = event.relatedTarget;
  if (to instanceof Node && row.value?.contains(to)) return;
  // Left by touching something else: the line closes once the finger is
  // up. Closing under the press would move the page, and the touch
  // would land beside what was aimed at.
  afterRelease(() => {
    if (!writing.value) return;
    // The text and the link are saved together.
    void commit(false);
  });
};
</script>

<template>
  <li
    ref="row"
    class="group relative flex scroll-mt-32 items-start gap-[var(--line-gap,12px)]"
    :style="
      lockShade
        ? {
            backgroundColor: `color-mix(in srgb, ${lockShade.bg} 55%, transparent)`,
          }
        : undefined
    "
    :aria-busy="lockedBy ? true : undefined"
    :data-locked="lockedBy ? '' : undefined"
    :class="[
      lockedBy ? 'pointer-events-none -mx-2 rounded-xl px-2' : '',
      // A line read only keeps its handle in sight, out of the text.
      idea && !canEdit && menuCan.length > 0 ? 'pr-9' : '',
      // Being written: a white card over the line, which moves neither
      // the box nor the text (ticket 144).
      // The rhythm of the list (ticket 167): a title away from what
      // comes before, close to its ideas.
      'list-line',
      idea?.title ? 'list-title' : '',
      writing
        ? 'list-writing -mr-2 -ml-2.5 rounded-[16px] bg-default pr-2 pl-2.5 shadow-line-card'
        : '',
      liftedHere ? 'opacity-30' : '',
      guided || tourStop.active.value || firstLineNote
        ? 'z-50 -mx-2.5 rounded-2xl bg-page px-2.5'
        : '',
    ]"
    :data-line="line"
    :data-drag="idea && drag ? 'idea' : undefined"
    :data-drag-id="idea && drag ? idea.id : undefined"
    :data-drag-stay="idea && drag && claimed ? '' : undefined"
    @focusout="onFocusOut"
  >
    <!-- A title: a dot on the thread of the person, no box (ticket 152). -->
    <span
      v-if="idea?.title"
      class="flex w-[22px] shrink-0 justify-center self-center"
      aria-hidden="true"
      data-testid="title-dot"
    >
      <span class="size-2.5 rounded-full bg-line-strong ring-4 ring-page" />
    </span>
    <component
      :is="(idea && !seenOne) || suggest ? 'button' : 'span'"
      v-else
      v-bind="
        !idea && suggest
          ? {
              type: 'button',
              role: 'checkbox',
              'aria-checked': ticking,
              'aria-label': t('lists.visitor.tick', {
                idea: placeholder ?? '',
              }),
            }
          : idea && !seenOne
            ? {
                type: 'button',
                role: 'checkbox',
                'aria-checked': mine || taken,
                'aria-label': mine
                  ? t('lists.visitor.untick', { idea: name })
                  : openGroup
                    ? joinLabel
                    : taken && claims.length > 0
                      ? untickForLabel
                      : t('lists.visitor.tick', { idea: name }),
                disabled: !boxActive && claims.length === 0,
              }
            : { 'aria-hidden': 'true' }
      "
      class="-m-2.5 flex size-[42px] shrink-0 items-center justify-center"
      :class="lockedBy ? 'opacity-50' : ''"
      data-testid="holder-box"
      @pointerdown="!idea && suggest ? $event.preventDefault() : undefined"
      @click="onBox"
    >
      <span
        class="flex size-[22px] items-center justify-center rounded-sm motion-safe:transition-colors motion-safe:duration-200"
        :class="
          !idea
            ? suggest
              ? ticking
                ? 'bg-success text-white'
                : 'border-[1.5px] border-dashed border-accented bg-page'
              : 'border-[1.5px] border-default bg-default'
            : seenOne
              ? 'bg-lilac-100 text-lilac-700'
              : mine
                ? 'bg-success text-white'
                : openGroup
                  ? 'bg-warning-fill text-highlighted'
                  : taken
                    ? 'bg-line-strong text-highlighted'
                    : 'border-[1.5px] border-accented bg-default'
        "
        aria-hidden="true"
      >
        <span v-if="seenOne" class="text-xs leading-none"
          ><UiEmoji
            :emoji="
              seenOne.kind === 'surprise'
                ? SUGGESTION_EMOJI.surprise
                : SUGGESTION_EMOJI.gift
            "
        /></span>
        <UIcon v-else-if="openGroup" name="i-lucide-plus" class="size-3.5" />
        <UIcon
          v-else-if="!idea && suggest && !ticking"
          name="i-lucide-plus"
          class="size-3.5 text-primary"
        />
        <UIcon
          v-else-if="(!idea && ticking) || mine || taken"
          name="i-lucide-check"
          class="size-3.5"
        />
      </span>
    </component>
    <div class="flex min-w-0 grow flex-col">
      <template v-if="writing || !idea">
        <!-- A long text goes on to the next row: the field is as tall as
             its text, measured by a copy of it under the field. -->
        <div
          class="grid min-w-0"
          :class="
            idea?.title
              ? 'font-display text-[19px]/[25px] font-bold'
              : 'text-base/[22px]'
          "
        >
          <span
            ref="mirror"
            class="invisible col-start-1 row-start-1 break-words whitespace-pre-wrap"
            aria-hidden="true"
            >{{ draft }}&nbsp;</span
          >
          <textarea
            ref="field"
            v-model="draft"
            rows="1"
            enterkeyhint="next"
            :maxlength="200"
            class="col-start-1 row-start-1 block w-full resize-none overflow-hidden bg-transparent p-0 outline-none select-text placeholder:text-dimmed"
            :placeholder="placeholder ?? t('lists.doc.anotherIdea')"
            :aria-label="placeholder ?? t('lists.doc.anotherIdea')"
            data-testid="idea-field"
            data-line-start
            @keyup="sayWriting"
            @click="sayWriting"
            @keydown.delete="onErase"
            @beforeinput="
              ($event as InputEvent).inputType === 'deleteContentBackward' &&
              onErase($event)
            "
            @keydown.up="onMove($event, -1, true)"
            @keydown.down="onMove($event, 1, true)"
            @keydown.tab="onMove($event, $event.shiftKey ? -1 : 1, false)"
            @focus="!writing && start()"
            @paste="onPaste"
            @keydown.enter.prevent="commit(true)"
            @keydown.esc="onCancelInsert"
          />
        </div>
        <!-- The link, always there while one is in the line (maquettes
             ListeIdee, ListeIdeeLien, ListeIdeeLienFait): a field under
             the text and a thin line. Empty, « Ajouter un lien »; with the
             caret in it, « Colle ou écris l'adresse »; filled, the whole
             address and a cross to take it off. Out of the way of the tab
             key, which goes from line to line. -->
        <div
          v-if="writing && !idea?.title"
          class="mt-1.5 flex min-h-8 items-center gap-1.5 border-t pt-1.5 text-sm/[1.4]"
          :class="linkError ? 'border-error' : 'border-muted'"
          data-testid="idea-link-row"
        >
          <UIcon
            name="i-lucide-link"
            class="size-3.5 shrink-0"
            :class="
              linkError
                ? 'text-error'
                : linkFocused || address
                  ? 'text-idea-link'
                  : 'text-muted'
            "
            aria-hidden="true"
          />
          <input
            ref="linkField"
            v-model="address"
            type="text"
            inputmode="url"
            autocapitalize="none"
            autocorrect="off"
            autocomplete="off"
            spellcheck="false"
            enterkeyhint="done"
            tabindex="-1"
            :maxlength="2000"
            class="min-w-0 grow bg-transparent outline-none select-text placeholder:text-muted placeholder:italic"
            :class="linkError ? 'text-error' : ''"
            :placeholder="
              linkFocused
                ? t('lists.doc.linkPlaceholder')
                : t('lists.doc.addLink')
            "
            :aria-label="t('lists.doc.linkLabel')"
            :aria-invalid="linkError ? true : undefined"
            data-testid="idea-link-field"
            @focus="linkFocused = true"
            @blur="linkFocused = false"
            @input="linkError = false"
            @keydown.enter.prevent="onLinkEnter"
            @keydown.esc.prevent="field?.focus()"
          />
          <button
            v-if="address"
            type="button"
            class="-my-1.5 -mr-2 flex size-8 shrink-0 items-center justify-center text-muted"
            tabindex="-1"
            :aria-label="t('lists.doc.removeLink')"
            data-testid="idea-link-remove"
            @pointerdown.prevent
            @click="clearLink"
          >
            <UIcon name="i-lucide-x" class="size-4" />
          </button>
        </div>
      </template>
      <template v-else>
        <component
          :is="idea.title ? 'h3' : 'p'"
          :class="
            idea.title
              ? 'font-display text-[19px]/[25px] font-bold'
              : 'text-base/[22px]'
          "
        >
          <button
            type="button"
            class="text-left"
            :class="[
              taken && !mine
                ? seenOne
                  ? 'text-toned'
                  : 'text-toned line-through'
                : '',
              mine ? 'font-semibold' : '',
            ]"
            data-testid="idea-text"
            data-line-start
            @click="start"
          >
            <span
              :key="lockedBy ? 'live' : name"
              :class="changedSince && !lockedBy ? 'text-changed' : ''"
              ><template v-if="lockedBy"
                >{{ lockedBy.text.slice(0, lockedBy.caret)
                }}<span
                  class="live-caret"
                  :style="{
                    backgroundColor: lockShade?.ring ?? 'currentColor',
                  }"
                  aria-hidden="true"
                  data-testid="live-caret"
                />{{ lockedBy.text.slice(lockedBy.caret) }}</template
              ><template v-else>{{ seenOne ? seenName : name }}</template></span
            >
          </button>
          <!-- Taken from an old list and not changed since (lot 27): a small
               grey mark, for those who hold the list only. -->
          <UIcon
            v-if="idea.carried"
            name="i-lucide-rotate-ccw"
            class="ml-2 inline-block size-3.5 shrink-0 align-[-2px] text-muted"
            role="img"
            :aria-label="t('lists.resume.mark')"
            data-testid="idea-carried"
          />
          <ListsStars
            :count="stars"
            :class="taken && !mine ? 'opacity-50' : ''"
          />
        </component>
        <p
          v-if="seenOne"
          class="text-[13px] leading-[1.4] text-toned"
          data-testid="seen-text"
        >
          {{ seenText }}
        </p>
        <ListsIdeaLink v-if="idea.url && host" :url="idea.url" :host="host" />
        <!-- The row of pills: never struck through. -->
        <div
          v-if="
            !lockedBy &&
            (chips.givers.length > 0 ||
              chips.crowd ||
              chips.closed ||
              chips.mine ||
              chips.join ||
              idea.suggestion)
          "
          class="relative z-20 mt-1.5 flex flex-wrap items-center gap-1.5"
          data-testid="idea-pills"
        >
          <span v-if="givenBy && !whoOpens" class="sr-only">{{ givenBy }}</span>
          <ListsSuggestionNote
            v-if="idea.suggestion"
            part="by"
            :idea="idea"
            :for-name="forName"
          />
          <!-- For those who hold the list, the first names are touched
               together: a line around each, the arrow on the last
               (maquette ListeCocherPourLigne). -->
          <button
            v-if="whoOpens && (chips.givers.length > 0 || chips.crowd)"
            type="button"
            class="relative flex flex-wrap items-center gap-1.5 text-left after:absolute after:inset-x-0 after:-inset-y-[11px]"
            data-testid="idea-givers"
            data-no-drag
            @click="editing.who?.(idea, forName)"
          >
            <UiChip
              v-for="(pill, index) in chips.givers"
              :key="index"
              :ringed="index < chips.givers.length - 1"
              :opens="index === chips.givers.length - 1"
              aria-hidden="true"
              data-testid="idea-who"
              >{{ pill.name ?? t('lists.doc.anonymous') }}</UiChip
            >
            <UiChip
              v-if="chips.crowd"
              icon="i-lucide-users"
              opens
              aria-hidden="true"
              >{{
                t('lists.visitor.groupMany', { count: chips.crowd })
              }}</UiChip
            >
            <span class="sr-only"
              >{{ givenBy }} {{ t('lists.who.change', { idea: name }) }}</span
            >
          </button>
          <template v-else>
            <UiChip
              v-for="(pill, index) in chips.givers"
              :key="index"
              aria-hidden="true"
              data-testid="idea-who"
              >{{ pill.name ?? t('lists.doc.anonymous') }}</UiChip
            >
            <UiChip v-if="chips.crowd" icon="i-lucide-users">{{
              t('lists.visitor.groupMany', { count: chips.crowd })
            }}</UiChip>
          </template>
          <UiChip
            v-if="chips.closed"
            icon="i-lucide-users"
            data-testid="idea-closed"
            >{{ t('lists.chips.closed') }}</UiChip
          >
          <!-- My state opens the sheet of what I give (no « Changer »):
               alone or with others. -->
          <ListsMineChip
            v-if="chips.mine"
            :state="chips.mine"
            button
            :aria-label="
              chips.mine === 'group'
                ? t('lists.chips.mineGroupLabel', { idea: name })
                : t('lists.chips.mineLabel', { idea: name })
            "
            :data-testid="chips.mine === 'group' ? 'idea-joined' : 'idea-mine'"
            :disabled="idea?.pending"
            data-no-drag
            @click="onMine"
          />
          <UiChip
            v-if="chips.join"
            button
            kind="action"
            icon="i-lucide-plus"
            :aria-label="joinLabel"
            data-testid="idea-join"
            data-no-drag
            @click="editing.join(idea, forName)"
            >{{ t('lists.visitor.join') }}</UiChip
          >
          <ListsSuggestionNote
            v-if="idea.suggestion"
            part="sees"
            :idea="idea"
            :for-name="forName"
            @seen="seeing = true"
          />
        </div>
      </template>
      <p
        v-if="lockedBy"
        class="flex items-center gap-1.5 text-[13px] text-toned"
        data-testid="line-writing"
      >
        <UiAvatar
          v-if="lockedBy.avatar"
          :avatar="lockedBy.avatar"
          :px="18"
          flat
        />
        {{ t('lists.live.writing', { name: lockedBy.name }) }}
      </p>
    </div>
    <!-- The handle (ticket 152): in the card of the line being written,
         and on any line a mouse hovers; its stars just before it. -->
    <div
      v-if="idea && (canEdit || menuCan.length > 0)"
      class="shrink-0 items-start gap-1"
      :class="
        writing
          ? 'relative -mt-[5px] -mr-1 flex'
          : menuOpen || !canEdit
            ? 'absolute top-2 right-0 flex'
            : 'absolute top-2 right-0 hidden [@media(hover:hover)]:group-hover:flex'
      "
    >
      <ListsStars v-if="writing" :count="stars" class="mt-[9px] ml-0" />
      <button
        ref="handle"
        type="button"
        class="flex size-8 cursor-grab items-center justify-center rounded-[10px] text-dimmed"
        :class="menuOpen ? 'bg-peach-100' : 'bg-default'"
        :aria-label="t('lists.line.handle')"
        aria-haspopup="menu"
        :aria-expanded="menuOpen"
        data-line-handle
        data-testid="line-handle"
        @mousedown="drag?.grab($event, { kind: 'idea', id: idea.id })"
        @click="toggleMenu"
      >
        <UIcon name="i-lucide-grip-vertical" class="size-4" />
      </button>
      <ListsLineMenu
        v-if="menuOpen"
        :can="menuCan"
        :stars="stars"
        :title="idea.title"
        :seen="seenChoice"
        :for-name="forName"
        :locked="lockedDelete"
        :above="menuAbove"
        @stars="onStars"
        @title="onTitle"
        @up="onStepLine(-1)"
        @down="onStepLine(1)"
        @insert="onInsert"
        @move="onMoveTo"
        @seen="onSeen"
        @remove="onRemoveLine"
        @close="closeMenu(true)"
      />
    </div>
    <ListsTourNote
      v-if="tourStop.active.value"
      step="line"
      :placement="tourStop.placement.value"
    />
    <div
      v-else-if="firstLineNote"
      class="absolute inset-x-2.5 top-[calc(100%+8px)] z-10"
      data-testid="tour-first-line"
    >
      <ListsVeilNote
        tone="plum"
        tip="left"
        name="tour"
        tour
        :title="t('lists.tour.firstLine.title')"
        :body="t('lists.tour.firstLine.body')"
        @understood="listTour.firstLineSeen()"
      />
    </div>
    <div
      v-if="guided && idea"
      class="absolute inset-x-0 top-[calc(100%-6px)] z-10 pl-8"
      data-testid="tick-notice"
    >
      <ListsVeilNote
        tone="plum"
        tip="left"
        name="tick"
        :title="t('lists.guide.title')"
        :body="
          chips.mine === 'anonymous'
            ? t('lists.guide.bodyAnonymous')
            : t('lists.guide.body')
        "
        @understood="guide.understood()"
      />
    </div>
    <ListsSeenSheet
      v-if="idea?.suggestion && (idea.suggestion.mine || idea.mine)"
      v-model:open="seeing"
      :via="via"
      :idea="idea"
      :for-name="forName"
    />
  </li>
</template>
