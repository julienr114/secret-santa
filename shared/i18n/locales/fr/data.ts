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
    hint: 'Un fichier, tout de suite : mon profil, mes événements, mes listes.',
    done: 'Fichier téléchargé',
  },
  emails: {
    title: 'Les emails',
    hint: 'Un résumé le matin. Tout arrêter, c’est ici aussi.',
  },
  delete: {
    title: 'Supprimer mon compte',
    hint: 'Mon adresse et mes listes sont effacées. Dans les événements, il reste mon prénom, sans rien d’autre.',
    erased:
      'Effacés : mon adresse, mes listes, ce que j’ai coché, ce que je suis, mes appareils.',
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
      'Under the Tree sert à organiser un Secret Santa (chacun offre un cadeau à une personne tirée au sort) et à partager des listes de cadeaux. C’est moi, Julien, qui l’ai fait et qui l’héberge : pas de publicité, pas de traceur, rien n’est revendu. Cette page dit ce que l’application garde sur toi et qui peut le lire. Il n’y a pas besoin de compte pour la lire.',
    knows: 'Ce que l’application garde, et qui peut le lire',
    rows: {
      name: {
        title: 'Ton prénom et ton icône',
        text: 'Les autres membres des événements où tu es, et les personnes qui ouvrent une liste de cadeaux où tu figures.',
      },
      email: {
        title: 'Ton adresse email',
        text: 'Les personnes qui organisent un événement où tu entres. Elle sert à t’envoyer ton lien de connexion et ce qui te concerne.',
      },
      draw: {
        title: 'La personne à qui tu offres',
        text: 'Toi seul. La personne qui organise ne le voit pas. En cas de vrai problème, elle peut regarder un seul résultat à la fois : tous les membres le lisent alors dans le journal de l’événement, avec le prénom concerné. Elle peut aussi montrer le tirage à tout le monde, et le journal le dit aussi.',
      },
      list: {
        title: 'Ta liste de cadeaux et tes goûts',
        text: 'Seulement les personnes que tu as choisies dans « Qui voit ta liste ? » : les membres d’un événement, ou juste la personne qui t’a tiré au sort. Si tu ouvres ta liste à tout le monde, toute personne qui a le lien peut la lire.',
      },
      ticks: {
        title: 'Ce que tu coches sur la liste de quelqu’un',
        text: 'Les personnes qui tiennent cette liste voient ton prénom, ou « Anonyme » si tu préfères.',
      },
      journal: {
        title: 'Le journal d’un événement',
        text: 'Tous les membres peuvent le lire. Il dit qui a découvert son tirage, et quand. Il ne dit jamais qui a tiré qui.',
      },
    },
    never:
      'Je ne demande jamais de mot de passe, de numéro de téléphone ni ta position.',
    plainly: 'Ce qui peut gêner',
    key: 'Les résultats du tirage sont chiffrés, mais la clé est sur le serveur que j’utilise. Techniquement, je pourrais donc les lire. Je m’engage à ne jamais le faire.',
    admin:
      'Comme je gère l’application, je vois la liste des comptes : l’adresse email, les événements et la date de la dernière visite.',
    added: 'Si quelqu’un t’a ajouté sans te demander',
    addedText:
      'Quelqu’un peut avoir saisi ton prénom ou ton adresse pour t’inviter. Dans ce cas, le premier email que tu reçois dit qui l’a fait et pourquoi. Tu peux refuser tous les emails d’Under the Tree d’un seul geste, et me demander d’effacer ton prénom et ton adresse.',
    children: 'Les enfants',
    childrenText:
      'Une liste de cadeaux peut contenir le prénom, l’âge et les tailles d’un enfant. Seuls les membres des événements où la liste apparaît les voient. Si la liste est ouverte à tout le monde, toute personne qui a le lien les voit : la personne qui la tient peut changer ce lien ou le fermer. Les moteurs de recherche ne lisent pas les listes.',
    where: 'Où sont tes données',
    whereText:
      'Chez deux services, et nulle part ailleurs : Cloudflare, qui fait tourner l’application et garde sa base de données, et Resend, qui envoie les emails.',
    whereNotify:
      'Si tu actives les notifications sur ton téléphone, c’est le service de ton téléphone (Apple, Google ou Mozilla) qui les transporte. Il ne voit qu’un message chiffré, qu’il ne peut pas lire.',
    howLong: 'Combien de temps',
    howLongText:
      'Un compte où personne ne s’est connecté depuis trois ans est supprimé, après un email qui te prévient. Des anciens Secret Santa, je ne garde que de quoi éviter de retomber sur la même personne d’une année à l’autre.',
    rights: 'Tes droits',
    rightsText:
      'Depuis « Mon compte », tu peux à tout moment télécharger tes données, supprimer ton compte ou refuser les emails. Pour toute autre demande, {link} : je réponds sous un mois.',
    rightsLink: 'écris-moi',
    cnil: 'Si ma réponse ne te convient pas, tu peux t’adresser à la CNIL, l’autorité française qui protège les données personnelles : {link}.',
    open: 'Ouvrir « Mes données »',
    legal: 'Mentions légales',
  },
  legal: {
    title: 'Mentions légales',
    publisher: 'Éditeur',
    publisherText:
      'Under the Tree est édité à titre personnel et sans but lucratif par Julien. Contact : {link}.',
    host: 'Hébergement',
    hostText:
      'Cloudflare, Inc., 101 Townsend Street, San Francisco, CA 94107, États-Unis : l’application et sa base de données.',
    emails: 'Envoi des emails',
    emailsText:
      'Resend, Inc., États-Unis : l’envoi des emails de l’application.',
    data: 'Données personnelles',
    dataText: 'Tout est dit sur la page « Tes données, en clair ».',
  },
  inactiveEmail: {
    subject: 'Ton compte Under the Tree sera supprimé',
    intro: 'Personne ne s’est connecté à ton compte depuis trois ans.',
    erase:
      'Dans 30 jours, il sera supprimé, avec ton adresse et tes listes. Dans les événements, il restera ton prénom.',
    keep: 'Pour le garder, connecte-toi d’ici là :',
    ignore: 'Sinon, tu n’as rien à faire.',
  },
};
