// Ticket 132 (Signaler, SignalerEnvoye, AdminSignalements, AdminSignalement,
// ModerationEmail, Regles, CompteCreerRegles): reporting a page, the
// decisions of the administrator, the emails that say why, the usage
// rules. Texts to be read by Julien before the public pages go out: this
// is not legal advice.
export default {
  report: {
    title: 'Signaler cette page',
    contextList: 'La liste de cadeaux « {name} »',
    contextParty: 'L’événement « {name} »',
    intro: 'Dis-nous ce qui ne va pas. Une personne lit chaque signalement.',
    reasonLabel: 'Ce qui ne va pas',
    reasons: {
      illegal: 'Un contenu illégal',
      harassment: 'Du harcèlement, des insultes',
      privacy: 'Des informations sur moi ou sur un enfant, sans accord',
      scam: 'Une arnaque, de la publicité',
      other: 'Autre chose',
    },
    message: 'Quelques mots (facultatif)',
    messageHint: 'Lu seulement par l’administrateur de l’application.',
    email: 'Ton adresse email (facultatif)',
    emailPlaceholder: 'pour recevoir la réponse',
    emailHint:
      'Elle sert à te répondre, rien d’autre. Celui qui a écrit la page ne la voit pas, et ne sait pas qui a signalé.',
    send: 'Envoyer le signalement',
    rules: 'Les règles d’usage',
    foot: 'Signaler',
    doneTitle: 'Signalement reçu',
    done: 'Merci. L’administrateur le lit et décide : laisser, rendre la page inaccessible, ou suspendre le compte.',
    doneAck:
      'Tu as laissé ton adresse : tu recevras un accusé de réception, puis la décision.',
    danger:
      'En cas de danger immédiat, n’attends pas notre réponse : appelle le 17, ou le 112.',
  },
  admin: {
    title: 'Signalements',
    intro:
      'Du plus récent au plus ancien. Rien n’est effacé sur un simple signalement.',
    open: 'À traiter',
    done: 'Traités',
    none: 'Aucun signalement.',
    footer: 'Gardés un an, avec la décision prise.',
    fresh: 'Nouveau',
    count: '{count} signalements',
    others: '{count} autres signalements du même compte',
    kindList: 'Liste de cadeaux « {name} »',
    kindParty: 'Événement « {name} »',
    when: '{reason} · {date}',
    status: {
      closed: 'Classé',
      link_stopped: 'Lien arrêté',
      emails_cut: 'Emails coupés',
      account_suspended: 'Compte suspendu',
      list_deleted: 'Liste de cadeaux supprimée',
    },
    sentence: 'Signalement · {date}',
    reported: 'Ce qui est signalé',
    withReply:
      'Par quelqu’un qui a laissé son adresse : une réponse lui sera envoyée.',
    withoutReply: 'Par quelqu’un qui n’a pas laissé d’adresse.',
    page: 'La page',
    heldBy: 'Tenue par {name}',
    ownerMeta: 'Compte créé le {date} · {history}',
    noHistory: 'aucun signalement avant',
    history: '{count} signalements avant',
    ownerGone: 'Compte supprimé',
    viewList: 'Voir la liste de cadeaux telle que le lien la montre',
    decision: 'Ta décision',
    decisions: {
      close: 'Classer : rien à retirer',
      stop_link: 'Arrêter le lien public de cette liste de cadeaux',
      cut_emails: 'Couper les emails de cet événement',
      suspend: 'Suspendre le compte de {name}',
      delete_list: 'Supprimer la liste de cadeaux',
    },
    reasonLabel: 'La raison, envoyée à {name}',
    reasonHint:
      '{name} reçoit la raison, la règle visée et comment contester. Jamais le nom de qui a signalé.',
    submit: {
      close: 'Classer',
      stop_link: 'Arrêter le lien et prévenir',
      cut_emails: 'Couper les emails et prévenir',
      suspend: 'Suspendre le compte et prévenir',
      delete_list: 'Supprimer la liste de cadeaux et prévenir',
    },
    reversible:
      'Rien n’est effacé : la liste de cadeaux reste chez son auteur, son lien ne marche plus. Tu peux revenir dessus.',
    irreversible:
      'La liste de cadeaux, ses idées de cadeaux et ses coches seront perdues pour tout le monde, sans retour. Ceux qui la tiennent recevront un email.',
    reversibleParty:
      'Rien n’est effacé : l’événement reste, ses organisateurs n’envoient plus d’emails. Tu peux revenir dessus.',
    decidedOn: 'Décidé le {date} : {status}',
    reopen: 'Revenir sur la décision',
    saved: 'Décision enregistrée',
    reopened: 'Signalement rouvert',
    noContact:
      'Sans adresse de contact dans la configuration, l’email dit pourquoi mais ne dit pas comment contester.',
  },
  rules: {
    illegal: {
      title: 'Rien d’illégal',
      text: 'Ni menaces, ni contenu haineux, ni rien que la loi interdit.',
    },
    harassment: {
      title: 'Pas de harcèlement',
      text: 'On n’ajoute pas quelqu’un pour l’embêter, on n’écrit rien de blessant.',
    },
    others: {
      title: 'Pas d’informations sur quelqu’un d’autre sans son accord',
      text: 'Un prénom suffit. Pour un enfant, c’est un de ses parents qui décide.',
    },
    advertising: {
      title: 'Pas de publicité ni de démarchage',
      text: 'L’application n’est pas un outil d’envoi d’emails. Des garde-fous sont en place : trois Secret Santa à la fois par compte, 30 membres par événement. Chaque destinataire peut refuser les emails d’un clic, ou signaler un message.',
    },
    sensitive: {
      title: 'Pas de données sensibles',
      text: 'Santé, opinions, religion : ça n’a rien à faire dans une liste de cadeaux.',
    },
    other: {
      title: 'Les règles d’usage',
      text: 'Ce que l’application n’accepte pas.',
    },
  },
  email: {
    greeting: 'Bonjour {name},',
    greetingNoName: 'Bonjour,',
    subject: {
      stop_link:
        'Le lien public de ta liste de cadeaux « {name} » a été arrêté',
      cut_emails: 'Les emails de ton événement « {name} » sont coupés',
      suspend: 'Ton compte Under the Tree a été suspendu',
    },
    intro: {
      stop_link:
        'Après un signalement, l’administrateur d’Under the Tree a arrêté le lien public de ta liste de cadeaux « {name} ».',
      cut_emails:
        'Après un signalement, l’administrateur d’Under the Tree a coupé les emails de ton événement « {name} ».',
      suspend:
        'Après un signalement, l’administrateur d’Under the Tree a suspendu ton compte.',
    },
    reason: 'La raison : {reason}',
    rule: 'La règle : « {rule} » (les règles d’usage : {link}).',
    ruleNoLink: 'La règle : « {rule} ».',
    change: {
      stop_link:
        'Ce qui change : le lien de la liste de cadeaux ne marche plus. La liste de cadeaux, ses idées de cadeaux et ses coches sont toujours chez toi. Rien n’est effacé.',
      cut_emails:
        'Ce qui change : les emails que les organisateurs envoient depuis cet événement ne partent plus. L’événement et ses données sont toujours là. Rien n’est effacé.',
      suspend:
        'Ce qui change : tu ne peux plus te connecter. Tes données sont toujours là. Rien n’est effacé.',
    },
    reopen:
      'Pour que ça reprenne : retire ce qui pose problème, puis réponds à cet email.',
    contest:
      'Tu n’es pas d’accord ? Réponds à cet email en expliquant pourquoi : une personne relira la décision.',
    signature: 'Under the Tree',
    ack: {
      subject: 'Nous avons reçu ton signalement',
      body: 'Merci : ton signalement est arrivé. L’administrateur d’Under the Tree le lit et décide. Tu recevras sa décision à cette adresse.',
    },
    answer: {
      subject: 'Ce qui a été décidé après ton signalement',
      close:
        'L’administrateur a lu ton signalement et n’a rien trouvé à retirer. Il est classé.',
      stop_link:
        'L’administrateur a lu ton signalement et a arrêté le lien public de la page.',
      cut_emails:
        'L’administrateur a lu ton signalement et a coupé les emails de l’événement.',
      suspend:
        'L’administrateur a lu ton signalement et a suspendu le compte de son auteur.',
      delete_list:
        'L’administrateur a lu ton signalement et a supprimé la liste de cadeaux.',
      thanks: 'Merci de nous avoir prévenus.',
    },
  },
  sharing: {
    stopped: 'Lien public arrêté',
    stoppedBy: 'Arrêté par l’administrateur',
    rules: 'Les règles d’usage',
    contest: 'Contester',
  },
  usage: {
    title: 'Les règles d’usage',
    intro:
      'Under the Tree sert à organiser des tirages au sort de cadeaux et à tenir des listes de cadeaux, entre gens qui se connaissent. C’est gratuit, sans publicité.',
    not: 'Ce qu’on n’y met pas',
    emails: 'Les adresses email',
    emailsText:
      'N’ajoute que des gens que tu connais et qui s’y attendent. Chacun peut refuser les emails, d’un clic, en bas de n’importe lequel.',
    wrong: 'Si quelque chose ne va pas',
    wrongText:
      'Chaque page ouverte par un lien a un lien « Signaler ». C’est moi qui lis chaque signalement. Selon le cas, je laisse la page, je la rends inaccessible ou je suspends le compte. La personne qui a écrit reçoit la raison et peut contester.',
    wrongNobody:
      'Je ne lis ni tes listes de cadeaux ni tes Secret Santa pour les surveiller : j’agis seulement sur signalement.',
    owe: 'Ce que l’application te doit, et ne te doit pas',
    oweText:
      'Je fais de mon mieux pour que l’application fonctionne et reste disponible. Mais, comme tout service en ligne, elle peut tomber en panne, changer ou s’arrêter. Si cela arrive, je ferai mon possible pour te prévenir et te laisser récupérer tes données.',
    age: 'Les enfants',
    ageText:
      'On peut créer un compte seul à partir de 15 ans. La fiche d’un enfant est créée et tenue par l’un de ses parents, qui en est responsable.',
    write: 'Nous écrire',
    writeText: 'Une seule adresse, pour tout : {address}',
    data: 'Tes données, en clair',
    legal: 'Mentions légales',
    updated: 'Mises à jour le 26 novembre 2026.',
  },
  signup: {
    accept: 'En créant ton compte, tu acceptes {link}.',
    rules: 'les règles d’usage',
  },
};
