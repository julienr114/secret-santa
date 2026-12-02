# 201 — Le partage d'une liste, le plus simple possible

- **Dépend de** : rien (203 touche aux personnes d'une liste : à faire avant ou à côté)
- **Décision** : `docs/decisions/2026-12-02-une-liste-vit-dans-son-evenement.md`
- **Migration** : oui
- **Maquettes** : `V3PartageBrouillon`, `V3PartagePublier`, `V3PartageMembres`, `V3PartageDeux`, `V3PartageLien`, `V3PartageQui`, `V3ListeReglages`
- **Suite** : 204 (reprendre une liste d'une autre occasion, inviter quelqu'un), à concevoir

## Objectif

Julien, le 2 décembre 2026 : le partage par stades est trop compliqué, « ils comprennent rien ». Une liste est dans son occasion ; ses membres la voient dès qu'elle est publiée. Trois états, un panneau à trois lignes, le reste dans « Réglages de la liste ».

## La règle

`docs/spec/v3/listes.md`, « Le partage d'une liste, le plus simple possible » et « Réglages de la liste ». En bref :

- **Brouillon** (départ) · **les membres** de ses occasions (qui ouvre le lien se connecte et devient membre de l'occasion, comme aujourd'hui) · **quiconque a le lien**, même sans compte.
- Brouillon : barre blanche, bord en pointillés gris épais, « Publier » → panneau « Publier pour… », deux lignes, toucher suffit.
- Publiée : toucher le texte de la barre (flèche à droite, centrée) rouvre « Qui voit la liste ? », trois lignes, la choisie en rouge avec une coche. Plus de barre qui se déroule, plus de « Modifier », « Qui je veux », « Tout le monde », pastilles.
- Resserrer garde sa confirmation (qui perd l'accès, qui a coché). Ouvrir ne demande rien.
- **Jamais le mot « événement » ni « Tout le monde »** dans ces écrans.
- **Une seule liste par personne et par occasion** : le serveur refuse d'ajouter à une liste une personne qui figure déjà dans une autre liste d'une de ses occasions (409), et pareil quand une liste entre dans une occasion.
- **Celui qui m'a tiré** voit ma liste parce qu'il est membre de l'occasion. Le stade « celui qui m'a tiré », « Quelle liste pour ton Secret Santa ? », « Lier à un Secret Santa » et les pastilles sous le prénom disparaissent. « Ma liste de cadeaux », sur la page de mon Secret Santa, ouvre ma liste dans l'occasion, ou en crée une (la proposition de reprendre une autre liste vient avec 204).
- **Réglages de la liste** : une roue en face de l'icône, pour ceux qui gèrent la liste ; « Ceux qui la tiennent », « Elle est visible dans » (« Retirer », avec confirmation), « Changer de lien », « Supprimer la liste ». La ligne rouge du bas de la liste disparaît.

## Migration (Julien, 2 décembre 2026 : « tout ouvrir »)

- Toute liste qui n'est pas un brouillon devient visible des membres de ses occasions, **y compris celles que seul celui qui m'a tiré voyait**.
- Une liste publique aujourd'hui reste « quiconque a le lien ».
- Une personne qui figure dans plusieurs listes d'une même occasion : rien n'est fusionné ni caché ; la règle « une seule » ne vaut que pour les ajouts à partir de là.
- La règle est écrite dans `docs/spec/v3/migration.md` (« La bascule »).

## À repasser (Julien : « l'accueil, Comment ça fonctionne, toutes ces pages-là »)

Tout texte qui explique l'ancien partage, trois langues, tournures neutres : la visite d'une liste neuve (« Qui la voit », « Personne ne la voit encore »…), la page de mon Secret Santa (« Vue seulement par celui qui m'a tiré »), l'accueil et la carte d'une occasion, la page de présentation, « Brancher ton IA » et sa documentation (l'outil qui change qui voit une liste : trois états), les emails d'invitation, « Tes données, en clair ». Lister dans le compte rendu ce qui a changé ; ce qui demande un nouveau texte, le demander dans `questions.md`.

## C'est fini quand

- [ ] Les sept maquettes sont à l'écran, en trois langues. *Parcours Playwright en français et clés vérifiées identiques en trois langues ; je n'ai pas regardé l'anglais ni l'allemand à l'écran.*
- [ ] La migration passe sur une copie de la base de production (en local), sans liste qui disparaît pour quelqu'un qui la voyait.
- [x] Les tests : publier, resserrer (confirmation), une personne dans deux listes d'une même occasion (409), le lien d'une liste « membres » ouvert sans compte (refusé), avec un compte non membre (il entre dans l'occasion, comme « Arriver par le lien »).
- [ ] `/controle` passe. *Pas lancé par moi (consigne) : lint, typecheck, Vitest et les parcours ciblés passent.*

## Compte rendu

**Ce qui est fait**

- **Le modèle** : pas de colonne nouvelle. Brouillon = aucune ligne de `gift_list_parties` pour la liste ; les membres = une ligne par occasion où elle est ; quiconque a le lien = `gift_lists.shared_at` (et ses lignes gardées, pour revenir aux membres d'un geste). Les colonnes `visibility` et `giver` restent, plus lues. `listStage` donne `draft` / `members` / `link` (`server/utils/listSharing.ts`), `narrows` dit quand on resserre.
- **Serveur** : `saveStage`, `leaveOccasion`, `occasionsOf`, `listsInTheWayOf` (`server/database/listSharing.ts`) ; `PUT /api/lists/[id]/sharing` (`{ stage }`), `POST …/sharing/impact` (`{ stage }` ou `{ leave }`), `DELETE …/occasions/[partyId]` ; `POST …/share` (`on`/`off`/`renew`) ne change pas. Disparus : `GET …/sharing`, `PUT/DELETE …/draw/[partyId]`, `drewHolderWhere`, `linkDraw`, `santaLinesOf`, `listsIFigureOn`, `sharingOptions`, `saveSharing`, le stade `giver` partout (liens, accueil, cartes, nouveautés, indices, assistant). `listArrival` n'a plus de `giver`. Le lien d'une liste « membres » : sans compte 401, compte non membre 403 `list_join` puis `POST …/join` (comme avant), membre 200 (celui qui a tiré est membre).
- **Une seule liste par personne et par occasion** : 409 `already_in_occasion` (textes en trois langues) à « Ajouter quelqu'un », à « Repartir d'une liste » (page de la liste et création avec `from`), à « Ma liste de cadeaux » et à la première idée. Lecture : Q-074. Aucun écran ni route ne fait entrer une liste dans une autre occasion (204) ; la règle est écrite et testée (`listsInTheWayOf` avec `partyId`).
- **Écrans** : `ShareBar` (brouillon en pointillés, « Publier », panneau « Publier pour… », texte de la barre qui rouvre « Qui voit la liste ? », « Copier le lien », panneau de la raison quand l'administrateur a arrêté le lien), `ListsConfirmSheet` + `useNarrowing` (la confirmation), `UiChoiceSheet` avec icône au début de la ligne, la roue et la page `/listes/[id]/reglages`. Supprimés : `SharingPanel`, `ShareConfirm`, `ShareInvite`, `ShareTake`, `ShareLevelTitle`, `DrawLink`, la ligne rouge du bas de la liste, `?partage=`, « Quelle liste pour ton Secret Santa ? » (`liste.vue` simplifiée, `shared/utils/drawLists.ts` supprimé), les pastilles et « Lier à un Secret Santa ». `docs/ARBORESCENCE.md` à jour.
- **Assistant** : aucun outil ne change qui voit une liste (`assistant.md` l'interdit) ; `list_my_lists` dit maintenant `sharing.state` (`draft` / `members` / `link`) et l'outil de lecture des listes partagées n'a plus de stade `giver`. Son test suit ; `/ia/outils` n'a rien à changer (« partager » devient « publier » dans les limites).
- **Migration `0063_v3_list_sharing_simple`** : `giver` devient `party`, rien d'autre (voir `migrations-a-publier.md`). Testée (`server/database/migrations.test.ts`, tous les anciens états) et rejouée sur l'export du 25 novembre 2026 : 0 liste perdue pour qui la voyait, 30 couples ouverts (les listes « réservées à celui qui a tiré »).
- **Tests** : Vitest `listSharing.test.ts` (DB), `drawLists.test.ts`, `samePerson.test.ts` (`listsInTheWay`), `server/utils/listSharing.test.ts`, `listAccess.test.ts`, `migrations.test.ts`. Playwright : `lists-sharing` (publier, resserrer avec confirmation, lien sans compte refusé, compte non membre qui entre, réglages, 409), `lists-share-bar`, `lists-draw` (celui qui m'a tiré voit ma liste), et les parcours qui touchaient l'ancien partage (`lists`, `lists-anonymous`, `lists-resume`, `lists-delete`, `lists-several`, `lists-invite`, `lists-live`, `lists-link`, `lists-link-only`, `membership`, `members-add`, `participant`, `first-idea`, `past-list`, `news`, `navigation`, `reports`).

**Décidé seul, et pourquoi**

- Une liste revenue en brouillon quitte ses autres occasions (elle ne reste que dans celle pour laquelle elle a été faite) : sans état de plus à stocker, et aucun écran ne met une liste dans deux occasions.
- Le panneau de confirmation, les textes de « Revenir en brouillon ? », « Réserver la liste aux membres ? » et de « Réglages de la liste » : Q-072.
- La liste de « Ma liste de cadeaux » naît en brouillon : Q-071. L'invitation par une liste n'a plus d'écran : Q-073. Le sens de « même personne » : Q-074. Textes laissés : Q-075.
- « Quiconque a le lien » ne demande plus de confirmation à l'ouverture (« Ouvrir ne demande rien »).

**Écarts avec les maquettes** : `docs/refonte/ECARTS-MAQUETTES.md`, section « Le partage d'une liste, le plus simple possible ».

**Textes changés** (fr, en, de) : `lists.sharing.*` (réécrit), `lists.settings.*` (neuf), la visite d'une liste neuve (`lists.tour.secret.me`, `…share`, `…create.share`), la page de mon Secret Santa (`participant.home.tiles.list.*`), `errors` (`public_stopped`, `list_shared`, `list_not_open`, `already_in_occasion`, `no_occasion`), `data.sections.list` (« Tes données, en clair »), `ia` et `assistant` (« partager » → « publier »). Supprimés : `lists.link.*`, `lists.inviteMembers.*`, `lists.doc.santa`, `lines.list.giverOnly`, `participant.myList.which.*`, `moderation.sharing.why` et `everyoneLocked`. Pas touchés (Q-075) : la page de présentation, les emails d'invitation par une liste.

**À la main, par Julien** : publier `0063` (avant le code) ; refaire l'essai de la migration sur un export du jour ; regarder `/listes/[id]` et ses réglages en anglais et en allemand ; décider de Q-071 à Q-075.

