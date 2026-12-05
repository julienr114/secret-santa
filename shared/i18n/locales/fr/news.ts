// « Quoi de neuf » (ticket 120, V3QuoiDeNeuf). Never who asks for ideas.
export default {
  count: { one: '{count} nouveauté', other: '{count} nouveautés' },
  clearAll: 'Tout effacer',
  clear: 'Effacer',
  clearLine: 'Effacer : {text}',
  cleared: {
    one: '{count} nouveauté effacée',
    other: '{count} nouveautés effacées',
  },
  empty: 'Rien de neuf pour l’instant.',
  today: 'Aujourd’hui, {time}',
  yesterday: 'Hier, {time}',
  close: 'Fermer',
  // « Me prévenir », in « Mon compte » (ticket 121, NotifReglage).
  settings: {
    title: 'Me prévenir',
    byEmail: 'Par email',
    summary: 'Un résumé le matin',
    summaryHint: 'Un seul email, avec ce que tu n’as pas encore vu.',
    instant: 'Tout de suite',
    instantHint: 'Un email à chaque nouveauté.',
    none: 'Aucun email',
    noneHint: 'Sauf pour te connecter.',
    noneDiffers:
      'Un organisateur peut encore t’écrire lui-même. Pour ne plus rien recevoir, même de lui : « Ne plus recevoir d’emails », en bas de chaque email.',
    blocked:
      'Tu as demandé à ne plus recevoir d’emails d’Under the Tree : aucun ne te parvient, sauf pour te connecter.',
    unblock: 'Recevoir à nouveau les emails',
    following: 'Ce que je suis',
    wholeList: 'Toute la liste de cadeaux',
    unfollow: 'Ne plus suivre',
    unfollowList: 'Ne plus suivre {title}',
    urgent: 'Ce qui presse',
    urgentText:
      'Ton enveloppe t’attend, une invitation, quelqu’un te demande des idées de cadeaux : ces emails-là partent tout de suite, même avec le résumé. Sur un téléphone où les notifications sont activées, ils arrivent là, et pas par email.',
  },
  kind: {
    santa_deleted: 'Le Secret Santa a été supprimé',
    list_deleted: 'La liste de cadeaux a été supprimée',
    party_deleted: 'L’événement a été supprimé',
    envelope: 'Le tirage est fait : ton enveloppe t’attend',
    hint_request: 'Quelqu’un te demande des idées de cadeaux',
    hint_requestDraft:
      'Quelqu’un te demande des idées de cadeaux. Ta liste de cadeaux est en brouillon : personne ne la voit. Publie-la pour qui te tire.',
    list_invite: '{name} t’invite à tenir sa liste de cadeaux',
    reminder:
      'Le jour J approche, et tout le monde n’a pas découvert son tirage',
    new_ideas: '{name} a ajouté des idées de cadeaux à sa liste de cadeaux',
    new_ideasCount: {
      one: '{count} idée de cadeau de plus sur la liste de cadeaux',
      other: '{count} idées de cadeaux de plus sur la liste de cadeaux',
    },
    receiver_ideas: 'De nouvelles idées de cadeaux t’attendent',
    ticked: {
      one: '{count} cadeau a été coché sur ta liste de cadeaux',
      other: '{count} cadeaux ont été cochés sur ta liste de cadeaux',
    },
    tickedOthers: {
      one: '{count} autre cadeau a été coché sur ta liste de cadeaux',
      other: '{count} autres cadeaux ont été cochés sur ta liste de cadeaux',
    },
    joined_gift: '{name} se joint à ton cadeau à plusieurs : {detail}',
    revealed: 'Le tirage est dévoilé : qui a offert à qui',
    palmares: 'Le palmarès du jeu est là',
    joined: '{name} s’inscrit par le lien',
    joinedIn: '{name} s’inscrit par le lien ({detail})',
    all_viewed: 'Tout le monde a découvert son tirage',
    wrong_link: 'Quelqu’un d’autre que {name} a ouvert son lien',
    santa_added: '{name} t’ajoute au Secret Santa',
    game_open: 'Le jeu : à toi de jouer',
    list_shared: '{name} a publié sa liste de cadeaux pour toi',
    followed_ideas: {
      one: '{count} nouvelle idée de cadeau pour {name}',
      other: '{count} nouvelles idées de cadeaux pour {name}',
    },
    followed_ideasOthers: {
      one: '{count} autre nouvelle idée de cadeau pour {name}',
      other: '{count} autres nouvelles idées de cadeaux pour {name}',
    },
    followed_ideasList: {
      one: '{count} nouvelle idée de cadeau sur la liste de cadeaux',
      other: '{count} nouvelles idées de cadeaux sur la liste de cadeaux',
    },
    followed_ideasListOthers: {
      one: '{count} autre nouvelle idée de cadeau sur la liste de cadeaux',
      other:
        '{count} autres nouvelles idées de cadeaux sur la liste de cadeaux',
    },
    followed_person: '{name} est sur la liste de cadeaux',
    link_stopped: 'Le lien public de « {name} » a été arrêté',
  },
};
