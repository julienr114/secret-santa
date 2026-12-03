// La page de présentation (ticket 125, maquettes Landing et LandingDesktop):
// ce qu'est l'application, pour quelqu'un qui n'y est pas connecté. Les
// textes sont ceux de la maquette, allégés le 30 novembre 2026 (ticket 190).
export default {
  title: 'Under the Tree : le Secret Santa et les listes de cadeaux',
  description:
    'La surprise, sans les doublons. Le Secret Santa et les listes de cadeaux de toute la famille. Gratuit, sans pub, sans pistage.',
  tagline: 'La surprise, sans les doublons.',
  lead: 'Le Secret Santa et les listes de cadeaux de toute la famille.',
  create: 'Créer un compte',
  login: 'Se connecter',
  organise: 'Organiser un Secret Santa',
  makeList: 'Faire ma liste de cadeaux',
  skip: 'Aller au contenu',
  menu: 'Menu principal',
  personalLink: {
    title: 'Un lien reçu par email ?',
    body: 'Il s’ouvre tel quel, sans compte.',
  },
  santa: {
    kicker: 'Le Secret Santa',
    title: 'Un tirage vraiment secret',
    text: 'Chacun découvre son nom sur son téléphone. Même l’organisateur ne sait pas qui offre à qui, sauf s’il regarde un résultat : tout le monde le voit.',
    p1: 'Pas soi-même, pas son conjoint, pas la même personne que l’an dernier.',
    p2: 'Le lien part par email, ou par WhatsApp pour ceux qui n’en ont pas.',
    p3: 'Tout est noté dans un journal ouvert à tous. La triche ne passe pas.',
    p4: 'De {min} à {max} participants, et jusqu’à {limit} Secret Santa organisés à la fois.',
  },
  ideas: {
    kicker: 'Les idées de cadeaux',
    title: 'Des idées de cadeaux pour ne pas tomber à côté',
    text: 'Chacun note ses envies, ses goûts et ses tailles. Celui qui t’a tiré saura quoi t’offrir.',
  },
  game: {
    kicker: 'Le jeu',
    title: 'Qui m’offre ?',
    text: 'La petite touche de fun en plus. Avant le jour J, tout le monde mène l’enquête pour démasquer qui lui offre. Le jour venu, place au palmarès… et à quelques surprises.',
  },
  lists: {
    kicker: 'Les listes de cadeaux',
    title: 'Une liste de cadeaux pour chaque fête',
    text: 'Noël, anniversaire, naissance, mariage, crémaillère. Les idées de cadeaux sont notées, les proches cochent ce qu’ils offrent.',
    p1: 'Fini les deux cadeaux identiques.',
    p2: 'Un gros cadeau ? On se met à plusieurs.',
    p3: 'À deux sur la même liste de cadeaux, en direct.',
    p4: 'Toutes les listes de cadeaux de la fête, au même endroit.',
  },
  data: {
    kicker: 'Les données',
    title: 'Rien à vendre',
    text: 'Une application faite par une seule personne, pour ses proches. Pas un modèle économique.',
    p1: 'Zéro pub, zéro pistage, zéro revente.',
    p2: 'Ni mot de passe, ni numéro de téléphone.',
    p3: 'Chaque écran dit qui verra ce qu’on écrit.',
    p4: 'Les emails se coupent d’un geste, les données se téléchargent ou s’effacent à tout moment.',
  },
  also: {
    title: 'Et aussi',
    phone: {
      title: 'Comme une vraie app',
      text: 'Elle s’installe sur l’écran d’accueil, iPhone ou Android.',
    },
    moment: {
      title: 'Pas de spam',
      text: 'Une notif quand il le faut, un résumé le matin, et c’est tout.',
    },
    noPassword: {
      title: 'Sans mot de passe',
      text: 'Un lien ou un code par email, et c’est parti.',
    },
    yearly: {
      title: 'D’une année à l’autre',
      text: 'Les occasions, les exclusions et les anciens tirages restent.',
    },
    languages: {
      title: 'En trois langues',
      text: 'Français, anglais, allemand.',
    },
  },
  ai: {
    kicker: 'L’IA',
    title: 'Une phrase, et c’est fait',
    text: 'Une IA branchée sur Under the Tree remplit les listes de cadeaux et prépare le Secret Santa. Avec Claude, ChatGPT, Le Chat, ou toute autre IA compatible MCP.',
    e1: 'Ajoute un vélo 16 pouces à la liste de cadeaux de Léo.',
    e2: 'Qu’est-ce qu’il reste à offrir à Mamie\u00a0?',
    e3: 'Organise le Secret Santa de Noël, budget 30 €.',
    r1: 'C’est ajouté à la liste de cadeaux de Léo.',
    r2: 'Il reste deux idées de cadeaux : le plaid et le livre de cuisine.',
    r3: 'C’est prêt : les participants sont là, le budget est à 30 €. Le tirage reste à toi.',
    found: 'Tout se retrouve ensuite dans l’application.',
  },
  ready: {
    title: 'Prêt pour Noël ?',
    text: 'Un seul compte pour les listes de cadeaux et les Secret Santa.',
  },
  footer: {
    label: 'Pages publiques',
    about: 'Qui a fait ça',
    languages: 'Langues',
  },
  // The pictures of the large screen, said for those who cannot see them.
  shots: {
    home: 'L’accueil d’un compte, par occasion',
    palmares: 'Le palmarès du jeu',
    santa: 'Le résultat d’un tirage, dans son enveloppe',
    list: 'Une liste de cadeaux partagée avec les membres de l’occasion',
    byLink: 'Une liste de cadeaux ouverte par son lien',
  },
};
