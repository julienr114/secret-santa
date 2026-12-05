<script setup lang="ts">
import type { Avatar } from '#server/utils/avatars';

// The head of my page of the Secret Santa without an account (ticket 223,
// V3SantaSansCompte…): a reassurance of who I am, since there is no menu
// with my face. My face (48 px) and « Salut Camille ! »; « Hugo t'invite à
// jouer au Secret Santa Famille Camille, le ven. 25 déc. (dans 23 jours). »,
// the delay in grey; the organiser's word; then a sentence in bold that
// says where things stand (none when the card is open). With an account the
// head is the one of ticket 212.
const props = defineProps<{
  name: string;
  avatar: Avatar;
  /** Who invites: the first organiser, or « ton organisateur ». */
  who: string;
  group: string;
  /** « ven. 25 déc. », or empty. */
  day: string;
  /** « dans 23 jours », or empty. */
  countdown: string;
  note: string;
  /** What the state says, in bold, or empty. */
  state: string;
}>();
const { t } = useT();
const MARK = '\u0000';
/** The sentence split around the group, which is set in bold. */
const invite = computed(() => {
  const [before = '', after = ''] = t(
    props.day
      ? 'participant.welcome.invite'
      : 'participant.welcome.inviteNoDay',
    { who: props.who, group: MARK, day: props.day },
  ).split(MARK);
  return { before, after };
});
</script>

<template>
  <header class="flex flex-col gap-2.5 px-1" data-testid="welcome">
    <div class="flex items-center gap-3">
      <UiAvatar :avatar="avatar" :px="48" />
      <div class="flex min-w-0 flex-col">
        <h1
          class="font-display text-[26px] leading-[1.1] font-bold break-words"
        >
          {{ t('participant.welcome.hi', { name }) }}
        </h1>
        <slot name="aside" />
      </div>
    </div>
    <p class="text-[15px] leading-[1.45]" data-testid="welcome-invite">
      {{ invite.before }}<b class="font-bold">{{ group }}</b
      >{{ invite.after }}
      <span v-if="countdown" class="text-toned">({{ countdown }})</span>
    </p>
    <p
      v-if="note"
      class="text-[15px] leading-[1.35] break-words whitespace-pre-line"
      data-testid="organizer-note"
    >
      <span class="text-toned">{{
        t('participant.home.header.noteLabel')
      }}</span>
      {{ ' ' }}<i>{{ t('participant.home.header.noteQuote', { note }) }}</i>
    </p>
    <p
      v-if="state"
      class="text-[15px] leading-[1.45] font-bold"
      data-testid="welcome-state"
    >
      {{ state }}
    </p>
  </header>
</template>
