# 178 — « Quoi de neuf » : dans l'ordre d'arrivée, effacer, et ce qui a été supprimé

- **Dépend de** : 120, 121 (faits)
- **Migration** : sans doute (une nouveauté effacée ; la ligne d'une chose supprimée, qui garde son nom et son emoji)
- **Maquettes** : `V3QuoiDeNeuf`, `V3QuoiDeNeufEffacer` (redessinées le 26 novembre 2026)

## Objectif

Julien, le 26 novembre 2026, en production : il ne peut pas vider « Quoi de neuf » ; « Choisir ce qui me prévient » ressemble à une nouveauté de plus ; une nouveauté « Le tirage est fait » reste après la suppression du Secret Santa, avec une tuile violette vide. Et il ne veut plus du regroupement par événement : les nouveautés dans l'ordre où elles arrivent, l'événement écrit sur chaque ligne.

## À lire d'abord

- `docs/spec/v3/accueil-et-creation.md`, « Quoi de neuf » : tout y est
- `app/pages/quoi-de-neuf.vue`, `server/database/news*.ts`, `shared/utils/news.ts`

## À faire

- [ ] **Une seule liste, dans l'ordre d'arrivée.** Chaque ligne : la tuile de l'événement à gauche (36 px), son nom au-dessus du texte, le moment dessous. Plus de section par événement.
- [ ] **À côté du titre** : « Tout effacer », et un rond de réglages (icône de curseurs) qui mène à « Me prévenir ». La ligne « Choisir ce qui me prévient » et la phrase des trente jours partent.
- [ ] **Effacer une ligne** en la glissant vers la gauche ; **« Tout effacer »**, sans confirmation, avec « Annuler » dans le message du bas. Effacer compte comme vu (le point de l'accueil s'éteint aussi). Ce qui est effacé ne revient pas. Le glissement a un équivalent au clavier et pour un lecteur d'écran (une action « Effacer » sur la ligne).
- [ ] **Une chose supprimée** (un Secret Santa, une liste, un événement) : ses anciennes nouveautés partent pour tout le monde ; ceux qui en avaient une reçoivent à la place une seule ligne, sans flèche : « Le Secret Santa a été supprimé », « La liste a été supprimée », « L'événement a été supprimé », avec le nom et l'emoji d'avant. Pas pour celui qui a supprimé.
- [ ] **Un Secret Santa déjà tiré, supprimé** : cette nouveauté presse (email tout de suite, notification du téléphone), selon les réglages de chacun.
- [ ] **La tuile vide** : une ligne dont l'événement n'existe plus ne s'affiche jamais sans emoji.
- [ ] Le résumé du matin garde son rangement par événement.
- [ ] Trois langues, tournures neutres ; tests (l'ordre, effacer, tout effacer et annuler, la suppression qui remplace les lignes) et parcours.

## Hors périmètre

- « Me prévenir » lui-même : la page ne change pas.

## C'est fini quand

- [ ] « Quoi de neuf » est une liste dans l'ordre d'arrivée, chaque ligne avec son événement.
- [ ] On vide la page d'un geste, et une ligne d'un glissement.
- [ ] Après la suppression d'un Secret Santa, il ne reste qu'une ligne qui le dit, avec son emoji.
- [ ] `/controle` passe.

## Compte rendu

À remplir par Claude Code à la fin : ce qui a été fait, ce qui a été décidé seul (et pourquoi), les écarts avec les maquettes, les questions posées, les commits.
