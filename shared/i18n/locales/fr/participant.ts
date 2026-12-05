// The participant's side: personal page, journal.
export default {
  myList: {
    emptyTitle: 'Ce qui me ferait plaisir',
    emptyText: 'Qui te tire le verra. Personne d’autre.',
    tastesTitle: 'Dire ce que j’aime',
    tastesText: 'Trois questions, une minute',
    ideaPlaceholder: 'Une idée de cadeau…',
    ideaHint: 'Un lien, une taille, une couleur : tout aide',
    ideaLabel: 'Une idée de cadeau',
    add: 'Ajouter',
    accountNote:
      'Un compte sera créé avec ton adresse {email}, pour retrouver ta liste de cadeaux.',
    title: 'Ton adresse email, pour écrire ta liste de cadeaux',
    label: 'Ton adresse email',
    placeholder: 'prenom@exemple.fr',
    submit: 'Valider',
    confirm: 'Tu reçois un lien pour la confirmer.',
    sent: 'Lien envoyé à {email} : ouvre-le pour écrire ta liste de cadeaux. Pense à regarder dans les indésirables.',
  },
  revealed: {
    bannerTitle: 'Le tirage n’est plus secret.',
    bannerBy:
      '{name} l’a dévoilé le {date} : tout le monde peut voir qui offre à qui.',
    bannerOrganizer: {
      one: 'Ton organisateur l’a dévoilé le {date} : tout le monde peut voir qui offre à qui.',
      other:
        'L’un de tes organisateurs l’a dévoilé le {date} : tout le monde peut voir qui offre à qui.',
    },
    bannerMe:
      'Tu l’as dévoilé le {date} : tout le monde peut voir qui offre à qui.',
    journal: 'Voir au journal',
    santaTitle: 'Qui m’offre mon cadeau ?',
    santaTitlePast: 'Qui m’a offert mon cadeau ?',
    santaShow: 'Appuie pour le voir, ou garde la surprise',
    santaShowPast: 'Appuie pour le voir',
    santaHide: 'Appuie pour le cacher',
    santaIs: { before: 'C’est', after: 'qui t’offre ton cadeau.' },
    santaIsPast: { before: 'C’est', after: 'qui t’a offert ton cadeau.' },
    all: 'Voir tout le tirage',
    allHint: 'Qui offre à qui, pour tous les participants',
    allHintPast: 'Qui a offert à qui, pour tous les participants',
    pageTitle: 'Tout le tirage',
    pageBody:
      'Le tirage a été dévoilé le {date}. Tous les participants voient cette liste de cadeaux.',
    listTitle: {
      one: 'Le tirage · {count} participant',
      other: 'Le tirage · {count} participants',
    },
    you: 'toi',
    givesTo: 'offre à {name}',
  },
  home: {
    header: {
      eyebrow: 'Secret Santa',
      noteLabel: 'Le mot de l’organisateur :',
      noteQuote: '« {note} »',
      inDays: { one: 'dans {count} jour', other: 'dans {count} jours' },
      date: '{label} · {day}',
      today: 'aujourd’hui',
      past: '{label} · c’était le {day}',
    },
    steps: {
      label: 'Étapes du Secret Santa',
      invitation: 'Invitation',
      drawSoon: 'Tirage · bientôt',
      answer: 'Tirage hors appli',
      drawRevealed: 'Tirage dévoilé',
      drawDone: 'Tirage fait',
      party: 'Jour J',
    },
    groups: { give: 'À qui j’offre', me: 'Pour moi' },
    before: {
      title: 'Le tirage n’est pas encore fait',
      signName: '{name} te fera signe',
      signTwo: '{a} et {b} te feront signe',
      signMore: '{a} et {count} autres te feront signe',
      sign: {
        one: 'Ton organisateur te fera signe',
        other: 'Tes organisateurs te feront signe',
      },
    },
    envelope: {
      open: 'Ouvrir mon enveloppe',
      hint: 'Touche pour ouvrir. Personne d’autre ne la voit.',
    },
    card: {
      budget: 'Budget : {budget}',
      wish: {
        title: 'Ce qui lui ferait plaisir',
        text: 'Ses goûts et ses idées de cadeaux',
      },
      putBack: 'Remettre dans l’enveloppe',
    },
    gift: {
      title: 'Ce qui me ferait plaisir',
      none: 'Rien d’écrit pour l’instant',
      draft: 'Brouillon : personne ne le voit encore',
      mine: 'Mes goûts et mes idées de cadeaux',
      seenBy: {
        members: '{party} le voit',
        link: 'Quiconque a le lien le voit',
      },
    },
    palmares: { title: 'Le palmarès', text: 'Qui a deviné juste ?' },
    tiles: {
      game: {
        skipped: 'Tu passes ton tour',
        count: {
          one: '{count} sur {total} a joué',
          other: '{count} sur {total} ont joué',
        },
        play: 'Fais ton pronostic',
        played: 'Pronostic fait',
        waiting: 'Réponse le jour J',
        palmares: 'Le palmarès t’attend',
        answers: 'Voir les réponses',
      },
    },
    journal: {
      title: 'Le journal',
      text: 'Tout ce qui s’est passé',
      alerts: {
        one: '{count} alerte depuis ta dernière visite',
        other: '{count} alertes depuis ta dernière visite',
      },
    },
  },
  reveal: {
    youGiveTo: 'Tu offres un cadeau à',
    seeLink: 'Voir le lien',
  },
  wishes: {
    openLink: 'Ouvrir le lien de « {label} »',
  },
  journal: {
    title: 'Journal de l’événement',
    intro:
      'Tous les membres voient ce journal. Il ne dit jamais qui offre à qui.',
    allEditions: 'Tous les Secret Santa',
    edition: 'Secret Santa',
    empty: 'Calme plat. C’est bon signe.',
  },
  // The page of my Secret Santa without an account (ticket 223).
  welcome: {
    hi: 'Salut {name} !',
    notMe: {
      link: 'Pas toi ?',
      title: 'Ce lien est celui de {name}',
      body: 'Chacun reçoit le sien par email, pour que personne ne voie le tirage d’un autre. N’ouvre pas l’enveloppe, et demande ton lien à {who}.',
      warn: 'Prévenir {who}',
      itsMe: 'C’est bien moi',
      done: 'C’est fait : {who} a reçu le message.',
    },
    invite: '{who} t’invite à jouer au Secret Santa {group}, le {day}',
    inviteNoDay: '{who} t’invite à jouer au Secret Santa {group}.',
    whoStart: 'Ton organisateur',
    whoMid: 'ton organisateur',
    before: 'Le tirage n’est pas encore fait : {sign}.',
    closed:
      'Le tirage est fait : ouvre l’enveloppe pour découvrir à qui tu offres un cadeau.',
    elsewhere:
      '{who} a indiqué que le tirage s’est fait hors de l’appli, avec des petits papiers par exemple. Indique qui tu as tiré, pour que {whoMid} puisse gérer le Secret Santa depuis l’appli.',
    waiting: {
      one: 'Merci d’avoir répondu ! On attend encore la réponse de {count} personne.',
      other:
        'Merci d’avoir répondu ! On attend encore la réponse de {count} personnes.',
    },
  },
  unlock: {
    title: 'Débloque encore plus avec un compte',
    app: 'Retrouver tes Secret Santa dans l’appli, sans chercher le lien au fin fond de ta boîte mail',
    news: 'Être prévenu quand il y a du nouveau',
    list: 'Garder ta liste de cadeaux d’une année sur l’autre',
    create:
      'Créer tes Secret Santa et tes listes de cadeaux, pour toutes les occasions',
  },
  invalid: { title: 'Oups, ce lien ne marche plus' },
  account: {
    title: 'Garde tes Secret Santa au même endroit',
    bodyClaim:
      'Ajoute ce Secret Santa à ton compte pour le retrouver depuis ton accueil.',
    claim: 'Ajouter à mon compte',
    added: 'Secret Santa ajouté à ton compte',
  },
  // A draw made elsewhere (README 22.12): saying who they give to.
  answer: {
    card: {
      title: 'À qui offres-tu un cadeau ?',
      action: 'Dire à qui j’offre',
      secret: 'Personne d’autre ne le saura, pas même {name}.',
      secretOrganizers: {
        one: 'Personne d’autre ne le saura, pas même ton organisateur.',
        other: 'Personne d’autre ne le saura, pas même tes organisateurs.',
      },
      noted: 'C’est noté : tu offres un cadeau à',
      fix: 'Corriger ma réponse',
    },
    choose: {
      title: 'À qui offres-tu un cadeau ?',
      description:
        'La personne que tu as tirée, sur papier ou dans l’autre application.',
      search: 'Chercher un prénom',
      results: {
        one: '{shown} prénom sur {total}',
        other: '{shown} prénoms sur {total}',
      },
    },
    confirm: {
      title: 'Tu offres un cadeau à {name} ?',
      description:
        'Vérifie bien : c’est la personne que tu as tirée, sur papier ou dans l’autre application.',
      note: {
        one: 'Tu pourras corriger ta réponse tant que l’organisateur n’a pas validé le tirage. Personne d’autre ne la voit.',
        other:
          'Tu pourras corriger ta réponse tant que les organisateurs n’ont pas validé le tirage. Personne d’autre ne la voit.',
      },
      yes: 'Oui, c’est {name}',
      other: 'Choisir quelqu’un d’autre',
    },
    saved: 'C’est noté',
  },
  // The game (README 22.17, lot 19).
  game: {
    titleSanta: 'Qui m’offre ?',
    titleAll: 'Qui offre à qui ?',
    introSanta: 'Un seul pronostic, que tu peux changer jusqu’au {end}.',
    introAll:
      'Qui offre à qui ? Autant de pronostics que tu veux, jusqu’au {end}.',
    closedSince: 'Les pronostics sont fermés depuis le {end}.',
    whoGivesMeCaps: 'Qui t’offre ton cadeau ?',
    whoGivesMe: 'Qui t’offre ton cadeau ?',
    whoGivesMeShort: 'Qui t’offre ?',
    whoGivesTo: 'Qui offre à {name} ?',
    myGuess: 'Mon pronostic',
    surprise: 'Une surprise attend tout le monde le jour J.',
    surpriseMore: 'Plus vous êtes nombreux à jouer, plus elle sera belle.',
    challenge: {
      one: 'L’an dernier, {count} personne sur {total} avait deviné son Père Noël. À battre.',
      other:
        'L’an dernier, {count} personnes sur {total} avaient deviné leur Père Noël. À battre.',
    },
    challengeNeutral: {
      one: 'L’an dernier, {count} personne sur {total} avait deviné qui lui offrait. À battre.',
      other:
        'L’an dernier, {count} personnes sur {total} avaient deviné qui leur offrait. À battre.',
    },
    challengeNone:
      'L’an dernier, personne n’avait deviné son Père Noël. À battre.',
    challengeNoneNeutral:
      'L’an dernier, personne n’avait deviné qui lui offrait. À battre.',
    skip: 'Je passe mon tour',
    skippedTitle: 'Tu passes ton tour',
    skippedBody:
      'On ne te rappellera pas le jeu. Tu verras quand même la surprise le jour J.',
    unskip: 'Finalement, je joue',
    unskipUntil: 'Possible jusqu’au {end}.',
    skipConfirm: 'Passer ton tour ?',
    skipConfirmBody:
      'On ne te rappellera plus le jeu. Tu pourras revenir jusqu’au {end}.',
    skipCancel: 'Finalement non',
    progress: {
      one: '{count} pronostic sur {total}.',
      other: '{count} pronostics sur {total}.',
    },
    progressLeft: {
      one: 'Encore un et tu auras fait le tour : la surprise du jour J n’en sera que plus belle.',
      other:
        'Encore {n} et tu auras fait le tour : la surprise du jour J n’en sera que plus belle.',
    },
    progressDone:
      'Tu as fait le tour : la surprise du jour J n’en sera que plus belle.',
    makeGuess: 'Faire mon pronostic',
    changeMind: 'Changer d’avis',
    secret: 'Personne ne voit ton pronostic avant le jour J.',
    mySanta: 'Mon Père Noël',
    mySantaNeutral: 'Celui qui m’offre',
    others: 'Les autres',
    mine: 'Mes pronostics',
    choose: '+ Choisir',
    changeFor: 'Changer le pronostic pour {name}',
    me: 'Moi',
    you: 'toi',
    noGuess: 'Pas de pronostic',
    count: {
      one: '{count} pronostic. Personne ne le voit avant le jour J.',
      other: '{count} pronostics. Personne ne les voit avant le jour J.',
    },
    canChange: 'Tu pourras changer d’avis.',
    oneGift: 'Une personne n’offre qu’un cadeau.',
    movedFrom: 'Ton pronostic pour {name} : le choisir le déplace ici',
    movedFromMe: 'Ton pronostic pour toi : le choisir le déplace ici',
    clear: 'Effacer ce pronostic',
    atParty: 'Réponse le jour J',
    atPartyBody: {
      one: 'Les réponses arrivent quand ton organisateur dévoile le tirage. Avec une surprise.',
      other:
        'Les réponses arrivent quand tes organisateurs dévoilent le tirage. Avec une surprise.',
    },
    answersTitle: 'Les réponses',
    answersWaiting: 'Le tirage est dévoilé. Les réponses t’attendent.',
    answersSeen: 'Le tirage est dévoilé. Voici ce que valaient tes pronostics.',
    discover: 'Découvrir le palmarès',
    rewatch: 'Revoir le palmarès',
    palmaresHint: 'Ton Père Noël, le détective, les mieux cachés…',
    palmaresHintNeutral: 'Celui qui t’offre, le détective, les mieux cachés…',
    palmaresHintSmall: 'Ton Père Noël, enfin démasqué',
    palmaresHintSmallNeutral: 'Celui qui t’offre, enfin démasqué',
    mineScore: {
      one: 'Mes pronostics · {right} bon sur {count}',
      other: 'Mes pronostics · {right} bons sur {count}',
    },
    mySantaWas: 'Ton Père Noël : {name}',
    mySantaWasNeutral: 'Celui qui t’offre : {name}',
    theirSantaWas: 'Celui de {name} : {giver}',
    right: 'Bien vu',
    youSaid: 'Tu disais {name}',
    awards: {
      crowd: '{count} personnes à égalité',
      unmasked: {
        title: 'Démasqué',
        titleMany: 'Démasqués',
        body: 'A deviné son Père Noël.',
        bodyNeutral: 'A deviné qui lui offrait.',
        bodyMany: 'Ils avaient deviné leur Père Noël.',
        bodyManyNeutral: 'Ils avaient deviné qui leur offrait.',
        share: '{n} sur {m}',
        crowdOf: 'personnes sur {total}',
        shareBody: 'avaient deviné leur Père Noël.',
        shareBodyNeutral: 'avaient deviné qui leur offrait.',
        all: 'Les Pères Noël n’ont rien pu cacher.',
        allNeutral: 'Personne n’a rien pu cacher.',
        most: 'Belle année pour les détectives.',
      },
      detective: {
        title: 'Le détective',
        titleMany: 'Les détectives',
        body: '{right} bons pronostics sur {made}.',
        bodyAlone: {
          one: '{right} bons pronostics sur {made}, dont un que personne d’autre n’avait trouvé.',
          other:
            '{right} bons pronostics sur {made}, dont {n} que personne d’autre n’avait trouvés.',
        },
        bodyMany: '{right} bons pronostics sur {made} chacun.',
      },
      flawless: {
        title: 'Le sans-faute',
        titleMany: 'Les sans-faute',
        body: '{N} pronostics, {n} bons. Rien à redire.',
        bodyMany: '{N} pronostics chacun, tous bons. Rien à redire.',
      },
      transparent: {
        title: 'Le plus transparent',
        titleMany: 'Les plus transparents',
        body: '{N} personnes sur {m} l’ont démasqué. Pas facile, de garder un secret.',
        bodyMany:
          '{N} personnes sur {m} ont démasqué chacun d’eux. Pas facile, de garder un secret.',
      },
      hidden: {
        title: 'Le mieux caché',
        titleMany: 'Les mieux cachés',
        none: '{N} personnes l’ont cherché, aucune ne l’a trouvé. Du grand art.',
        one: '{N} personnes l’ont cherché, une seule l’a trouvé.',
        some: '{N} personnes l’ont cherché, {f} seulement l’ont trouvé.',
        manyNone:
          '{N} personnes ont cherché chacun d’eux, aucune ne les a trouvés. Du grand art.',
        manySome:
          '{N} personnes ont cherché chacun d’eux, peu les ont trouvés.',
      },
      rumour: {
        title: 'La rumeur',
        titleMany: 'La rumeur',
        claim: '{giver} offrait\nà {recipient} ?',
        body: '{N} d’entre vous en étaient sûrs. C’était faux.',
      },
      suspect: {
        title: 'Le suspect idéal',
        titleMany: 'Les suspects idéaux',
        never: 'Cité {count} fois comme Père Noël. À tort, à chaque fois.',
        neverNeutral: 'Cité {count} fois, à tort. À chaque fois.',
        body: 'Cité {count} fois à tort comme Père Noël.',
        bodyNeutral: 'Cité {count} fois, à tort.',
        bodyMany: 'Cités {count} fois à tort chacun comme Père Noël.',
        bodyManyNeutral: 'Cités {count} fois chacun, à tort.',
      },
      twins: {
        title: 'Les jumeaux',
        titleMany: 'Les jumeaux',
        noError:
          '{N} pronostics identiques sur {m}. Vous vous êtes concertés ?',
        oneError:
          '{N} pronostics identiques sur {m}, dont une erreur. Vous vous êtes concertés ?',
        errors:
          '{N} pronostics identiques sur {m}, dont {e} erreurs. Vous vous êtes concertés ?',
      },
      triplets: {
        title: 'Les triplés',
        titleMany: 'Les triplés',
        body: 'Les mêmes pronostics, à trois. Il y a eu des messes basses.',
      },
      lastMinute: {
        title: 'Sur le fil',
        titleMany: 'Sur le fil',
        last: 'A tranché dans la dernière minute des pronostics.',
        body: {
          one: 'A tranché une minute avant la fin des pronostics.',
          other: 'A tranché {n} minutes avant la fin des pronostics.',
        },
      },
      weathervane: {
        title: 'La girouette',
        titleMany: 'Les girouettes',
        body: 'A changé d’avis {n} fois avant de se décider.',
        bodyMany: 'Ont changé d’avis {n} fois chacun avant de se décider.',
      },
      group: {
        title: 'À vous tous',
        titleMany: 'À vous tous',
        score: '{right} sur {total}',
        scoreLabel: 'bons pronostics',
        better: 'Au hasard, vous en auriez eu {chance}. Pas mal du tout.',
        same: 'Au hasard, vous en auriez eu {chance}. Le hasard aurait fait aussi bien.',
        worse:
          'Au hasard, vous en auriez eu {chance}. Les Pères Noël étaient bien cachés.',
        worseNeutral:
          'Au hasard, vous en auriez eu {chance}. Tout le monde était bien caché.',
      },
      closeCall: {
        title: 'Si près du but',
        big: 'Presque !',
        body: 'Tu avais trouvé le Père Noël de {name}… puis tu as changé d’avis. L’instinct avait raison.',
        bodyNeutral:
          'Tu avais trouvé qui offrait à {name}… puis tu as changé d’avis. L’instinct avait raison.',
        bodyMe:
          'Tu avais trouvé ton Père Noël… puis tu as changé d’avis. L’instinct avait raison.',
        bodyMeNeutral:
          'Tu avais trouvé qui t’offrait… puis tu as changé d’avis. L’instinct avait raison.',
      },
    },
    story: {
      header: 'Le palmarès · {label}',
      progress: 'Écran {index} sur {count}',
      close: 'Fermer',
      openingEyebrow: 'Les réponses sont là',
      openingTitle: 'Qui offrait\nà qui ?',
      openingBody:
        '{players} joueurs, {guesses} pronostics. Voyons ce qu’ils valaient.',
      mySanta: 'Ton Père Noël',
      mySantaNeutral: 'Celui qui t’offre',
      youSaid: 'Tu avais dit\n{name}…',
      noGuess: 'Et ton Père Noël était…',
      noGuessNeutral: 'Et celui qui t’offre était…',
      soWell: 'Alors, bien vu ?',
      right: 'C’était\nbien {name} !',
      was: 'C’était {name}.',
      rightBody:
        'Démasqué. Tu fais partie des {count} sur {total} qui ont deviné.',
      rightSmall: {
        alone: 'Démasqué. Personne d’autre n’a joué, et tu as vu juste.',
        two: 'Démasqué. Vous étiez deux à jouer, et tu as vu juste.',
        three: 'Démasqué. Vous étiez trois à jouer, et tu as vu juste.',
      },
      wrongBody: 'Raté : tu avais dit {name}.',
      noGuessBody: 'Tu n’avais pas fait de pronostic. L’an prochain ?',
      noGuessBodyOnce: 'Tu n’avais pas fait de pronostic.',
      endEyebrow: 'C’est tout pour cette année',
      endEyebrowOnce: 'C’est tout',
      endTitle: 'Joyeux Noël,\n{name}',
      endTitleAlone: 'Joyeux Noël !',
      endTitleNeutral: 'Merci d’avoir joué,\n{name}',
      endTitleAloneNeutral: 'Merci à tous !',
      allResults: 'Voir tous les résultats',
      again: 'Revoir depuis le début',
      tapNext: 'Touche pour continuer',
    },
  },
};
