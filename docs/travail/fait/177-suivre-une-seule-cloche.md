# 177 — Suivre une liste : une seule cloche, à côté du titre

- **Dépend de** : 122 (fait)
- **Migration** : non
- **Maquettes** : `V3ListeSuivre`, `V3ListeSuivreChoisir` (remplacent `ListeSuivre`)

## Objectif

Julien, le 25 novembre 2026, sur une vraie liste : pour suivre, l'écran a une phrase avec une cloche, un bouton « Ne plus suivre » avec une cloche barrée, et une cloche à côté de chaque prénom. Trois choses pour une seule fonction. Il n'en reste qu'une : une cloche à côté du titre de la liste, qui dit l'état et ouvre le choix.

## À lire d'abord

- `docs/spec/v3/listes.md`, « Suivre une liste » : tout y est
- Le compte rendu du ticket 122 (ce qui existe : qui suit quoi, la base, les nouveautés)

## À faire

- [x] **Retirer** la ligne d'état sous le mot de la liste (« Tu suis les nouvelles idées… »), le bouton « Suivre toute la liste » / « Ne plus suivre », et la cloche au bout de chaque prénom.
- [x] **La cloche du titre** : un rond de 44 px à droite du titre, sur toute liste que je peux ouvrir sans la tenir. Vide et grise si je ne suis rien ; pleine et rouge si je suis quelque chose. `aria-pressed`, et un nom lisible : « Suivre cette liste », ou « Ce que tu suis sur cette liste ».
- [x] **Le panneau « Me prévenir des nouvelles idées »** : des cases natives, « Toute la liste » puis chaque personne ; chaque case s'applique tout de suite ; « Toute la liste » coche les personnes, décocher une personne la décoche.
- [x] **Une seule personne, ou aucune** : pas de panneau ; la cloche bascule, et un message en bas le dit (« On te préviendra des nouvelles idées. », « Tu ne suis plus cette liste. »).
- [x] **La liste filtrée sur une personne** (arrivé par mon tirage), si je ne suis rien : la cloche suit cette personne tout de suite, et le panneau s'ouvre avec sa case cochée.
- [x] **Sans compte**, sur une liste ouverte à tous : la connexion, puis le panneau.
- [x] Rien ne change dans ce qu'on reçoit, ni dans « Me prévenir ».
- [x] Trois langues, tournures neutres ; les textes qui ne servent plus sont retirés ; tests et parcours à jour.

## Hors périmètre

- Suivre un événement entier, ou quelqu'un à travers toutes ses listes.

## C'est fini quand

- [x] Sur une liste, il n'y a plus qu'une cloche pour suivre, à côté du titre.
- [x] Je peux suivre toute la liste ou une seule personne depuis le panneau, et la cloche le montre.
- [x] `/controle` passe.

## Compte rendu

**Fait.** Sur une liste ouverte par son lien, une seule cloche à droite du titre (`FollowBell`, rond de 44 px, `aria-pressed`, nom « Suivre cette liste » / « Ce que tu suis sur cette liste »). Elle ouvre `FollowSheet` : « Toute la liste » puis chaque personne, cases natives, chaque case s'applique tout de suite. Retirés : la phrase d'état, le bouton « Suivre toute la liste » / « Ne plus suivre », la cloche de chaque prénom, et leurs six clés de texte (trois langues).

**Règles dans une fonction pure** : `bellTouch` (`server/utils/follows.ts`, testée) décide ce que fait la cloche : une personne ou aucune → bascule la liste entière et dit « On te préviendra… » / « Tu ne suis plus… » ; arrivé par le tirage sur une personne sans rien suivre → suit cette personne et ouvre le panneau case cochée ; sinon ouvre le panneau. Les cases réutilisent `toggledFollow` (inchangé : « Toute la liste » coche tout, décocher une personne décoche la liste et garde les autres). Rien ne change côté serveur ni dans « Me prévenir ».

**Décidé seul** : sans compte, la cloche mène à la connexion (`?suivre=liste`) ; au retour, la cloche est « retouchée » (panneau, ou bascule pour une liste à une personne), puisque la spec dit « puis au panneau ». Les anciens liens `?suivre=<id de personne>` ouvrent de même le panneau. « Une liste à une seule personne » s'entend de 0 ou 1 personne dans la liste.

**Écarts** : deux lignes dans `ECARTS-MAQUETTES.md` (jetons de la cloche, toast pour le message).

**Questions** : aucune.

**Contrôle** : `pnpm controle --vite tests/e2e/follow.spec.ts` ; `pnpm controle --e2e` : tout est passé (251 parcours en trois parties, lint, types, 1129 tests).

**Commit** : `feat(lists): one bell beside the title to follow a list`.
