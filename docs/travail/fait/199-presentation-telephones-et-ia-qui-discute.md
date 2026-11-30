# 199 — La page de présentation : les téléphones pivotent en sortant et flottent, l'IA discute en boucle

- **Dépend de** : 196 (fait), 198 (le haut de page)
- **Migration** : non
- **Maquettes** : `Landing`, `LandingDesktop` (fixes : l'écart est noté)

## Objectif

Julien, le 30 novembre 2026, après avoir vu les premières animations au défilement : « très pas mal que ça pivote aussi quand ça commence à disparaître », « un petit effet de flottement, lié au scroll, qui inclut le duo du haut qui ne bouge pas parce qu'il est déjà arrivé », et « une animation qui tourne en boucle, comme si on chattait avec l'IA et qu'on a la réponse », avec « un effet où l'on tape à la main ». Au plus simple.

## À lire d'abord

- `docs/travail/fait/` : le commit `7a46dcf8` (les animations du 30 novembre) ; `shared/utils/scrollReveal.ts` (les constantes et les fonctions pures), `app/components/home/Phone.vue` (l'arrivée), `app/components/home/Intro.vue` (les bulles)
- `docs/travail/questions.md` : Q-069 (les deux premières animations) ; `docs/travail/README.md`, « Écrire un parcours stable » (les tests ne lisent pas un état asynchrone sans l'attendre)

## À faire

### Les téléphones (écran large, sans « mouvement réduit »)

- [ ] **À la sortie** : quand un téléphone approche du haut de la fenêtre (son bord haut au-dessus de 15 % de la hauteur), il pivote de nouveau, **dans l'autre sens**, monte un peu et s'efface un peu, jusqu'à sortir. Même calcul que l'arrivée, joué par le haut ; une seule fonction pure testée donne la pose pour toute la course (arrivée, pose dessinée, sortie), et elle est **réversible** : en remontant, tout revient.
- [ ] **Le flottement** : un petit décalage vertical continu lié au défilement (quelques pixels, dans les deux sens) et un léger balancement, **en plus** de l'arrivée et de la sortie. Il s'applique aussi **aux deux téléphones du haut de page** (qui n'arrivent pas : ils sont déjà là au chargement). Les deux ne bougent pas en bloc : un décalage de phase entre eux.
- [ ] Une seule écoute du défilement pour tous les téléphones, une mise à jour par image, seulement transformation et transparence (pas de mise en page recalculée).
- [ ] **Les constantes** (angle de sortie, hauteur de sortie, amplitude et phase du flottement) dans `shared/utils/scrollReveal.ts`, à côté des autres.

### L'IA qui discute en boucle (téléphone et ordinateur)

- [ ] **Un échange en quatre temps**, pour chacune des trois demandes déjà présentes (`landing.ai.e1`, `e2`, `e3`) : (1) **la demande se tape à la main** dans un champ de saisie en bas de la conversation, lettre par lettre (environ 45 ms par lettre), avec un curseur ; (2) **elle part** : la bulle violette à droite prend sa place, le champ se vide ; (3) **trois petits points pulsent** à gauche pendant environ 0,8 s ; (4) **la réponse de l'IA** arrive dans une bulle claire à gauche. Une pause d'environ 2,5 s, puis l'échange suivant ; après le troisième, la conversation s'efface et ça recommence au premier.
- [ ] **Les réponses**, trois langues, tournures neutres, à ajouter (`landing.ai.r1`, `r2`, `r3`) :
  - fr : « C'est ajouté à la liste de Léo. » · « Il reste deux idées : le plaid et le livre de cuisine. » · « C'est prêt : les participants sont là, le budget est à 30 €. Le tirage reste à toi. »
  - en : « Added to Léo’s list. » · « Two ideas left: the blanket and the cookbook. » · « Done: the participants are in, the budget is €30. The draw stays up to you. »
  - de : « Zu Léos Liste hinzugefügt. » · « Es bleiben zwei Ideen: die Decke und das Kochbuch. » · « Fertig: Die Teilnehmenden sind drin, das Budget liegt bei 30 €. Die Auslosung bleibt bei dir. »
  Le troisième dit ce que fait l'IA : elle prépare, le tirage reste à la personne (ticket 184).
- [ ] **Elle ne tourne que visible** : elle démarre quand la section est vue à 60 % (comme les bulles), s'arrête quand elle sort de la fenêtre ou quand l'onglet est caché (`visibilitychange`), et reprend là où elle en était.
- [ ] **Le temps est une fonction pure** : `chatState(temps écoulé)` rend l'échange en cours, le nombre de lettres tapées, et l'étape (saisie, envoyé, points, réponse, pause, effacement) ; testée à chaque frontière. Le composant ne fait que lire cette fonction à chaque image.
- [ ] **Pour tout le monde** : les trois échanges complets restent écrits **dans la page** (une liste visible aux lecteurs d'écran et aux moteurs de recherche, hors de l'animation) ; l'animation, elle, est décorative (`aria-hidden`). **Avec « mouvement réduit »** : pas de boucle, les trois échanges sont affichés d'un coup, posés. Sans JavaScript : la même liste posée.
- [ ] La conversation tient dans la carte « Ton IA » sans la déformer (hauteur fixe pour que la page ne saute pas) ; sur ordinateur dans le halo lilas, comme les bulles aujourd'hui.
- [ ] Les trois bulles qui arrivent une par une (ticket du 30 novembre) **laissent la place** à cette conversation : on ne garde pas les deux.
- [ ] Trois langues ; on retire les clés qui ne servent plus.

### Les tests

- [ ] Vitest : `scrollReveal` (la pose de sortie, la réversibilité, le flottement borné, le décalage entre les deux téléphones) et `chatState` (chaque frontière : première lettre, dernière lettre, envoi, points, réponse, pause, boucle).
- [ ] Playwright, stable (aucune attente fixe) : sur écran large un téléphone pivote en sortant par le haut et revient en remontant ; les deux téléphones du haut ont une pose qui change quand on défile ; l'IA : le champ se remplit (le nombre de lettres monte), une bulle d'envoi puis une réponse apparaissent, la boucle repart ; avec `reducedMotion: 'reduce'` : les trois échanges sont là d'un coup, sans boucle. Les états sont lus par des attributs (`data-step`, `data-exchange`, `data-typed`) avec `expect(...).toHaveAttribute` qui attend.

## Hors périmètre

- Une vraie IA qui répond.
- Changer les exemples de `/ia` (ses bulles restent fixes).
- Du son.

## C'est fini quand

- [ ] Les téléphones pivotent à l'arrivée et à la sortie, flottent avec le défilement (les deux du haut compris), et reviennent en arrière quand on remonte.
- [ ] L'IA tape une demande à la main, l'envoie, « réfléchit » trois points, répond, et recommence ; elle s'arrête quand on ne la voit pas ; le texte complet reste lisible pour tous.
- [ ] `/controle` passe.

## Compte rendu

Fait. `scrollReveal.ts` donne une seule pose réversible (arrivée, sortie dans l'autre sens, flottement déphasé, bornes testées) ; `useScrollFrame` est l'unique écoute du défilement (une lecture par image) ; `Phone.vue` la lit. `landingChat.ts` (`chatState`, `chatView`, testés à chaque frontière) conduit `Chat.vue` : saisie à la main, envoi, points, réponse, pause, effacement, boucle, seulement vue à 60 % et onglet visible ; les trois échanges sont aussi écrits dans la page (`landing-ai-text`), posés avec « mouvement réduit ». Réponses `landing.ai.r1`–`r3` en trois langues ; l'ancienne clé `examples` et les bulles successives retirées. Playwright lit `data-step`, `data-exchange`, `data-typed`, `data-exit`, `data-rise` sans attente fixe ; le tour complet de la boucle (effacement, retour au premier) est prouvé par Vitest, pas par Playwright (trop long).

**Contrôle** : `pnpm controle --e2e` passé le 30 novembre 2026, groupé avec l'autre ticket du lot (198 et 199 : 1423 tests unitaires, 350 parcours en trois parties, 293 s). Plusieurs passages avaient échoué avant, pour des raisons sans rapport avec le code : un test de style (`flex-end` rendu `flow-end` par le navigateur), puis des conflits de ports et de dossiers temporaires entre deux contrôles lancés en même temps.
