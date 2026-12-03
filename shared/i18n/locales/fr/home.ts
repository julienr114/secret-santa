// The home of the V3 (docs/spec/v3/accueil-et-creation.md, ticket 103).
export default {
  title: 'Accueil',
  hello: 'Bonjour {name}',
  helloNobody: 'Bonjour',
  start: 'Par quoi on commence ?',
  christmas: 'Noël {year}',
  soon: 'Bientôt',
  age: { one: 'ses {count} an', other: 'ses {count} ans' },
  prepare: 'Préparer',
  prepareYear: 'Préparer {name}',
  pastMore: {
    one: '{name} et {count} autre',
    other: '{name} et {count} autres',
  },
  past: 'Les événements passés',
  elsewhere: 'Ce que j’offre ailleurs',
  /** The small title of the card of a Secret Santa. */
  santa: 'Secret Santa',
  tile: {
    draw: 'Le tirage',
    give: 'À qui j’offre ?',
    notDrawn: 'Pas encore fait',
    play: 'Joue avant le {date}',
    playLast: {
      one: 'Plus qu’{count} jour pour jouer',
      other: 'Plus que {count} jours pour jouer',
    },
    playToday: 'Dernier jour pour jouer',
    organise: 'Organiser',
    participants: { one: '{count} participant', other: '{count} participants' },
    viewed: '{viewed} sur {count} ont vu',
    viewedLong: '{viewed} sur {count} ont vu leur tirage',
    allViewed: 'Tout le monde a vu',
    launch: 'Lancer le tirage',
  },
  panel: {
    ago: {
      one: 'c’était il y a {count} jour',
      other: 'c’était il y a {count} jours',
    },
    review: 'Revoir {name}',
    organises: 'Organiser {name}',
  },
  /** Ticket 213: the small label in capitals over an occasion, by its type. */
  label: {
    christmas: 'Noël',
    birthday: 'Anniversaire',
    wedding: 'Mariage',
    birth: 'Naissance',
    housewarming: 'Crémaillère',
    other: 'Occasion',
  },
  /** Ticket 213: the verb at the head of my gift list. */
  mine: {
    edit: 'Modifier ma liste de cadeaux',
    publish: 'Publier ma liste de cadeaux',
    write: 'Écrire ma liste de cadeaux',
  },
  /** Ticket 217: the tile under « Qui veut quoi ? » while my list is a draft. */
  hidden: 'Personne ne voit ta liste',
  heads: {
    title: 'Qui veut quoi ?',
    mine: 'Ma liste',
    mineLabel: 'Ma liste de cadeaux',
    mineDraftLabel: 'Ma liste de cadeaux, en brouillon : personne ne la voit',
    toWrite: 'À écrire',
    draft: 'Brouillon',
    empty: 'Encore vide',
    offered: { one: '{count} prévu', other: '{count} prévus' },
    gifts: { one: '{count} cadeau', other: '{count} cadeaux' },
    name: {
      one: '{a}',
      two: '{a} et {b}',
      more: { one: '{a} et {count} autre', other: '{a} et {count} autres' },
    },
  },
  empty: {
    secretSanta: {
      title: 'Un Secret Santa',
      body: 'Chacun tire au sort la personne à qui il offre un cadeau.',
      button: 'Créer un Secret Santa',
    },
    list: {
      title: 'Une liste de cadeaux',
      body: 'Tes idées de cadeaux, que tes proches cochent pour ne pas offrir deux fois la même chose.',
      button: 'Écrire ma liste de cadeaux',
    },
  },
};
