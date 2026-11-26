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

- [ ] **Retirer** la ligne d'état sous le mot de la liste (« Tu suis les nouvelles idées… »), le bouton « Suivre toute la liste » / « Ne plus suivre », et la cloche au bout de chaque prénom.
- [ ] **La cloche du titre** : un rond de 44 px à droite du titre, sur toute liste que je peux ouvrir sans la tenir. Vide et grise si je ne suis rien ; pleine et rouge si je suis quelque chose. `aria-pressed`, et un nom lisible : « Suivre cette liste », ou « Ce que tu suis sur cette liste ».
- [ ] **Le panneau « Me prévenir des nouvelles idées »** : des cases natives, « Toute la liste » puis chaque personne ; chaque case s'applique tout de suite ; « Toute la liste » coche les personnes, décocher une personne la décoche.
- [ ] **Une seule personne, ou aucune** : pas de panneau ; la cloche bascule, et un message en bas le dit (« On te préviendra des nouvelles idées. », « Tu ne suis plus cette liste. »).
- [ ] **La liste filtrée sur une personne** (arrivé par mon tirage), si je ne suis rien : la cloche suit cette personne tout de suite, et le panneau s'ouvre avec sa case cochée.
- [ ] **Sans compte**, sur une liste ouverte à tous : la connexion, puis le panneau.
- [ ] Rien ne change dans ce qu'on reçoit, ni dans « Me prévenir ».
- [ ] Trois langues, tournures neutres ; les textes qui ne servent plus sont retirés ; tests et parcours à jour.

## Hors périmètre

- Suivre un événement entier, ou quelqu'un à travers toutes ses listes.

## C'est fini quand

- [ ] Sur une liste, il n'y a plus qu'une cloche pour suivre, à côté du titre.
- [ ] Je peux suivre toute la liste ou une seule personne depuis le panneau, et la cloche le montre.
- [ ] `/controle` passe.

## Compte rendu

À remplir par Claude Code à la fin : ce qui a été fait, ce qui a été décidé seul (et pourquoi), les écarts avec les maquettes, les questions posées, les commits.
