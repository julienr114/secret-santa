// Ticket 183 (docs/spec/v3/ia-la-doc.md, maquettes BrancherIA et
// BrancherIAOutils): the public pages `/ia` and `/ia/outils`. The word on
// screen is « IA », feminine, never a brand. The technical names of the
// tools do not translate; the sentences and the examples do.
export default {
  title: 'Brancher ton IA',
  description:
    'Branche l’IA que tu utilises déjà à Under the Tree : elle tient tes listes de cadeaux et prépare le Secret Santa, sans jamais savoir qui offre à qui.',
  intro:
    'Ton IA peut lire tes listes de cadeaux, y ajouter des idées de cadeaux, dire ce que tu offres et préparer un Secret Santa.',
  address: 'L’adresse du serveur',
  copy: 'Copier l’adresse',
  copied: 'Adresse copiée',
  connector: 'Ajoute-la comme connecteur dans ton IA.',
  needAccount: {
    title: 'Il te faut un compte.',
    text: 'Ton IA passe par lui, avec ta permission.',
    create: 'Créer un compte',
    login: 'Se connecter',
  },
  plugged: {
    title: 'IA branchées',
    line: '{perms} · branchée le {date}',
    none: 'Aucune IA branchée pour l’instant.',
    manage: 'Gérer dans « Mes IA »',
  },
  examples: {
    title: 'Exemples de demandes',
    lists: 'Listes de cadeaux',
    gifts: 'Cadeaux',
    santa: 'Secret Santa',
    l1: 'Ajoute un vélo 16 pouces à la liste de cadeaux de Léo.',
    l2: 'Quelle pointure fait Zoé ?',
    g1: 'Qu’est-ce qu’il reste à offrir à Mamie ?',
    g2: 'Dis que j’offre la draisienne.',
    s1: 'Organise le Secret Santa de Noël, budget 30 €.',
  },
  faq: {
    title: 'Questions fréquentes',
    q0: 'Avec quelles IA ?',
    a0: 'Claude, ChatGPT (en mode développeur), Le Chat de Mistral, et toute IA qui accepte un connecteur MCP.',
    q1: 'Je choisis ce qu’elle a le droit de faire ?',
    a1: 'Oui, en la branchant : lire, modifier, cocher pour toi, organiser.',
    q2: 'Elle peut cocher un cadeau pour moi ?',
    a2: 'Oui, si tu l’autorises. 10 par jour au plus.',
    q3: 'Elle peut organiser le Secret Santa ?',
    a3: 'Elle le prépare. Le tirage et les invitations restent à toi.',
    q4: 'Elle saura à qui j’offre ?',
    a4: 'Non, jamais. Même pour ton propre tirage.',
    q5: 'Elle peut écrire à ma famille ?',
    a5: 'Non. Aucun email, aucune invitation.',
    q6: 'Je peux la débrancher ?',
    a6: 'Oui, d’un geste, dans « Mes IA ».',
  },
  more: 'Comment ça marche, en détail',
  tech: 'Documentation technique',
  question: 'Une question : {link}',
  outils: {
    title: 'Le serveur MCP',
    eyebrow: 'Documentation technique',
    address: 'Adresse',
    protocol: 'Protocole',
    protocolValue: 'MCP, transport HTTP (Streamable HTTP)',
    connection: 'Connexion',
    connectionValue:
      'OAuth. Ton IA t’envoie sur Under the Tree, tu choisis les permissions, tu dis oui. Tu la débranches dans « Mon compte », « Mes IA ».',
    description:
      'Les {count} outils que ton IA peut utiliser sur Under the Tree : ce que chacun fait, ce qu’il demande, et un exemple.',
    intro:
      'Under the Tree organise les cadeaux en famille : des listes de cadeaux partagées, où chacun coche ce qu’il offre sans que la personne le sache, et des Secret Santa.',
    intro2:
      'Ton IA y fait ce que tu ferais toi-même, à ton nom, avec les permissions que tu lui donnes. Elle ne sait jamais qui offre à qui.',
    words: 'Les mots',
    list: 'Liste de cadeaux',
    listText:
      'Une liste de cadeaux a des personnes (pour qui elle est faite) et, pour chacune, des lignes. Elle est en brouillon, publiée pour les membres de ses occasions, ou ouverte à quiconque a le lien.',
    line: 'Ligne',
    lineText:
      'Une idée de cadeau (un texte, un lien, de 0 à 3 étoiles) ou un titre qui range.',
    claim: 'Cocher',
    claimText: 'Dire « j’offre ça ». La personne ne le voit pas.',
    occasion: 'Occasion',
    occasionText:
      'Un Noël, un anniversaire… (event dans les outils). Ses membres voient les listes de cadeaux publiées pour elle. Elle peut avoir des Secret Santa.',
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
      'Jamais : savoir à qui tu offres, voir une adresse email autre que la tienne, envoyer un email, inviter, publier une liste de cadeaux, lancer un tirage, supprimer une liste de cadeaux, un événement ou un compte.',
    refusals: 'Les refus',
    notFound: 'Ce que l’outil cherche n’existe pas, ou tu ne peux pas le voir.',
    notAllowed: 'Ton IA n’a pas la permission.',
    refused:
      'L’application te le refuserait aussi (une idée de cadeau déjà prise, le plafond d’une liste de cadeaux), avec une phrase qui dit pourquoi.',
    limit: 'Le plafond du jour est atteint.',
    paused: 'L’administrateur a suspendu les IA.',
  },
  tool: {
    whoami: {
      does: 'Ton prénom, ta langue, ses permissions.',
      example: '« Qu’est-ce que tu peux faire ? »',
    },
    list_my_lists: {
      does: 'Les listes de cadeaux que tu tiens, de cette année et d’avant, et qui voit chacune (brouillon, les membres, quiconque a le lien).',
      example: '« Montre-moi mes listes de cadeaux. »',
    },
    list_lists_shared_with_me: {
      does: 'Les listes de cadeaux des autres, par tes occasions.',
      example: '« Quelles listes de cadeaux je peux regarder pour Noël ? »',
    },
    get_list: {
      does: 'Une liste de cadeaux entière, et si chaque idée de cadeau est libre ou prise.',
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
      does: 'Ajoute une idée de cadeau ou un titre.',
      example: '« Ajoute une draisienne pour Zoé, trois étoiles. »',
    },
    update_line: {
      does: 'Change le texte, le lien ou les étoiles.',
      example: '« Mets le lien de la boutique sur le circuit de billes. »',
    },
    remove_line: {
      does: 'Retire une ligne.',
      example: '« Enlève les feutres de ma liste de cadeaux. »',
    },
    update_profile: {
      does: 'Change « En ce moment », « J’évite », les tailles.',
      example: '« Note que Léo chausse du 31. »',
    },
    claim_idea: {
      does: 'Coche une idée de cadeau libre à ton nom. 10 par jour.',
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
