// Ticket 131 (README 22.26): « Mes données », « Supprimer mon compte », and
// the email that warns of the purge. Texts to be read by Julien before the
// public pages go out.
export default {
  title: 'Mes données',
  eyebrow: 'Mon compte',
  know: {
    title: 'Ce que l’application sait de moi',
    hint: 'Et qui le voit, en clair.',
  },
  download: {
    title: 'Télécharger mes données',
    hint: 'Un fichier, tout de suite : mon profil, mes événements, mes listes de cadeaux.',
    done: 'Fichier téléchargé',
  },
  emails: {
    title: 'Les emails',
    hint: 'Un résumé le matin. Tout arrêter, c’est ici aussi.',
  },
  delete: {
    title: 'Supprimer mon compte',
    hint: 'Mon adresse et mes listes de cadeaux sont effacées. Dans les événements, il reste mon prénom, sans rien d’autre.',
    erased:
      'Effacés : mon adresse, mes listes de cadeaux, ce que j’ai coché, ce que je suis, mes appareils.',
    kept: 'Dans les événements, il reste mon prénom, sans adresse ni icône. Les tirages des autres ne changent pas.',
    word: 'supprimer',
    wordLabel: 'Pour confirmer, écris « {word} »',
    confirm: 'Supprimer mon compte',
    done: 'Ton compte est supprimé',
    lastOrganiser:
      '{parties} : tu es la seule personne à organiser. Passe l’organisation à quelqu’un d’autre d’abord.',
  },
  contact: 'Une question ? {link} : il répond sous un mois.',
  contactLink: 'Écris à Julien',
  cnil: 'Si sa réponse ne te convient pas, tu peux saisir la CNIL : {link}.',
  cnilLink: 'cnil.fr',
  // « Tes données, en clair » and « Mentions légales »: public, shown only
  // with the contact address in the configuration. TO BE READ BY JULIEN
  // before they go out (his reading, not a lawyer's).
  privacy: {
    title: 'Tes données, en clair',
    intro:
      'Under the Tree sert à organiser un Secret Santa et à partager des listes de cadeaux. Il est fait par une seule personne : moi, Julien, pour m’amuser en tant que développeur et montrer ce que je sais faire. Le but n’est ni de gagner de l’argent ni de collecter des données : pas de publicité, pas de traceur, rien n’est revendu. Voici ce que l’application garde sur toi, et qui le voit.',
    knows: 'Ce qu’elle garde, et qui le voit',
    rows: {
      name: {
        title: 'Ton prénom et ton icône',
        text: 'Vu par les autres membres de tes événements.',
      },
      email: {
        title: 'Ton adresse email',
        text: 'Vue par les personnes qui organisent les événements que tu rejoins. Elle sert à te connecter.',
      },
      draw: {
        title: 'À qui tu offres',
        text: 'Vu par toi seul. Pas même la personne qui organise : en dernier recours, elle peut regarder un résultat à la fois. Le journal le dit alors à tous les membres, avec le prénom concerné, mais sans le résultat.',
      },
      list: {
        title: 'Ta liste de cadeaux',
        text: 'Vue par toi seul tant qu’elle est un brouillon. Publiée, par les membres de ses occasions, ou par quiconque a le lien si tu le choisis.',
      },
      ticks: {
        title: 'Ce que tu coches chez les autres',
        text: 'Ton prénom est vu par la personne qui tient la liste de cadeaux, sauf si tu choisis « Anonyme ».',
      },
      journal: {
        title: 'Le journal d’un événement',
        text: 'Vu par tous les membres : qui a découvert son tirage, et quand. Jamais qui a tiré qui.',
      },
    },
    never: 'Jamais de mot de passe, de numéro de téléphone ni de position.',
    plainly: 'Mon rôle',
    key: 'Je gère le serveur. Les résultats des tirages sont chiffrés, mais la clé est sur ce serveur : je pourrais donc les lire. Je ne le fais pas. Je vois aussi la liste des comptes : adresse, événements, dernière visite.',
    added: 'Si quelqu’un t’a ajouté',
    addedText:
      'Le premier email te dit qui, et pourquoi. Tu peux refuser tous nos emails d’un geste, et me demander d’effacer ton prénom et ton adresse.',
    children: 'Les enfants',
    childrenText:
      'Une liste de cadeaux peut contenir le prénom, l’âge et les tailles d’un enfant. Seuls les membres des événements concernés les voient, ou quiconque a le lien si la liste de cadeaux est ouverte à tous. Ce lien se change ou se ferme. Les moteurs de recherche ne lisent pas les listes de cadeaux.',
    where: 'Où sont les données',
    whereText:
      'Cloudflare héberge l’application et sa base de données, Resend envoie les emails. Ces deux sociétés sont américaines.',
    whereNotify:
      'Avec les notifications, le service de ton téléphone (Apple, Google ou Mozilla) transporte un message chiffré qu’il ne peut pas lire.',
    whereAssistant:
      'Si tu branches une IA, elle reçoit ce qu’elle lit : prénoms et âges de tes proches, tes idées de cadeaux. Jamais un résultat de tirage.',
    howLong: 'Combien de temps',
    howLongText:
      'Trois ans sans te connecter : ton compte est supprimé, après un email pour te prévenir. D’un ancien Secret Santa, je garde seulement de quoi éviter de te redonner la même personne.',
    rights: 'Tes droits',
    rightsText:
      'Dans « Mon compte », tu télécharges tes données, tu supprimes ton compte ou tu refuses les emails. Autre chose : {link}, je réponds sous un mois.',
    rightsLink: 'écris-moi',
    cnil: 'Si ma réponse ne te convient pas, tu peux saisir la CNIL, l’autorité française des données personnelles : {link}.',
    basis: 'Sur quelle base',
    basisText:
      'Le compte, les listes de cadeaux et les tirages : je les traite parce qu’ils sont nécessaires au service que tu utilises (base légale : l’exécution du service). La sécurité, la lutte contre les abus et l’historique qui évite de te redonner la même personne : c’est mon intérêt légitime à faire fonctionner l’application.',
    open: 'Ouvrir « Mes données »',
    legal: 'Mentions légales',
  },
  legal: {
    title: 'Mentions légales',
    publisher: 'Éditeur',
    publisherText:
      'Under the Tree est édité à titre non professionnel et sans but lucratif. Son éditeur a communiqué son identité à l’hébergeur, ce que la loi permet pour rester anonyme. Contact : {link}.',
    host: 'Hébergement',
    hostText:
      'Cloudflare, Inc., 101 Townsend Street, San Francisco, CA 94107, États-Unis : l’application et sa base de données.',
    emails: 'Envoi des emails',
    emailsText:
      'Resend (Plus Five Five, Inc.), États-Unis : l’envoi des emails de l’application.',
    data: 'Données personnelles',
    dataText: 'Tout est dit sur la page « Tes données, en clair ».',
  },
  inactiveEmail: {
    subject: 'Ton compte Under the Tree sera supprimé',
    intro: 'Personne ne s’est connecté à ton compte depuis trois ans.',
    erase:
      'Dans 30 jours, il sera supprimé, avec ton adresse et tes listes de cadeaux. Dans les événements, il restera ton prénom.',
    keep: 'Pour le garder, connecte-toi d’ici là :',
    ignore: 'Sinon, tu n’as rien à faire.',
  },
};
