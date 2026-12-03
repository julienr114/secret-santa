// The home of the V3 (docs/spec/v3/accueil-et-creation.md, ticket 103).
export default {
  title: 'Startseite',
  hello: 'Hallo {name}',
  helloNobody: 'Hallo',
  start: 'Womit fangen wir an?',
  christmas: 'Weihnachten {year}',
  soon: 'Bald',
  age: { one: 'wird {count}', other: 'wird {count}' },
  prepare: 'Vorbereiten',
  prepareYear: '{name} vorbereiten',
  pastMore: {
    one: '{name} und {count} weiteres',
    other: '{name} und {count} weitere',
  },
  past: 'Vergangene Events',
  elsewhere: 'Was ich anderswo schenke',
  /** The small title of the card of a Secret Santa. */
  santa: 'Secret Santa',
  tile: {
    draw: 'Die Auslosung',
    give: 'Wem schenke ich?',
    notDrawn: 'Noch nicht gelost',
    play: 'Mitspielen bis {date}',
    playLast: {
      one: 'Nur noch {count} Tag zum Mitspielen',
      other: 'Nur noch {count} Tage zum Mitspielen',
    },
    playToday: 'Letzter Tag zum Mitspielen',
    organise: 'Organisieren',
    participants: { one: '{count} Teilnehmer', other: '{count} Teilnehmer' },
    viewed: '{viewed} von {count} haben nachgesehen',
    viewedLong: '{viewed} von {count} haben ihre Auslosung gesehen',
    allViewed: 'Alle haben nachgesehen',
    launch: 'Auslosung starten',
  },
  panel: {
    ago: { one: 'vor {count} Tag', other: 'vor {count} Tagen' },
    review: '{name} noch einmal ansehen',
    organises: '{name} organisieren',
  },
  /** Ticket 213: the small label in capitals over an occasion, by its type. */
  label: {
    christmas: 'Weihnachten',
    birthday: 'Geburtstag',
    wedding: 'Hochzeit',
    birth: 'Geburt',
    housewarming: 'Einweihung',
    other: 'Anlass',
  },
  /** Ticket 213: the verb at the head of my gift list. */
  mine: {
    edit: 'Meine Wunschliste bearbeiten',
    publish: 'Meine Wunschliste veröffentlichen',
    write: 'Meine Wunschliste schreiben',
  },
  /** Ticket 217: the tile under « Wer wünscht sich was? » while my list is a draft. */
  hidden: 'Niemand sieht deine Liste',
  heads: {
    title: 'Wer wünscht sich was?',
    mine: 'Meine Liste',
    mineLabel: 'Meine Wunschliste',
    mineDraftLabel: 'Meine Wunschliste, als Entwurf: niemand sieht sie',
    toWrite: 'Zu schreiben',
    draft: 'Entwurf',
    empty: 'Noch leer',
    offered: { one: '{count} geplant', other: '{count} geplant' },
    gifts: { one: '{count} Geschenk', other: '{count} Geschenke' },
    name: {
      one: '{a}',
      two: '{a} und {b}',
      more: {
        one: '{a} und {count} weiterer',
        other: '{a} und {count} weitere',
      },
    },
  },
  empty: {
    secretSanta: {
      title: 'Ein Wichteln',
      body: 'Alle ziehen die Person, der sie etwas schenken.',
      button: 'Ein Secret Santa erstellen',
    },
    list: {
      title: 'Eine Wunschliste',
      body: 'Deine Geschenkideen, die deine Liebsten abhaken, damit niemand dasselbe zweimal schenkt.',
      button: 'Meine Wunschliste schreiben',
    },
  },
};
