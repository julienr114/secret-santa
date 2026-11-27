# 178 — « Quoi de neuf » : dans l'ordre d'arrivée, effacer, et ce qui a été supprimé

- **Dépend de** : 120, 121 (faits)
- **Migration** : oui, `0058_v3_news_cleared` (une colonne : quand une nouveauté a été effacée) ; la ligne d'une chose supprimée garde son nom et son emoji dans les colonnes qui existent
- **Maquettes** : `V3QuoiDeNeuf`, `V3QuoiDeNeufEffacer` (redessinées le 26 novembre 2026)

## Objectif

Julien, le 26 novembre 2026, en production : il ne peut pas vider « Quoi de neuf » ; « Choisir ce qui me prévient » ressemble à une nouveauté de plus ; une nouveauté « Le tirage est fait » reste après la suppression du Secret Santa, avec une tuile violette vide. Et il ne veut plus du regroupement par événement : les nouveautés dans l'ordre où elles arrivent, l'événement écrit sur chaque ligne.

## À lire d'abord

- `docs/spec/v3/accueil-et-creation.md`, « Quoi de neuf » : tout y est
- `app/pages/quoi-de-neuf.vue`, `server/database/news*.ts`, `shared/utils/news.ts`

## À faire

- [x] **Une seule liste, dans l'ordre d'arrivée.** Chaque ligne : la tuile de l'événement à gauche (36 px), son nom au-dessus du texte, le moment dessous. Plus de section par événement.
- [x] **À côté du titre** : « Tout effacer », et un rond de réglages (icône de curseurs) qui mène à « Me prévenir ». La ligne « Choisir ce qui me prévient » et la phrase des trente jours partent.
- [x] **Effacer une ligne** en la glissant vers la gauche ; **« Tout effacer »**, sans confirmation, avec « Annuler » dans le message du bas. Effacer compte comme vu (le point de l'accueil s'éteint aussi). Ce qui est effacé ne revient pas. Le glissement a un équivalent au clavier et pour un lecteur d'écran (une action « Effacer » sur la ligne).
- [x] **Une chose supprimée** (un Secret Santa, une liste, un événement) : ses anciennes nouveautés partent pour tout le monde ; ceux qui en avaient une reçoivent à la place une seule ligne, sans flèche : « Le Secret Santa a été supprimé », « La liste a été supprimée », « L'événement a été supprimé », avec le nom et l'emoji d'avant. Pas pour celui qui a supprimé.
- [x] **Un Secret Santa déjà tiré, supprimé** : cette nouveauté presse (email tout de suite, notification du téléphone), selon les réglages de chacun.
- [x] **La tuile vide** : une ligne dont l'événement n'existe plus ne s'affiche jamais sans emoji.
- [x] Le résumé du matin garde son rangement par événement.
- [x] Trois langues, tournures neutres ; tests (l'ordre, effacer, tout effacer et annuler, la suppression qui remplace les lignes) et parcours.

## Hors périmètre

- « Me prévenir » lui-même : la page ne change pas.

## C'est fini quand

- [x] « Quoi de neuf » est une liste dans l'ordre d'arrivée, chaque ligne avec son événement.
- [x] On vide la page d'un geste, et une ligne d'un glissement.
- [x] Après la suppression d'un Secret Santa, il ne reste qu'une ligne qui le dit, avec son emoji.
- [x] `/controle` passe.

## Compte rendu

**Fait le 27 novembre 2026.**

- **Une seule liste, dans l'ordre d'arrivée** (`NewsRow`, `loadNewsPage`) : la tuile de l'événement (36 px), son nom au-dessus du texte, le moment dessous, le point rouge, la flèche seulement si la ligne ouvre quelque chose. Les emails et le résumé du matin gardent leurs sections par événement (`newsSectionsOf`, inchangé pour eux).
- **À côté du titre** : « Tout effacer » (absent quand la liste est vide) et un rond de curseurs qui mène à « Me prévenir ». La ligne « Choisir ce qui me prévient » et la phrase des trente jours sont retirées, avec leurs clés.
- **Effacer** : une ligne glissée vers la gauche montre « Effacer » ; le même bouton est atteint au clavier (le focus glisse la ligne) et lu par un lecteur d'écran (« Effacer : » et le texte). Effacer compte comme vu, ne revient pas (`news.cleared_at`), et « Annuler » est au bas de l'écran (elle remet exactement ce qui a été effacé, les nouveautés pas encore vues redeviennent non vues). `POST /api/news/clear` et `/api/news/unclear`, qui ne touchent que mes lignes.
- **Une chose supprimée** (`replaceByGone`) : une liste, un Secret Santa avant son tirage, un événement (par le super-admin). Ses anciennes nouveautés partent pour tout le monde ; ceux qui en avaient une encore à l'écran reçoivent une seule ligne, sans flèche, qui garde le nom et l'emoji d'avant (« La liste a été supprimée », « Le Secret Santa a été supprimé », « L'événement a été supprimé »). Pas pour qui a supprimé, pas pour qui avait déjà effacé la sienne. La tuile n'est jamais vide : une ligne dont l'événement a disparu prend l'emoji de la catégorie « Autre ».
- **Un événement supprimé alors qu'un de ses Secret Santa était tiré** presse (email tout de suite, notification du téléphone, selon les réglages de chacun) : `party_deleted_drawn`.
- Trois langues, tournures neutres. Tests : `shared/utils/news.test.ts` (l'ordre, les lignes « supprimé »), `tests/news.test.ts` (la liste, effacer, tout effacer, annuler, ne pas toucher aux nouveautés d'autrui, la suppression qui remplace les lignes, l'urgence), et parcours dans `tests/e2e/news.spec.ts` (effacer au clavier puis annuler, glisser, la liste supprimée, tout effacer puis annuler).

**Décidé seul**
- Un Secret Santa tiré ne se supprime toujours pas seul (409 du ticket 108) : le cas « presse » ne vient donc que de l'événement supprimé avec un Secret Santa tiré. Le point rouge d'une ligne « supprimé » reste jusqu'à ce qu'on l'efface (rien à ouvrir pour l'éteindre). Posé en Q-056, lecture A.
- Pas de motif de suppression autre que le nom et l'emoji (stockés dans `name` et `detail` de la ligne, comme les autres nouveautés).
- « Tout effacer » efface aussi les lignes au-delà des cent que la page montre.

**Écarts avec les maquettes** : trois lignes dans `docs/refonte/ECARTS-MAQUETTES.md` (le panneau « Effacer » est un vrai bouton ; l'icône des réglages ; le point de la ligne « supprimé »).

**Questions** : Q-056.

**Migration** : `0058_v3_news_cleared`, ajoutée à `docs/travail/migrations-a-publier.md`.

**Défaut trouvé** (hors ticket) : le glissement d'une ligne qui ouvre une page déclenchait l'ouverture à la fin du geste (le routeur ouvre avant le garde-fou). Corrigé en captant le clic avant lui.

**Contrôle** : `pnpm lint`, `pnpm typecheck`, `pnpm test` (1233), `pnpm controle --vite`, et les parcours `news`, `navigation`, `notify-settings`, `invite`, `skeletons`, `tabs`, `membership`, `reports` (35 + 7). Le contrôle complet est lancé par le coordinateur.

**Commits** : voir le dépôt, `feat(news)` et `docs`.
