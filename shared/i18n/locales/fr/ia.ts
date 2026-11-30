// Ticket 183 (docs/spec/v3/ia-la-doc.md, maquettes BrancherIA et
// BrancherIAOutils): the public pages `/ia` and `/ia/outils`. The word on
// screen is « IA », feminine, never a brand. The technical names of the
// tools do not translate; the sentences and the examples do.
export default {
  title: 'Brancher ton IA',
  description:
    'Branche l’IA que tu utilises déjà à Under the Tree : elle tient tes listes de cadeaux et prépare le Secret Santa, sans jamais savoir qui offre à qui.',
  intro:
    'Ton IA peut lire tes listes, y ajouter des idées, dire ce que tu offres et préparer un Secret Santa. Elle passe par ton compte, avec ta permission.',
  address: 'L’adresse à lui donner',
  copy: 'Copier l’adresse',
  copied: 'Adresse copiée',
  protocol: 'Protocole',
  protocolValue: 'MCP, HTTP',
  connection: 'Connexion',
  connectionValue: 'OAuth : tu dis oui ici',
  can: 'Ce qu’elle peut faire',
  canHint: 'Tu choisis en la branchant. Jamais plus que toi.',
  never: {
    title: 'Ce qu’elle ne pourra jamais faire',
    draw: 'Savoir à qui tu offres',
    drawText: 'Pas même pour ton propre tirage.',
    email: 'Voir une adresse email',
    emailText: 'Sauf la tienne.',
    send: 'Envoyer, inviter, tirer au sort',
    sendText:
      'Ni email, ni invitation, ni tirage, ni changement de qui voit une liste.',
    delete: 'Supprimer',
    deleteText: 'Ni liste, ni événement, ni compte.',
  },
  data: 'Tes données',
  dataText:
    'Ce qu’elle lit part chez l’éditeur de ton IA. Tout ce qu’elle change est noté, et tu la débranches d’un geste dans « Mon compte », « Mes IA ».',
  tools: 'Les 18 outils, en détail',
  question: 'Une question : {link}',
  more: 'Comment ça marche, en détail',
  outils: {
    title: 'Les outils de ton IA',
    description:
      'Les {count} outils que ton IA peut utiliser sur Under the Tree : ce que chacun fait, ce qu’il demande, et un exemple.',
    intro:
      'Under the Tree organise les cadeaux en famille : des listes partagées, où chacun coche ce qu’il offre sans que la personne le sache, et des Secret Santa.',
    intro2:
      'Ton IA y fait ce que tu ferais toi-même, à ton nom, avec les permissions que tu lui donnes. Elle ne sait jamais qui offre à qui.',
    words: 'Les mots',
    list: 'Liste',
    listText:
      'Une liste de cadeaux, avec ses personnes et, pour chacune, ses lignes.',
    line: 'Ligne',
    lineText:
      'Une idée (un texte, un lien, de 0 à 3 étoiles) ou un titre qui range.',
    claim: 'Cocher',
    claimText: 'Dire « j’offre ça ». La personne ne le voit pas.',
    asks: 'Demande : ',
    prepares:
      'Ton IA prépare, tu lances : les invitations et le tirage restent à toi, dans l’application.',
    limits: 'Les limites',
    limitText:
      'Texte d’une ligne : 200 caractères. Lien : http ou https, 2 000 caractères. « En ce moment » et « J’évite » : 300. Une taille : 40.',
    limitDay:
      'Par jour et par IA : 10 coches, 50 écritures, et 50 appels d’« Organiser » dont 2 événements et 2 Secret Santa.',
    limitClaim:
      'Pas de coche anonyme, ni pour quelqu’un d’autre, ni de cadeau à plusieurs.',
    limitNever:
      'Jamais : savoir à qui tu offres, voir une adresse email autre que la tienne, envoyer un email, inviter, partager, lancer un tirage, supprimer une liste, un événement ou un compte.',
    refusals: 'Les refus',
    notFound: 'Ce que l’outil cherche n’existe pas, ou tu ne peux pas le voir.',
    notAllowed: 'Ton IA n’a pas la permission.',
    refused:
      'L’application te le refuserait aussi (une idée déjà prise, le plafond d’une liste), avec une phrase qui dit pourquoi.',
    limit: 'Le plafond du jour est atteint.',
    paused: 'L’administrateur a suspendu les IA.',
  },
  tool: {
    whoami: {
      does: 'Ton prénom, ta langue, ses permissions.',
      example: '« Qu’est-ce que tu peux faire ? »',
    },
    list_my_lists: {
      does: 'Les listes que tu tiens.',
      example: '« Montre-moi mes listes. »',
    },
    list_lists_shared_with_me: {
      does: 'Les listes des autres, par tes événements.',
      example: '« Quelles listes je peux regarder pour Noël ? »',
    },
    get_list: {
      does: 'Une liste entière, et si chaque idée est libre ou prise.',
      example: '« Qu’est-ce qu’il reste à offrir à Léo ? »',
    },
    list_my_people: {
      does: 'Tes proches : âge, tailles, goûts.',
      example: '« Quelle pointure fait Zoé ? »',
    },
    list_my_events: {
      does: 'Tes événements et leurs Secret Santa.',
      example: '« Quel est le budget chez Mamie ? »',
    },
    list_my_claims: {
      does: 'Ce que tu as coché.',
      example: '« Qu’est-ce que j’offre cette année ? »',
    },
    add_line: {
      does: 'Ajoute une idée ou un titre.',
      example: '« Ajoute une draisienne pour Zoé, trois étoiles. »',
    },
    update_line: {
      does: 'Change le texte, le lien ou les étoiles.',
      example: '« Mets le lien de la boutique sur le circuit de billes. »',
    },
    remove_line: {
      does: 'Retire une ligne.',
      example: '« Enlève les feutres de ma liste. »',
    },
    update_profile: {
      does: 'Change « En ce moment », « J’évite », les tailles.',
      example: '« Note que Léo chausse du 31. »',
    },
    claim_idea: {
      does: 'Coche une idée libre à ton nom. 10 par jour.',
      example: '« Dis que j’offre la draisienne. »',
    },
    unclaim_idea: {
      does: 'Retire ta coche.',
      example: '« Finalement, je n’offre plus le livre. »',
    },
    create_event: {
      does: 'Crée un événement, dont tu es l’organisateur.',
      example: '« Crée le Noël 2027 chez Mamie, le 25 décembre. »',
    },
    create_secret_santa: {
      does: 'Crée son Secret Santa. Rien n’est envoyé.',
      example: '« Ajoute un Secret Santa, budget 30 €, avec le jeu. »',
    },
    update_secret_santa: {
      does: 'Change ses réglages, avant le tirage.',
      example: '« Passe le budget à 20 €. »',
    },
    add_participants: {
      does: 'Ajoute des membres, ou de nouvelles personnes.',
      example: '« Ajoute Léa, Hugo et Rose. »',
    },
    remove_participant: {
      does: 'Retire un participant, avant le tirage.',
      example: '« Enlève Hugo, il ne vient pas. »',
    },
  },
};
