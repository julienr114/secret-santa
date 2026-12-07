# Écarts entre le code et les maquettes

Pour qui tient les maquettes à jour (`docs/refonte/maquettes/` et `docs/refonte/maquettes-sorbet/`). Chaque ligne dit ce que le code fait **autrement que la maquette**, ou un état que la maquette ne montre pas, avec qui l'a décidé et quand. Le README reste l'autorité ; ce fichier sert seulement à retrouver vite quoi redessiner.

Règle : une ligne s'ajoute ici dès qu'un écran codé s'écarte d'une maquette. Elle s'enlève quand la maquette est remise d'accord (ou quand le code revient à la maquette).

« Julien » : décidé par Julien. « Seul » : tranché par Claude Code en codant, à valider ; le détail est en section 6 du `PLAN.md`, sous le nom du lot.

## « Cette personne », pas « il » (ticket 145)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `ListeTeneurs` | Une invitation en attente dit « Invitation du 18 novembre · valable jusqu'au 25 » au lieu de « Invitée le 18 novembre… » (`vocabulaire.md`). | Ticket 145 |
| `PanneauOrganisateur` et ses pages | En plus des textes du ticket : « Cette personne se connecte avec son adresse, sans mot de passe », « Cette personne n'aura qu'à se connecter avec cette adresse », « Comme toi, cette personne ne verra pas les résultats du tirage ». | Seul (la règle de `vocabulaire.md`) |

## L'icône d'un événement est une tuile en couleur (V3, ticket 143)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3FetesPassees` | La tuile fait 36 px, comme la maquette ; `categories.md` dit 30 px. | Seul (la maquette) |
| `V3Accueil` | « Bientôt » (l'anniversaire d'un de mes proches, pas encore un événement) a la tuile de 32 px de la maquette, en dégradé « Anniversaire ». | Seul (la maquette) |
| `V3Accueil`, `V3AccueilSansSecret`, `V3AccueilJeu`, `V3AccueilAnnee` | La roue de l'en-tête (ticket 159) est la `settings` de Lucide dans un rond de 38 px au fond `muted` et à l'anneau `accented` (les jetons les plus proches de la maquette). « Tu l'organises » (ticket 156) aligne son texte à 68 px du bord, sous le titre du Secret Santa de l'application (72 dans la maquette, dont l'icône fait 44 px). | Seul |
| `V3Fete` | L'en-tête de la page d'un événement garde sa pastille de catégorie : la maquette n'y a pas de tuile (le ticket en annonçait une de 44 px). | Seul (la maquette) |
| `V3QuoiDeNeuf` | La section d'une liste hors de mes événements a la tuile de la catégorie « Autre ». | Seul |
| `CreateSheet` | « Créer » ne change pas : ses événements gardent leur carré teinté (ticket 143). | Ticket 143 |

## Le partage d'une liste, le plus simple possible (V3, ticket 201)

Les anciennes sections de ce fichier sur « Qui voit ta liste ? » à deux choix, la barre qui se déroule et ses niveaux (tickets 135, 138, 139 et 141) sont parties avec ces écrans.

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3PartageBrouillon` | Le bord en pointillés est `border-2 border-dashed border-accented` (le jeton gris le plus proche du `#9d909a` de la maquette). Une liste faite pour aucune occasion (créée par « Créer une liste » sans occasion, ou dont on a retiré toutes les occasions) n'a, sous « Publier », que la ligne du lien : la maquette ne montre pas ce cas. | Seul |
| `V3PartagePublier`, `V3PartageQui` | `UiChoiceSheet` a une icône **au début** de la ligne (`lead`, 22 px, rouge quand c'est la ligne choisie) ; une ligne avec description ou icône fait 64 px (la maquette), 56 px sans (la langue, ticket 193), le libellé en 16 px et la description en 14 px. Quand la liste est dans plusieurs occasions, la ligne dit « Famille Camille et Chez Mamie » et « 21 personnes » (maquette `V3PartageQui`) ; dans une seule, « Les 12 membres de Famille Camille » ou « Le seul membre de … ». | Seul |
| `V3PartageMembres`, `V3PartageDeux` | « 12 membres » est le nombre de membres actifs de l'occasion, celui de la ligne du panneau ; avec plusieurs occasions, « 21 personnes la voient » compte chacun une fois, ceux qui tiennent la liste exceptés (`membersSeeing`). | Seul |
| (aucune) | **La confirmation d'un resserrement** (revenir en brouillon, du lien aux membres, « Retirer » d'une occasion) est un second panneau du bas (`ListsConfirmSheet`), un seul bouton, fermer annule : la barre ne se déroule plus, le « niveau de la barre » de `listes.md` n'a plus de place. Textes écrits en codant, à relire : « Revenir en brouillon ? », « Réserver la liste aux membres ? », « N membres ne verront plus ta liste » (Q-072). | Seul |
| `V3ListeReglages` | La page est `/listes/[id]/reglages`, pour ceux qui gèrent la liste ; la roue est `settings` de Lucide dans un bouton de 44 px, en face de l'icône. « Elle est visible dans » n'est montrée que si la liste est publiée dans au moins une occasion. « Changer de lien » n'est montré que si le lien fait entrer quelqu'un (pas un brouillon). Ses lignes « Ceux qui la tiennent » et « Supprimer la liste » mènent aux pages qui existaient. « Retirer » est un bouton rouge de 44 px, sans la flèche des autres lignes. | Seul |
| `V3PartageBrouillon` | La ligne « Ceux qui tiennent la liste » sous la barre disparaît pour ceux qui gèrent la liste (elle est dans les réglages) ; celui qui « aide à écrire », qui n'a pas de roue, la garde. | Seul |
| `V3PartageLien` | « Quiconque a le lien » ne demande plus de confirmation à l'ouverture (« Ouvrir ne demande rien »), pas même quand la liste a des personnes sans compte : « Elle y verra aussi les prénoms, âges et tailles » n'est plus dit. | `listes.md` |
| `V3PartageQui` (lien arrêté par l'administrateur) | La maquette n'a pas ce cas : la ligne « Quiconque a le lien » est grisée, et la phrase rouge sous le nom de la barre (« Lien public arrêté ») ouvre un panneau « Arrêté par l'administrateur » avec la raison et « Règles d'usage » / « Contester ». | Seul |
| `FeteMembres` (« À ma liste ») | Mène à la liste (`/listes/[id]`), dont la barre copie le lien : le niveau « Quelqu'un d'autre » n'existe plus. Les écrans d'invitation par une liste (`V3ListeInviter*`) ne reviennent pas (ticket 204 : le lien copié est l'invitation, « Lien copié. Qui l'ouvre rejoint … ») ; l'API (`/api/lists/[id]/members`) reste. | Seul |

## On entre par un Secret Santa ou par une liste (V3, ticket 117)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3FeteMembres`, `V3FeteMembresAjouter` | La page reste celle des organisateurs (Q-029) : pour un membre, la ligne des membres de la page de l'événement n'est pas un lien (ticket 137). « Ajouter quelqu'un » (ticket 158) est un `UiListItem` avec l'icône `user-plus` dans son rond corail ; un seul endroit écrit son nom dessous et y mène ; plusieurs ouvrent le panneau, dont les lignes ont l'enveloppe (corail) et la liste (lilas) des lignes de l'application. Un Secret Santa parmi plusieurs en préparation s'écrit « Au Secret Santa « Les enfants » ». L'anglais lit « Organises », l'allemand « Organisiert » ; « hors du Secret Santa », « dans aucun Secret Santa » prennent la majuscule quand ils viennent en premier. | Seul |
| `V3FeteMembresComplet` | À 30 membres, l'état remplace la ligne « Ajouter quelqu'un » (ticket 158) : le lien du Secret Santa s'ouvre depuis sa page. | Seul |
| `V3FeteMembresReprendre` | Le contexte au-dessus du titre est le fil de l'écran (le nom de l'événement, sans emoji). Une pastille choisie a l'anneau rouge des pastilles de l'application, pas le fond vert. Ne sont proposés que les événements que j'organise (leurs adresses ne sont lues que par leurs organisateurs), jamais celui où l'on ajoute, ni quelqu'un qui y est déjà par son adresse ; sans personne de nouveau, « Personne de nouveau à ajouter ». | Seul |
| `V3FeteNouvelle` | « Continuer » crée l'événement et mène droit au Secret Santa ou à la liste : plus d'étape « Qui en fait partie ? ». | Julien (décision du 21 novembre 2026) |
| `V3ListePartageEmail` | Comme les autres emails : le lien est écrit en entier sous « Voir la liste : » (pas de bouton), et le pied n'a pas encore « Ne plus recevoir d'emails », « Signaler » ni « Ce que l'application fait de tes données » (tickets 130 et 132). | Seul (les autres emails) |
| `V3ListeFermee`, `V3ListeFermeeConnecte` | Connecté, quand le lien fait entrer dans l'événement de la liste, la page montre le squelette de la liste le temps d'y entrer, puis la liste. | Seul |
| `V3FeteRejoindre` | Pendant qu'elle charge, la page du lien d'un Secret Santa montre un squelette à sa forme (le titre, une carte) au lieu d'un bloc gris (noté par le ticket 114). | Seul (`regles-d-ecran.md`) |
| `V3QuoiDeNeuf` | « Camille t'ajoute au Secret Santa », au présent, et non « Camille t'a ajouté » : l'application ne connaît pas le genre (Q-030). « Camille a partagé sa liste avec toi » tel quel. | Seul (Q-028) |

## Le lien d'invitation d'un Secret Santa (V3, ticket 116)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3FeteInviter` | Le lien existe dès la création du Secret Santa et ne se désactive pas (ticket 244) : plus d'état « Le lien est désactivé », plus de « Créer le lien », de « Places restantes », de date limite ni de mot (Julien, 5 décembre 2026). Reste « Créer un nouveau lien » (l'ancien ne marche plus), sur l'étape « Inviter ; les anciennes adresses des réglages y mènent. Après le tirage : « Le tirage a déjà eu lieu : plus personne ne peut s'inscrire. », sans message ni geste ; à 30 membres, le message reste avec « L'événement est complet : plus personne ne peut s'inscrire. » dessous. | Julien (ticket) |
| `V3FeteRejoindre`, `RejoindreConnecte` | Connecté, la page garde la ligne de `V3FeteRejoindre` (« 🎄 Noël · le 25 décembre 2026 · 5 inscrits ») plutôt que celle de `RejoindreConnecte` (« Noël 2026 · échange le 25 décembre · 5 personnes inscrites ») : une seule ligne pour les deux états. « 5 inscrits » compte les participants du Secret Santa. Le nom du Secret Santa suit celui de l'événement, entre parenthèses, quand il y en a plusieurs la même année. | Seul |
| `RejoindreFerme` | Après le tirage, la même page dit « Le tirage a déjà eu lieu » · « Préviens l'organisateur de Famille Camille. » (« les organisateurs » quand ils sont plusieurs). Quelqu'un qui participe déjà voit `RejoindreFait`, avec « Voir mon tirage ». | Julien (ticket) |
| `V3QuoiDeNeuf` | La nouveauté des organisateurs dit « Hugo s'inscrit par le lien » (au présent, sans accord : l'application ne connaît pas le genre) et non « Hugo s'est inscrit », suivi du nom du Secret Santa entre parenthèses quand l'événement en a plusieurs cette année-là (Q-028). | Seul |

## La navigation (V3, ticket 114)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `ListeTeneurs` | Le fil au-dessus du titre ne dit plus « Listes · » : seulement le nom de la liste, qui y ramène. La page « Listes » n'existe plus (`navigation.md`). | Seul (`navigation.md`) |
| `Famille` | « Mes proches » n'a plus de fil « Listes » au-dessus de son titre : elle s'ouvre depuis une liste, et « Retour » y ramène. | Seul (`navigation.md`) |
| `ListeInvitation` | Pendant qu'elle charge, l'invitation à tenir une liste montre un squelette à sa forme (la tuile, la pastille, le nom, trois lignes, les deux boutons) au lieu d'une roue seule. | Seul (`regles-d-ecran.md`) |

## Les lignes, les points rouges et « Quoi de neuf » (V3, tickets 112 et 120)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3Accueil`, `V3AccueilJeu`, `V3Fete` | Le point rouge est un rond de 9 px en `coral-500`, avant la flèche ; un lecteur d'écran lit « nouveau ». « Devine qui » a l'icône `circle-help` dans un rond de 40 px, comme les autres lignes. | Seul (le composant du design system) |
| `V3Accueil`, `V3Fete` | Le titre d'une liste d'un autre nomme ceux pour qui elle est faite (les prénoms de la liste), sans personne ceux qui la tiennent (le prénom de leur compte), et non le prénom donné dans l'événement (« Mamie Camille »). | Seul (`lignes.md`) |
| `V3FeteOrganisateur` | Un Secret Santa dévoilé dit « Dévoilé », puis « Terminé » une fois clôturé, avant les cas « Fait · … » : « Tiré » s'entend d'un tirage pas encore dévoilé. | Seul |
| `V3Accueil` | « Quelqu'un te demande des idées » et son point s'en vont quand j'ouvre ma page du Secret Santa, ou dès que j'écris une idée, même si je n'ai rien écrit pour celui qui demande (on ne sait pas qui c'est). | Seul (`lignes.md`, « Il s'éteint quand j'ouvre la chose ») |
| `V3Accueil` | « Ma liste de cadeaux » d'une liste pour plus de trois personnes, moi compris : « Pour Léo, Zoé et 2 autres », où je compte parmi les autres. | Seul |
| `V3QuoiDeNeuf` | Pas de ligne « Choisir ce qui me prévient » avant le ticket 121 ; « Tout s'efface au bout de trente jours » est une phrase seule sous les sections. Sans aucune nouveauté, la page dit « Rien de neuf pour l'instant. » (la maquette ne montre pas cet état). | Seul (le ticket) |
| `V3QuoiDeNeuf` | Les textes ne connaissent pas le genre : « Camille t'invite à tenir sa liste » (sans « avec elle ») ; « Mamie se joint à ton cadeau à plusieurs : Vélo » (et non « au vélo ») ; « Camille a ajouté des idées à sa liste » nomme qui a écrit, et « 3 idées de plus sur la liste » quand on ne le sait pas (au lieu de « sur leur liste »). | Seul |
| `V3QuoiDeNeuf` | Les icônes sont les ronds de 40 px de `UiListItem` : une enveloppe pour un Secret Santa, une liste pour une liste, des personnes pour un événement. L'heure (« Aujourd'hui, 9 h 12 ») est lue dans le fuseau du téléphone, une fois la page affichée. | Seul |
| `V3QuoiDeNeuf` | « Le mot de l'application » (pas de maquette) : un bandeau lilas en tête, son texte, et une croix « Fermer » de 44 px. Aucun mot n'est posé avant la bascule (ticket 113). | Seul |
| `V3Accueil` | La pastille de « Quoi de neuf » (18 px, `coral-500`, cerclée de blanc) compte les lignes pas encore vues ; un lecteur d'écran lit « Quoi de neuf, 3 nouveautés ». | Seul |
| `NotifListe` | Le point dans la marge (7 px) marque, sur la liste d'un autre ouverte par son lien, les idées écrites depuis ma visite d'avant ; à la première visite, aucun point. La phrase « Un point marque ce qui a changé depuis ta dernière visite » n'est pas écrite (pas de note sur le fonctionnement de l'interface). Les autres pastilles de cette maquette (onglets « Tirages » et « Listes ») n'existent plus. | Seul (`CLAUDE.md`) |

## Un écran qui arrive (V3, ticket 099)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3ChargementAccueil`, `V3ChargementOrganiser` | Le squelette commence sous la barre du haut à la marge de toutes les pages (20 px), pas à 8 px : le contenu arrive ainsi à la place exacte du squelette. Les pièces battent doucement (`USkeleton`) et n'apparaissent qu'après 200 ms, comme les squelettes d'avant. | Seul (le cadre des écrans) |
| `V3ChargementAccueil`, `V3ChargementOrganiser` | Les lignes du squelette prennent tour à tour quatre largeurs (55/38, 62/30, 45/44, 48/40 %) : la deuxième section d'un événement a 62/30 puis 45/44 au lieu de 62/30 puis 48/40. | Seul |
| Les écrans sans maquette de chargement | « Membres », la fiche d'une personne, les réglages d'un événement et d'un Secret Santa, « Qui reprendre ? », une liste (celui qui la tient, celui qui l'ouvre par son lien), « Qui voit ta liste ? », « Ce que j'offre ailleurs », les événements passés et une année passée ont un squelette composé des pièces de `UiSkeleton` à leur forme (lignes à icône, réglages, pastilles, barre de partage, en-tête d'une liste). | Seul (la règle : `regles-d-ecran.md`) |

## Les emails et le journal (V3, ticket 110)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| Tous les emails | L'objet commence par le nom de l'événement, puis le nom du Secret Santa entre parenthèses tel qu'il est écrit (« Famille Camille (Les enfants) : … »), quand l'événement en a plusieurs la même année. « ton enveloppe t'attend » n'a pas de prénom, comme l'exemple de `secret-santa.md` ; les autres objets gardent le leur. Les maquettes montrent l'objet sans l'événement. | Seul (la règle : `secret-santa.md`) |
| `PistesEmail` | La signature est « Le Secret Santa de Famille Camille », pas « Under the Tree » : un email que personne n'envoie signe du Secret Santa de l'événement (Correction 17), comme celui du palmarès. Le pied (« Ne plus recevoir d'emails », « Ce que l'application fait de tes données ») attend les tickets 130 et 131. | Seul (la règle : Julien, Correction 17) |
| `DevineEmailRappelAuto`, `DevineEmailRappelEncore`, `DevineEmailPalmares`, `DevineEmailOrgaPoint`, `DevineEmailOrgaFin` | Le corps garde les textes de la Correction 17, plus récente que ces maquettes : « Devine qui » y est présenté (« Au Secret Santa de Famille Camille (Noël 2026), on joue à Devine qui : deviner qui offre à qui. »), les emails aux participants signent « Le Secret Santa de Famille Camille », ceux à l'organisateur « Under the Tree, l'application de votre Secret Santa ». Objets : « 2 personnes n'ont pas encore joué à Devine qui », « les pronostics de Devine qui sont fermés », après le nom de l'événement. Pas de pied avant les tickets 130 et 131. | Julien (Correction 17) |
| `ListeInvitationEmail` | « tenir à ses côtés » et non « tenir avec elle » : l'application ne connaît pas le genre. L'objet garde le titre de la liste (Q-023). Pas de pied (« Signaler cet envoi » : ticket 132 ; « Ne plus recevoir d'emails » : ticket 130). | Seul |
| `ModerationEmail` | Pas codé : l'arrêt du lien public d'une liste par l'administrateur n'existe pas encore. Le ticket 132 le fera, avec cette maquette. | Seul |
| `Journal` | Les lignes gardent le ton de la Correction 16 (« 5 personnes ont ouvert leur enveloppe », « Le tirage est fait, pour 5 participants ») ; le titre, la phrase du haut et « Le Secret Santa Noël 2026 a été créé » sont ceux de la maquette. | Julien (Correction 16) |

## L'accueil, la barre du bas et « Créer » (V3, ticket 103)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `MenuAvatarOuvert` | Le menu n'a pas de ligne « Quoi de neuf » (c'est un onglet ; la spec ne la met pas dans le menu). « Langue » ouvre un panneau du bas avec les trois langues : un menu à côté du menu ne tient pas sur un téléphone. | Seul |
| `V3AccueilPlusOuvert` | Jusqu'au ticket 106, « Une liste » ouvre la création d'une fête, puis la nouvelle liste d'aujourd'hui. | Julien, 20 novembre 2026 |
| `V3Accueil` | Les icônes des lignes sont les ronds de 40 px de `UiListItem`, pas les carrés de 36 px de la maquette. Un Secret Santa s'appelle « Le Secret Santa », ou par son nom quand la fête en a plusieurs. | Seul |
| `V3Accueil` | « Nouvelle liste » apparaît dans la carte d'une fête où je n'ai pas de liste. Une ligne de liste sans lien public (celle d'un autre) ne s'ouvre pas, comme sur la page de la fête. | Seul |
| `V3Accueil` | Le décompte de Noël disparaît le 25 décembre. | Seul |
| `V3Accueil` | « Bientôt » ne propose pas mon propre anniversaire, ni celui pour lequel une de mes fêtes « Anniversaire » tombe le même jour. | Seul |
| `V3Accueil` | La carte du haut d'avant (« À faire maintenant »), le changement d'icône sur l'accueil, l'état de la demande de groupe et la ligne « Administration » disparaissent : l'icône se change dans « Mon compte », l'administration est un onglet, les demandes partent avec le ticket 105. | Seul |

## L'année suivante et les événements passés (V3, ticket 108)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3AccueilAnnee` | Le texte sous « Les événements passés » suit `lignes.md` : le nom du plus récent, puis le compte des autres (« Famille Camille et 2 autres »), et non « Noël 2026, les 40 ans de Tonton et 3 autres ». La ligne n'est montrée que s'il y a un événement passé. | Seul |
| `V3AccueilAnnee` | « Préparer Noël 2027 » agit sur place : les Secret Santa apparaissent dans la carte, sans changer de page (la maquette ne dit pas où il mène). « Reprendre ma liste de l'an dernier » prend la place de « Nouvelle liste ». Les deux sont proposés 60 jours avant la date, comme « Bientôt ». | Seul |
| `V3AccueilAnnee` | Après sa date, un événement reste sur l'accueil jusqu'à la clôture de son Secret Santa, 14 jours au plus, 3 jours sans Secret Santa (un Secret Santa clôturé le fait partir le lendemain) ; puis il passe à sa date de l'année suivante s'il revient, sinon il ne reste que dans « Les événements passés ». Les jours se comptent en UTC sur le serveur. | Seul (la règle : Julien, Q-009) |
| `V3FetesPassees` | Une ligne sans rien à dire n'a que sa date. Sans aucun événement passé, la page dit « Aucun événement passé pour l'instant. » (la maquette ne montre pas cet état). | Seul |
| `V3FeteAnneePassee` | Les icônes des Secret Santa et de « Devine qui » (une coupe) sont les ronds de 40 px de `UiListItem`. Avec plusieurs Secret Santa, la section s'appelle « Les Secret Santa » et chaque ligne porte son nom ; l'organisateur qui n'y participait pas n'a pas de texte sous la ligne. | Seul |
| `V3FeteAnneePassee` | Sous « Ma liste de cadeaux » : pour qui elle était (« Pour Léo, Zoé et moi »), ou le nombre d'idées si elle n'était que pour moi ; rien d'autre. Sous la liste d'un autre : « Tu as offert 2 cadeaux », sinon rien. Les lignes ouvrent les listes comme aujourd'hui, où l'on peut encore écrire et cocher (Q-021). | Seul |
| `V3Fete`, `V3FeteAnniversaire` | « Les années passées » : le titre est le nom de l'année (« Noël 2025 ») ; pour un anniversaire fait pour un proche dont on connaît la naissance, son âge (« Ses 3 ans », ticket 118). Sans proche ou sans naissance : « Anniversaire 2025 ». | Seul, puis la conception (Q-022) |
| `V3ListeReprise` | Le nom de la liste reprise est celui de l'événement (« Famille Camille »), comme toute liste faite pour un événement (`listes.md`), et non « Noël 2027 ». « Reprise de Noël 2026 » nomme l'année de l'ancienne liste quand elle était dans le même événement, sinon son nom, comme avant. | Seul |
| — | « Supprimer ce Secret Santa » (pas de maquette) : une ligne rouge en bas des réglages du Secret Santa tant qu'il n'est pas tiré ; le panneau dit « C'est définitif », que les liens personnels de ses participants ne marcheront plus et qu'ils restent membres de l'événement, puis « Garder le Secret Santa » et « Supprimer le Secret Santa ». Pas d'identifiant à recopier : c'est la suppression d'un événement, réservée au super-admin, qui le demande. Ensuite, la page de l'événement. | Seul |

## Les pistes deviennent la liste (V3, ticket 107)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3ListeCompteCree` | Aucune maquette ne dessine où s'écrit la première idée sans compte : une page « Ma liste de cadeaux » avec deux champs, « Une idée de cadeau » et « En ce moment » (un goût, qui va sur la fiche « Moi »), « Ajouter », et « Un compte sera créé avec ton adresse… ». L'un ou l'autre suffit ; les autres goûts se complètent ensuite sur la fiche « Moi ». Le message « C'est enregistré » s'ouvre ensuite sur la liste. Une adresse qui a déjà un compte passe par le lien de connexion. | Seul (le principe : Julien, Q-018) |
| `V3ListeAdresse` | La phrase « Tes données, en clair » n'a pas de lien : la page n'existe pas encore (ticket 131). L'adresse donnée par l'organisateur est déjà remplie. | Seul |
| `V3TirageVersListe` | « Ma liste de cadeaux » est la tuile de la page du tirage d'avant, avec le stade de ma liste (« Vue seulement par celui qui m'a tiré », « Pas encore écrite »…), et non une ligne sous la carte ; elle disparaît une fois le Secret Santa clôturé. | Seul |
| `V3TirageVersListe` | La ligne de sa liste mène à une liste qu'elle tient et que je peux ouvrir : réservée à celui qui l'a tirée ou à tous les membres dans cet événement, ou publique ; la plus récemment modifiée. Sans compte, ses pistes d'avant la V3 restent, en lecture seule. | Seul |
| `V3TirageNouvelles` | « 2 nouvelles idées » compte les idées ajoutées depuis ma dernière ouverture de sa liste, seulement si je l'ai déjà ouverte avec mon compte. | Seul |
| `PistesResultatDemande` | Sans adresse, « Inès le verra en ouvrant son lien » : il n'y a plus de page de pistes. | Seul |

## Le partage d'une liste (V3, ticket 106)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3ListeQui`, `V3ListeQuiModifier` | Les événements sont rangés par nom. | Seul |
| `V3ListeQuiRetirer` | La confirmation compte les membres de l'événement retiré qui perdent vraiment la liste (ni ceux qui la tiennent, ni ceux qui la gardent par un autre événement), et ceux qui ont coché parmi tous ceux qui la perdent. Si personne ne la perd, pas de confirmation. Pour « Tout le monde », un titre (« Retirer « Tout le monde, avec le lien » ? ») que la spec ne donne pas, et pas de confirmation si personne n'a coché. | Seul |
| `V3ListeLienChanger` | Le nouveau lien vaut tout de suite, sans « Enregistrer ». | Seul |
| `V3Liste` | Une liste partagée dans des événements où personne d'autre n'est membre dit « Personne d'autre ne la voit ». « Celui qui m'a tiré » (liste liée aux pistes avant la V3) dit le nom de l'événement et « Seul celui qui t'a tiré la voit ». | Seul |
| `V3ListeFermee`, `V3ListeFermeeConnecte` | Un lien inconnu ou remplacé reçoit la même page qu'une liste fermée : la page ne dit pas si la liste existe. | Seul |
| `V3OffreAilleurs` | La ligne « Ce que j'offre ailleurs » apparaît aussi sur l'accueil sans aucun événement (`V3AccueilVide`), dès qu'il y a une liste : l'invité d'un mariage n'est membre d'aucun événement. | Seul |
| `V3ListeOccasion` | La ligne d'un événement dit la catégorie et le jour de son année (« Noël · 25 décembre ») ; sans jour, la catégorie seule. | Seul |

## Les mots (V3, ticket 102)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| Toutes | « Pistes » devient « idées » (« Mes idées de cadeaux », « Lui demander des idées », « Aucune idée ») et non « Ma liste de cadeaux » : tant que le ticket 107 n'a pas réuni pistes et listes, « liste » désignerait aussi les vraies listes. | Seul |
| Toutes | En anglais « the big day », en allemand « der große Tag » pour « le jour J ». « Event » dans les deux langues, comme le dit la décision. | Seul |
| Toutes | Les objets des emails gardent leurs mots (« La fête approche… », « des pistes de cadeaux t'attendent ») : ticket 110. | Julien (ticket) |
| Toutes | Quelques adresses gardent l'ancien mot, qui ne se lit qu'en haut du navigateur : `/admin/groupes` (la liste des événements du super-admin), `?vers=groupe` (« À tous » dans le rappel du jeu), `/p/…/pistes`. | Seul |

## L'administration (V3, ticket 109)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3Admin` | Seules les parties du ticket 109 sont là : « À traiter et à surveiller » n'a que « Comptes à leur limite de Secret Santa » et « Fêtes à 30 membres » (sans « Signalements » ni les autres chiffres), « En cas d'urgence » que « Suspendre les nouveaux Secret Santa ». Le haut reste celui d'avant (la carte « Capacité », puis « Tout voir » : Comptes, Fêtes, Guide de style) jusqu'au ticket 127 ; pas de section « Outils » ni de note sous les interrupteurs. L'onglet « Admin » n'a pas de pastille : il n'y a pas encore de signalements. | Seul |
| `V3Admin` | « Comptes à leur limite » mène aux comptes, « Fêtes à 30 membres » aux fêtes, sans filtre : la maquette ne dit pas où ils mènent. Un compte désactivé ne compte pas parmi ceux à leur limite. | Seul |
| `V3TiragePause` | Pendant la pause, un super-admin ne peut pas non plus créer de Secret Santa : l'interrupteur dit « les nouveaux ». Le formulaire d'un nouveau Secret Santa mène aussi à cet écran. | Seul |
| `V3TirageNouveauEcrire`, `Compte`, `GroupePersonne` | Une ligne qui s'écrit (ticket 162, `UiInlineTextRow`) garde la valeur dans un vrai champ, aligné à droite, à l'encre au repos ; pendant qu'on écrit, la bordure est une ombre intérieure de 1,5 px en `primary` et le label passe en `primary-ink`. Sur téléphone, les listes vont d'un bord à l'autre : la bordure n'a de coins qu'à partir de la largeur où la carte en a. Un toucher met le curseur au bout ; au clavier, le navigateur garde sa sélection. Dans « Mon compte » et la fiche d'un membre, la langue garde sa flèche et son panneau. L'icône d'un membre s'enregistre dès qu'on la choisit (plus de bouton « Enregistrer »). | Seul |
| `V3TirageBudget`, `V3TirageBudgetLibre` | Les tuiles, l'« ou » et les idées passent par les jetons les plus proches : le trait fin en `accented`, le choisi en `primary` (1,5 px) et `primary-ink`, les idées en `muted`. Le titre et le fil au-dessus sont ceux des autres pages de l'application (`UiPageContext`, `UiPageTitle`) ; « Valider » est en bas, fixé comme sur les autres pages de champ. Une idée reprise est un bouton `aria-pressed`. | Seul |
| `V3AdminCompte` | Le rôle dit « Organise » et non « Organisatrice » (l'application ne connaît pas le genre). | Seul |

## Le Secret Santa (V3, ticket 105)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3TirageQuelleFete` | Sans aucune fête que j'organise, « Un Secret Santa » mène droit à « Pour quelle occasion ? » (les catégories) : il n'y a rien à choisir. La première fête est cochée d'avance. Le rond de choix est celui du téléphone. | Seul |
| `V3TirageNouveau` | Au-dessus du titre, le nom de la fête seul. Pour un premier Secret Santa, la carte dit « 5 membres de la fête. » au lieu de « repris du Secret Santa 2026 ». Le nom proposé est la catégorie et l'année (« Noël 2027 », « Anniversaire 2027 »). Le budget vide dit « Aucun ». Un « Devine qui » choisi finit à 18 h le jour de la fête, comme le panneau des réglages. | Seul |
| `V3TirageLimite` | Chaque ligne ouvre le Secret Santa. Un super-admin n'a pas de limite. | Seul |
| `V3FeteMembresComplet` | « 30 sur 30 » ne s'écrit qu'une fois la fête complète. Les membres comptés sont ceux qui participent (« Ne participe plus » ne compte pas). | Seul |

## La fête (V3, ticket 104)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3Fete`, `V3FeteOrganisateur`, `V3FeteAnniversaire` | Pas de section « Les années passées » avant le ticket 108. | Julien, 20 novembre 2026 |
| `V3Fete` | Pour un simple membre, la ligne des membres n'ouvre rien (la page des membres est à l'organisateur). | Seul |
| `V3FeteOrganisateur` | Le titre de section est au pluriel pour l'organisateur ou dès deux Secret Santa. | Seul |
| `V3Fete` | Une ligne de liste s'ouvre sur la page d'aujourd'hui : la mienne dans son document, celle d'un autre par son lien public ; sans lien public, elle ne s'ouvre pas (règles du ticket 106). | Seul |
| `V3FeteQuitter` | Avec deux listes à moi dans l'événement, la phrase est au pluriel ; si l'une d'elles n'est dans aucun autre événement, c'est « Toi seul les verras… ». « Tu ne participeras plus à son Secret Santa l'an prochain » ne s'écrit que si la fête a un Secret Santa. Un organisateur ne peut pas quitter la fête. | Seul |
| `V3FeteNouvelle` | Le nom est proposé pour Noël (« Noël ») et pour un anniversaire (« L'anniversaire de Zoé », « Mon anniversaire » pour soi) ; vide pour les autres catégories. La date est remplie pour Noël et pour l'anniversaire d'un proche dont on connaît la date de naissance. | Seul |
| `V3FeteMembresReprendre` | Les pastilles des fêtes se cochent : cocher une fête montre et coche ses membres. Le nombre du bouton me compte. Plus de ligne « Inviter d'autres personnes » : un événement n'a plus de lien d'invitation (ticket 116), et l'étape disparaît avec le ticket 117. Seules les fêtes que j'organise sont proposées. | Seul |
| `V3FeteNouvelle`, `V3FeteMembresReprendre` | Après « Créer la fête », on arrive sur l'écran d'aujourd'hui de ce qu'on venait créer (création d'une édition, nouvelle liste), sinon sur la fête. | Julien, 20 novembre 2026 |
| `V3FeteReglages` | La catégorie et la date se changent dans un panneau du bas (comme les autres réglages), pas sur une page. Plus de section « Secret Santa » (ticket 159) : ses réglages s'ouvrent depuis son suivi. | Seul |

## Les dernières retouches de la liste (Correction 30)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `ListeDecocherCase` | Un cadeau à plusieurs **encore ouvert** garde sa case « + » : la case grise ne décoche qu'une coche seule ou un groupe au complet. | Seul (comme la maquette, mais à confirmer) |
| `ListeDecocherCase` | Le message d'un groupe nomme tout le monde : « Coche de Mamie et Hugo retirée ». | Seul |
| `ListeGroupeFil`, `ListeGroupeFilDeplie` | La phrase « Il commence à lire tout seul. » n'existe pas (aucun champ ne la porte). « Côté cadeaux, il préfère … » se lit « Côté cadeaux, Léo préfère … plutôt que … » (les phrases déjà écrites pour celui qui offre), puis « Léo aime la surprise. » | Seul |
| `ListeGroupeFil` | Dans le document de celui qui tient la liste, 64 px entre deux personnes (Correction 29), pas 44. | Seul |
| `ListeGroupeFil` | Le crayon sur l'icône de 40 px (document) fait 20 px. La case de l'idée qu'un autre écrit n'est plus pâlie, pour couvrir le fil. | Seul |
| `ListeReserverSimple` | Dans le document de celui qui tient la liste, deux choix seulement (pas « en anonyme »), et « Je l'offre seul » dit « Les autres voient seulement que c'est pris. » | Seul |
| `ListeRejoindre` | **Un état que la maquette ne montre pas** : en mode anonyme, le panneau « Se joindre » dit « Mode anonyme activé : te joindre montrerait ton prénom. Désactive-le en haut de la liste pour participer. », en aubergine avec le masque, et « Je participe » est grisé. | Seul |
| `ListeCocheGuide` | La note s'accroche sous la ligne cochée, à 32 px du bord. Elle vient aussi dans le document de celui qui tient la liste, une fois par appareil en tout. | Seul |
| `ListeJOffreAgir` | Le filet de « Tu l'offres en anonyme › » est un aubergine clair (`#a5809c`). | Seul |

## Le mode anonyme (lot 27 ter)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `ListeVisiteurTirage` | Le voile laisse passer les touchers : la liste reste utilisable dessous. Seuls « Compris » ou l'interrupteur le retirent. | Seul |
| `ListeVisiteurAnonyme` | **L'explication dépliée, mode activé, perd sa dernière phrase** « Le réglage vaut pour toute cette liste. » Elle dit : « Activé : quand tu coches un cadeau, personne ne voit ton prénom, pas même ceux qui tiennent la liste. Ils voient « Anonyme ». » | Julien, 20 novembre 2026 (« assez évident et bien visible ») |
| `ListeVisiteurTirage`, `ListeVisiteurAnonyme`, `ListeVisiteurMes` | La phrase sous le mot d'accueil reste « La liste de Camille. … » : un seul prénom, celui du premier qui tient la liste, pas « La liste de Camille et Hugo ». | Seul |
| `ListeConnexion` | Sous le champ du prénom, une ligne : « Sans prénom, tu coches en anonyme. » | Plan, lot 27 ter |

## Une liste sans personne (lot 27 bis)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `ListeSansPersonne` | **La maquette montre une liste partagée avec le bloc « Ajouter quelqu'un » : dans le code, le bloc disparaît dès que la liste est partagée** (sa forme ne change plus). Il revient si le partage est arrêté. À redessiner sur un brouillon, ou sans le bloc. | Plan (section 6, « Lots 24 bis et 27 bis », point 9) |
| `ListeSansPersonne` | **Un état que la maquette ne montre pas** : toucher « Une personne » ne mène pas à la saisie d'un prénom, il déplie sur place les pastilles habituelles (mes proches, puis « Quelqu'un d'autre »), avec la phrase « La liste sera alors rangée par personne… » toujours dessous. | Seul |
| `V3ListeNouvelle` | « Une liste pour plusieurs ? » et sa phrase paraissent sous toute liste qui n'a que moi dessus, nouvelle ou non (la maquette de la liste seule, `V3ListeSeule`, dit « Ajouter quelqu'un · Une liste pour plusieurs : les enfants, un couple… » : un seul texte pour les deux). Le lien « Une liste de cadeaux sans personne, pour un mariage » reste aussi sous une liste vide (venue de l'API). | Seul (ticket 221) |
| `V3ListeNouvelle` | « Repartir d'une liste de cadeaux » n'est plus sur la page d'une liste (ticket 221) : le choix se fait dans « Quelle liste de cadeaux ? ». La visite d'une liste faite depuis un Secret Santa passe de six à cinq étapes (plus « Tes idées de cadeaux d'avant »). L'étape « Pour qui ? » de la visite d'une liste faite par « Créer » reprend le texte de la visite du Secret Santa (« Une liste de cadeaux pour plusieurs »), puisque je suis déjà dessus. | Seul (ticket 221) |
| `V3ListeNouvelle`, `V3ListeSeule` | Le haut de la page côté créateur reste celui d'aujourd'hui (icône, nom en titre, date, roue) même quand je suis seul, et « Mes goûts » reste dans ma partie : la maquette retire le haut et met les réglages dans « … », mais les réglages n'ont pas de champ pour le nom, l'icône ni la date. Voir Q-110. « Renommer » met le curseur dans le nom. | Seul (ticket 221) |
| `V3ListeUnePersonne` | « Tenue par … » reste sous le nom quand quelqu'un d'autre tient la liste. La tête de la personne et son prénom en grand reprennent ceux de la page du tirage. Sous la date, ses détails (âge, taille, pointure) comme sous le prénom d'une liste à plusieurs : la maquette n'en montre pas, mais celui qui offre en a besoin. | Seul (ticket 221) |
| `ListeSansPersonneVisiteur` | À côté de la date, pas de « · la liste de Camille et Hugo » ; la phrase dessous reste « La liste de Camille. Tu offres 1 cadeau : personne d'autre que Camille ne sait que c'est toi. » | Seul |
| `ListeNouvelleReprendre` | Une liste sans personne s'y lit « Sans personne · 3 idées pas encore offertes », au lieu de « 1 personne · … ». | Seul |

## Les retouches de la liste (Corrections 28 et 29)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `ListeVisiteurToucher`, `ListeTeneur` | **La case verte d'une idée que je donne décoche tout de suite, sans panneau**, par le lien comme dans le document, seul ou à plusieurs. Par le lien, le reste de la ligne ouvre le panneau ; dans le document, c'est la pastille de mon état (« Tu l'offres », « Tu participes »), puisque toucher le texte l'écrit. | Julien, 20 novembre 2026 (la case), seul (la pastille, et le cas à plusieurs) |
| `ListeTeneur` | Dans le document, mon état sous une idée est la même pastille que par le lien (« Tu l'offres », « Tu participes »). | Seul |
| `ListeIdee`, `ListeIdeeLienFait` | L'adresse se lit sans « https:// ». Le champ du lien n'est pas atteint par la touche Tab (elle va d'une ligne à l'autre). Une adresse fausse est marquée en rouge (filet, icône, texte). | Seul |
| `ListeAidePartage` | « Activé par Camille » nomme celui qui gère la liste, le premier s'ils sont plusieurs : la base ne retient pas qui a activé le partage. | Seul |
| `ListeAidePartage` | Sur un ordinateur (pas de feuille de partage), le bouton « Partager » copie le lien et dit « Copié » un instant. | Seul |

## En direct (lot 26)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `ListeLiveTeneur` | On voit l'autre écrire **lettre par lettre**, avec son curseur fin et clignotant à sa couleur, à sa place dans le texte. | Julien, 20 novembre 2026 |
| `ListeLiveTeneur` | Une idée **nouvelle** en cours d'écriture apparaît chez les autres juste au-dessus de « Une autre idée… », teintée, avec « Hugo écrit… ». | Julien, 20 novembre 2026 |
| `ListeLiveTeneur` | Le verrou vaut aussi pour **le nom de la liste, le mot d'accueil et un prénom** écrit sur place, pas seulement pour une idée. | Julien, 20 novembre 2026 |
| `ListeLiveTeneur` | Une ligne verrouillée **n'offre plus aucune action** : ni case active, ni pastille de prénom, ni « Se joindre », ni « Changer ». | Julien, 20 novembre 2026 |
| `ListeLiveTeneur`, `ListeVueReliee` | Une personne reliée qui écrit ses idées par le lien verrouille sa ligne chez ceux qui tiennent la liste (« Papi écrit… »), et voit verrouillée une ligne de sa partie que l'un d'eux écrit. Elle n'apprend rien d'autre (ni qui est là, ni combien). | Julien, 20 novembre 2026, puis seul pour ce qu'elle n'apprend pas |
| `ListeLiveVisiteur` | Un visiteur ne voit jamais qui écrit ni qui est là : seulement la liste qui change. | README |

## Cocher pour quelqu'un (21 novembre 2026)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| Toutes les six | Sur `main`, la barre du haut est restée celle de `main`. Sur `v3` (ticket 098), c'est celle de la V3, comme les maquettes. | Julien (`PROMPT.md`), puis le ticket 098 |
| `ListeCocherPour` | En V3, les membres des événements où la liste est partagée avec tous les membres (et qui ont un compte) sont proposés après ceux qui ont coché, sans ligne dessous. Ceux d'un événement où la liste est réservée à celui qui m'a tiré ne le sont pas. | Spec (`listes.md`), seul pour la place et le partage réservé |
| `ListeCocherPourDepart`, `ListeCocherPourChoix`, `ListeCocherPour` | Les lignes des prénoms sont celles de `UiCheckRow` : icône de 40 px et ligne de 60 px, au lieu de 36 px et 56 px. Le rond et la case sont ceux de l'application, à la couleur du thème. | Seul (le composant du design system) |
| `ListeCocherPourLigne` | Au-delà de trois prénoms, c'est la pastille « 7 personnes » qui porte le filet et la flèche. | Seul |
| `ListeCocherPourMoi` | « Tu participes › » ouvre aussi « Qui l'offre ? » pour ceux qui tiennent la liste ; « Se joindre » garde son panneau. Par le lien, celui qui tient la liste garde le panneau d'aujourd'hui : seul le document a « Qui l'offre ? ». | Seul |
| `ListeCocherPour` | Personne de coché alors que seule ma coche était là : l'idée est décochée tout de suite, sans « Annuler », comme la case verte (aucun texte prévu pour « ta coche retirée »). Avec la coche d'un autre, « Coche de Mamie retirée · Annuler ». | Seul |
| `ListeCocherPour` | Un cadeau à plusieurs noté par celui qui tient la liste dit « Noté par toi » plutôt que « Proposé par » : la trace dit qui l'a écrit. | Seul |
| `ListeCocherPourAutre` | Une adresse qui n'en est pas une marque le champ en rouge, sans phrase ; « Ajouter » reste grisé tant que le prénom est vide. Un prénom écrit à nouveau, avec la même adresse ou sans, est celui déjà écrit. | Seul |
| `ListeCocherPourAutre` | « Avec son adresse, cette personne retrouvera ce cadeau en se connectant. » au lieu de « il retrouvera » : l'application ne connaît pas le genre. | Julien, 22 novembre 2026 |

## Un anniversaire sait pour qui il est fait (ticket 118)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3FeteAnneePassee` | Pour un anniversaire dont on connaît l'âge, la pastille dit « 🎂 Ses 3 ans » au lieu de « Anniversaire 2025 » ; l'année reste dans la date dessous (« 14 décembre 2025 »). Pour moi : « Tes 40 ans ». | Seul (le ticket : « sa page de 2025 s'appelle Ses 3 ans ») |
| `V3FeteReglages` | Pour un anniversaire, une ligne « Pour » sous « Catégorie », de la même forme : l'icône du proche, son prénom (« Moi » pour moi), ou « Personne ». Elle ouvre un panneau de choix comme la catégorie : mes proches, puis « Personne ». Aucune maquette ne montre ces deux écrans. Le proche choisi par un autre organisateur se lit, sans icône ; « Valider » sans rien changer le garde. | Seul |
| `V3FeteAnniversaire` | « 7 cadeaux offerts à Zoé » ne nomme pas le proche quand c'est moi (« 7 cadeaux offerts ») ; il se lit aussi dans « Les événements passés ». Passer l'événement à une autre catégorie lui fait oublier pour qui il était fait. | Seul |

## Une liste d'une année passée, et « Repartir d'une liste » (ticket 119)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3ListeAnneePassee` | Le bandeau se lit aussi dans le document de celui qui tient la liste, sous la barre du partage et au-dessus de l'icône : aucune maquette ne le montre là. | Seul (la spec : « à tout le monde, celui qui la tient compris ») |
| `V3ListeAnneePassee` | Le titre suit la catégorie de l'événement : « Liste de Noël 2025 », « Liste d'anniversaire 2025 », « Liste de mariage 2025 »… ; « Liste de 2025 » pour un événement « Autre ». Le bouton dit l'année comme ailleurs (« Noël 2026 », « Anniversaire 2026 »). | Seul |
| `V3ListeAnneePassee` | Le bouton mène au document de la liste de cette année pour qui la tient, à son lien pour les autres. Celui qui a tiré son auteur, quand elle lui est réservée, n'a pas de bouton : son droit passe par le lien de sa page de Secret Santa. | Seul |
| `V3ListeAnneePassee` | Le fond du bandeau est `warning-tint` (lilas 100, `#f1e8fc`) au lieu de `#efe7fb`. | Seul (le jeton le plus proche) |
| `ListeNouvelleReprendre` | Sous une liste sans personne : « Sans personne », comme avant ; sous une liste faite pour moi seul : « Moi ». | Seul |

## Le Secret Santa et ma partie d'une liste (ticket 136)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3TirageQuelleListe` | Le panneau s'ouvre sur la page « Ma liste de cadeaux » (`/p/[jeton]/liste`), pas par-dessus le résultat : c'est là que mènent la ligne du tirage, « Écrire ma liste » de l'email et le retour de la connexion. Derrière lui, « Famille Camille · Noël 2026 » et « Ma liste de cadeaux ». | Seul |
| `V3TirageQuelleListe` | C'est `UiChoiceSheet` tel qu'il est (le ticket le demande) : le rond à gauche, la ligne choisie teintée, pas d'icône de liste à gauche, et « Annuler » sous « Continuer » (qui ramène à la page du tirage). | Seul (le composant du design system) |
| `V3TirageQuelleListe` | Les événements d'une liste sont son occasion et ceux où elle est partagée ; une liste faite sans événement (son événement à elle) n'en dit aucun : « Pour Zoé et moi » seul. Une liste faite pour moi seul ne dit que ses événements. | Seul |
| `V3TirageQuelleListe` | Ne sont proposées que les listes que je gère (pas celles où j'« aide à écrire » : leur partage n'est pas à moi), de l'année de l'événement, où je figure (mon « Moi », ou un proche d'un autre relié à mon compte). Le tri : même événement, même catégorie, puis la plus récemment modifiée. | Seul |
| `V3ListeSecretNouvelle` | Je suis mis sur la liste sans les idées pas offertes de ma dernière liste (que « Ajouter quelqu'un » reprendrait) : c'est « Repartir d'une liste » qui les propose. | Seul (le ticket : « propose de repartir de Noël 2025 ») |
| `V3ListeSecretNouvelle`, `V3ListeSecret` | « Secret Santa · Famille Camille » n'est que sous mon prénom, pour moi : un autre qui tient la liste ne le voit pas sous le sien ni sous le mien. Il y a une ligne par Secret Santa pas clôturé où je participe, dans un événement où la liste est partagée (tous les membres ou celui qui m'a tiré). Le nom du Secret Santa suit entre parenthèses quand l'événement en a plusieurs la même année. La zone qu'on touche fait 44 px, le texte garde sa hauteur. | Seul |
| `V3ListeSecretNouvelle` | « Repartir d'une liste » dans une liste déjà partagée (celui qui m'a tiré la lit) : les idées reprises n'ont pas de marque, et la phrase « Reprise de … » ne se lit pas ; elles ne servent que le temps d'un brouillon. Le mot d'accueil que j'ai déjà écrit n'est pas remplacé par celui de l'ancienne liste. | Seul |
| `V3ListeSurligne`, `V3ListeSurligneTout` | Le filtre ne se montre que si la personne de l'adresse est sur la liste ; sinon, la liste entière, sans les deux choix. La carte du résultat préfère, parmi les listes de la personne tirée, une où elle figure. | Seul |

## La liste, plus légère (ticket 147)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3ListeSecret`, `V3ListeSecretNouvelle` | L'icône de la personne reste le rond de 40 px de la liste (prénom de 24 px), pas 52 px (prénom de 26 px) : le prénom et la pastille, centrés sur elle, la dépassent de quelques pixels. La pastille garde sa zone à toucher de 44 px, sans changer sa hauteur de 20 px. | Seul (la taille de toutes les personnes d'une liste) |
| `V3ListeMotAccueil` | Le mot proposé est le même pour toutes les catégories (« Quelques idées pour t'éviter de chercher… ») : aucun texte par catégorie n'est écrit dans la spec. | Seul |
| `V3ListeNouvelle` | Le crayon d'« Ajouter un mot d'accueil » est l'icône Lucide `pencil` de 12 px. | Seul |

## Lier et délier une liste d'un Secret Santa (ticket 148)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3ListeSecretLie` | Le panneau (ticket 155) n'est que pour ceux qui gèrent la liste, comme son partage : pour celui qui aide à l'écrire, la pastille ne s'ouvre pas. Ses lignes sont `UiCheckRow` (60 px de haut, la case de l'application à droite) avec la tuile de l'événement en tête, au lieu de 56 px et d'une case native. | Seul |
| `V3ListeSecretLier` | « Lier à un Secret Santa » est dans le menu « … » de ma partie (ticket 153), avec l'enveloppe du tirage (`mail` de Lucide) ; il suit la fiche, avant « Monter », « Descendre » et « Retirer de cette liste ». La fiche garde le libellé du code, pas « Ma fiche et mes goûts ». L'entrée est là quand l'un de mes Secret Santa de l'année, tiré, n'est pas lié à cette liste (la spec ; le ticket 155 disait « n'a pas de liste », Q-037). | Seul |
| `V3ListeSecretLierConfirmer` | Le même panneau que `V3ListeSecretLie` (ticket 155) : les écarts sont les siens. | Seul |

## La visite d'une liste neuve (ticket 149)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3ListeVisiteSecret1` | Dans la lumière : tout l'en-tête de ma partie (l'icône, « Camille (moi) », la pastille et « ⋯ »). | Seul |
| `V3ListeVisiteSecret4`, `V3ListeVisiteCreer1` | Dans la lumière : l'icône de la liste avec son nom et sa date (le bloc d'en-tête entier). | Seul |
| `V3ListeVisite*` | La note va au-dessus quand l'élément, une fois amené à l'écran, finit sous les deux tiers de sa hauteur ; sinon dessous. Le voile et la note sont ceux de la première coche (`ListsVeilNote`), ici avec « n sur N », « Passer » et « Suivant ». | Seul |
| `V3ListeVisiteIdee` | La note de la première ligne va sur la ligne vide de la première personne ajoutée, moi compris. | Seul |

## « Devine qui » mis en avant (ticket 150)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3TirageNouveau`, `V3TirageNouveauQui`, `V3TirageNouveauSans` | Les trois choix sont `UiSegmented` à sa taille habituelle (40 px de haut, texte de 14 px) au lieu de 36 px et 13,5 px ; les couleurs du jeu passent par une teinte `game` du composant. La loupe est l'icône Lucide `search`. | Seul (le composant du design system) |
| `EditionMot`, `GroupeMot` | Les deux phrases se lisent aussi sous le titre des pages du formulaire de création (« Petit mot pour les participants », « Mot ajouté aux messages »), pas seulement dans les réglages d'un Secret Santa. | Seul |

## Ranger une liste : la poignée, les étoiles, les titres (ticket 152)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3ListeLigneMenu`, `V3ListeLigneEtoiles` | L'étoile est dessinée en SVG (le contour de l'étoile Lucide), pleine en `rating` (`#f08a6c`), en contour `rating-off` (pêche 300) ; 14 px au bout du texte, 22 px dans le menu. Les icônes du menu sont Lucide : `heading`, `arrow-up`, `arrow-down`, `corner-down-right`, `trash-2`. | Seul |
| `V3ListeLigneMenu` | Sur ordinateur, la poignée qui apparaît au survol d'une ligne se pose à droite, sur la ligne, par-dessus la fin d'un texte long. | Seul |
| `V3ListeLigneDeplacer` | Aucun message après un déplacement, ni « Déplacée vers Zoé » ni « {name} déplacé » après un glisser (Julien, 24 novembre 2026) : seul un lecteur d'écran entend où la ligne est arrivée. Après « Monter » ou « Descendre », la ligne reste ouverte à l'écriture, comme avec `Alt` + une flèche. | Seul |
| `V3ListeTitres` | Un titre garde la ligne ouverte à l'écriture après « En faire un titre » (le clavier revient), comme après les étoiles. | Seul (la spec : « revient après un choix qui laisse dans la ligne ») |

## « Me prévenir » et le résumé par email (ticket 121)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `NotifReglage` | Pas de phrase sous le titre (« Dans l'appli, une pastille signale toujours… ») : elle explique l'écran (`regles-d-ecran.md`, « Le moins de phrases possible »). | Seul (la règle du 24 novembre) |
| `NotifReglage` | La section « Sur ce téléphone » et « Installer l'application sur un autre téléphone » ne sont pas là : elles viennent avec le ticket 124. | Le ticket |
| `NotifReglage` | « Ce qui presse » et sa phrase ne se montrent qu'avec « Un résumé le matin » : la phrase ne parle que de ce choix. Les trois choix sont la carte de `UiChoiceList`, la ligne choisie teintée. | Seul |
| `Compte` | La maquette n'a pas de ligne vers « Me prévenir » : une carte d'une ligne, « Me prévenir », le choix à droite, entre « Mon profil » et « Mes appareils ». | Seul |
| `V3QuoiDeNeuf` | « Choisir ce qui me prévient » avec la cloche, « Ce que tu as vu s'efface au bout de trente jours » dessous, sur la ligne, comme la maquette. _(Remplacée le 27 novembre 2026 par le rond de réglages à côté du titre : ticket 178.)_ | — |
| `NotifEmailResume` | Un bloc par événement, au nom de l'événement (« Famille Camille ») et non « Secret Santa de Famille Camille » (`accueil-et-creation.md`) ; son lien ouvre l'événement (« Ouvrir l'événement »), ou la liste pour une liste publique (« Ouvrir la liste »). Les liens « Ne plus recevoir d'emails » et « Ce que l'application fait de tes données » attendent les tickets 130 et 131. | Seul (la spec) |

## Suivre une liste, ou une personne (tickets 122 et 177)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3ListeSuivre` | La cloche est un rond blanc de 44 px, cerclé de gris (vide) ou de rouge (pleine), posé par les jetons `ring-default` et `ring-primary` ; son nom lisible est « Suivre cette liste » ou « Ce que tu suis sur cette liste ». Rien d'autre sur l'écran : ni phrase d'état, ni bouton, ni cloche par prénom (ticket 177, qui remplace `ListeSuivre`). | Seul |
| `V3ListeSuivreChoisir` | Le panneau est la feuille du design system (`UiSheet`), avec ses cases natives de 22 px ; sans bouton, chaque case s'applique tout de suite. Pour la cloche d'une liste sans personne ou d'une seule personne, le message est celui d'un toast du bas (« On te préviendra des nouvelles idées. », « Tu ne suis plus cette liste. »). | Seul |
| — | Sans compte, la cloche mène à la page de l'adresse de la liste (`ListeConnexion`), dite « Ton adresse email, pour suivre », sans le prénom : personne ne voit qui suit. | Seul |
| `NotifReglage` | « Ce que je suis » : une carte, une ligne par liste (son nom, les personnes ou « Toute la liste »), et « Ne plus suivre » au bout ; aucune maquette ne la dessine. | Seul |

## Durcir la dépense (ticket 129)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3Admin` | « Les plafonds » n'a de jauge que pour les emails du jour (sur 100) et du mois (sur 3 000), l'écriture en lilas à 70 %. Les requêtes du jour et la dépense du mois sont une ligne qui ouvre le tableau de bord de Cloudflare (Q-039, B ; la lecture ici vient avec le ticket 127). « À 70 % d'un plafond, un email te prévient. » plutôt que « tu es prévenu » : une tournure neutre. | Julien (Q-039) |
| `V3Admin` | « À traiter et à surveiller » : quatre chiffres du jour de plus (les requêtes refusées pour débit, les connexions échouées, les emails rejetés, les erreurs du serveur). « Adresses qui ont refusé les emails » vient avec le ticket 130. Pas de phrase « Une pastille : … Un chiffre : … » : elle explique l'écran. | Seul (la règle du 24 novembre) |
| `V3Admin` | La phrase sous « En cas d'urgence » dit que les emails se suspendent tout seuls quand **ceux du mois** atteignent leur plafond, comme le ticket, et non quand la dépense l'atteint : l'application ne voit pas la dépense (Q-039). | Le ticket |
| `V3Admin` | Les chiffres de tête, « Ce qui tourne tout seul » et la version en ligne attendent le ticket 127. | Le ticket |
| `EnvoiSuspendu` | Sur « Envoyer par email » et sur le rappel de Devine qui. « Partager les liens » ouvre le suivi du Secret Santa, d'où chaque lien se partage depuis le téléphone. | Seul |

## Ne plus recevoir d'emails (ticket 130)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `StopEmail` | Le pied se pose sous chaque email, hors connexion : la phrase du premier email (« Ce que l'application sait de toi : ton prénom et cette adresse, donnés par Camille. Rien d'autre. ») seulement au premier email à l'adresse, et sans « donnés par » quand l'application ne sait pas qui l'a donnée ; « Signaler cet envoi » seulement sous ce qu'un organisateur envoie lui-même. « Ce que l'application fait de tes données » attend le ticket 131. | Seul |
| `StopDemande`, `StopConfirme` | Sans le sélecteur de langue ni le lien des données (ticket 131). « Non, je garde les emails » mène à l'accueil. Après « Annuler », la page repose la question. | Seul |
| `StopSaisie` | L'avis est une carte lilas sous le champ, sans le bouton « Partager son lien » : la fiche a déjà ses façons de partager. Aussi sous l'ajout d'une personne, l'invitation à tenir une liste et le partage d'une liste par adresse. | Seul |
| `StopEnvoi` | « Envoyer par email » garde sa liste d'une seule pièce : la personne bloquée y est décochée, « A demandé à ne plus recevoir d'emails » sous son nom, sans « Ajouter ». Les deux titres « Recevront l'email » et « À prévenir autrement » ne sont pas là. | Seul |
| — | `/admin/envois-signales` n'a pas de maquette : une carte par événement, le nombre de signalements et la date du dernier, qui a envoyé, et « Couper ses emails ». | Seul |

## La connexion par code (ticket 123)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `ConnexionCode` | « Tape ton code » remplace, sur la page de connexion, l'écran « Lien envoyé », dans l'application installée seulement. Les six cases sont dessinées au-dessus d'un seul champ (`autocomplete="one-time-code"`) : le téléphone propose le code de l'email, et un collage remplit les six. Pas de phrase « Il se valide tout seul au sixième chiffre » : elle explique l'écran. Sans le sélecteur de langue de l'en-tête. | Seul (la règle du 24 novembre) |
| `ConnexionCode` | Le bouton de l'adresse dit « Recevoir un code » dans l'application installée ; dans un navigateur, rien ne change. | Seul |
| `ConnexionCodeEmail` | Sans « Ce que l'application fait de tes données » (ticket 131), ni le pied « Ne plus recevoir d'emails » : un email de connexion part toujours (ticket 130). | Le ticket 130 |

## Une date dans un seul champ (ticket 160)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3FeteNouvelle`, `ProcheNaissance` | Le champ est `UInputDate` de Nuxt UI, habillé comme nos champs (52 px, l'arrondi de 14 px) ; ses segments se lisent « jour », « mois », « année » dans la langue de l'application. Une date hors de ses années (ou à venir, pour une naissance) remplace la date en toutes lettres par « Une date entre 2026 et 2028. » (ou « Une date déjà passée. »), en rouge, et « Valider » reste éteint. | Seul (la spec dit « refusée par nous », pas comment) |
| — | La date d'un Secret Santa (depuis son suivi ou ses réglages), la date d'une liste et la date de l'événement dans ses réglages ouvrent chacune **une page** (`AdminDatePage`), et non plus un calendrier dans un panneau : « le même champ partout », et un panneau ne porte jamais de champ (`regles-d-ecran.md`). Aucune maquette ne dessine ces pages : celle de `ProcheNaissance`, avec ce que disait le panneau sous le champ. | Seul (la spec) |

## L'application installée (ticket 124)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `Installer` | Un panneau du bas, sur l'accueil ou depuis « Me prévenir », plutôt qu'une carte sur l'accueil ; « savoir tout de suite quand ton enveloppe t'attend » plutôt que « être prévenu » (tournure neutre). Sur Android, un seul bouton « Installer » à la place des trois gestes. | Seul |
| `NotifAutoriser` | Titre « Des notifications sur ce téléphone ? » plutôt que « Être prévenu sur ce téléphone ? » (tournure neutre) ; « Tu pourras changer d'avis dans « Me prévenir » » plutôt que « dans « Mon compte » », là où est l'interrupteur. | Seul |
| `NotifReglage` | « Sur ce téléphone » n'apparaît que sur un téléphone : « Installer l'application » dans un navigateur, l'interrupteur « Notifications » (« Tout de suite, quand quelque chose presse », Q-041) une fois installée ou là où le navigateur le permet. Pas de lien « Installer l'application sur un autre téléphone ». | Seul |

## Au tirage, l'application prévient chacun (ticket 169)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `Suivi` | Le premier chiffre « sans adresse email » compte aussi ceux qui ne reçoivent pas d'emails (adresse qui a refusé, compte réglé sur « Aucun email ») : eux aussi reçoivent leur lien à la main ; il dit alors « à prévenir à la main » (Q-042). Quand l'envoi a échoué, le bloc dit « Les emails ne sont pas partis », avec « à prévenir » comme premier chiffre et « Renvoyer les emails » ; aucune maquette ne le dessine. Les séries repliées (plus de douze personnes) gardent leur titre « Pas encore envoyé ». | La conception (Q-042) |
| `Envoi` | « Ajouter son adresse email » est une ligne qui ouvre le champ dans le panneau, comme avant le ticket (le champ en ligne d'une fiche), et non une page. Une fois l'adresse enregistrée, l'email du tirage part et le panneau se ferme. | Seul |
| `SelectionEmail` | Pas redessinée : le titre devient « Envoyer un rappel », le bouton « Envoyer N rappels », et sont cochés d'avance ceux qui ont une adresse et n'ont pas encore ouvert. | Le ticket |

## Les données personnelles (ticket 131, commencé)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `Connexion`, `ConnexionCreer` | La ligne « Ton adresse sert à te connecter… » est là, sans le lien « Tes données, en clair » : la page n'est pas publiée tant que l'adresse de contact n'existe pas. | Julien (pas de page sans l'adresse) |
| `CompteDonnees` | « Ce que l'application sait de moi », « Une question ? Écris à Julien » et la ligne de la CNIL n'apparaissent que si l'adresse de contact est dans la configuration (`NUXT_PUBLIC_CONTACT_EMAIL`) : sans elle, ni la page publique ni son lien. « Télécharger mes données » enregistre le fichier tout de suite et le dit par un message. | Julien (pas de page sans l'adresse) |
| `CompteDonnees` | « Supprimer mon compte » mène à une page (aucune maquette ne la dessine) : ce qui est effacé, ce qui reste, le mot à écrire, un bouton rouge qui ne s'allume qu'une fois le mot écrit. Un événement que j'organise seul·e, avec d'autres dedans, empêche la suppression : la page le dit. | Seul |

## Ce que les gens publient : signaler, retirer, les règles d'usage (ticket 132)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `Signaler` | Le « Signaler » est une ligne discrète (drapeau, 13 px) au pied des pages ouvertes par un lien, pas un lien de la maquette ; il mène à la page `/signaler`. Le lien « Les règles d'usage » n'y est que si l'adresse de contact est configurée (la page est en 404 sans elle). | Julien (pas de page sans l'adresse) |
| `Signaler`, `SignalerEnvoye` | Les motifs sont la liste de choix du design system (rangées blanches, rond de choix), pas des cartes à part ; le bouton « Envoyer le signalement » est le bouton plein du design system. | Seul |
| `AdminSignalements` | Les signalements sont des listes du design system (« À traiter · 2 », « Traités ») ; la pastille « Nouveau » / « 2 signalements » est la valeur à droite de la ligne, comme les autres lignes d'administration. L'onglet « Admin » n'a pas de pastille avant le ticket 127 : la ligne « Signalements » de « À surveiller » porte le nombre. | Seul |
| `AdminSignalement` | « Ce qui est signalé » dit seulement si une adresse a été laissée, jamais laquelle. Pour une page d'événement (une page de participant, `/rejoindre/…`) la décision « Arrêter le lien public » devient « Couper les emails de cet événement » (Q-049). Un signalement traité se rouvre avec « Revenir sur la décision ». | Seul |
| `ModerationEmail` | Sans adresse de contact, l'email ne dit ni « réponds à cet email » ni où lire les règles d'usage (Q-050). Il part comme un email de connexion : sans le pied des autres emails. | Seul |
| `V3ListeLienArreteRepliee`, `V3ListeLienArrete` | La barre est celle de la liste : sa phrase rouge « Lien public arrêté », « Pourquoi ? » à la place de « Modifier », la raison dans un cadre corail (les jetons `primary-tint` et `primary-ink`), « Tout le monde » grisé avec un cadenas. « Les règles d'usage » et « Contester » n'y sont que si l'adresse de contact est configurée. La ligne de « Quoi de neuf » (« Le lien public de « Noël » a été arrêté ») et l'email ouvrent la barre déroulée (`?pourquoi=1`). | Seul |
| `Regles` | Les cinq règles de la maquette, plus une phrase sur les enfants (15 ans, décidé par Julien le 25 novembre 2026). La page est en 404 sans l'adresse de contact. | Julien (pas de page sans l'adresse) |
| `CompteCreerRegles` | La phrase « En créant ton compte, tu acceptes les règles d'usage » n'apparaît que si l'adresse de contact est configurée. | Julien (pas de page sans l'adresse) |

## Une icône devant chaque titre de « Tes données, en clair » et de « Mentions légales »

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `Confidentialite` | Chaque titre de section porte une petite icône Lucide (œil, serveur, ajout de personne, bébé, nuage, horloge, bouclier) ; la maquette n'en a pas. `UiSectionTitle` prend pour cela une propriété `icon`. Les sections sont aussi plus espacées que sur la maquette. « Mentions légales » (pas de maquette) suit le même principe : utilisateur, nuage, enveloppe, bouclier. « Les règles d'usage » (`Regles`) aussi : interdit, enveloppe, drapeau, âge, poignée de main, bulle. | Julien, le 27 novembre 2026 |

## Brancher ton IA (ticket 133)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `AssistantAutoriser` | Trois permissions et non deux : « Cocher pour moi » est ajoutée, comme le dit `docs/spec/v3/assistant.md`. « Lire » reste cochée et grisée. | Seul |
| `AssistantAutoriser` | Une ligne de plus sous la phrase d'ouverture : « Tu reviendras sur {hôte}. » (l'hôte de l'adresse où l'IA enregistrée renvoie la personne, ou le nom d'application). C'est la seule défense contre une IA qui se donnerait un faux nom : la personne voit où elle sera renvoyée avant d'autoriser. Sans nom donné par l'IA, la phrase dit « Mon IA ». | Seul |
| `AssistantAutoriser` | « Autoriser » et « Refuser » renvoient l'IA à son adresse, avec son code ou son refus : la personne retourne dans son IA, sans rien copier (Q-051, B). Une demande plus vieille d'un quart d'heure, ou déjà répondue, dit « Cette demande n'existe plus. Retourne dans ton IA et recommence. » | Seul |
| `CompteAssistants` | Pour le super-admin seulement, un bouton « Essayer avec une clé » sous l'adresse, dans le cadre en pointillés du super-admin ; il mène à l'écran de la clé (les mêmes permissions, la clé montrée une fois). Les autres comptes n'ont que l'adresse à donner à leur IA. | Julien, le 27 novembre 2026 |

## « Qui a fait ça, et pourquoi ? » (ticket 126)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `APropos` | La phrase « un tirage que même l'organisateur ne peut pas regarder » devient « un tirage que la personne qui organise ne regarde pas, sauf en dernier recours » : l'organisateur peut regarder un résultat à la fois (README 8.7), et aucun écran ne dit « même l'organisateur ne voit pas » sans cette précision (ticket 131). Tournure neutre aussi (Q-053). | Seul |
| `APropos` | Un bloc dont l'adresse manque dans la configuration n'est pas montré : « Mon métier » garde son texte mais perd « Tu as un projet ? Parlons-en. » et les deux boutons tant qu'aucun profil n'est donné ; « Un café ? » disparaît sans adresse de dons ; « Écris-moi » sans adresse de contact. | Le ticket |
| `APropos` | L'icône de Julien est le rond d'un avatar (🎅 sur fond ciel), de 80 px, comme la maquette ; pas de photo. | Julien, le 25 novembre 2026 |
| `MenuAvatarOuvert` | « À propos » est une ligne du menu, avec l'icône Lucide `info`, entre « Langue » et « Se déconnecter ». | Seul |

## Le tableau de bord du super-admin (ticket 127)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3Admin` | La phrase « Une pastille : quelque chose attend ta décision. Un chiffre : à regarder de temps en temps. » sous « À traiter et à surveiller » n'y est pas : elle explique comment l'écran marche (`CLAUDE.md`, « le moins de phrases possible »). La phrase de la période (« Le grand chiffre compte depuis le début… ») y reste : elle dit ce que les chiffres comptent. | Seul |
| `V3Admin` | « Version en ligne » est une ligne de « Ce qui tourne tout seul », comme la maquette, et non un bloc à part comme le dit le ticket : le ticket parle de sept blocs, la maquette en dessine six. | Seul |
| `V3Admin` | Les heures s'écrivent comme le navigateur les écrit (« 08:02 »), pas « 8 h 02 ». « Le plus récent : il y a 2 h » vient de `Intl.RelativeTimeFormat`. | Seul |
| `V3Admin` | Le bloc « Comptes inactifs » (la purge du ticket 131) s'ajoute aux trois tâches de la maquette ; les quatre interrupteurs d'urgence (les assistants s'ajoutent aux trois de la maquette) gardent leurs lignes. | Seul |
| `V3Admin` | Sans le jeton de Cloudflare, la jauge « Requêtes, aujourd'hui » n'est pas montrée ; la ligne qui mène à Cloudflare reste. **Pas de jauge « Dépense, ce mois »** (ticket 181) : elle ne compterait que les requêtes, ni le calcul ni D1, et serait plus basse que la facture. | Julien, les 25 et 28 novembre 2026 (Q-039, Q-055) |

## « Quoi de neuf » dans l'ordre d'arrivée (ticket 178)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3QuoiDeNeufEffacer` | Le panneau « Effacer » (rouge, 96 px) est un vrai bouton, sous la ligne : il se montre quand on glisse la ligne, ou quand le bouton reçoit le focus au clavier. Il porte une icône Lucide de corbeille. Un lecteur d'écran le lit « Effacer : » et le texte de la ligne. | Seul |
| `V3QuoiDeNeuf` | Le rond de réglages est une icône Lucide de curseurs (`sliders-horizontal`), nommée « Me prévenir ». « Tout effacer » disparaît quand la liste est vide. | Seul |
| `V3QuoiDeNeufEffacer` | La ligne « supprimé » garde son point rouge jusqu'à ce qu'on l'efface : il n'y a rien à ouvrir pour l'éteindre, et la règle dit qu'un point ne s'éteint pas en ouvrant « Quoi de neuf » (Q-056). | Seul |

## La page de présentation et la connexion (ticket 125)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `LandingDesktop` | Les captures sont de vrais écrans de la V3 pris par `scripts/landing-captures.ts` sur les données d'essai, à 390 px, en trois langues, et non les maquettes réduites. L'écran du palmarès est celui de « Devine qui » (`/admin/…/palmares`), vert, plus un second écran du même récit : la maquette montre un écran rouge. | Seul |
| `LandingDesktop` | Le bloc « Un tirage vraiment secret » montre la page d'un événement (« Le Secret Santa », « Tu l'organises »), pas l'enveloppe à ouvrir : la capture ne clique jamais « Découvrir » (`CLAUDE.md`). Le premier téléphone du haut montre l'accueil d'un compte. | Seul |
| `Landing` | L'encadré « Tu as reçu un lien personnel ? » n'est pas un lien (la maquette pointe vers `#aide`, qui n'existe pas) : il dit seulement quoi faire. | Seul |
| `Landing`, `Connexion`, `ConnexionCreer` | Les liens « Tes données, en clair », « Les règles d'usage » et « Mentions légales » du pied, et celui du bloc « Tes données », ne s'affichent qu'avec l'adresse de contact de la configuration : sans elle, leurs pages répondent 404. « Qui a fait ça » est toujours là. | Seul |
| `Landing` | Les icônes de « Et aussi » (téléphone, cloche, clé, historique, langues) sont des icônes Lucide choisies : la maquette ne les nomme pas. Le pied met les trois langues en mots, comme la maquette ; la langue en cours est en gras. | Seul |
| `ConnexionCreer` | La phrase « En créant ton compte, tu acceptes les règles d'usage » (ticket 132) reste sous le bouton : la maquette ne la dessine pas, mais le ticket 132 la demande. Les astérisques des champs sont retirés, comme sur la maquette. | Seul |
| `Connexion` | Le titre « Under the Tree » passe à 26 px quand l'onglet « Créer un compte » est ouvert, comme sur `ConnexionCreer`. | Seul |
| `V3FeteRejoindre` | La même forme de formulaire que la connexion (sans cadre, champ et bouton de 56 px, une ligne sous l'adresse) vaut pour l'invitation à un Secret Santa, qui partage le composant. | Seul |

## Les listes sans nom des autres sur l'accueil (28 novembre 2026, Q-057)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3Accueil` | Une liste qui n'est pas à moi, sans personne désignée et sans teneur dont on connaît le prénom, n'est pas montrée sur l'accueil, avec ou sans idées (la mienne l'est toujours) ; la page de l'événement les montre toutes. Une liste sans prénom à nommer prend son propre titre, sinon « Une liste de cadeaux », jamais « La liste de » tout seul. | Julien, le 28 novembre 2026 |

## Qui tient la liste, sur la page par son lien (28 novembre 2026, Q-058)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3Liste`, `ListeVisiteur` | Sous la date, pour qui ne tient pas la liste (et sauf pour une liste sans personne, qui le dit déjà dans « La liste de Karim ») : les icônes de ceux qui la tiennent et « Tenue par Hugo et Camille », en 14 px gris. Seuls les prénoms connus. Aucune maquette ne la dessine. | Julien, le 28 novembre 2026 |

## Un prénom pour tout le monde (ticket 180)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3Prenom` | La page garde le cadre des écrans d'avant la connexion (`AuthScreen`) : le nom de l'application au milieu, le choix de la langue à droite, les pages publiques en pied, comme la connexion. Le champ est celui du reste de l'application (`UFormField`, 56 px de haut). Pas de retour, pas d'onglets. | Seul |
| `V3Prenom` | Une session « adresse prouvée » (lien ou code d'une adresse sans compte) est renvoyée ici par toute autre page, hors `/login` : on peut y redemander un lien. Elle garde l'adresse une heure, dans le cookie scellé : passé ce délai, il faut redemander un lien. | Seul |
| `V3Prenom` | La page où l'on allait (`?next=`) n'est reprise que si le lien l'a transportée ; une personne qui ouvre une autre page à la main revient à l'accueil. | Seul |
| `Connexion` | Le formulaire ne dit jamais si une adresse a un compte : l'adresse neuve et l'adresse connue reçoivent la même réponse. L'onglet « Créer un compte » garde son champ prénom : le compte naît au lien avec ce prénom. | Julien, le 28 novembre 2026 |
| `AdminGroupeNouveau` (le formulaire « Nouvel événement » du super-admin) | Un champ « Prénom du premier organisateur » apparaît sous l'adresse dès qu'une adresse est écrite, obligatoire : l'adresse seule ne suffit plus (un compte naît avec son prénom). Il dit « Celui que verront les membres. Un compte qui existe déjà garde le sien. » Rien dans la maquette. | Seul (ticket 180, Q-059) |
| `ListeConnexion` (la page de l'adresse pour cocher) | La phrase « Sans prénom, tu coches en anonyme. » est retirée : elle n'est plus vraie (le prénom vient après le lien si on ne l'a pas écrit ici). Le champ prénom, facultatif, reste pour cocher ; la page pour suivre n'en a toujours pas. | Seul (ticket 180, Q-059) |
| `ListeRejoindre` (l'invitation à un Secret Santa) | Pour une adresse neuve, le prénom est demandé à `/prenom` avant de revenir à l'invitation ; le champ « Prénom » de l'invitation reste, déjà rempli du prénom du compte, pour changer celui qu'on montre dans l'événement. | Seul (ticket 180, Q-059) |

## « Organiser », la quatrième permission (ticket 184)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `AssistantAutoriser`, `CompteAssistants` | La quatrième case « Organiser » est décochée au départ, comme la spec le dit ; « Mes IA » la nomme avec les autres permissions de l'IA (« Lire, Modifier, Cocher pour moi et Organiser »). | Seul |
| `CompteAssistants` | Les phrases « A créé l'événement… », « A préparé le Secret Santa… de …, N participants », « A changé les réglages… », « A retiré un participant… » n'ont pas de maquette : elles suivent le ton des autres lignes. | Seul |

## Brancher ton IA, et les outils (ticket 183)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `BrancherIA`, `BrancherIAOutils` | Une icône Lucide devant chaque titre de section, des sections espacées (`gap-9`) et le même style que « Tes données, en clair » : la maquette n'en a pas, Julien les a demandées sur les pages publiques le 27 novembre 2026. | Julien |
| `BrancherIA` | Les textes des quatre permissions sont ceux de l'écran d'autorisation (`assistant.perms.*`, `assistant.permHint.*`), comme le ticket le dit : ils diffèrent un peu de ceux de la maquette (« Tes listes, celles de tes événements, où en sont tes Secret Santa » au lieu de « …, tes proches, ce que tu offres »). Les quatre lignes « Ce qu'elle ne pourra jamais faire » sont celles de la maquette. | Seul |
| `BrancherIA` | Une icône par permission (œil, crayon, main au cœur, calendrier) devant son nom, pour que les quatre lignes se distinguent. | Seul |
| `BrancherIAOutils` | La page ajoute « Les limites » et « Les refus » de `ia-la-doc.md`, comme le ticket le dit ; la maquette ne les dessine pas. « Les mots » garde les trois mots de la maquette (« Liste », « Ligne », « Cocher »), pas le quatrième de la source (« Événement »). | Seul |
| `BrancherIAOutils` | Les limites disent « 50 appels d'Organiser dont 2 événements et 2 Secret Santa par jour et par IA », ce que fait le code, et non « 50 écritures » comme la source. `create_event` n'a pas de paramètre `emoji` : l'application n'en donne pas (Q-060, Q-061). | Seul |
| `BrancherIA` | « Tes données, en clair » et la ligne de contact ne se montrent qu'avec l'adresse de contact configurée (leurs pages répondent 404 sans elle). Le pied est celui des pages publiques (`HomePublicNav`). | Seul |

## La page de présentation, l'accroche et l'IA (ticket 185)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `Landing`, `LandingDesktop` | Les bulles de la section IA prennent `bg-lilac-50` (#f8f3fe) au lieu de #f3ecfb : la teinte la plus proche des jetons. | Seul |
| `LandingDesktop` | Sur ordinateur, les bulles sont rendues deux fois (une seule visible selon la largeur) pour tenir à la fois la carte du téléphone, où elles s'insèrent entre le texte et la phrase « Tu retrouves tout… », et la colonne de gauche de l'ordinateur. | Seul |
| `Landing` | L'image de l'emoji 💬 (`public/emoji/1f4ac.png`) est copiée à la main : `pnpm emoji:copy` ne tourne plus (alias `#shared/i18n` que Node ne résout pas, déjà cassé avant le ticket 125). | Seul |

## Ouvrir aux moteurs de recherche (ticket 187)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| — | La carte de partage (`public/landing/og-<langue>.png`, 1200 × 630) montre le sapin en emoji (l'image de 64 px agrandie à 128 px : l'application n'a pas de plus grande) à côté du nom, puis l'accroche et sa ligne. Elle se refait sans serveur par `pnpm og:images`. | Seul |
| — | Pas de `hreflang` dans le sitemap : la langue ne vient pas de l'adresse (Q-062). | Seul |

## La barre de la page de présentation reste en haut (30 novembre 2026, Q-063)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `Landing` | Sur téléphone, la barre est collée en haut et porte « Se connecter » : le nom est à gauche (et non au centre), « FR » et « Se connecter » à droite. Sa maquette n'a ni l'un ni l'autre. Un lien « Aller au contenu » vient en premier pour le clavier, et la barre est aussi fondue en haut de page, blanche dès qu'on défile, et les liens sont dans un repère « Menu principal ». | Julien, le 30 novembre 2026 |
| `LandingDesktop` | La barre est collée en haut. Tout en haut de la page elle est fondue dans le fond, sans filet ; dès qu'on défile elle passe blanche, avec un filet et une légère ombre, pour bien lire (fondu de 200 ms, sans animation si la personne les réduit). Son contenu ne change pas. | Julien, le 30 novembre 2026 |

## « Brancher ton IA » en deux versions (ticket 188)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `BrancherIA`, `BrancherIAConnecte` | Les sections sont des cartes blanches de 28 px de rayon, comme la maquette, sans icône devant les titres (les pages publiques d'avant en ont : la maquette n'en a pas ici). | Seul |
| `BrancherIAConnecte` | La liste des permissions d'une IA branchée se dit « Lire, modifier, cocher pour moi » (les noms entiers des permissions, comme « Mes IA ») : la maquette écrit « cocher ». Pour un allemand, les mots gardent leur majuscule. | Seul |
| `BrancherIAConnecte` | Une IA qui ne s'est pas nommée s'appelle « Mon IA », comme sur l'écran d'autorisation. Pendant que la liste se charge, la carte n'affiche que son titre et le lien « Gérer dans « Mes IA » ». | Seul |
| `BrancherIAOutils` | La page garde, sous ses deux paragraphes, les trois lignes que `/ia` n'a plus : « Adresse », « Protocole » et « Connexion » (la source `ia-la-doc.md` les a ; la maquette ne les dessine pas). | Seul |
| `BrancherIA` | `?next=/ia` est ajouté à la liste des retours autorisés après une connexion (`safeNext`), seulement ce chemin exact. | Seul |

## La page de présentation : vrais écrans, bulles, mots plus légers (ticket 190)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `Landing`, `LandingDesktop` | « Le jeu » dit « La petite touche de fun en plus… » (le texte de la maquette) et non « Le petit truc en plus » (le tableau du ticket) : la maquette, republiée après, est la référence. | Seul |
| `LandingDesktop` | Le second téléphone du bloc « Devine qui » montre la même capture que celui du haut (la première image du palmarès, « Qui offrait à qui ? »). Les images suivantes montrent qui a gagné quoi : elles restent une surprise. | Julien, le 30 novembre 2026 |
| `Landing` | Les bulles de l'IA sont des messages envoyés : à droite, `bg-lilac-800` (`#5f37a6`), blanc en gras, coin en bas à droite à 6 px, 250 px au plus, comme sur `/ia` (ticket 188). | Julien, le 30 novembre 2026 |
| `LandingDesktop` | La barre d'état de chaque téléphone prend la couleur du haut de sa capture, lue dans l'image (`public/landing/bars.json`) : le vert du palmarès (`#085a43`) sous une barre verte, la crème de l'application sous une barre crème. Le texte de la barre se choisit par contraste. | Julien, le 30 novembre 2026 |
| `Landing` | Dans « Les données », « Qui a fait ça › » est à côté de « Tes données, en clair › », sur la même ligne (il se replie sur deux lignes si la place manque). | Julien, le 30 novembre 2026 |
| `LandingDesktop` | « Et aussi » : cinq cartes, trois en haut et deux centrées en bas. | Julien, le 30 novembre 2026 |
| `Landing` | « Qu'est-ce qu'il reste à offrir à Mamie ? » garde une espace insécable avant le point d'interrogation, pour que le « ? » ne reste pas seul sur une ligne. | Seul |

## « Un tirage vraiment secret » dit l'accès de dernier recours (30 novembre 2026, Q-065)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `Landing`, `LandingDesktop` | La phrase est « Chacun découvre son nom sur son téléphone. Même l'organisateur ne sait pas qui offre à qui, sauf s'il regarde un résultat : tout le monde le voit. » : la maquette s'arrête à « …offre à qui. », ce qu'interdit la règle de Julien du 25 novembre 2026 (ticket 131) sans la précision de l'accès de dernier recours. | Claude Code (Q-065), à confirmer par la conception |

## Une nouveauté n'arrive qu'une fois (30 novembre 2026, ticket 191)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `NotifReglage` | La phrase de « Ce qui presse » est celle du ticket 191 : « Ton enveloppe t'attend, une invitation, quelqu'un te demande des idées : ces emails-là partent tout de suite, même avec le résumé. Sur un téléphone où les notifications sont activées, ils arrivent là, et pas par email. » La maquette dit encore « …partent quand même tout de suite, sauf si tu as déjà vu la nouveauté. ». | Julien, le 30 novembre 2026 |
| `NotifReglage` | « Tout de suite » dit toujours « Un email à chaque nouveauté » : avec un téléphone qui reçoit les notifications, ce qui presse arrive là et pas par email, le reste (ce qui ne va jamais sur un téléphone) part par email. La phrase de ce choix n'a pas changé (la conception peut la préciser). | Claude Code, à confirmer par la conception |

## Un choix dans un panneau : toucher suffit (30 novembre 2026, ticket 193)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3ChoixLangue` | `UiChoiceSheet` est partout une liste de boutons de 56 px au moins (17 px, un trait fin entre deux, `border-divider`), le choix en cours en gras `text-primary-ink` avec une coche rouge à droite et `aria-current="true"`. La maquette ne montre que des libellés : une ligne peut aussi porter un mot d'aide (13 px, gris, sous le libellé) et une icône avant la coche, comme les anciens choix du panneau (années à éviter, liste du Secret Santa). | Seul |
| `V3ChoixLangue` | Le panneau garde la poignée et le titre de `UiSheet` (32 px d'arrondi en haut) ; il se ferme en le glissant, en touchant à côté ou avec « Échap ». Le focus arrive sur la ligne en cours. | Seul |

## « Organiser un Secret Santa » mène à « Pour quelle occasion ? » (30 novembre 2026, ticket 196)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `Landing`, `LandingDesktop` | Le bouton « Organiser un Secret Santa » arrive sur `/e/nouvelle?pour=secret-santa` (la page « Pour quelle occasion ? ») pour tout le monde, y compris un compte qui organise déjà : la feuille « Un Secret Santa » de « Créer » n'est pas une adresse et ne peut pas porter le `next` de la connexion. | Claude Code |

## Deux animations au défilement sur la page de présentation (30 novembre 2026, Q-069)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `LandingDesktop` | Les téléphones dessinés arrivent en pivotant (38° au lieu de 16°, 40 px plus bas, à moitié transparents) et se posent dans leur pose dessinée quand leur bord haut arrive à 55 % de la hauteur de la fenêtre ; ils repartent en arrière si l'on remonte. Écran large seulement, sans « mouvement réduit ». La maquette est fixe. | Julien, le 30 novembre 2026 |
| `Landing`, `LandingDesktop` | Les trois bulles de l'IA viennent l'une après l'autre (0,8 s entre deux, glissées de la droite en 0,3 s) quand la section est vue, et restent. Le texte est dans la page dès le début ; sans script ou avec « mouvement réduit », elles sont toutes là. La maquette les montre déjà posées. | Julien, le 30 novembre 2026 |

## Les animations de la page de présentation, suite (30 novembre 2026, tickets 198 et 199)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `LandingDesktop` | À la sortie par le haut (bord haut sous 15 % de la hauteur), un téléphone pivote dans l'autre sens (38°), monte de 36 px et s'efface à moitié ; il flotte aussi avec le défilement (8 px, 1,2°, décalé d'un téléphone à l'autre), les deux du haut compris. Même condition qu'à l'arrivée : écran large, sans « mouvement réduit ». La maquette est fixe. | Julien, le 30 novembre 2026 |
| `Landing`, `LandingDesktop` | Les trois bulles de l'IA font place à une conversation en boucle : la demande se tape à la main dans un champ, part en bulle violette, trois points, la réponse en bulle claire (trois réponses ajoutées, `landing.ai.r1` à `r3`), pause, échange suivant, effacement après le troisième. Elle ne tourne que vue à 60 % et onglet visible ; avec « mouvement réduit » ou sans script, les trois échanges sont posés. Les échanges sont aussi écrits hors de l'animation pour les lecteurs d'écran. La maquette montre trois bulles. | Julien, le 30 novembre 2026 |
| `Landing`, `LandingDesktop` | La barre du haut n'a plus de choix de langue (celui du pied de page reste). | Julien, le 30 novembre 2026 |
| (aucune) | « Ajouter quelqu'un » : toucher une pastille au prénom d'une personne déjà sur la liste ouvre un panneau de choix (« Anaïs, c'est toi ? », « Oui, c'est moi », « Non, ajouter »). Pas encore de maquette (Q-070). | ticket 203 |

## Reprendre une liste de cadeaux (ticket 204)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3TirageReprendre`, `V3ListeReprendre` | Le panneau n'a pas d'intitulé « Ou en créer une » : sa dernière ligne dit « Créer une nouvelle liste de cadeaux » (la maquette : « Une nouvelle liste de cadeaux »), comme `listes.md`. Voir Q-077. | Seul (la spec) |
| `V3ListeRepriseFaite` | Pas de message « « Noël 2026 » est aussi visible ici » : la ligne « Ma liste de cadeaux · aussi : … » apparaît, comme `listes.md` (« Pas de message »). Voir Q-077. | Seul (la spec) |
| `V3TirageReprendre` | Le panneau s'ouvre à la touche de la tuile « Ma liste de cadeaux » (un bouton, pas une ligne qui mène à `V3ListeSecret`). Une fois la liste reprise, la page du tirage ouvre la liste (la maquette mène à la page de l'événement). | Seul |
| `V3TirageReprendre`, `V3ListeReprendre` | Seules les listes publiées sont proposées : un brouillon n'est que dans l'occasion pour laquelle il est fait. Depuis mon Secret Santa, seulement celles où je figure. Voir Q-077. | Seul |
| `V3ListeRepriseFaite` | La ligne de la liste reprise dit « Ma liste de cadeaux » ou « La liste de … » selon la règle des lignes (`lignes.md`), pas « Ma liste de cadeaux » pour toute liste que je tiens. « aussi : … » n'apparaît qu'avec des idées dessus (`heldLine`). | Seul |
| `V3PartageLienCopie` | Le message « Lien copié. Qui l'ouvre rejoint {occasion}. » ne s'affiche que pour une liste partagée avec les membres ; pour une liste que quiconque a le lien ouvre, le bouton dit « Copié » comme avant (ce lien ne fait rejoindre personne). Voir Q-077. | Seul |


## L'accueil repensé (ticket 205)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3AccueilOccasions` et les cinq autres | Un point rouge sur une tuile, une boîte ou une carte quand quelque chose est nouveau (ton enveloppe, le jeu, le palmarès, un cadeau coché) : la règle « un point rouge a toujours sa ligne dans Quoi de neuf » (ticket 142) tient. Les maquettes n'en montrent que sur les têtes. | Seul |
| `V3AccueilAvantTirage` | « Le tirage · Le 1er déc. » dit « Pas encore fait » : aucune date de tirage n'existe. Voir Q-078 (la maquette est corrigée sur « 8 participants » et « Lancer le tirage » sans sous-titre). | Seul |
| `V3AccueilOccasions`, `V3AccueilGrandParent` | Les décomptes au-delà de 60 jours disent la date (« 8 févr. »), en deçà « dans 12 jours » : la maquette ne dit pas où elle bascule (52 jours se compte, 68 se date). Voir Q-079. | Seul |
| `V3AccueilOccasions` | « Plus tard » et « Bientôt » : « Plus tard » n'existe plus (chaque panneau dit sa date, les maquettes n'en ont pas) ; « Bientôt » (l'anniversaire d'un proche) reste après le premier Noël. Voir Q-078. | Seul |
| (aucune) | « Préparer Noël 2027 » (organisateur) est une boîte jaune et « Reprendre ma liste de cadeaux de l'an dernier » une boîte violette, dans le panneau. Voir Q-078. | Seul |
| (aucune) | L'icône (la tuile) d'un événement n'est plus sur l'accueil : les panneaux n'en ont pas. | Seul (les maquettes) |
| `V3AccueilApresNoel` | La tuile dorée dit « Le palmarès » et, dessous, le nom de l'occasion en entier (« Bureau, 3e étage », coupé s'il est long). Après la date, un Secret Santa sans palmarès ne laisse rien ; sans palmarès du tout, le panneau ne garde que « Revoir … ». | Seul |
| Nuxt UI | Un jaune entre dans les jetons (`--color-disc-honey-*`, `--color-ink-honey` de `main.css`) : il dit « organiser ». Les dégradés de tuiles de 205 et le corail franc ont disparu (ticket 209). | Seul (les maquettes) |

## L'accueil : emojis et effet cliqué (ticket 209)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| Les maquettes de l'accueil | Le carrousel « Qui veut quoi ? » ne rogne plus le liseré blanc, l'ombre ni le point rouge des têtes : la rangée a de l'air en haut et en bas, compensé par des marges négatives. | Julien (2 décembre 2026) |
| Toutes | L'effet cliqué d'une boîte : fond `#f5eeeb` (la maquette dit « légèrement grisé »). Les boîtes et la carte d'une liste seule le prennent aussi. | Seul |
| `V3OrganiserSansSecret` | La boîte « Organiser un Secret Santa » de la page « Organiser » prend le style de l'accueil (blanche, ✉️ sur rond corail), sans le dégradé corail de la maquette. Les tuiles de « Organiser » prennent aussi la règle de fond. | Seul |
| Toutes | Le point rouge d'une boîte ou d'une tuile en ligne est avant la flèche, au milieu de la hauteur ; dans une demi-tuile, en haut à droite sur la ligne de l'icône (spec). | Seul (la spec) |
| (aucune) | Les images de ✉️ 🕵️ 📣 🎲 🏆 ✏️ rejoignent `public/emoji` (`shared/utils/homeEmojis.ts`) ; celles de 🗓️ et des labels d'occasion (🎄 🎂 💍 🍼 🎉) s'y ajoutent au ticket 213. | Seul |

## « Organiser », la page d'une occasion (ticket 207)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3Organiser`, `V3OrganiserSansSecret` | Les listes pleines largeur (« L'occasion », « Les organisateurs ») reprennent `UiList` / `UiListItem` du design system : pastille ronde de 40 px et rangée de 60 px au lieu de 36 px et 58 px. | Seul |
| `V3Organiser` | Deux rangées que la maquette ne montre pas : « Pour » (anniversaire seulement) dans « L'occasion », et la liste « Organisateurs » (avec « Ajouter un organisateur ») avant « Supprimer ». Les retirer ferait perdre des gestes qui existaient. Voir Q-080. | Seul |
| `V3Organiser` | « Supprimer Famille Camille » n'est montrée qu'au super-admin, dans son cadre en pointillés : le serveur refuse la suppression à un organisateur. Voir Q-081. | Seul |
| `V3Organiser` | « Les années passées · 2025, 2024 » ouvre la plus récente ; les autres ne sont atteignables que par « Les événements passés ». Voir Q-082. | Seul |
| `V3Organiser` | « Devine qui » n'est une tuile que si l'organisateur participe (c'est sa page de joueur) ; sinon la carte n'a que « Le suivi », en ligne pleine. | Seul |
| `V3Organiser` | « Inviter quelqu'un » mène là où mène « Ajouter quelqu'un » de « Membres » (un seul endroit : tout droit ; plusieurs : un panneau ; aucun : « Membres »). La maquette n'a pas de cible. Voir Q-083. | Seul |
| `V3FeteQuitter` | « Quitter Famille Camille » n'est plus sur la page de l'occasion : c'est une rangée de la page de mon Secret Santa et de « Réglages de la liste de cadeaux » (la liste n'a pas de menu « … »). Panneau inchangé. Voir Q-084. | Seul |
| `V3FeteReglages` | Plus d'écran à part : fondu dans « Organiser » ; `/e/[fête]/reglages` mène à la page. | Julien (ticket 207) |

## Les captures de la présentation (ticket 208)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `LandingDesktop` (`TelV3AccueilOccasions`) | La capture `home` est l'accueil de Hugo sur les données d'essai : Noël 2026, le Secret Santa « Famille Camille, Chez Mamie », « Ma liste de cadeaux », « Qui veut quoi ? ». Les données d'essai n'ont ni l'anniversaire de Zoé ni les deux Secret Santa du panneau de la maquette. | Seul |
| `LandingDesktop` (`TelV3PartageMembres`) | La capture `list` est la liste de Camille publiée pour les membres de son occasion (« Famille Camille, Chez Mamie », 7 membres) : son titre est plus long que celui de la maquette et ses membres sont ceux des données d'essai. | Seul |
| `LandingDesktop` (`TelV3TirageVersListe`) | La capture `santa` n'est pas refaite : voir Q-086. | Seul |

## Le super-admin supprime une liste de cadeaux (ticket 202)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3AdminCompteListes` | La ligne d'une liste dit « 6 idées de cadeaux » et non « 6 idées » (jamais « idée » seule, ticket 206). La section n'est pas montrée quand le compte ne tient aucune liste de cadeaux. | Seul (la règle du ticket 206) |
| `V3AdminListe` | « Tenue par » ouvre la fiche du compte avec un seul teneur, « Visible dans » ouvre l'occasion avec une seule ; sinon la ligne n'a pas de chevron. « Visible dans » n'est pas montrée pour un brouillon. « 6 idées de cadeaux · 3 déjà cochées » : au zéro, « 0 déjà cochée ». Voir Q-089. | Seul |
| `V3AdminListe` | « Voir la liste de cadeaux telle que ses membres la voient » ouvre `/l/[jeton]` ; le serveur laisse le super-admin la lire sans l'inscrire à l'événement. Pas montrée sans lien. Voir Q-088. | Seul |
| `V3AdminListeSupprimer` | Le texte de confirmation a trois formes (idées et coches ; idées seules ; liste vide) et « recevra / recevront » ; aucun bouton d'annulation (le retour du panneau annule), comme la maquette. Voir Q-089. | Seul |
| `V3AdminSignalementSupprimer` | La maquette ne montre ni le bouton de la quatrième décision (« Supprimer la liste de cadeaux et prévenir ») ni la phrase du bas, remplacée par celle qui dit que c'est sans retour. Le signalement décidé n'a plus « Revenir sur la décision ». Voir Q-089. | Seul |

## « Devine qui » devient l'action (ticket 210)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `Devine*`, `V3TirageNouveau*`, `Landing*`, `Tel*` (tout ce qui nomme le jeu) | Les maquettes disent encore « Devine qui » et « Toutes les paires » ; le code dit « Qui m'offre ? » et « Qui offre à qui ? » (en anglais « Who's my Santa? » / « Who gives to whom? », en allemand « Wer wichtelt für mich? » / « Wer wichtelt für wen? »). Seuls les textes changent. | Julien (2 décembre 2026) |
| `V3TirageNouveau`, `DevineReglage` | Là où le mode n'est pas connu (titre de la carte du formulaire de création, du panneau de réglages, de la rangée « Le jeu » des réglages, journal, « Quoi de neuf », notifications, emails de fin et du palmarès, année passée, tableau de bord) : « Le jeu ». Voir Q-091. | Seul |
| `DevineEmailRappelEncore`, `DevineEmailRappelAuto`, `DevineEmailOrgaPoint` | Sans le nom du jeu quand le mode n'est pas connu : « un petit jeu de pronostics », « le palmarès du jeu ». Voir Q-091. | Seul |

## L'accueil sans panneau, un label et un verbe en tête (ticket 213)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| (aucune) | Le dernier jour du jeu (le jour de sa fin, avant 18 h), la tuile dit « Dernier jour pour jouer » : la spec dit « Plus que 3 jours » les trois derniers jours, pas ce que dit le dernier. Les jours se comptent là où est la personne (son navigateur). Voir Q-092. | Seul |
| `V3AccueilOccasions`, `V3AccueilParticipante` | Le texte du jeu est le même quand j'ai déjà joué (« Joue avant le 25 déc. ») : la spec ne dit rien de plus. Sans fin connue, « À toi de jouer » reste. Voir Q-092. | Seul |
| (aucune) | Le label d'une crémaillère est « 🎉 OCCASION », comme « Autre » (la spec : « sinon »). | Seul (la spec) |
| (aucune) | « Organiser {nom} » en allemand : « {nom} organisieren ». « Joue avant le … » : « Mitspielen bis … » ; « Plus que 3 jours pour jouer » : « Nur noch 3 Tage zum Mitspielen ». Textes à relire par quelqu'un qui parle allemand. | Seul |

## L'accueil : les listes dans la carte du Secret Santa (ticket 217)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3AccueilOccasions`, `V3AccueilGrandParent`, `V3AccueilDeuxListes` | Sous une tête, « 6 idées » devient « 6 cadeaux » (règle 206 : jamais « idée » seule, la tête est trop étroite pour « idées de cadeaux »). Sous « Ma liste », « 6 idées de cadeaux » (la place le permet : l'élément s'élargit). Voir Q-095. | Seul (règle 206) |
| Les cinq maquettes | Le libellé « Ma liste » est écrit comme dans les maquettes et le ticket, bien qu'il dise « liste » seul (vocabulaire) ; le nom pour les lecteurs d'écran est « Ma liste de cadeaux ». Voir Q-095. | Seul (le ticket) |
| `V3AccueilOccasions` | Le Bureau et la Famille Camille portent « Ma liste · À écrire » en tête de leur carrousel, la maquette montre une liste publiée dans chacun : le code suit la donnée (aucune liste à moi dans ces occasions). | Seul |
| `V3AccueilOccasions` (Noël à deux Secret Santa d'une même occasion) | Les listes d'une occasion vont dans la carte de **son premier** Secret Santa ; le second n'a pas de carrousel : une liste est liée à l'occasion, pas à un Secret Santa. Voir Q-095. | Seul |
| `V3AccueilDeuxListes`, `V3AccueilAvantTirage` | Un carrousel en largeur naturelle : quand le dernier élément visible ne tombe pas à moitié au bord, la largeur minimale de tous les éléments est élargie de 24 px au plus (`fitCut`, `shared/utils/carousel.ts`) pour qu'il le soit. 64 px au moins, 12 px d'écart restent vrais. Le dégradé de 16 % disparaît au bout du défilement. | Seul (le ticket : « toujours coupé ») |
| (aucune) | Le brouillon ouvre la liste seule ; la tuile « Personne ne voit ta liste » (rose pâle dans une carte, boîte blanche sur le fond sans Secret Santa) ouvre la liste avec le panneau « Publier » (`?publier=1`, Q-093). | Seul (le ticket) |
| (aucune) | « Ma liste à écrire » passe par `useListOccasion().start(slug)` partout (le panneau « Quelle liste de cadeaux ? » en place, sinon la liste se crée avec le nom de l'occasion) ; le flux par le jeton de la carte (« Idées pour le Secret Santa ») n'est plus pris depuis l'accueil. Voir Q-095. | Seul (le ticket) |
| `V3ChargementAccueil` | Le squelette suit la maquette (deux occasions : deux boîtes ; carte avec deux demi-tuiles et « Qui veut quoi ? » en carré puis ronds). | Seul |

## Le droit du tirage : les écrans sans compte (ticket 215)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3ListeTireeSansCompte` | « Retour » ramène à l'écran d'avant ; sans écran d'avant (page rechargée, lien ouvert), à `/` : le code de la liste ne connaît pas le jeton de ma page (le `p` signé est une participation, pas le jeton). Voir Q-096. | Seul |
| `V3ListeTireeSansCompte` | Le mode anonyme est montré activé et **verrouillé** sans compte (l'interrupteur est grisé) : le réglage est celui d'un compte, il prend une fois connecté. Pas de note « On a activé le mode anonyme pour toi » pour celui qui lit par le droit du tirage (comme la maquette). | Seul |
| `V3ListeTireeSansCompte` | La ligne « Tenue par … » et la cloche « Suivre » sont retirées pour celui qui lit par le droit du tirage (la maquette ne les montre pas) ; la phrase sous le mot d'accueil est « Tu vois la partie d'Inès, à qui tu offres un cadeau. », avec l'apostrophe droite que fait l'élision de l'application (la maquette a une apostrophe courbe). | Seul |
| `V3TirageFiniSansCompte` | Comme la maquette (🎄 dans un rond, titre, phrase, « Se connecter » deux fois). Le rond a la couleur du fond des lignes de l'application et non un dégradé ; le titre en 26 px. Pour un compte connecté, la même page sans le bouton. | Seul |

## La page de mon Secret Santa : l'enveloppe (ticket 212)

| Maquette | Ce que fait le code | Décidé par |
|---|---|---|
| `V3SantaSansCompte` | « Ce qui me ferait plaisir · Avec un compte, qui te tire le lira » mène à `/p/[jeton]/liste` (l'adresse, puis la première idée qui crée le compte), et non à la page de connexion que montre la maquette : sans cela on perdrait la création du compte par la première idée (Q-018). | Seul |
| `V3SantaSansCompte` | La langue est au pied de la page (les trois mots de la présentation), comme l'a décidé Julien (Q-097) ; la maquette n'en montre pas. Le choix est enregistré comme préférence du participant. | Julien |
| Toutes | Le mot de l'organisateur est un bouton : une ligne, un toucher le lit en entier (la maquette n'a qu'une ligne coupée, sans moyen de lire la suite). | Seul |
| Toutes | La tête de l'organisateur et son prénom sont ceux du premier organisateur de l'occasion (le prénom de son compte). La maquette ne dit pas lequel quand ils sont plusieurs. Voir Q-100. | Seul |
| `V3SantaAvant` | Le texte sous « Le tirage n'est pas encore fait » est à l'encre corail de l'application (`#c93425`, 12,5 px) et non `#c2412d` (13 px). Sans organisateur connu : « Ton organisateur te fera signe ». | Seul |
| `V3SantaBCache`, `V3SantaOuverture`, `V3SantaRecto` | Le rond de « Ce qui me ferait plaisir » est l'icône de ma liste, celle choisie à sa création (ticket 218) ; sans liste, ✏️. « Qui m'offre ? » a pour ligne grise « 4 sur 8 ont joué » dès deux joueurs (sans le rappel de dernière semaine). « ✓ 6 idées de cadeaux » compte les idées de ma liste de l'occasion ; « Famille Camille le voit » dit, pour une liste vue par quiconque a le lien, « Quiconque a le lien le voit » (texte à confirmer, Q-101). | Seul |
| `V3SantaRecto` | Sans idées écrites (seulement des goûts), la demi-tuile de ma liste dit « Mes goûts et mes idées de cadeaux » à la place de « ✓ N idées… ». En brouillon : « Brouillon : personne ne le voit encore ». Fermé (édition close), plus de « Ce qui me ferait plaisir » (on n'écrit plus sa liste). | Seul |
| `V3SantaBCache` | Sans compte, « Qui m'offre ? » est sur la page et mène au jeu par `/p/[jeton]/devine` (ticket 223, la spec d'après-midi du 3 décembre). | Julien |
| `V3SantaRecto` | « Ce qui lui ferait plaisir » ouvre sa liste (ticket 218 : ses goûts et ses idées, `V3ListeTireeGouts`) quand elle en a une ; sans liste publiée, la même page sans liste derrière, à `/p/[jeton]/gouts` (`V3ListeTireeGoutsSeuls`, Q-105) : « Pas encore écrits. » quand ses goûts manquent, pas de « Voir toute la liste », et pas de « J'offre autre chose à … » : une note hors liste s'écrit dans une liste, il n'y en a pas (Q-109). |
| `V3SantaApres` | Quelqu'un qui n'a jamais regardé son tirage trouve l'enveloppe fermée après le Jour J, et la carte s'ouvre en la touchant ; qui a déjà regardé la trouve ouverte à l'arrivée (un fondu). La maquette ne montre que la carte ouverte. Voir Q-103. | Seul |
| Toutes | Plus d'icône à changer sur la page (l'en-tête n'a pas de visage pour soi) ; plus de carte « Et toi, qui t'offre ton cadeau ? » sous le résultat (la tuile de « Pour moi » la remplace ; « Je passe mon tour » reste sur la page du jeu) ; la demande d'un tirage fait ailleurs (« À qui offres-tu un cadeau ? ») est une boîte de « À qui j'offre », sans phrases d'explication. Voir Q-104. | Seul |
| `V3SantaOuverture` | « Remettre dans l'enveloppe » rejoue les mêmes keyframes à l'envers, en 1 s (la spec : 0,4 s, trop rapide sur téléphone : Julien, 3 décembre) ; le cachet revient donc de ×1,5 et non de ×1,3. Le focus revient sur l'enveloppe. | Julien |
| `V3SantaOuverture` | L'enveloppe est en deux couches (l'intérieur et le rabat ouvert derrière, la poche et le contour devant) et la carte monte entre les deux, pour qu'elle sorte de la poche ; la maquette la pose devant tout dès le départ. Le dessin est celui des maquettes (ticket 222). | Julien |
| `V3ChargementSanta` | Comme la maquette, en une pièce `santa` du squelette. | Seul |
| `V3ListeTireeGouts`, `V3ListeTireeGoutsSeuls` | Le retour est le bouton « Retour » de l'application : l'historique d'abord, ma page de Secret Santa quand il est vide. Les lignes de goûts reprennent les phrases de la carte d'avant (« Un cadeau utile plutôt que surprenant »…), et, pour « Ses goûts » sur la préférence d'occasion et de surprise, les phrases de `hints.giver`. | Seul |
| `V3ListeCompleteGouts` | « Modifier ses goûts » (« Modifier mes goûts ») s'ajoute dans le menu « … » à côté de « Sa fiche » : la maquette du menu n'est pas redessinée. Il ne paraît que pour moi et pour mes proches (là où la fiche se modifie). Dans la liste ouverte par un lien, « Ajouter des goûts » n'est que sur ma partie. | Seul |
| `V3ListeSurligneTout` | Pas de « Retour » vers la liste filtrée dessiné : le retour de la liste entière ramène à la page de l'un puis de l'autre selon l'historique. | Seul |
| `V3SantaSansCompte…` | « Pas toi ? » (prévenir l'organisateur qu'un autre a ouvert le lien, et la nouvelle « Quelqu'un d'autre que Camille a ouvert son lien ») n'est pas codé : il demande une route et une nouvelle. La création du compte au premier pronostic non plus. Voir Q-108. | Seul |
| `V3SantaSansCompte…` | La carte « Débloque encore plus avec un compte » n'a que « Se connecter » (le même bouton que la barre) ; la ligne « 📲 Installer » ne paraît que sur un téléphone où l'installation est possible, et une fois (`utt-install-offered`). Une fois la fête passée, l'invitation ne dit plus le jour. | Seul |
| `V3MaListeSantaVide` | Avec un compte seulement (Q-106) : ma liste vide, rien de créé à l'ouverture ; « Dire ce que j'aime » mène à ma fiche « Moi » ; la première idée écrite crée la liste et l'ouvre. Sans compte, le formulaire d'avant (la première idée ou « En ce moment » fait le compte, `V3ListeCompteCree`) reste : la maquette ne le dessine pas. | Seul |
| `V3FeteAnneePassee` | Le choix d'année est le `UiSegmented` du design system (boutons radio, au lieu de `role="tablist"`), à gauche comme la maquette ; il ne paraît que s'il y a au moins deux années passées. | Seul |
| `V3ListeSeule` | Le haut d'une liste d'une personne (la personne en titre, « <occasion> · le <date> » dessous, les réglages dans son menu « … ») n'est que pour qui la gère. Un aide qui ne la gère pas garde le haut d'une liste. Sans occasion ni date, la ligne est vide ; sans occasion, « Le 25 décembre ». L'occasion est celle pour laquelle la liste est faite, sinon la première où elle est. | Seul |
| `V3ListeSeule`, `V3ListeNouvelle` | La visite d'une liste neuve n'a plus l'étape « Le nom et la date » sur une liste d'une personne : il n'y a plus de nom ni de date à toucher en haut. Quatre étapes depuis un Secret Santa, deux depuis « Créer ». | Seul |
| `V3ListeReglages` | « Nom » s'ouvre dans une feuille (un champ, « Enregistrer »), « Icône » dans la feuille d'icônes de la liste, « Date » mène à la page de la date (l'ancienne). La maquette ne dessine pas ce qui s'ouvre. | Seul |
| `V3SantaPasToi` | Après « Prévenir Hugo », la confirmation est « C'est fait : Hugo a reçu le message. » (une notification) au lieu de « … est prévenu » : l'application ne connaît pas le genre. En allemand, le bouton dit « Melden: Hugo erfährt es » : « dein Organisator » ne se décline pas après « prévenir ». La nouveauté mène au suivi du Secret Santa, pas à la ligne de la personne (le suivi n'a pas d'ancre). | Seul |
| `V3ListeAnonymeAlerte` | Le texte dit « {Prénom} et les autres se douteront que c'est toi qui as tiré {Prénom} » (la maquette : « Elle et les autres sauront que c'est toi qui l'as tirée ») : le ticket 233 dit « se douteront », et l'application ne connaît pas le genre. Sur une liste à plusieurs, dont la personne tirée n'est pas la seule en haut, le serveur ne dit pas qui c'est : « … pour la personne que tu as tirée. Cette personne et les autres se douteront que c'est toi qui l'as tirée. » (la maquette ne dessine pas ce cas). Sans compte, l'interrupteur et l'alerte marchent, mais le choix n'est gardé que sur la page : il n'y a pas de compte où le ranger. | Seul |
| `V3SantaCreer` | « Continuer » est une barre fixe en bas (`UiStickyFooter`), pas en ligne : sur un petit téléphone (375 × 667) le bouton sortait de l'écran. Sans `?evenement=`, l'étape montre d'abord les tuiles de catégorie (`PartyCategoryTiles`) : la maquette ne dessine que le cas d'un événement connu. | Seul |
| `V3SantaInviter` | « Ajouter des participants » mène à la page « Choisir les participants » existante, pas à un formulaire « Ajouter un participant » (2a) ; « Reprendre » (2b) mène à la page « Qui reprendre ? » existante. Le suivi (`UiStepper`) garde ses cercles numérotés, non ceux de la frise des participants. | Seul |
| `V3SantaPreparer` | « Pas dans ce tirage » : pas de « Inscrit par le lien » (aucune donnée, Q-113), et pas la phrase « Touche une personne pour la retirer de ce tirage » (une phrase qui explique l'interface). | Seul |
| `V3SantaLancer` | La ligne « Le jeu : … · Jusqu'au … à 18 h » reprend l'heure de fin du jeu dans le fuseau du jeu, sans « Ajouter » ; sans jeu choisi, la ligne d'avant (« Le jeu · Sans jeu », « Ajouter ») reste. | Seul |
| `V3SantaPreparer` | La ligne sous une personne inscrite par le lien dit « Inscription par le lien » et non « Inscrit(e) par le lien » : l'application ne connaît pas le genre (ticket 246). Elle vient après les autres mentions (« Je laisse des idées », la langue des messages). | Seul |
| `V3ListeIdeeAutreAjoutee`, `V3ListeIdeeAutreTeneur` | « Proposée par Lou » et les pastilles de ce que la personne voit (« Proposition cachée à Inès », « Inès voit ta proposition »…) sont des pastilles de la même rangée que « Tu l'offres », comme la maquette ; « Proposée par toi » n'y est pas quand j'offre ma propre suggestion. Le cadeau de « Inès voit une surprise » est l'icône Lucide `gift`, pas l'emoji (les emoji sont réservés aux icônes de personne et de catégorie) ; « Tu l'offres » garde son cadeau et sa flèche (pastille du système, Correction 30) que la maquette n'a pas. « Ce qu'Inès voit » se touche depuis cette ligne et depuis le menu de la poignée. | Seul |
| `V3ListeIdeeAutreTeneur`, `V3ListeIdeeAutreMenu` | La poignée d'une ligne que celui qui tient la liste ne peut pas écrire (la suggestion d'un autre) est toujours visible, à droite : sur un téléphone il n'y a pas de survol, et toucher le texte n'ouvre pas de champ. Le menu ne montre que ce que les droits de la ligne permettent (« Monter », « Descendre », « Supprimer la ligne » ; pas d'étoiles, de titre ni de « Déplacer vers… »). « Insérer une ligne » vient avec le ticket 250. | Seul |
| `V3ListeIdeeAutreCeQuElleVoit` | Les trois choix sont les lignes du `UiChoiceList` des autres feuilles de choix (radio, aide en gris), et non les cartes de la maquette ; toucher un choix l'enregistre et referme la feuille. Le texte d'aide du « cadeau et ton prénom » est le mot « Mode anonyme : ton prénom reste caché » quand il est grisé, sinon le texte de l'idée. | Seul |
| `V3ListeIdeeAutreMaListe` | Chez la personne, la case des lignes offertes est la case grise cochée des idées prises, et la ligne n'est ni modifiable ni déplaçable par « Déplacer vers… » ; la poignée n'ouvre que « Monter » et « Descendre ». Le texte « Une surprise » est « {count} surprises » quand plusieurs l'offrent. | Seul |
| `V3ListeIdeeAutrePastilles`, `V3ListeIdeeAutreCeQuElleVoit` | Les pastilles gardent l'icône Lucide (`gift`, `eye`), pas l'emoji : les emoji sont réservés aux icônes de personne et de catégorie ; seul le carré violet de la ligne lue en clair (🎁 « Une surprise », 💡 la proposition) est un emoji, comme le ticket 255 le demande. Les noms de ceux à qui la proposition est cachée suivent `heldByPart` : « Inès, Hugo et 2 autres » dès quatre (le ticket dit « Léo et 3 autres »). Quand plusieurs offrent la proposition, les prénoms sont décidés chacun pour soi et la pastille dit « le cadeau et vos prénoms » si plusieurs les donnent ; les variantes « sans vos prénoms » / « choix d'un autre » pour plusieurs qui offrent ne sont pas toutes écrites (Q-118). Chez ceux qui tiennent la liste, « Proposée par … » est la ligne grise sous le texte (comme « De quelqu'un » avant), pas une pastille. | Seul |
