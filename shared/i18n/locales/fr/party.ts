// The party (V3, ticket 104). « fête » is written here only, in keys easy
// to change (Q-001).
export default {
  category: {
    christmas: 'Noël',
    birthday: 'Anniversaire',
    birth: 'Naissance',
    wedding: 'Mariage',
    housewarming: 'Crémaillère',
    other: 'Autre',
  },
  everyYear: 'tous les ans',
  inDays: { one: 'dans {count} jour', other: 'dans {count} jours' },
  today: 'aujourd’hui',
  // A birthday made for one of my people (ticket 118): their age.
  age: {
    theirs: { one: 'ses {count} an', other: 'ses {count} ans' },
    mine: { one: 'tes {count} an', other: 'tes {count} ans' },
    pastTheirs: { one: 'Ses {count} an', other: 'Ses {count} ans' },
    pastMine: { one: 'Tes {count} an', other: 'Tes {count} ans' },
  },
  members: { one: '{count} membre', other: '{count} membres' },
  secretSantaTitle: { one: 'Le Secret Santa', other: 'Les Secret Santa' },
  full: {
    count: '{count} sur {max}',
    title: 'L’événement est complet',
    text: '{max} membres, c’est le maximum',
    paused: 'En pause · l’événement est complet',
  },
  secretSanta: {
    row: 'Le Secret Santa {year}',
    another: 'Un autre Secret Santa',
    organise: 'Créer un Secret Santa',
    context: 'Secret Santa {year}',
    settings: 'Réglages',
    drawSection: 'Le tirage au sort',
    guessRow: 'Pronostics',
    messagesSection: 'Les messages',
    joined: 'Quelqu’un s’inscrit par le lien',
    allViewed: 'Tout le monde a découvert son tirage',
    whichParty: 'L’événement du Secret Santa',
    otherOccasion: 'Une autre occasion',
    already: 'déjà un Secret Santa cette année',
    paused: {
      title: 'Les nouveaux Secret Santa sont en pause',
      text: 'Ceux qui existent continuent. Reviens dans quelques jours.',
    },
    limit: {
      title: 'Tu organises déjà {count} Secret Santa',
      text: 'C’est le maximum pour un compte.',
      drawn: 'tirage fait',
      preparing: 'pas encore tiré',
    },
  },
  lists: {
    title: 'Les listes de cadeaux',
    new: 'Créer une liste de cadeaux',
    resume: 'Reprendre ma liste de cadeaux de l’an dernier',
  },
  // The years over (ticket 108, V3FetesPassees, V3FeteAnneePassee).
  past: {
    yearChoice: 'L’année',
    years: 'Les années passées',
    empty: 'Aucun événement passé pour l’instant.',
    gaveTo: 'Tu offrais à {name}',
    gaveToTwo: 'Tu offrais à {name} et à {other}',
    offered: {
      one: 'Tu as offert {count} cadeau',
      other: 'Tu as offert {count} cadeaux',
    },
    received: {
      one: '{count} cadeau offert',
      other: '{count} cadeaux offerts',
    },
    receivedFor: {
      one: '{count} cadeau offert à {name}',
      other: '{count} cadeaux offerts à {name}',
    },
    game: 'Le jeu',
    palmares: 'Le palmarès',
  },
  leave: {
    row: 'Quitter {name}',
    title: 'Quitter « {name} » ?',
    listsElsewhere: {
      one: 'Ta liste de cadeaux sortira de cet événement. Elle reste dans tes autres événements.',
      other:
        'Tes listes de cadeaux sortiront de cet événement. Elles restent dans tes autres événements.',
    },
    listsAlone: {
      one: 'Ta liste de cadeaux sortira de cet événement. Toi seul la verras, tant que tu ne l’as pas mise ailleurs.',
      other:
        'Tes listes de cadeaux sortiront de cet événement. Toi seul les verras, tant que tu ne les as pas mises ailleurs.',
    },
    ticks: 'Les cadeaux que tu as cochés restent prévus.',
    secretSanta: 'Tu ne participeras plus à son Secret Santa l’an prochain.',
    confirm: 'Quitter l’événement',
    stay: 'Rester',
    done: 'Tu as quitté « {name} »',
  },
  create: {
    title: 'Pour quelle occasion ?',
    forWhom: 'Pour qui ?',
    me: 'Moi',
    someoneElse: 'Quelqu’un d’autre',
    name: 'Son nom',
    date: 'Sa date',
    recurring: 'Elle revient chaque année',
    continue: 'Continuer',
    birthdayOf: 'L’anniversaire de {name}',
    myBirthday: 'Mon anniversaire',
  },
  // « Qui reprendre ? » (V3FeteMembresReprendre, ticket 117): for a Secret
  // Santa or a list, never for the event alone.
  take: {
    row: 'Reprendre ceux d’un autre événement',
    rowHint: 'Tu coches qui',
    title: 'Qui reprendre ?',
    from: 'Ceux de',
    noEmail: 'Pas d’adresse email',
    choose: 'Reprendre {name}',
    submit: {
      one: 'Ajouter · {count} personne',
      other: 'Ajouter · {count} personnes',
    },
    done: {
      one: '{count} personne ajoutée',
      other: '{count} personnes ajoutées',
    },
    none: 'Personne de nouveau à ajouter',
  },
  // La page « Organiser » (ticket 207, V3Organiser, V3OrganiserSansSecret).
  organise: {
    title: 'Organiser',
    follow: 'Le suivi',
    drawnOn: 'Tiré le {date}',
    santaSettings: 'Les réglages du Secret Santa',
    createText: 'Chacun tire au sort à qui il offre',
    members: 'Les membres',
    invite: 'Inviter quelqu’un',
    inviteText: 'Un lien à envoyer, ou une adresse email',
    occasion: 'L’occasion',
    delete: 'Supprimer {name}',
    deleteText: 'Réservé au super-admin',
    deleteEmptyText: 'Il n’a ni Secret Santa ni liste',
  },
  reglages: {
    eventSection: 'L’événement',
    eventName: 'Nom de l’événement',
    organisers: 'Organisateurs',
    organisersAlone: 'Toi',
    organisersMore: {
      one: 'Toi et {count} autre',
      other: 'Toi et {count} autres',
    },
    name: 'Nom',
    category: 'Catégorie',
    forWhom: 'Pour',
    nobody: 'Personne',
    date: 'Date',
    dateValue: 'Le {date} · proposée chaque année',
    dateValueOnce: 'Le {date}',
    recurring: 'Revient chaque année',
  },
  // Le nom d'un événement, et sa suppression quand il est vide (ticket 241).
  rename: {
    title: 'Le nom',
    description: 'Ce que les membres voient en haut de l’événement.',
    label: 'Nom',
    note: 'Le changement est inscrit au journal de l’événement.',
  },
  deleteEmpty: {
    title: 'Supprimer {name} ?',
    body: 'L’événement disparaît de l’accueil de ses {count} membres. Il n’a ni Secret Santa ni liste : rien d’autre n’est perdu.',
    alone: 'L’événement disparaît de ton accueil.',
  },
};
