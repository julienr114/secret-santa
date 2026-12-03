// Gift lists (README 22.19, lots 21 and 22): the « Listes » tab, the
// document of a list, sharing it, « Mes proches ». The French
// texts of the maquettes `Liste*` are the reference.
export default {
  home: {
    title: 'Listes de cadeaux',
    on: 'Le {date}',
    untitled: 'Sans nom',
  },
  doc: {
    drag: {
      handle: 'Déplacer : {name}',
      placed: '{name}, position {position} sur {count}',
      up: 'Monter',
      down: 'Descendre',
      ideas: {
        one: '{count} idée de cadeau',
        other: '{count} idées de cadeaux',
      },
      changed: 'La liste de cadeaux a changé entre-temps : réessaie.',
    },
    holdersWith: 'Tu tiens cette liste de cadeaux avec {names}.',
    holdersAlone: 'Tenir cette liste de cadeaux à plusieurs',
    personMenu: 'Options pour {name}',
    myPage: 'Ma fiche et mes goûts',
    personPage: 'Sa fiche et ses goûts',
    removeFromList: 'Retirer de cette liste de cadeaux',
    deleteFromFamily: 'Supprimer de mes proches',
    deleteMember: 'Supprimer {name} de mes proches',
    memberDeleted: '{name} supprimé de tes proches',
    removed: '{name} retiré de la liste de cadeaux',
    removeLoses: {
      one: '{count} cadeau déjà prévu sera perdu.',
      other: '{count} cadeaux déjà prévus seront perdus.',
    },
    titlePlaceholder: 'Nom de la liste de cadeaux',
    titleLabel: 'Nom de la liste de cadeaux',
    addDate: 'Ajouter une date',
    date: 'Date',
    noDate: 'Sans date',
    noteLabel: 'Ton mot d’accueil',
    noteDefault:
      'Quelques idées de cadeaux pour t’éviter de chercher. Coche ce que tu offres, et personne n’aura la même idée de cadeau. Tu en as une autre ? Elle est la bienvenue.',
    noteAdd: 'Ajouter un mot d’accueil',
    plannedHolder: {
      one: '{count} cadeau déjà prévu. Toi seul vois les prénoms.',
      other: '{count} cadeaux déjà prévus. Toi seul vois les prénoms.',
    },
    me: 'Moi',
    meTag: '(moi)',
    drawTitle: 'Idées de cadeaux pour le Secret Santa',
    drawTitleOf: 'Idées de cadeaux pour le Secret Santa ({name})',
    age: { one: '{count} an', other: '{count} ans' },
    size: 'taille {size}',
    shoe: 'pointure {size}',
    givenBy: 'Offert par {names}',
    linkTo: 'Lien vers {site}',
    anonymous: 'Anonyme',
    untickFor: 'Décocher : coché par {names}',
    untickForAnonymous: 'Décocher : coché en anonyme',
    unticked: 'Coche de {name} retirée',
    untickedAnonymous: 'Coche anonyme retirée',
    offListNotice:
      'Ce cadeau n’est pas une idée de cadeau de ta liste de cadeaux : {name} l’a ajouté de son côté, et lui seul peut le retirer.',
    offListNoticeAnonymous:
      'Ce cadeau n’est pas une idée de cadeau de ta liste de cadeaux : quelqu’un l’a ajouté de son côté, et lui seul peut le retirer.',
    offList: 'Hors liste de cadeaux : {text}',
    anotherIdea: 'Une autre idée…',
    ideaFor: 'Une idée pour {name}…',
    ideaLabel: 'Idée pour {name}',
    addSomeone: 'Ajouter quelqu’un',
    someoneElse: 'Quelqu’un d’autre',
    allIn: 'Tous tes proches sont déjà sur la liste de cadeaux.',
    doubtMeTitle: '{name}, c’est toi ?',
    doubtSameTitle: '{name}, c’est la même personne ?',
    doubtOnList: '{name} est déjà sur la liste de cadeaux.',
    doubtYesMe: 'Oui, c’est moi',
    doubtYesSame: 'Oui, c’est la même personne',
    doubtNo: 'Non, ajouter',
    removePerson: 'Retirer {name} de la liste de cadeaux',
    removePersonConfirm:
      'Retirer {name} et ses idées de cadeaux de cette liste de cadeaux ? {name} reste dans tes proches.',
    remove: 'Retirer',
    iconTitle: 'L’icône de la liste de cadeaux',
    changeIcon: 'Changer l’icône',
    addLink: 'Ajouter un lien',
    removeLink: 'Retirer le lien',
    removeLine: 'Supprimer',
    linkPlaceholder: 'Colle ou écris l’adresse',
    linkLabel: 'Le lien de cette idée de cadeau',
    linkInvalid:
      'Ce n’est pas une adresse : elle commence par https:// ou ressemble à exemple.fr.',
    confirmRemove: {
      title: 'Supprimer cette idée de cadeau ?',
      body: 'Quelqu’un l’a déjà cochée : il ne la verra plus sur la liste de cadeaux.',
      keep: 'La garder',
      remove: 'Supprimer',
    },
    newPerson: {
      title: 'Quelqu’un d’autre',
      description:
        'Cette personne rejoint tes proches, gardés d’une liste de cadeaux à l’autre.',
      label: 'Prénom',
      add: 'Ajouter',
    },
    saving: 'Enregistrement…',
  },
  icon: {
    groups: {
      winter: 'Noël et hiver',
      party: 'Anniversaires et fêtes',
      moments: 'Grands moments',
      seasons: 'Saisons',
    },
    colors: {
      pine: 'Sapin',
      brick: 'Brique',
      mustard: 'Moutarde',
      plum: 'Prune',
      night: 'Bleu nuit',
      kraft: 'Kraft',
    },
  },
  share: {
    and: 'et',
    copyFailed: 'Copie impossible ici : sélectionne le lien pour le copier.',
    copied: 'Copié',
    copiedJoin: 'Lien copié. Qui l’ouvre rejoint {name}.',
    changed: 'Nouveau lien créé',
  },
  // « Quelle liste de cadeaux ? » (V3TirageReprendre, V3ListeReprendre,
  // ticket 204): taking up a list held in another occasion.
  reuse: {
    title: 'Quelle liste de cadeaux ?',
    take: 'Reprendre une liste de cadeaux',
    create: 'Créer une nouvelle liste de cadeaux',
  },
  elsewhere: {
    title: 'Ce que j’offre ailleurs',
    gifts: { one: '{count} cadeau', other: '{count} cadeaux' },
    lists: {
      one: '{count} liste de cadeaux',
      other: '{count} listes de cadeaux',
    },
    line: 'Le {date} · tu offres : {gifts}',
    lineNoDate: 'Tu offres : {gifts}',
  },
  accountCreated: {
    title: 'C’est enregistré',
    body: 'Un compte a été créé avec ton adresse, pour retrouver ta liste de cadeaux.',
    ok: 'Compris',
  },
  sharing: {
    draft: 'Brouillon',
    draftHint: 'Personne ne la voit encore',
    publish: 'Publier',
    publishTitle: 'Publier pour…',
    whoTitle: 'Qui voit la liste de cadeaux ?',
    nobody: 'Personne',
    nobodyHint: 'Brouillon : toi seul la vois',
    link: 'Quiconque a le lien',
    linkHint: 'Même sans compte',
    seenBy: '{name} la voit',
    seenByMany: {
      one: '{count} personne la voit',
      other: '{count} personnes la voient',
    },
    membersCount: {
      one: '{count} membre',
      other: '{count} membres',
    },
    publishMembers: {
      one: 'Le seul membre de {name}',
      other: 'Les {count} membres de {name}',
    },
    people: {
      one: '{count} personne',
      other: '{count} personnes',
    },
    copyLink: 'Copier le lien',
    changeLink: 'Changer de lien',
    renew: {
      title: 'Changer de lien ?',
      body: 'L’ancien lien ne marchera plus : il faudra renvoyer le nouveau. Ceux qui ont déjà coché un cadeau gardent la liste de cadeaux.',
      submit: 'Changer',
    },
    narrow: {
      title: 'Retirer « {name} » ?',
      members: {
        one: 'Son membre ne verra plus ta liste de cadeaux.',
        other: 'Ses {count} membres ne verront plus ta liste de cadeaux.',
      },
      claimersOf: {
        one: '{count} d’entre eux a coché un cadeau et ne pourra plus l’ouvrir. Son cadeau reste prévu.',
        other:
          '{count} d’entre eux ont coché un cadeau et ne pourront plus l’ouvrir. Leurs cadeaux restent prévus.',
      },
      claimers: {
        one: '{count} personne a coché un cadeau et ne pourra plus ouvrir la liste de cadeaux. Son cadeau reste prévu.',
        other:
          '{count} personnes ont coché un cadeau et ne pourront plus ouvrir la liste de cadeaux. Leurs cadeaux restent prévus.',
      },
      stageMembers: {
        one: '{count} membre ne verra plus ta liste de cadeaux.',
        other: '{count} membres ne verront plus ta liste de cadeaux.',
      },
      toDraft: 'Revenir en brouillon ?',
      toDraftSubmit: 'Revenir en brouillon',
      toMembers: 'Réserver la liste de cadeaux aux membres ?',
      toMembersSubmit: 'Réserver aux membres',
      submit: 'Retirer',
    },
    closed: {
      loginTitle: 'Cette liste de cadeaux n’est pas ouverte à tout le monde',
      loginBody: 'Si elle a été partagée avec toi, connecte-toi pour l’ouvrir.',
      login: 'Se connecter',
      title: 'Cette liste de cadeaux n’est pas partagée avec toi',
      body: 'Demande à la personne qui t’a envoyé le lien de te l’ouvrir.',
      // Ticket 215 (V3TirageFiniSansCompte): a personal link whose Secret
      // Santa is over; it says nothing of the list.
      over: {
        title: 'Ce Secret Santa est fini',
        body: 'Le lien n’ouvre plus la liste de cadeaux. Avec un compte, tu retrouves tes Secret Santa et tes listes de cadeaux.',
      },
    },
  },
  settings: {
    title: 'Réglages de la liste de cadeaux',
    holders: 'Ceux qui la tiennent',
    visibleIn: 'Elle est visible dans',
    remove: 'Retirer',
    removeFrom: 'Retirer de « {name} »',
    changeLinkHint: 'L’ancien ne marchera plus',
  },
  live: {
    writing: '{name} écrit…',
    here: {
      one: '{names} est là en ce moment.',
      other: '{names} sont là en ce moment.',
    },
    visitors: {
      one: '{count} visiteur en ce moment',
      other: '{count} visiteurs en ce moment',
    },
  },
  delete: {
    row: 'Supprimer la liste de cadeaux',
    title: 'Supprimer « {title} » ?',
    titleUntitled: 'Supprimer cette liste de cadeaux ?',
    ideas: {
      one: 'Son idée de cadeau est effacée.',
      other: 'Ses {count} idées de cadeaux sont effacées.',
    },
    planned: {
      one: '{count} cadeau déjà prévu est perdu : celui qui l’avait coché n’est pas prévenu.',
      other:
        '{count} cadeaux déjà prévus sont perdus : ceux qui les avaient cochés ne sont pas prévenus.',
    },
    link: 'Son lien ne marche plus.',
    holders: 'Elle disparaît aussi pour {names}.',
    people: 'Les personnes restent dans « Mes proches », avec leur fiche.',
    final: 'C’est définitif.',
    confirm: 'Supprimer la liste de cadeaux',
    done: 'Liste de cadeaux supprimée',
  },
  single: {
    pill: 'Une liste de cadeaux sans personne',
    pillHelp:
      'Pour un mariage ou une crémaillère, « Une liste de cadeaux sans personne » : les idées de cadeaux, l’une sous l’autre.',
    onePerson: 'Une personne',
    sorted:
      'La liste de cadeaux sera alors rangée par personne. Les idées de cadeaux déjà écrites iront à la première.',
    firstIdea: 'Une idée…',
    offListAction: 'J’offre autre chose',
    forGiving: 'Tu l’offres',
    forGivingAnonymous: 'Tu l’offres en anonyme',
    forProposing: 'Tu proposes de partager',
    forLeading: 'C’est toi qui l’as proposé',
    forJoining: 'Un cadeau à plusieurs',
    forMany: {
      one: '{count} personne participe',
      other: '{count} personnes participent',
    },
    resume: 'Sans personne',
  },
  resume: {
    noIdeas: 'aucune idée de cadeau à reprendre',
    title: 'Repartir d’une liste de cadeaux',
    untitled: 'Liste de cadeaux sans nom',
    names: {
      me: 'Moi',
      one: '{a}',
      two: '{a} et {b}',
      three: '{a}, {b} et {c}',
      more: {
        one: '{a}, {b} et {count} autre',
        other: '{a}, {b} et {count} autres',
      },
      twoMe: '{a} et moi',
      threeMe: '{a}, {b} et moi',
    },
    ideas: {
      one: '{count} idée de cadeau pas encore offerte',
      other: '{count} idées de cadeaux pas encore offertes',
    },
    help: 'Tu reprends les personnes et les idées de cadeaux qui n’ont pas été cochées. L’ancienne liste de cadeaux ne change pas.',
    again: 'Reprendre cette liste de cadeaux',
    from: 'Reprise de {title}.',
    fromUntitled: 'Reprise d’une autre liste de cadeaux.',
    marksBefore: 'Les idées de cadeaux marquées',
    marksAfter:
      'n’avaient pas été offertes : garde-les ou efface-les. Toi seul vois cette marque.',
    mark: 'Reprise de l’ancienne liste de cadeaux',
  },
  // A list of a year over (ticket 119, V3ListeAnneePassee).
  past: {
    title: {
      christmas: 'Liste de cadeaux de Noël {year}',
      birthday: 'Liste de cadeaux d’anniversaire {year}',
      birth: 'Liste de cadeaux de naissance {year}',
      wedding: 'Liste de cadeaux de mariage {year}',
      housewarming: 'Liste de cadeaux de crémaillère {year}',
      other: 'Liste de cadeaux de {year}',
    },
    subtitle: 'Une année passée',
  },
  holders: {
    here: 'Là en ce moment',
    title: 'Ceux qui tiennent la liste de cadeaux',
    you: 'C’est toi',
    remove: 'Retirer {name}',
    leave: 'Ne plus tenir cette liste de cadeaux',
    level: { manage: 'Gère la liste de cadeaux', write: 'Aide à écrire' },
    levelHelp: {
      write: 'Écrit les idées de cadeaux et voit qui offre quoi.',
      manage: 'En plus : partager, inviter, supprimer la liste de cadeaux.',
    },
    levelOf: 'Le niveau de {name}',
    invited: 'Invitation du {date} · valable jusqu’au {until}',
    expired: 'Invitation expirée · le {date}',
    declined: 'A refusé · le {date}',
    resend: 'Renvoyer',
    erase: 'Effacer',
    cancelInvite: 'Annuler l’invitation',
    inviteTitle: 'Inviter quelqu’un',
    someoneElse: 'Quelqu’un d’autre',
    emailLabel: 'Son adresse email',
    emailHelp:
      'Elle sert à envoyer l’invitation, qui dit que c’est toi qui invites.',
    can: 'Ce que cette personne pourra faire',
    choice: {
      write: {
        title: 'Aider à écrire',
        text: 'Ajoute et corrige les idées de cadeaux de tout le monde, et voit qui offre quoi. Ne peut ni partager la liste de cadeaux, ni inviter, ni la supprimer.',
      },
      manage: {
        title: 'Gérer la liste de cadeaux',
        text: 'Tout, comme toi : en plus, partager le lien, inviter ou retirer quelqu’un, supprimer la liste de cadeaux.',
      },
    },
    inviteName: 'Inviter {name}',
    send: 'Envoyer l’invitation',
    inviteHelp:
      'Cette personne reçoit un email, et peut refuser. L’invitation vaut 7 jours.',
    seesAll:
      'Ceux qui tiennent la liste de cadeaux voient tout, y compris ce qu’on leur offre s’ils y figurent.',
    alreadyHolder: 'Cette personne tient déjà la liste de cadeaux.',
    alreadyInvited: 'Cette adresse est déjà invitée.',
    invitedDone: 'Invitation envoyée',
    resent: 'Invitation renvoyée',
    removed: '{name} ne tient plus la liste de cadeaux',
    left: 'Tu ne tiens plus cette liste de cadeaux',
    lastManager: 'Il faut que quelqu’un gère la liste de cadeaux.',
    notManager: 'Seuls ceux qui gèrent la liste de cadeaux peuvent faire ça.',
  },
  // The email to someone a list is shared with by their address (ticket
  // 117, V3ListePartageEmail).
  // « Inviter quelqu'un » to see a list (ticket 117, V3ListeInviter):
  // into its event, by it.
  sharedEmail: {
    subject: '{by} a partagé sa liste de cadeaux « {title} » avec toi',
    hello: 'Bonjour,',
    intro:
      '{by} a partagé avec toi sa liste de cadeaux « {title} ». Coche ce que tu offres, et personne n’aura la même idée de cadeau.',
    action: 'Voir la liste de cadeaux :',
  },
  inviteEmail: {
    subject: '{by} t’invite à tenir la liste de cadeaux « {title} »',
    hello: 'Bonjour,',
    intro: {
      write:
        '{by} t’invite à tenir à ses côtés la liste de cadeaux « {title} » : écrire les idées de cadeaux de tout le monde, et voir qui offre quoi.',
      manage:
        '{by} t’invite à tenir à ses côtés la liste de cadeaux « {title} » : écrire les idées de cadeaux de tout le monde, voir qui offre quoi, et la gérer (partager le lien, inviter quelqu’un, la supprimer).',
    },
    action: 'Voir l’invitation :',
    until: 'Elle vaut 7 jours, jusqu’au {date}. Tu peux aussi la refuser.',
  },
  invitation: {
    pageTitle: 'Invitation',
    title: '{by} t’invite',
    titleNamed: '{name}, {by} t’invite',
    list: 'Tenir la liste de cadeaux « {title} » avec {by}',
    writes: 'Tu ajoutes et corriges les idées de cadeaux de tout le monde.',
    sees: 'Tu vois qui offre quoi.',
    notManaging:
      'Partager la liste de cadeaux, inviter quelqu’un, la supprimer : ça reste à {by}.',
    managing:
      'Tu peux partager la liste de cadeaux, inviter quelqu’un et la supprimer, comme {by}.',
    firstName: 'Ton prénom',
    firstNameHelp:
      'Vu par ceux avec qui tu tiens une liste de cadeaux ou fais un Secret Santa.',
    address:
      'Ton compte sera créé à l’adresse {email}, celle où tu as reçu l’invitation. Rien d’autre à remplir.',
    acceptCreate: 'Accepter, et créer mon compte',
    accept: 'Accepter l’invitation',
    decline: 'Non merci',
    notYou:
      'Tu n’es pas {name} ? Ce lien est le sien : ne l’ouvre pas à sa place.',
    about:
      'Under the Tree est une application gratuite et sans publicité, pour tenir des listes de cadeaux et faire des tirages au sort entre proches.',
    aboutRest:
      ', c’est une application gratuite et sans publicité pour tenir des listes de cadeaux et faire des tirages au sort entre proches.',
    expired:
      'Cette invitation n’est plus valable. Demande à {by} de te la renvoyer.',
    declined: 'Tu as refusé cette invitation.',
    declinedHelp:
      '{by} le verra, sans savoir pourquoi. Si tu changes d’avis, demande-lui de t’inviter de nouveau.',
    accepted: 'Tu as déjà accepté cette invitation.',
    acceptedHelp: 'Connecte-toi pour ouvrir la liste de cadeaux « {title} ».',
    login: 'Se connecter',
    unknown: 'Ce lien d’invitation ne marche plus.',
    unknownHelp: 'L’invitation a pu être annulée, ou remplacée par une autre.',
  },
  family: {
    title: 'Mes proches',
    intro:
      'Les personnes pour qui tu tiens des listes de cadeaux. Toi seul les vois ici.',
    onLists: {
      one: 'sur {count} liste de cadeaux',
      other: 'sur {count} listes de cadeaux',
    },
    onNone: 'sur aucune liste de cadeaux',
    add: 'Ajouter quelqu’un',
    help: 'Touche une personne pour changer sa fiche, ou la supprimer.',
    remove: {
      title: 'Supprimer {name} ?',
      noMore: '{name} ne sera plus proposé dans « Ajouter quelqu’un ».',
      erased: 'Sa fiche et ses goûts sont effacés.',
      lists: {
        one: '{name} est sur {count} liste de cadeaux, {titles}.',
        other: '{name} est sur {count} listes de cadeaux : {titles}.',
      },
      listTitle: '« {title} »',
      ideas: {
        one: 'Son idée de cadeau en sort.',
        other: 'Ses {count} idées de cadeaux en sortent.',
      },
      planned: {
        one: '{count} cadeau déjà prévu est perdu.',
        other: '{count} cadeaux déjà prévus sont perdus.',
      },
      final: 'C’est définitif.',
      rather:
        'Pour l’enlever d’une seule liste de cadeaux en le gardant dans tes proches, choisis plutôt « Retirer de cette liste de cadeaux ».',
      confirm: 'Supprimer {name}',
    },
  },
  person: {
    account: {
      title: 'Son compte',
      linked: 'Relié à son compte',
      waiting: 'Pas encore de compte à cette adresse',
      unlink: 'Ne plus relier',
    },
    field: {
      birth: 'Sa date de naissance',
      birthMine: 'Ma date de naissance',
      clearDate: 'Effacer la date',
      shoe: 'Sa ou ses pointures',
      shoeMine: 'Ma ou mes pointures',
      child: 'Enfant',
      adult: 'Ado et adulte',
      clearAll: 'Tout effacer',
      clothing: 'Sa taille de vêtements',
      clothingMine: 'Ma taille de vêtements',
      clothingPlaceholder: '6 ans, M, 38, plutôt grand…',
      email: 'Son adresse email',
      emailField: 'Adresse email',
      emailPlaceholder: 'prenom@exemple.fr',
      emailHelp:
        'Facultatif. Avec un compte à cette adresse, {name} pourra écrire ses propres idées de cadeaux sur tes listes de cadeaux.',
      emailLinked:
        'Sur tes listes de cadeaux, {name} peut écrire ses propres idées de cadeaux, sans voir qui offre quoi.',
      or: 'ou',
      counter: '{count} / {max}',
    },
    noValue: 'Aucune',
    context: 'Mes proches',
    delete: 'Supprimer de mes proches',
    practical: 'Infos pratiques',
    birth: 'Date de naissance',
    birthValue: '{date} · {age}',
    clothing: 'Taille de vêtements',
    shoe: 'Pointure',
    name: 'Prénom',
    icon: 'L’icône de {name}',
    tastes: 'Ses goûts',
    prefers: 'Côté cadeaux, {name} préfère…',
    noAnswer: 'Pas encore de réponse.',
    answer: 'Répondre aux questions pour {name}',
    texts: {
      lately: 'En ce moment',
      wouldHelp: 'Ce qui lui servirait',
      avoid: 'À éviter',
    },
    none: 'Rien',
  },
  tour: {
    of: '{at} sur {count}',
    skip: 'Passer',
    next: 'Suivant',
    secret: {
      me: {
        title: 'Ta partie',
        body: 'C’est toi dans la liste de cadeaux. Ce que tu écris ici, les autres le verront une fois la liste de cadeaux publiée.',
      },
      line: {
        title: 'Une idée de cadeau par ligne',
        body: 'Ajoute un lien si tu as trouvé l’objet.',
      },
      share: {
        title: 'Qui la voit',
        body: 'Pour l’instant, personne. « Publier » l’ouvre aux membres de l’occasion, ou à quiconque a le lien.',
      },
      name: {
        title: 'Le nom et la date',
        body: 'Touche un texte pour le changer.',
      },
      resume: {
        title: 'Tes idées de cadeaux d’avant',
        body: 'Reprends celles qui n’ont pas été offertes.',
      },
      add: {
        title: 'Une liste de cadeaux pour plusieurs',
        body: 'Ajoute tes enfants ou un proche : chacun a sa partie.',
      },
    },
    create: {
      name: {
        title: 'Le nom et la date',
        body: 'Ils viennent de l’occasion. Touche un texte pour le changer.',
      },
      add: {
        title: 'Pour qui ?',
        body: 'Une partie par personne : toi, tes enfants, un proche.',
      },
      share: {
        title: 'Personne ne la voit encore',
        body: '« Publier » choisit qui, quand tu veux.',
      },
    },
    firstLine: {
      title: 'Une idée de cadeau par ligne',
      body: 'Ajoute un lien si tu as trouvé l’objet.',
    },
  },
  line: {
    handle: 'Déplacer, ou ouvrir les options de cette ligne',
    menu: 'Options de la ligne',
    wish: 'Envie',
    star: { one: '{count} étoile', other: '{count} étoiles' },
    stars: 'Envie : {count} sur 3',
    toTitle: 'En faire un titre',
    toIdea: 'En refaire une idée de cadeau',
    up: 'Monter',
    down: 'Descendre',
    moveTo: 'Déplacer vers…',
    moveTitle: 'Déplacer vers',
    remove: 'Supprimer la ligne',
  },
  visitor: {
    ideaForMe: 'Une idée pour toi…',
    anotherForMe: 'Une autre idée pour toi…',
    holder: 'La liste de cadeaux de {name}',
    holderOn: '{date} · la liste de cadeaux de {name}',
    heldBy: {
      one: 'Tenue par {a}',
      two: 'Tenue par {a} et {b}',
      three: 'Tenue par {a}, {b} et {c}',
      more: {
        one: 'Tenue par {a}, {b} et {count} autre',
        other: 'Tenue par {a}, {b} et {count} autres',
      },
    },
    youHold: 'Tu tiens cette liste de cadeaux : tu vois qui offre quoi.',
    // Ticket 215: the part of the one I drew, opened by the right of the draw.
    // Ticket 177 (V3ListeSuivre): the bell of the title and its panel.
    follow: {
      bell: 'Suivre cette liste de cadeaux',
      bellOn: 'Ce que tu suis sur cette liste de cadeaux',
      title: 'Me prévenir des nouvelles idées de cadeaux',
      wholeList: 'Toute la liste de cadeaux',
      on: 'On te préviendra des nouvelles idées de cadeaux.',
      off: 'Tu ne suis plus cette liste de cadeaux.',
    },
    openDoc: 'Modifier ma liste de cadeaux',
    giving: 'Tu l’offres',
    taken: 'C’est pris',
    takenNow: 'Quelqu’un vient de le cocher : c’est déjà pris.',
    groupMany: { one: '{count} personne', other: '{count} personnes' },
    and: 'et',
    join: 'Se joindre',
    joined: 'Tu participes',
    surprise: 'Un cadeau surprise, hors liste de cadeaux',
    myOffList: 'Tu offres hors liste de cadeaux : {text}',
    offListAction: 'J’offre autre chose à {name}',
    tick: 'Je l’offre : {idea}',
    untick: 'Je ne l’offre plus : {idea}',
    gone: 'Ce lien ne marche plus. Demande le nouveau à celui qui tient la liste de cadeaux.',
  },
  claim: {
    noted: '{idea}, c’est noté',
    together: '{idea}, à plusieurs',
    forGiving: 'Pour {name} · tu l’offres',
    forGivingAnonymous: 'Pour {name} · tu l’offres en anonyme',
    forProposing: 'Pour {name} · tu proposes de partager',
    forLeading: 'Pour {name} · c’est toi qui l’as proposé',
    forJoining: 'Pour {name}',
    forMany: {
      one: 'Pour {name} · {count} personne participe',
      other: 'Pour {name} · {count} personnes participent',
    },
    alone: 'Je l’offre seul',
    aloneHelp:
      '{name} sait que c’est toi. Les autres voient seulement que c’est pris.',
    aloneHelpHolder: 'Les autres voient seulement que c’est pris.',
    anonymous: 'Je l’offre seul, en anonyme',
    anonymousHelp: 'Personne ne sait que c’est toi, pas même {name}.',
    anonymousMode:
      'Mode anonyme activé. Pour un autre choix, désactive-le en haut de la liste de cadeaux.',
    anonymousModeJoin:
      'Mode anonyme activé : te joindre montrerait ton prénom. Désactive-le en haut de la liste de cadeaux pour participer.',
    group: 'On l’offre à plusieurs',
    groupHelp: 'D’autres pourront se joindre à toi, et verront ton prénom.',
    howLabel: 'Comment tu l’offres',
    visible: 'Ton prénom sera visible',
    visibleHelp:
      'de ceux qui ouvrent la liste de cadeaux, pour qu’ils puissent se joindre à toi. Vous vous arrangez entre vous pour l’argent.',
    noteLabel: 'Un mot pour eux',
    optional: '(facultatif)',
    notePlaceholder: 'Je l’achète, on partage ?',
    done: 'Terminé',
    propose: 'Proposer de partager',
    giveUp: 'Finalement, je ne l’offre plus',
    passesTo: '{names} restent : le cadeau passe à {next}.',
    passesToOne: '{names} reste : le cadeau passe à {next}.',
    full: 'On est au complet',
    fullHelp: 'La ligne sera barrée et plus personne ne pourra se joindre.',
    staysYours:
      'Si personne ne se joint à toi, le cadeau reste à toi : il compte comme un cadeau prévu.',
    me: 'Toi',
    opened: 'A ouvert',
    joinVisible: 'En te joignant,',
    joinVisibleBold: 'ton prénom sera visible',
    joinVisibleEnd:
      'de ceux qui ouvrent la liste de cadeaux. L’application ne gère pas l’argent : vous vous arrangez entre vous.',
    participate: 'Je participe',
    notThisTime: 'Pas cette fois',
  },
  // « Cocher pour quelqu'un » (21 November 2026): the sheet « Qui l'offre ? ».
  who: {
    title: 'Qui l’offre ?',
    forName: '{idea} · pour {name}',
    trace: {
      ticked: 'Coché par {name}, {when}',
      tickedMe: 'Coché par toi, {when}',
      noted: 'Noté par {name}, {when}',
      notedMe: 'Noté par toi, {when}',
      proposed: 'Proposé par {name}, {when}',
      proposedMe: 'Proposé par toi, {when}',
    },
    today: 'aujourd’hui',
    on: 'le {date}',
    howMany: 'Combien l’offrent',
    one: 'Une personne',
    several: 'Plusieurs',
    people: 'Qui l’offre',
    me: 'Moi',
    holdsWithYou: 'Tient la liste de cadeaux avec toi',
    noEmail: 'Pas d’adresse email',
    someoneElse: 'Quelqu’un d’autre…',
    open: 'D’autres peuvent encore se joindre',
    closed: 'Plus personne ne peut se joindre',
    save: 'Enregistrer',
    change: '{idea} : changer qui l’offre',
    other: {
      title: 'Quelqu’un d’autre',
      name: 'Son prénom',
      email: 'Son adresse email',
      emailPlaceholder: 'prenom@exemple.fr',
      emailHelp:
        'Avec son adresse, cette personne retrouvera ce cadeau en se connectant. Aucun email ne lui est envoyé.',
      add: 'Ajouter',
    },
  },
  chips: {
    closed: 'Au complet',
    givingAnonymous: 'Tu l’offres en anonyme',
    joinWith: 'Se joindre à {names} pour {idea}',
    joinIdea: 'Se joindre pour {idea}',
    mineLabel: '{idea}, tu l’offres : modifier ou ne plus l’offrir',
    mineAnonymousLabel:
      '{idea}, tu l’offres en anonyme : modifier ou ne plus l’offrir',
    mineGroupLabel: '{idea}, tu participes : modifier ou ne plus participer',
  },
  mode: {
    title: 'Mode anonyme',
    fixed: 'Mode anonyme · toujours actif',
    why: 'Pourquoi ?',
    off: 'Désactivé : quand tu coches un cadeau, ceux qui tiennent la liste de cadeaux voient ton prénom. Les autres voient seulement que c’est pris.',
    on: 'Activé : quand tu coches un cadeau, personne ne voit ton prénom, pas même ceux qui tiennent la liste de cadeaux. Ils voient « Anonyme ».',
    noticeTitle: 'On a activé le mode anonyme pour toi',
    noticeBody:
      'Tu offres un cadeau dans un Secret Santa à quelqu’un de cette liste de cadeaux : tes coches ne diront pas ton prénom. Tu peux le désactiver là-haut, par exemple pour offrir aussi un cadeau sous ton prénom.',
    understood: 'Compris',
  },
  login: {
    title: 'Ton adresse email, pour cocher',
    // A bell touched without an account (ticket 122).
    titleFollow: 'Ton adresse email, pour suivre',
    introFollow:
      'Elle sert à te prévenir des nouvelles idées de cadeaux, comme tu le choisis. Pas de mot de passe : tu reçois un lien.',
    intro:
      'Elle sert à retrouver ce que tu as coché et à le décocher. Pas de mot de passe : tu reçois un lien.',
    email: 'Adresse email',
    emailPlaceholder: 'toi@exemple.fr',
    firstName: 'Ton prénom',
    firstNamePlaceholder: 'Celui que {name} verra',
    send: 'Recevoir mon lien',
    waiting: '« {idea} » t’attend : tu le coches en revenant.',
    sent: 'C’est parti : ouvre le lien reçu à {email}, depuis ce téléphone.',
  },
  offList: {
    inlineHint:
      '{name} lira ces mots. Les autres verront seulement « Un cadeau surprise, hors liste de cadeaux ».',
  },
  // The note after the first tick (Correction 30).
  guide: {
    title: 'C’est noté',
    body: 'Touche « Tu l’offres » pour proposer de l’offrir à plusieurs, ou passer en anonyme.',
    bodyAnonymous: 'Touche « Tu l’offres en anonyme » pour changer d’avis.',
  },
  // The tastes on the thread of a person, and the list opened from a draw
  // (ticket 218).
  thread: {
    theirs: 'Ses goûts',
    mine: 'Mes goûts',
    mineSurprise: {
      first: 'J’aime la surprise',
      second: 'Je préfère savoir ce qu’on m’offre',
    },
    ideasTheirs: 'Ses idées de cadeaux',
    ideasMine: 'Mes idées de cadeaux',
    ideas: 'Idées de cadeaux',
    remind: 'Coche ce que tu offres. Personne ne saura que c’est toi.',
    remindOwn:
      '{name} verra qu’une idée est prise, pas par qui. Pour lui garder la surprise, tu peux ne rien cocher.',
    noIdea: 'Pas encore d’idée de cadeau précise.',
    noTastes: 'Pas encore écrits.',
    askTitle: 'Lui demander des idées',
    askText: 'Sans dire que c’est toi',
    seeAll: 'Voir toute la liste {title}',
    seeAllText: 'Les idées de {name} viennent de cette liste.',
    addTastes: 'Ajouter des goûts',
    addTastesText: 'Pour aider à choisir',
    editTastes: 'Modifier ses goûts',
    editMine: 'Modifier mes goûts',
    mineTitle: 'Ce qui me ferait plaisir',
    mineSub: 'Qui te tire le verra. Personne d’autre.',
    sayTitle: 'Dire ce que j’aime',
    sayText: 'Trois questions, une minute',
    ideaPlaceholder: 'Une idée de cadeau…',
    ideaHelp: 'Un lien, une taille, une couleur : tout aide',
  },
};
