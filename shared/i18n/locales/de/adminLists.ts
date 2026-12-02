// Ticket 202 (V3AdminCompteListes, V3AdminListe, V3AdminListeSupprimer,
// V3AdminSignalementSupprimer): the gift lists in the administration, and
// the deletion of one by the super-admin, with the reason its holders read.
export default {
  section: 'Wunschlisten',
  and: 'und',
  ideas: {
    one: '{count} Geschenkidee',
    other: '{count} Geschenkideen',
  },
  with: 'geführt mit {names}',
  kicker: 'Administration · Wunschliste',
  meta: 'Erstellt am {date} · {sharing}',
  stage: {
    draft: 'Entwurf',
    members: 'Mitglieder von {names}',
    link: 'alle mit dem Link',
  },
  brief: 'Kurz',
  heldBy: 'Geführt von',
  visibleIn: 'Sichtbar in',
  visibleCount: {
    one: '{names} · {count} Person',
    other: '{names} · {count} Personen',
  },
  ticked: {
    one: '{count} schon abgehakt',
    other: '{count} schon abgehakt',
  },
  seeSection: 'Ansehen',
  see: 'Die Wunschliste so ansehen, wie ihre Mitglieder sie sehen',
  deleteSection: 'Löschen',
  delete: {
    row: 'Wunschliste löschen',
    help: 'Für alle, ohne Rückweg',
    title: '„{title}“ löschen?',
    lostIdea: {
      one: 'Die Geschenkidee',
      other: 'Die {count} Geschenkideen',
    },
    lostTicked: {
      one: 'das abgehakte Geschenk',
      other: 'die {count} abgehakten Geschenke',
    },
    lostBoth: '{ideas} und {ticked} gehen für alle verloren.',
    lostIdeas: {
      one: 'Die Geschenkidee geht für alle verloren.',
      other: 'Die {count} Geschenkideen gehen für alle verloren.',
    },
    lostNothing: 'Die Wunschliste geht für alle verloren.',
    told: {
      one: '{names} bekommt eine E-Mail.',
      other: '{names} bekommen eine E-Mail.',
    },
    reason: 'Die Begründung, gesendet an {names}',
    confirm: 'Löschen',
    done: 'Wunschliste gelöscht',
  },
  email: {
    subject: 'Deine Wunschliste „{name}“ wurde gelöscht',
    intro:
      'Die Administration von Under the Tree hat die Wunschliste „{name}“ gelöscht.',
    change:
      'Was sich ändert: die Wunschliste, ihre Geschenkideen, ihre Häkchen und ihr Link werden für alle gelöscht, die sie führen. Nichts lässt sich wiederherstellen.',
    contact:
      'Eine Frage, oder du bist nicht einverstanden? Schreib an {address}: eine Person liest die Entscheidung erneut.',
  },
};
