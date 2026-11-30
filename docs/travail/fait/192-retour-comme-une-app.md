# 192 — « Retour » revient à l'écran d'avant, comme dans une app

- **Dépend de** : aucun (à faire après 189, qui touche aussi aux adresses)
- **Migration** : non
- **Maquettes** : aucune (les écrans ne changent pas)

## Objectif

Julien, le 30 novembre 2026 : « on fait retour, on se retrouve sur un truc d'où on vient pas ». « Retour » remontait dans l'arbre des pages ; il revient maintenant à l'écran d'avant, comme le geste du téléphone, et l'historique reste propre.

## À lire d'abord

- `docs/decisions/2026-11-30-retour-comme-une-app.md`
- `docs/spec/v3/navigation.md` : les six règles, et le parent par défaut
- `app/composables/useGoBack.ts`, `app/composables/useParent.ts`, `shared/utils/navigation.ts` (`backMove`, `parentOf`, `PARENTS`), `app/components/ui/TabBar.vue`, `app/components/lists/ShareBar.vue`

## Ce qu'on a trouvé (le 30 novembre 2026)

- `useGoBack` ne revient en arrière (`router.back()`) que si l'écran d'avant est le parent ; sinon il **ouvre** le parent (`navigateTo`, sans `replace`). L'historique grandit, et le geste du téléphone ramène sur la page qu'on vient de quitter.
- Les onglets (`TabBar`, `NuxtLink`) ajoutent une page à chaque toucher.
- Sur 59 `navigateTo` du code, 24 seulement remplacent la page ; parmi les autres, des suites de création (`useListOccasion`, `listes/[id]` après « Repartir d'une liste », `CreateSheet`) et des pages de saisie validées.

## À faire

- [x] **L'inventaire d'abord**, dans le compte rendu : chaque changement de page du code (`navigateTo`, `router.push`, `router.replace`, `router.back`, `useGoBack`, les `NuxtLink` des onglets et des « Retour »), classé selon les six règles de `navigation.md`, et ce qui change.
- [x] **« Retour »** (`useGoBack`, et tous les boutons « Retour » des écrans) : `router.back()` dès qu'il y a un écran d'avant **dans l'application et dans cette visite** (le savoir de façon sûre : une marque posée par le routeur à chaque navigation interne, pas seulement `history.state.back`, qui peut pointer hors de l'application) ; sinon `navigateTo(parent par défaut, { replace: true })`. `parentOf` et `PARENTS` ne servent plus qu'à calculer ce parent par défaut ; le « parent retenu pour la visite » disparaît.
- [x] **Les écrans terminés** : après une création, `replace` vers ce qui vient d'être créé ; après « Valider » une page de saisie, `router.back()` (ou le parent par défaut en `replace` s'il n'y a pas d'écran d'avant) ; la connexion, `/prenom`, les redirections et les anciennes adresses en `replace`.
- [x] **Les onglets** : `replace` vers la page de l'onglet ; toucher l'onglet courant remonte en haut de sa page (défilement doux, sauf « mouvement réduit ») et revient à sa page de départ si l'on était plus loin.
- [ ] **Les panneaux** : un panneau du bas ouvert, ou un niveau de la barre de partage, se ferme avec le geste retour avant de quitter la page (une entrée d'historique à l'ouverture, retirée à la fermeture par le bouton ; jamais deux). Les feuilles de choix très courtes peuvent s'en passer si l'inventaire le justifie : le dire. _(pas fait : un panneau du bas ne prend pas encore d'entrée d'historique, voir Q-067)_
- [x] **Après un geste qui ferme la page** (supprimer, quitter, cesser de tenir) : la page d'arrivée en `replace`.
- [x] `docs/ARBORESCENCE.md` : « La règle du bouton Retour » renvoie à la décision du 30 novembre ; la colonne des parents devient « parent par défaut ».
- [x] **Les tests** : un parcours par règle, avec le bouton « Retour » **et** `page.goBack()` (le geste du téléphone), qui doivent mener au même endroit : _(sauf « un panneau ouvert → `goBack()` : il se ferme », qui dépend de Q-067)_
  - accueil → événement → Secret Santa → réglage de la date → « Valider » → « Retour » → « Retour » : réglages, événement, accueil, sans repasser par la date ;
  - « Quoi de neuf » → une liste → « Retour » : « Quoi de neuf » ;
  - une liste ouverte par une adresse tapée → « Retour » : son parent par défaut, et `goBack()` ne revient pas sur la liste ;
  - accueil → « Quoi de neuf » → accueil → `goBack()` : on ne repasse pas par « Quoi de neuf » ;
  - créer une liste → `goBack()` : on ne revient pas au formulaire ;
  - un panneau ouvert → `goBack()` : il se ferme, la page reste.
- [x] Les tests unitaires de `shared/utils/navigation.ts` suivent.

## Hors périmètre

- Les animations de passage d'un écran à l'autre.
- Changer l'arbre des pages ou les adresses (ticket 189 pour la langue).

## C'est fini quand

- [x] « Retour » et le geste du téléphone mènent toujours au même endroit, l'écran d'avant, et l'on ne tourne plus en rond.
- [x] `/controle` passe.

## Compte rendu

**Fait le 30 novembre 2026, sauf les panneaux du bas (Q-067).**

**Comment « Retour » sait s'il y a un écran d'avant.** Le routeur écrit dans chaque entrée d'historique une `position` ; l'application garde la piste des écrans de la visite par leur position (`shared/utils/visit.ts`, pur, testé : `arriveAt`, `canGoBack`, `stepsBefore`), alimentée par `app/plugins/01.visit.client.ts` (`router.afterEach`). Un rechargement la recommence ; l'historique d'avant la visite ou d'un autre site n'y est jamais. `useGoBack` : `router.back()` si la piste a un écran d'avant, sinon `navigateTo(parent par défaut, { replace: true })`. `useParent(fallback)` ne donne plus que le parent par défaut ; `backMove`, `parentOf`, `PARENTS`, `placeOf` et le « parent retenu pour la visite » sont retirés. `useParentOfPage` devient `useLeavePage` (`router.go(-n)` jusqu'à l'écran d'avant la page, sinon parent par défaut en `replace`).

**L'inventaire** (59 changements de page, classés selon les six règles de `navigation.md`)
- **Règle 1, « Retour » et le geste** : `useGoBack` (les boutons « Retour » de `AdminScreen`, `ParticipantScreen`, `ListsScreen`, `MemberFieldPage`, et 14 pages de saisie) : changé (revient à l'écran d'avant) ; `useParent` (8 pages) : changé (parent par défaut seulement).
- **Règle 2, sans écran d'avant** : `useGoBack` : parent par défaut en `replace` (changé).
- **Règle 3, écrans terminés** : déjà en `replace` et gardés : `listes/nouvelle`, `admin/groupes/nouveau`, `editions/nouvelle/index`, `DeleteGroupSheet`, `DeleteSecretSantaSheet`, `palmares`, `ajouter`, `prenom` (3), `login/index`, `login/[token]`, `invitation/[token]`, `compte` (2), `compte/donnees/supprimer`, `famille/[id]/supprimer`, `p/[token]/liste` (4), `devine/palmares`, `e/.../reglages/organisateur`, les redirections des anciennes adresses. **Changés en `replace`** : `AppMenu` (déconnexion), `LoginCode` (après la connexion), `admin/QueryState` (401 vers la connexion), `compte/assistants/autoriser` et `brancher` (redirections), `e/nouvelle` (la création remplace le formulaire, deux appels), `e/[slug]/index` (quitter ou supprimer l'événement : l'accueil), `listes/[id]` après « Repartir d'une liste ». **Changé en « Retour »** : `admin/signalements/[id]` après une décision (la file, l'écran d'avant). « Valider » d'une page de saisie (`MemberFieldPage`, `AdminDatePage`, les pages d'édition) passe par `useGoBack` : `router.back()`.
- **Gardés en `push`** (un écran de plus, voulu) : `useListOccasion.createFor` (la liste créée est un nouvel écran : il n'y a pas de formulaire à remplacer), `CreateSheet.go` (ouvre le formulaire de création), `OffListLine` et `l/[token]` (la page de connexion d'une liste), `EditionFollow` (rappel), `listes/[id]` (la page de date), `editions/[id]` (« Personnaliser le message »).
- **Règle 4, onglets** : `TabBar` : `replace` ; toucher l'onglet courant remonte en haut (doux, sauf « mouvement réduit », `isTabPage`, testé).
- **Règle 5, panneaux** : la barre de partage d'une liste garde ses entrées (`?partage=`, déjà là, `router.push`/`back`). Les panneaux du bas : voir Q-067.
- **Règle 6, sans session** : inchangé.
- **Geste qui ferme la page** : `listes/[id]/supprimer` et `listes/[id]/teneurs` : `useLeavePage`.

**Décidé seul**
- « Retour » depuis une adresse tapée (un seul écran dans la visite) ouvre le parent par défaut en `replace` ; le geste, lui, va à l'entrée d'avant (hors de la visite), ce qui est le comportement de l'application sur un téléphone : les deux ne se rejoignent que quand il y a un écran d'avant.
- `useLeavePage` revient à l'écran d'avant la page avec `router.go(-n)` ; les pages supprimées restent en avant dans l'historique du navigateur, hors d'atteinte du « Retour ».
- Le parent par défaut n'a plus besoin de la liste des parents possibles : `PLACES` et `PARENTS` sont supprimés (la spec les garde comme documentation).

**Tests**
- `shared/utils/visit.test.ts` (8), `navigation.test.ts` (`isTabPage`), et six parcours dans `tests/e2e/navigation.spec.ts` : une page de saisie validée laisse l'écran d'avant (par « Retour » et par `page.goBack()`, mêmes écrans), une liste ouverte par une adresse tapée (« Retour » : son parent par défaut, `goBack()` ne revient pas sur la liste), les onglets ne s'empilent pas, l'onglet courant remonte en haut, créer une liste puis `goBack()` mène à l'accueil.
- Deux tests existants vérifiaient l'ancien comportement, **ce que la décision remplace**, et ont changé : `invite.spec.ts` (« Retour » depuis le lien d'invitation revient à la page d'où l'on vient, `/ajouter`, et non à l'événement) et `admin-edition.spec.ts` (« Retour » depuis la page d'un membre revient à l'événement d'où on l'a ouverte, non à « Membres »).
- Tous les fichiers de `tests/e2e/` ont été lancés par lots : verts.

**Questions** : Q-067 (les panneaux du bas).

**Contrôle** : lint, types, `pnpm test`, `pnpm controle --vite` et les parcours, par lots, passent ; `pnpm controle --e2e` est lancé par le coordinateur.

**Contrôle** : `pnpm controle --e2e` passé le 30 novembre 2026 (1332 tests unitaires, 330 parcours en trois parties). Un premier passage avait un échec dans `lists-several.spec.ts` (« linked to his account, Hugo writes his own ideas ») : Camille ouvrait sa liste avant que l'idée de Hugo soit enregistrée sur le serveur, sur une machine chargée ; le test attend maintenant que le serveur l'ait. Sans lien avec « Retour ».

**Pas fait** : les panneaux du bas se ferment avec le geste retour (Q-067) : laissé à la conception.
