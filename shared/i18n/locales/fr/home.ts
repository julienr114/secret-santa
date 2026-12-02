// The home of the V3 (docs/spec/v3/accueil-et-creation.md, ticket 103).
export default {
  /** Ticket 156: the rows of what I organise. */
  organise: 'Tu l’organises',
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
    on: 'Le {date}',
    organise: 'J’organise',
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
    organises: 'Tu organises {name}',
  },
  box: { write: 'Écrire ma liste de cadeaux' },
  heads: {
    title: 'Qui veut quoi ?',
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
