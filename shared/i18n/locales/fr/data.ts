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
      'Under the Tree est fait par une personne, Julien, pour ses familles. Aucune publicité, aucun traceur, aucune revente. Voici tout ce que l’application sait, et qui le voit.',
    knows: 'Ce que l’application sait, et qui le voit',
    rows: {
      name: {
        title: 'Ton prénom et ton icône',
        text: 'Les membres de tes fêtes, et ceux qui ouvrent une liste où tu figures.',
      },
      email: {
        title: 'Ton adresse email',
        text: 'Les organisateurs des fêtes que tu rejoins. Elle sert à te connecter et à te prévenir.',
      },
      draw: {
        title: 'À qui tu offres',
        text: 'Toi seul. L’organisateur ne le voit pas. En dernier recours, il peut regarder un résultat, un seul à la fois : tous les membres le lisent alors dans le journal, avec le prénom concerné. Il peut aussi dévoiler le tirage à toute la fête, et le journal le dit.',
      },
      list: {
        title: 'Ta liste de cadeaux et tes goûts',
        text: 'Ceux que tu choisis dans « Qui voit ta liste ? » : les membres d’une fête, ou seulement celui qui t’a tiré. Avec un lien ouvert à tout le monde, toute personne qui a le lien.',
      },
      ticks: {
        title: 'Ce que tu coches sur une liste',
        text: 'Ceux qui tiennent la liste voient ton prénom, ou « Anonyme » si tu le choisis.',
      },
      journal: {
        title: 'Le journal de la fête',
        text: 'Tous les membres : qui a ouvert son enveloppe, et quand. Jamais qui a tiré qui.',
      },
    },
    never:
      'Jamais demandé : un mot de passe, un numéro de téléphone, ta position.',
    plainly: 'Ce qu’il faut savoir, sans détour',
    key: 'Les résultats du tirage sont chiffrés, mais la clé est sur le serveur. Celui qui héberge l’application, Julien, pourrait techniquement les lire. Il s’engage à ne pas le faire.',
    admin:
      'En tant qu’administrateur, il voit les comptes : l’adresse, les fêtes, la date de la dernière visite.',
    added: 'Si quelqu’un d’autre t’a ajouté',
    addedText:
      'Le premier email te dit qui, et pourquoi. Tu peux refuser tous les emails d’un geste, et demander qu’on retire ton prénom et ton adresse.',
    children: 'Les enfants',
    childrenText:
      'Une liste peut contenir le prénom, l’âge et les tailles d’un enfant. Seuls les membres des fêtes où est la liste les voient. Si elle est ouverte à tout le monde, toute personne qui a le lien : celui qui la tient peut changer ce lien, ou l’arrêter. Les moteurs de recherche ne lisent pas les listes.',
    where: 'Où sont les données',
    whereText:
      'Chez deux prestataires, et nulle part ailleurs : Cloudflare pour l’application et sa base, Resend pour l’envoi des emails.',
    whereNotify:
      'Si tu actives les notifications, le service de ton téléphone (Apple, Google, Mozilla) porte un message chiffré qu’il ne peut pas lire.',
    howLong: 'Combien de temps',
    howLongText:
      'Un compte sans visite depuis trois ans est supprimé, après un email qui prévient. Des anciens Secret Santa, il ne reste que ce qui sert à ne pas retomber sur la même personne.',
    rights: 'Tes droits',
    rightsText:
      'Tu peux à tout moment télécharger tes données, supprimer ton compte et refuser les emails, depuis « Mon compte ». Pour le reste, {link} : il répond sous un mois.',
    rightsLink: 'écris à Julien',
    cnil: 'Si sa réponse ne te convient pas, tu peux saisir la CNIL, l’autorité française qui protège les données personnelles : {link}.',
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
