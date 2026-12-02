// Ticket 202 (V3AdminCompteListes, V3AdminListe, V3AdminListeSupprimer,
// V3AdminSignalementSupprimer): the gift lists in the administration, and
// the deletion of one by the super-admin, with the reason its holders read.
export default {
  section: 'Gift lists',
  and: 'and',
  ideas: {
    one: '{count} gift idea',
    other: '{count} gift ideas',
  },
  with: 'held with {names}',
  kicker: 'Administration · gift list',
  meta: 'Created on {date} · {sharing}',
  stage: {
    draft: 'draft',
    members: 'members of {names}',
    link: 'anyone with the link',
  },
  brief: 'At a glance',
  heldBy: 'Held by',
  visibleIn: 'Visible in',
  visibleCount: {
    one: '{names} · {count} person',
    other: '{names} · {count} people',
  },
  ticked: {
    one: '{count} already ticked',
    other: '{count} already ticked',
  },
  seeSection: 'See',
  see: 'See the gift list as its members see it',
  deleteSection: 'Delete',
  delete: {
    row: 'Delete the gift list',
    help: 'For everyone, no way back',
    title: 'Delete “{title}”?',
    lostIdea: {
      one: 'Its gift idea',
      other: 'Its {count} gift ideas',
    },
    lostTicked: {
      one: 'the ticked gift',
      other: 'the {count} ticked gifts',
    },
    lostBoth: '{ideas} and {ticked} will be lost for everyone.',
    lostIdeas: {
      one: 'Its gift idea will be lost for everyone.',
      other: 'Its {count} gift ideas will be lost for everyone.',
    },
    lostNothing: 'The gift list will be lost for everyone.',
    told: {
      one: '{names} will get an email.',
      other: '{names} will get an email.',
    },
    reason: 'The reason, sent to {names}',
    confirm: 'Delete',
    done: 'Gift list deleted',
  },
  email: {
    subject: 'Your gift list “{name}” was deleted',
    intro:
      'The administrator of Under the Tree deleted the gift list “{name}”.',
    change:
      'What changes: the gift list, its gift ideas, its ticks and its link are deleted for everyone who holds it. Nothing can be restored.',
    contact:
      'A question, or you disagree? Write to {address}: a person will review the decision.',
  },
};
