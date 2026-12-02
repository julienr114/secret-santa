// Gift hints (README 22.11): the participant's page, the six questions,
// what the giver reads, the request and its emails.
export default {
  question: {
    both: 'Les deux me vont',
    progress: 'Question {index} sur {count}',
  },
  questions: {
    usefulOrSurprising: {
      title: 'Utile, ou surprenant ?',
      first: 'Utile',
      firstHelp: 'Quelque chose qui servira vraiment.',
      second: 'Surprenant',
      secondHelp: 'Ce que je n’aurais pas pensé à choisir.',
    },
    objectOrMoment: {
      title: 'Un objet, ou un moment ?',
      first: 'Un objet',
      firstHelp: 'Quelque chose de concret, que je déballe.',
      second: 'Un moment',
      secondHelp: 'Une sortie, un repas, un atelier.',
    },
    keepOrConsume: {
      title: 'À garder, ou à consommer ?',
      first: 'À garder',
      firstHelp: 'Quelque chose qui dure.',
      second: 'À consommer',
      secondHelp: 'À manger, à boire, à utiliser jusqu’au bout.',
    },
    selfOrShared: {
      title: 'Pour moi, ou à partager ?',
      first: 'Pour moi',
      firstHelp: 'Un plaisir personnel.',
      second: 'À partager',
      secondHelp: 'Un jeu, un repas, quelque chose à plusieurs.',
    },
    secondHand: {
      title: 'Neuf, ou d’occasion ?',
      first: 'D’occasion ou fait main',
      firstHelp: 'Une seconde main, un objet fait maison : j’aime ça.',
      second: 'Neuf',
      secondHelp: 'Un objet neuf, dans son emballage.',
    },
    surprise: {
      title: 'Surprends-moi, ou je préfère savoir ?',
      first: 'Surprends-moi',
      firstHelp: 'Je découvrirai le jour J.',
      second: 'Je préfère savoir',
      secondHelp: 'Je donne une idée de cadeau précise plus bas.',
    },
  },
  // What the giver reads, one tag per answer.
  // The answers on the participant's own page, ending the sentence of
  // `me.title`, in lower case.
  tags: {
    usefulOrSurprising: {
      first: 'un cadeau utile',
      second: 'un cadeau surprenant',
      both: 'utile ou surprenant, peu importe',
    },
    objectOrMoment: {
      first: 'un objet',
      second: 'un moment',
      both: 'un objet ou un moment',
    },
    keepOrConsume: {
      first: 'quelque chose à garder',
      second: 'quelque chose à consommer',
      both: 'à garder ou à consommer',
    },
    selfOrShared: {
      first: 'un cadeau pour moi',
      second: 'un cadeau à partager',
      both: 'pour moi ou à partager',
    },
    secondHand: {
      first: 'l’occasion ou le fait main',
      second: 'le neuf',
      both: 'neuf ou d’occasion',
    },
    surprise: {
      first: 'la surprise',
      second: 'savoir à l’avance',
      both: 'surprise ou pas',
    },
  },
  // What the giver reads of « Moi et les cadeaux », in sentences.
  giver: {
    prefers: '{name} préfère :',
    choices: {
      usefulOrSurprising: {
        first: 'un cadeau utile plutôt que surprenant',
        second: 'un cadeau surprenant plutôt qu’utile',
      },
      objectOrMoment: {
        first: 'un objet plutôt qu’un moment',
        second: 'un moment plutôt qu’un objet',
      },
      keepOrConsume: {
        first: 'quelque chose à garder plutôt qu’à consommer',
        second: 'quelque chose à consommer plutôt qu’à garder',
      },
      selfOrShared: {
        first: 'un cadeau pour soi plutôt qu’à partager',
        second: 'un cadeau à partager plutôt que pour soi',
      },
    },
    secondHand: {
      first: 'D’occasion ou fait main, volontiers.',
      second: 'Plutôt du neuf que de l’occasion.',
    },
    surprise: {
      first: '{name} aime la surprise.',
      second: '{name} préfère savoir ce qu’on lui offre.',
    },
    // The subject of « {subject} : peu importe. ».
    subjects: {
      usefulOrSurprising: 'Utile ou surprenant',
      objectOrMoment: 'Un objet ou un moment',
      keepOrConsume: 'À garder ou à consommer',
      selfOrShared: 'Pour soi ou à partager',
      secondHand: 'Neuf ou d’occasion',
      surprise: 'Surprise ou pas',
    },
    indifferent: '{subject} : peu importe.',
  },
  texts: {
    lately: {
      title: 'En ce moment',
      empty: 'Dire ce qui m’occupe',
      help: 'Ce qui t’occupe ou te fait envie ces temps-ci. Pas besoin d’objets précis.',
      placeholder: 'Un loisir qui démarre, une lecture, un projet…',
      giver: 'En ce moment',
    },
    wouldHelp: {
      title: 'Ce qui me servirait',
      empty: 'Dire ce qui me servirait',
      help: 'Ce qui te rendrait service au quotidien.',
      placeholder: 'Ce que tu utilises tous les jours, ce qui te manque…',
      giver: 'Ce qui lui servirait',
    },
    avoid: {
      title: 'J’évite, ou j’ai déjà',
      empty: 'Dire ce que j’évite',
      help: 'Ce qu’il vaut mieux ne pas t’offrir.',
      placeholder: 'Ce que tu n’aimes pas, ce que tu as en trop…',
      giver: 'À éviter',
    },
  },
  ideas: {
    giver: 'Si tu sèches',
  },
  // On the giver's result.
  list: {
    title: 'Ma liste de cadeaux',
  },
  result: {
    listOf: 'La liste de cadeaux de {name}',
    newIdeas: {
      one: '{count} nouvelle idée de cadeau depuis ta dernière visite',
      other: '{count} nouvelles idées de cadeaux depuis ta dernière visite',
    },
    nothing: '{name} n’a encore rien écrit.',
    listHelp: 'Le mode anonyme y sera activé pour toi.',
    title: 'Pour t’aider à choisir',
    ask: 'Lui demander des idées de cadeaux',
    askHint: 'Sans dire que ça vient de toi.',
    sent: 'Demande envoyée.',
    sentEmail:
      '{name} vient de recevoir un email, sans savoir que ça vient de toi.',
    sentPage:
      '{name} le verra en ouvrant son lien, sans savoir que ça vient de toi.',
    willEmail: 'Tu recevras un email dès que des idées de cadeaux arrivent.',
    willSee:
      'Reviens ici : les idées de cadeaux s’afficheront dès qu’elles arrivent.',
  },
  request: {
    title: 'Demander des idées de cadeaux à {name} ?',
    bodyEmail:
      '{name} reçoit un email qui l’invite à noter ses goûts et ce qu’il vaut mieux éviter.',
    bodyPage:
      '{name} le verra sur sa page d’idées de cadeaux, qui l’invite à noter ses goûts et ce qu’il vaut mieux éviter.',
    anonymous: 'Ton nom n’apparaît nulle part',
    anonymousHelp: {
      one: 'Ni dans l’email, ni dans le journal, ni pour l’organisateur.',
      other: 'Ni dans l’email, ni dans le journal, ni pour les organisateurs.',
    },
    once: 'Une seule demande par Secret Santa',
    onceHelp: 'Pas de relance possible : on ne harcèle personne.',
    send: 'Envoyer la demande',
    sending: 'Envoi de la demande…',
    cancel: 'Pas maintenant',
  },
  // Lines that say where someone's hints stand.
  state: {
    hintsLeft: {
      one: '{count} sur {total} a écrit sa liste de cadeaux',
      other: '{count} sur {total} ont écrit leur liste de cadeaux',
    },
    left: 'A écrit sa liste de cadeaux',
  },
  email: {
    request: {
      subject: 'quelqu’un cherche une idée de cadeau pour toi',
      greeting: 'Bonjour {name},',
      body: 'La personne qui t’offre un cadeau pour {edition} ({group}) ne sait pas quoi choisir.',
      help: 'Aide-la : écris ta liste de cadeaux, ou quelques mots sur ce que tu aimes.',
      cta: 'Écrire ma liste de cadeaux',
      anonymous:
        'On ne te dira pas qui demande : c’est un Secret Santa. Tu ne recevras ce message qu’une fois.',
    },
  },
};
