// The texts under the lines of the home and of an event
// (docs/spec/v3/lignes.md, ticket 112). No preposition before the name of
// an event: « aussi : Chez Mamie ».
export default {
  dot: 'nouveau',
  santa: {
    notDrawn: 'Pas encore tiré',
    envelope: 'Ton enveloppe t’attend',
    revealedNew: 'Dévoilé · qui a offert à qui',
    asked: 'Quelqu’un te demande des idées de cadeaux',
    receiverNews: 'De nouvelles idées de cadeaux t’attendent',
    revealed: 'Dévoilé',
    knows: 'Tu sais à qui tu offres',
  },
  organiser: {
    prepare: 'À préparer',
    participants: {
      one: '{count} participant',
      other: '{count} participants',
    },
    done: 'Fait',
    someViewed: '{viewed} sur {count} ont découvert',
    allViewed: 'tout le monde a découvert',
    revealed: 'Dévoilé',
    over: 'Terminé',
  },
  game: {
    titleSanta: 'Qui m’offre ?',
    titleAll: 'Qui offre à qui ?',
    play: 'À toi de jouer',
    until: 'jusqu’au {end}',
    played: 'Tu as joué',
    answerDay: 'réponse le jour J',
    waiting: 'Réponse le jour J',
    palmaresNew: 'Le palmarès est là',
    palmares: 'Le palmarès',
  },
  list: {
    mine: 'Ma liste de cadeaux',
    anonymous: 'Une liste de cadeaux',
    titled: '{title}',
    for: {
      one: 'Pour {a}',
      two: 'Pour {a} et {b}',
      three: 'Pour {a}, {b} et {c}',
      more: {
        one: 'Pour {a}, {b} et {count} autre',
        other: 'Pour {a}, {b} et {count} autres',
      },
      me: 'Pour moi',
      twoMe: 'Pour {a} et moi',
      threeMe: 'Pour {a}, {b} et moi',
    },
    of: {
      one: 'La liste de cadeaux de {a}',
      two: 'La liste de cadeaux de {a} et {b}',
      three: 'La liste de cadeaux de {a}, {b} et {c}',
      more: {
        one: 'La liste de cadeaux de {a}, {b} et {count} autre',
        other: 'La liste de cadeaux de {a}, {b} et {count} autres',
      },
    },
    draft: 'Pas encore partagée',
    empty: 'Pas encore d’idées de cadeaux',
    ideas: { one: '{count} idée de cadeau', other: '{count} idées de cadeaux' },
    ticked: { one: '{count} cadeau coché', other: '{count} cadeaux cochés' },
    alsoOne: 'aussi : {name}',
    alsoMany: {
      one: 'aussi dans {count} autre occasion',
      other: 'aussi dans {count} autres occasions',
    },
    offer: {
      one: 'Tu offres {count} cadeau',
      other: 'Tu offres {count} cadeaux',
    },
    newIdeas: {
      one: '{count} nouvelle idée de cadeau',
      other: '{count} nouvelles idées de cadeaux',
    },
  },
};
