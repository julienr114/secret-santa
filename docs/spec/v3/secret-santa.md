# Le Secret Santa

Décisions : `2026-11-20-secret-santa-garde-son-nom.md`, `2026-11-20-reglages-de-la-fete-et-du-secret-santa.md`, `2026-11-20-plus-de-demande-limite-de-trois.md`, `2026-11-20-pistes-et-listes-fusionnent.md`.
Maquettes : `V3TirageQuelleFete`, `V3TirageNouveau`, `V3TirageReglages`, `V3TirageLimite`, `V3TirageVersListe`, `V3TirageNeutre`, `V3ListeSurligne`.

C'est l'« édition » d'aujourd'hui : le tirage, ses règles, le suivi de l'organisateur, les envois, « Devine qui » et le journal ne changent pas (README, sections 5, 6, 9, 13). Change ce qui suit.

## Le créer

1. « Créer › Un Secret Santa », puis « Pour quelle occasion ? » (`accueil-et-creation.md`).
2. Le formulaire (`V3TirageNouveau`), **sans aucun champ écrit sur place** : cinq lignes de la même forme, la valeur à droite, un chevron ; puis la carte « Devine qui ».

| Ligne | Valeur de départ |
|---|---|
| Nom | « Noël 2027 » (la catégorie et l'année) |
| Date | la date de l'événement cette année-là |
| Budget | celui du Secret Santa précédent |
| Petit mot pour les participants | « Aucun » |
| Mot ajouté aux messages | celui du Secret Santa précédent, sinon « Aucun » |

« Nom » s'écrit sur sa ligne ; les quatre autres ouvrent leur page (`regles-d-ecran.md`, « Un texte court s'écrit sur sa ligne » ; maquette `V3TirageNouveauEcrire`). Sous les lignes : la carte « Devine qui », la carte de ceux qui participent déjà, puis « Créer le Secret Santa ».

**La carte de ceux qui participent déjà dit aussi que les participants s'ajoutent juste après** (Julien, 24 novembre 2026 ; maquettes `V3TirageNouveau`, `V3TirageNouveauSeul`). Deux lignes : en gras, qui y est déjà ; dessous, ce qui vient après.

| Cas | En gras | Dessous |
|---|---|---|
| Je suis le seul membre de l'événement | « Il n'y a que toi pour l'instant. » | « Tu ajoutes les participants juste après. » |
| Un Secret Santa précédent, plusieurs membres repris | « 5 membres repris du Secret Santa 2026. » | « Tu en ajoutes ou en retires juste après. » |
| Pas de Secret Santa précédent, plusieurs membres | « 5 membres de l'événement. » | « Tu en ajoutes ou en retires juste après. » |

Le premier cas vaut dès que je suis seul, qu'il y ait eu un Secret Santa avant ou non : on n'écrit jamais « 1 membre ».

**« Budget » ouvre une page qui fait des propositions** (Julien, 24 novembre 2026 : « c'est jamais facile de savoir quoi mettre » ; maquettes `V3TirageBudget`, `V3TirageBudgetLibre`). La même page à la création et dans les réglages :

- **Six tuiles**, trois par rangée : **« 5 € »** · « Le défi », **« 15 € »** · « Le classique », **« 30 € »** · « Un vrai cadeau », **« 50 € »** · « On se fait plaisir », **« 75 € »** · « Le grand jeu », et **« ∞ »** · « Sans limite ». Des montants bien écartés : 5, 10 et 15 € se ressemblaient trop.
- **« À ta façon »** : une ligne pleine largeur, comme les lignes des autres pages (le label à gauche, la valeur à droite), **qui s'écrit sur place** (`regles-d-ecran.md`, « Un texte court s'écrit sur sa ligne »). Vide, elle invite en gris : « Écris ce que tu veux ».
- **Entre les tuiles et la ligne, « ou »** : un trait fin de chaque côté, le mot au milieu, en gris, **avec de l'air** (28 px au-dessus et au-dessous : la page a la place).
- **Des suggestions pour la ligne, dans le même bloc blanc qu'elle**, juste dessous, sans trait entre les deux : « À votre bon cœur », « Fait main », « Le plus kitsch possible », « Que de la récup' ». Des pastilles plus petites que les tuiles (30 px), en pêche, sans contour : elles se lisent comme des idées pour la ligne, pas comme d'autres choix. En toucher une l'écrit sur la ligne ; on peut encore la changer.
- **Un seul choix à la fois** : toucher une tuile vide la ligne ; écrire sur la ligne, ou toucher une idée, désélectionne la tuile. La ligne vidée sans tuile choisie : pas de budget (« Aucun » sur la ligne du formulaire).
- Ici, écrire sur la ligne n'enregistre rien tout seul : c'est « Valider » qui enregistre le choix de la page.
- **Ce qui est choisi** : le fond blanc ; le trait et le texte passent au rouge (la tuile, la suggestion reprise). Pas de fond teinté.
- « Valider » enregistre et revient. La ligne « Budget » montre le montant (« 15 € »), « Sans limite », ou le texte écrit.
- Un budget déjà écrit autrement (« 20 € », d'un Secret Santa d'avant) arrive sur la ligne « À ta façon », tel quel.

**« Devine qui » est mis en avant** (Julien, 23 novembre 2026 : « c'est le petit truc en plus de notre appli » ; maquettes `V3TirageNouveau`, `V3TirageNouveauQui`, `V3TirageNouveauSans`). Il sort des lignes :

- **Une carte vert clair**, la couleur du jeu : **la loupe** blanche dans un rond vert, « Devine qui », et dessous « Le jeu qui pimente le Secret Santa. ».
- **Le choix se fait dans la carte**, sans ouvrir de page : trois choix exclusifs (`UiSegmented`), **« Sans »**, **« Qui m'offre ? »**, **« Toutes les paires »**.
- **Une phrase sous le choix dit ce qui va se passer**, et change avec lui. **Elle doit donner envie** (Julien : « qu'on voie que ça apporte du fun », surtout pour « Toutes les paires ») : le vocabulaire de l'enquête, celui de la loupe et du palmarès.

| Choix | Phrase |
|---|---|
| Sans | Pas de jeu : le mystère reste entier. |
| Qui m'offre ? | Chacun essaie de démasquer qui lui offre. Verdict le jour J. |
| Toutes les paires | Tout le monde enquête : qui offre à qui ? Le jour J, les masques tombent et le palmarès sacre les meilleurs détectives. |

- **Au départ : « Toutes les paires »** pour un premier Secret Santa ; ensuite, le choix du Secret Santa précédent. (Avant : « Aucun pronostic ».) La règle des quatre participants ne change pas : en dessous, le jeu ne s'ouvre pas, et la carte le dit à la place de la phrase (« À partir de quatre participants. »).
- Les autres réglages du jeu (la fin des pronostics, le rappel, les emails) restent dans les réglages du Secret Santa.
- **La loupe est l'icône du jeu partout** : la ligne « Devine qui » d'un événement, la carte de création, et **« Découvrir le palmarès »**, qui prend le même vert clair et la même loupe à la place du vert plein et de l'étoile (`DevinePalmares`).

**Les deux mots disent où ils vont**, sur leur page (maquettes `EditionMot`, `GroupeMot`) :

- « Petit mot pour les participants » : sous le titre, « Chaque participant le lit sous le résultat de son tirage, avec le titre « Le mot de l'organisateur ». » Pas d'aperçu : Julien l'a vu en maquette (une carte, puis un petit téléphone) et l'a écarté, la phrase suffit.
- « Mot ajouté aux messages » : sous le titre, « Ton mot part avec l'email du tirage et avec tes rappels. » (25 novembre 2026 : l'email du tirage part tout seul, on ne le change plus au moment d'envoyer ; un rappel, si.) Pas d'aperçu ; « Où le placer » ne change pas. On ajuste les participants sur l'écran suivant, comme aujourd'hui.

Il n'y a pas de réglage « Pistes de cadeaux » : voir plus bas.

## Ses réglages

Maquette : `V3TirageReglages`. Au-dessus du titre : « Famille Camille · Secret Santa 2026 ».

- **Le Secret Santa**, en premier : « Nom », « Date », « Budget », « Petit mot pour les participants ». Ce sont les lignes du formulaire de création, dans le même ordre : ce qui s'y règle se change ici, et nulle part ailleurs (Q-015).
- **Le tirage au sort** : « Éviter la même personne ».
- **Devine qui** : « Pronostics » (aucun pronostic, « Qui m'offre ? », toutes les paires).
- **Les messages** : « Mot ajouté aux messages ».
- **M'écrire par email** : « Quelqu'un s'inscrit par le lien » ; « Tout le monde a découvert son tirage » ; « Rappel 3 jours avant le jour J », avec la liste de ceux qui n'ont pas encore ouvert.
  - Ce que l'organisateur reçoit quand quelqu'un s'inscrit, en nouveauté comme en objet d'email : **« Hugo s'inscrit par le lien »**, au présent, avec le nom du Secret Santa entre parenthèses quand l'événement en a plusieurs cette année-là (« Hugo s'inscrit par le lien (Les adultes) »). Jamais « s'est inscrit » : l'application ne connaît pas le genre (Q-028).
  - De même, la nouveauté de celui qu'on ajoute dit **« Camille t'ajoute au Secret Santa »**, au présent, jamais « t'a ajouté » (Q-030). La règle vaut pour toute nouveauté : le présent, quand le passé demanderait un accord.

Ces réglages sont recopiés du Secret Santa précédent quand on prépare celui de l'année suivante.

## Choisir les participants

Maquettes : `AjouterParticipants`, `V3FeteMembresReprendre`. C'est par là, et par le lien, qu'on entre dans un événement du côté d'un Secret Santa (`fete.md`, « Les membres »).

- Les membres de l'événement, à cocher. Dans un événement tout neuf, il n'y a que moi.
- **« Créer une personne »** · « Elle rejoint l'événement et ce Secret Santa » : un prénom, une adresse facultative.
- **« Inviter par lien »** · « Chacun s'inscrit lui-même » (plus bas).
- **« Reprendre ceux d'un autre événement »** · « Tu coches qui » : la page « Qui reprendre ? », mes autres événements en pastilles, leurs membres à cocher, « Ajouter · 4 personnes ». Ceux que je coche deviennent participants, donc membres.

## Inviter par lien

Décision : `2026-11-21-le-lien-d-invitation-est-celui-d-un-secret-santa.md`. Maquettes : `V3FeteInviter`, `V3FeteRejoindre`, `RejoindreConnecte`, `RejoindreFait`, `RejoindreFerme` (les noms de fichiers sont restés).

- **Le lien d'invitation est celui d'un Secret Santa.** S'y inscrire, c'est participer à ce Secret Santa, et devenir membre de son événement si on ne l'était pas. Un événement n'a pas de lien d'invitation.
- Chaque Secret Santa a le sien, avec ses réglages : « Places restantes », « Date limite », « Ton mot sur la page », « Créer un nouveau lien », « Désactiver le lien ». Il se crée, se renouvelle et se désactive comme le lien d'un groupe aujourd'hui.
- On l'ouvre depuis le Secret Santa en préparation (« Inviter par lien », `PreparerVide`) et depuis « Choisir les participants ».
- Au-dessus du titre : « Famille Camille · Secret Santa 2026 ». Sous le titre, une phrase : « Ceux qui s'inscrivent participent au Secret Santa et deviennent membres de l'événement. »
- Le message à partager : « Salut ! Je t'invite au Secret Santa « Famille Camille » 🎁 » (c'est l'organisateur qui l'envoie, en son nom ; pas « Tu es invité » : `vocabulaire.md`). S'il y a plusieurs Secret Santa la même année, le sien suit entre parenthèses : « Famille Camille (Les adultes) ».
- **La page du lien** dit « On t'invite au Secret Santa », le nom de l'événement (et celui du Secret Santa, de la même façon), la catégorie, la date et le nombre d'inscrits. Le bouton d'un compte connecté : « Participer ».
- **Il vit tant que le tirage n'a pas eu lieu.** Ensuite, celui qui l'ouvre lit, sur la page de `RejoindreFerme` : « Le tirage a déjà eu lieu » · « Préviens l'organisateur de Famille Camille. »
- À 30 membres, les liens des Secret Santa de l'événement se mettent en pause (`fete.md`, « 30 membres au plus »). Quelqu'un qui est déjà membre peut toujours s'inscrire : il ne prend pas de place.

## La limite

3 Secret Santa par compte, 30 membres par événement (`modele.md`). Pas de demande.

Arrivé à la limite, « Créer › Un Secret Santa » montre (`V3TirageLimite`) : « Tu organises déjà 3 Secret Santa », « C'est le maximum pour un compte. », et les trois.

## Le résultat

Maquettes : `V3TirageVersListe`, `V3TirageNeutre`.

La carte « Tu offres un cadeau à Inès », puis « Pour t'aider à choisir » :

- une ligne **« La liste de cadeaux d'Inès »**, avec « Le mode anonyme y sera activé pour toi. ». On ne dit pas dans quel événement est la liste ;
- ses goûts : ce qu'elle préfère, « En ce moment », « Ce qui lui servirait », « À éviter ». Ils viennent de sa fiche « Moi » dans « Mes proches ».

Si la personne n'a rien écrit : « Lui demander des idées », anonyme, comme aujourd'hui (`PistesResultatVide`, `PistesDemander`, `PistesResultatDemande`). L'email qu'elle reçoit (`PistesEmail`) l'invite à écrire sa liste : « Aide-la : écris ta liste de cadeaux, ou quelques mots sur ce que tu aimes. » · « Écrire ma liste ». Partout où cette demande s'affiche (accueil, « Quoi de neuf », menu du compte), elle dit « Quelqu'un te demande des idées », jamais un prénom.

Quand sa liste a bougé depuis ma dernière visite, la ligne de sa liste le dit : « 2 nouvelles idées depuis ta dernière visite » (`V3TirageNouvelles`).

Plus bas, pour moi : une ligne **« Ma liste de cadeaux »**, avec son état (« Pas encore écrite », « Vue seulement par celui qui m'a tiré »…). Sans liste encore, la toucher la crée avec moi dedans, ou propose celles que je tiens déjà : « Quelle liste pour ton Secret Santa ? » (`V3TirageQuelleListe` ; `listes.md`, « Depuis mon Secret Santa »).

Hors d'un événement de catégorie Noël, la page ne dit jamais « Père Noël » (`vocabulaire.md`).

## Du résultat à la liste

Maquettes : `V3ListeSurligne` (le nom du fichier est resté ; il n'y a pas de surlignage), `V3ListeSurligneTout`.

Décision : `2026-11-22-le-secret-santa-et-ma-partie-d-une-liste.md`. Ce qui suit remplace « la page s'ouvre calée sur ma partie ».

Celui qui m'a tiré ouvre la liste **filtrée sur moi** : la liste avec son titre et son mot d'accueil, mais **une seule personne, moi**. Le mode anonyme est déjà activé.

- **En haut, deux choix**, dans le composant à deux choix de l'application (`UiSegmented`) : **mon prénom** (« Inès »), choisi d'avance, et **« Toute la liste »**. C'est ce qui dit qu'on ne regarde qu'une partie, et ce qui montre le reste.
- **« Toute la liste »** montre tout le monde, **moi en premier**, puis les autres dans leur ordre.
- C'est **un filtre** : « la liste filtrée » dans la spec, `filter` dans le code. L'écran n'écrit pas le mot ; les deux choix suffisent.
- Celui qui a le droit d'ouvrir la liste autrement (un membre de l'événement, par exemple) et qui y arrive depuis sa carte de résultat a le même filtre. Arrivé par un autre chemin, il voit la liste entière, sans les deux choix.
- La page ne dit jamais « tu as tiré Inès » : le résultat reste sur la page du Secret Santa.

## Au tirage, l'application prévient chacun

Julien, 25 novembre 2026. L'organisateur n'envoie plus lui-même l'annonce du tirage : l'application le fait. Il sait avant que l'email partira, il voit après qu'il est parti, et il garde les rappels.

- **Ce qui part** : au moment du tirage, un email à chaque participant qui a une adresse, qu'il ait un compte ou non. C'est le message « le tirage est fait » d'aujourd'hui : son prénom, son lien, le budget et la date s'ils existent, le mot de l'organisateur des réglages, dans sa langue. Il est signé « Le Secret Santa de {événement} », puisque c'est l'application qui l'envoie.
- **Un seul email** : « Ton enveloppe t'attend » (ticket 121) ne part plus en plus. Dans l'application, la nouveauté reste.
- **Qui ne le reçoit pas** : celui qui n'a pas d'adresse, celui dont l'adresse a refusé nos emails (ticket 130), celui qui a réglé « Aucun email ». L'organisateur leur partage leur lien par son téléphone.
- **Un nouveau tirage** se dit de la même façon : l'application envoie « un nouveau tirage a eu lieu » à chacun.
- **Avant** (`ConfirmerTirage`) : une ligne « Chacun reçoit son lien par email », et dessous « Dès que le tirage est fait ». S'il manque des adresses : « Sauf Rose, sans adresse : tu lui partageras son lien » ; à plusieurs, « Sauf 3 personnes sans adresse : tu leur partageras leur lien ». Si personne n'a d'adresse : « Personne n'a d'adresse email », « Tu partageras chaque lien après le tirage ».
- **Après** (`Suivi`) :
  - quelqu'un reste à prévenir à la main : « À faire maintenant », « Partage son lien à Rose » (à plusieurs : « Partage leur lien à 3 personnes »), les trois chiffres (« sans adresse email », « pas encore ouvert », « a découvert » ; le premier compte aussi ceux qui ont une adresse mais ne reçoivent pas d'emails, et dit alors « à prévenir à la main », Q-042), le bouton « Partager le lien de Rose » quand il n'y en a qu'un, et dessous « Les 4 autres ont reçu leur lien par email. » ;
  - tout le monde a reçu son email : plus de « À faire maintenant » ; le bloc dit « Chacun a reçu son lien par email », avec les deux chiffres, sans bouton ;
  - sous un prénom : « Pas d'adresse email » (ceux-là en premier), « Ne reçoit pas d'emails », « Envoyé, pas encore consulté », « Résultat consulté ». « Pas encore envoyé » ne se voit plus après un tirage, sauf si l'envoi a échoué.
- **Le bouton d'une ligne** : pour quelqu'un sans adresse, il ouvre « Le lien de Rose » (`Envoi`) : le message, « Partager », « Copier », et « Ajouter son adresse email », qui fait partir son email aussitôt. Pour les autres, il ouvre le rappel (`Renvoi`), qui ne change pas.
- **Les rappels restent à l'organisateur** : à une personne (`Renvoi`), ou à plusieurs. L'écran d'envoi à plusieurs ne propose plus que le rappel après un tirage : son titre devient « Envoyer un rappel », et sont cochés d'avance ceux qui ont une adresse et n'ont pas encore ouvert.
- **Si l'envoi ne part pas** (les emails sont suspendus, le plafond est atteint, le service refuse) : le tirage est fait quand même. Le bloc dit « Les emails ne sont pas partis », les trois chiffres « à prévenir », « pas encore ouvert », « a découvert », et « Renvoyer les emails » (Q-042) ; quand ils sont suspendus pour tous, c'est `EnvoiSuspendu`, et l'organisateur partage les liens par son téléphone.
- **Ce qui ne change pas** : l'invitation d'avant le tirage, facultative, reste un geste de l'organisateur ; un tirage fait ailleurs garde ses trois messages ; le journal note chaque envoi, fait par l'application.

## Les objets des emails

L'objet d'un email nomme l'événement : « Famille Camille : ton enveloppe t'attend ». Quand l'événement a plusieurs Secret Santa la même année, il ajoute le nom du Secret Santa entre parenthèses : « Famille Camille (les enfants) : ton enveloppe t'attend ». Le mot « Secret Santa » n'a pas besoin d'être dans l'objet.

L'invitation à tenir une liste n'est pas un email de Secret Santa : son objet reste « Camille t'invite à tenir la liste « Noël 2026 » », avec le titre de la liste. Ce titre est le nom de l'occasion tant qu'on ne l'a pas changé ; on ne met pas le nom de l'événement devant (Q-023).

## Ce qui disparaît

- La demande pour organiser, ses écrans, et la table `groupRequests` (`migration.md`).
- Le réglage « Pistes de cadeaux » de l'organisateur et la page « Mes pistes » du participant (`listes.md`).
