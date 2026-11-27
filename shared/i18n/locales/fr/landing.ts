// La page de présentation (ticket 125, maquettes Landing et LandingDesktop):
// ce qu'est l'application, pour quelqu'un qui n'y est pas connecté. Les
// textes sont ceux de la maquette, validés par Julien le 25 novembre 2026.
export default {
  title: 'Under the Tree : le Secret Santa et les listes de cadeaux',
  description:
    'Organise un Secret Santa vraiment secret et tiens des listes de cadeaux pour toutes les occasions. Gratuit, sans publicité, sans traceur.',
  tagline:
    'Le Secret Santa et les listes de cadeaux, pour toutes les occasions.',
  lead: 'Chacun découvre en secret à qui il offre. Personne ne triche, et personne n’offre deux fois la même chose.',
  create: 'Créer un compte',
  login: 'Se connecter',
  personalLink: {
    title: 'Tu as reçu un lien personnel ?',
    body: 'Ouvre-le directement : il fonctionne sans compte.',
  },
  what: 'Ce qu’on y fait',
  santa: {
    kicker: 'Le Secret Santa',
    title: 'Un tirage vraiment secret',
    text: 'Chacun ouvre son enveloppe sur son téléphone. L’organisateur ne voit pas qui offre à qui. S’il regarde un résultat en dernier recours, tous les membres le savent.',
    p1: 'Pas soi-même, pas son conjoint, pas la même personne que les années passées.',
    p2: 'Chacun reçoit son lien par email. Sans adresse, tu le partages par WhatsApp ou SMS.',
    p3: 'Un journal que tous les membres peuvent lire : la triche se voit.',
  },
  ideas: {
    kicker: 'Les idées',
    title: 'Des idées pour ne pas tomber à côté',
    text: 'Chacun écrit sa liste et ses goûts, pour tous les membres ou seulement pour celui qui l’a tiré.',
  },
  game: {
    kicker: 'Le jeu',
    title: 'Devine qui',
    text: 'Avant le jour J, chacun parie sur qui offre à qui. Le jour venu, le palmarès arrive en images : le détective, le mieux caché, le suspect idéal.',
  },
  lists: {
    kicker: 'Les listes',
    title: 'Des listes de cadeaux, pour Noël ou pour autre chose',
    text: 'Pour Noël, un anniversaire, une naissance, un mariage ou une crémaillère. Tu écris les idées de chacun, et tes proches cochent ce qu’ils offrent.',
    p1: 'Personne n’offre deux fois la même chose.',
    p2: 'Un cadeau trop gros ? On s’y met à plusieurs.',
    p3: 'Une liste se tient à deux, et tout se met à jour en direct.',
    p4: 'Tes proches la voient sans lien à envoyer : tu les invites une fois, pas à chaque liste.',
  },
  data: {
    kicker: 'Tes données',
    title: 'En clair, et le moins possible',
    text: 'Under the Tree est fait par une seule personne, pour ses proches. Il ne vit pas de tes données.',
    p1: 'Aucune publicité, aucun traceur, aucune revente : l’application ne suit personne.',
    p2: 'Ni mot de passe, ni numéro de téléphone.',
    p3: 'À chaque écran, tu sais qui verra ce que tu écris.',
    p4: 'Tu refuses les emails d’un geste. Tu télécharges ou tu supprimes tes données quand tu veux.',
  },
  also: {
    title: 'Et aussi',
    phone: {
      title: 'Sur ton téléphone, comme une application',
      text: 'Elle s’installe sur l’écran d’accueil, sur iPhone comme sur Android.',
    },
    moment: {
      title: 'Au bon moment',
      text: 'Une notification sur le moment, un résumé par email le matin. Pas un email à chaque geste.',
    },
    noPassword: {
      title: 'Sans mot de passe',
      text: 'Un lien ou un code reçu par email suffit.',
    },
    yearly: {
      title: 'D’une année sur l’autre',
      text: 'L’événement, les exclusions et les Secret Santa passés sont gardés.',
    },
    languages: {
      title: 'En trois langues',
      text: 'Français, anglais, allemand : chacun choisit la sienne.',
    },
  },
  ai: {
    title: 'Demande-le à ton IA préférée',
    text: 'Under the Tree se branche sur l’IA que tu utilises déjà. Tu lui parles, elle s’occupe de la liste.',
    examples: 'Exemples de demandes',
    e1: '« Ajoute un vélo 16 pouces à la liste de Léo. »',
    e2: '« Qu’est-ce qu’il reste à offrir à Mamie ? »',
    e3: '« Dis que j’offre la draisienne. »',
    secret:
      'Le tirage, lui, reste secret : aucune IA ne saura qui offre à qui.',
  },
  ready: {
    title: 'Prêt pour cette année ?',
    text: 'Un compte suffit, pour tenir une liste comme pour organiser un Secret Santa.',
  },
  footer: {
    label: 'Pages publiques',
    about: 'Qui a fait ça',
    languages: 'Langues',
  },
  // The pictures of the large screen, said for those who cannot see them.
  shots: {
    home: 'L’accueil d’un compte',
    palmares: 'Le palmarès de « Devine qui »',
    santa: 'Un Secret Santa en cours',
    list: 'Une liste avec ses titres et ses étoiles',
    byLink: 'Une liste ouverte par son lien',
  },
};
