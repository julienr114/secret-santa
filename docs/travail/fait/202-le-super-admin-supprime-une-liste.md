# 202 — Le super-admin supprime une liste

- **Décision** : `docs/decisions/2026-12-02-une-liste-vit-dans-son-evenement.md`
- **Migration** : non
- **Maquettes** : `V3AdminCompteListes`, `V3AdminListe`, `V3AdminListeSupprimer`, `V3AdminSignalementSupprimer` (page « Administration », première ligne)

## Objectif

Julien, le 2 décembre 2026 : le super-admin doit pouvoir supprimer une liste.

## Proposé le 2 décembre 2026

- **La fiche d'un compte** (`V3AdminCompteListes`) a une section **« Listes de cadeaux »**, avant « Accès » : une ligne par liste qu'il tient (le titre ; l'occasion, le nombre d'idées, « tenue avec Hugo »).
- **Une liste de cadeaux, pour l'administration** (`V3AdminListe`) : « En bref » (Tenue par, Visible dans, « 6 idées de cadeaux · 3 déjà cochées »), « Voir la liste de cadeaux telle que ses membres la voient », et en rouge **« Supprimer la liste de cadeaux · Pour tout le monde, sans retour »**. Les listes pleine largeur des réglages.
- **La confirmation** (`V3AdminListeSupprimer`), un panneau du bas : « Supprimer « Noël 2026 » ? » · « Ses 6 idées de cadeaux et les 3 cadeaux cochés seront perdus pour tout le monde. Camille et Hugo recevront un email. » · « La raison, envoyée à Camille et Hugo » (obligatoire) · « Supprimer » en rouge foncé. Le retour annule.
- **Depuis un signalement** (`V3AdminSignalementSupprimer`) : une quatrième décision, « Supprimer la liste de cadeaux », avec la même raison.
- **Après** : la liste disparaît pour tous ; ceux qui la tiennent reçoivent l'email (la raison, l'adresse de contact) ; ceux qui avaient coché une idée ne sont pas prévenus un par un ; la nouveauté « La liste a été supprimée » suit la règle existante (`accueil-et-creation.md`, « Quoi de neuf »). L'action est notée au journal de l'administration.

## À faire

- [x] La section « Listes de cadeaux » de la fiche d'un compte, la page d'une liste pour l'administration, la confirmation (raison obligatoire), la décision dans un signalement.
- [x] La suppression : la liste, ses idées, ses coches, ses liens avec les occasions ; l'email à ceux qui la tiennent (trois langues, la raison, l'adresse de contact) ; la nouveauté « La liste a été supprimée » ; le journal de l'administration.
- [x] Réservé au super-admin (le serveur refuse tout autre compte).
- [x] Les tests : suppression depuis la fiche et depuis un signalement ; un autre compte est refusé ; l'email part ; la liste n'est plus ouverte par son lien.

## C'est fini quand

- [x] Les quatre maquettes sont à l'écran (structure, textes, ordre ; pas comparées au pixel : voir le compte rendu).
- [ ] `/controle` passe.

Validé par Julien le 2 décembre 2026 (« ça me va très bien »).

## Compte rendu

**Fait.** Fiche d'un compte (`app/pages/admin/comptes/[id].vue`) : section « Listes de cadeaux » avant « Accès » (`GET /api/admin/accounts/[id]/lists`). Page d'une liste (`app/pages/admin/listes/[id].vue`, `GET /api/admin/lists/[id]`) : « En bref » (tenue par, visible dans, idées de cadeaux et coches comptées), « Voir », « Supprimer la liste de cadeaux ». Panneau du bas (`app/components/admin/DeleteListSheet.vue`) : la raison obligatoire, « Supprimer » en rouge. Signalement : quatrième décision « Supprimer la liste de cadeaux » (`delete_list`, statut `list_deleted`, jamais rouvert). `POST /api/admin/lists/[id]/delete` : 403 pour tout compte qui n'est pas super-admin, 422 sans raison, 404 si la liste n'existe plus. La suppression reprend celle des teneurs (`deleteList`) : la liste, ses idées, ses coches, ses liens avec les occasions, son lien public ; la nouveauté « La liste de cadeaux a été supprimée » suit la règle existante (ceux qui avaient une ligne, pas le super-admin) ; l'email part à chaque teneur dans sa langue (`buildListDeletedEmail`, la raison, l'adresse de contact, la règle quand un signalement y mène, pas d'image) ; ligne au journal de la modération (`moderation_log`). Aucun résultat de tirage : la page ne montre que des comptes (idées, coches), jamais qui coche quoi ni à qui l'on offre. Trois langues (`adminLists`, `moderation`, `errors.list_not_found`). Pas de migration. `/admin/listes` ajouté à `NOT_A_GROUP` et à `SUPER_ONLY` ; l'adresse de la e2e (`super-admin-lists@example.com`) à `scripts/e2e-server.sh`.

**Décidé seul** (Q-087, Q-088, Q-089, écarts dans `ECARTS-MAQUETTES.md`, `ARBORESCENCE.md` à jour) : le journal d'une suppression sans signalement est une ligne de `moderation_log` avec `report_id = list:[id]` ; « Voir la liste… » laisse le super-admin lire `/l/[jeton]` sans l'inscrire à l'événement (`GET /api/l/[jeton]`) ; « idées de cadeaux » partout (ticket 206) ; chevrons de « Tenue par » et « Visible dans » seulement avec un seul teneur ou une seule occasion ; texte de confirmation en trois formes ; phrase « sans retour » sous le bouton du signalement.

**Tests.** Vitest : `server/database/adminLists.test.ts` (la fiche, la page et ses comptes, la suppression complète sur une vraie base, les nouveautés, le journal, le refus d'une liste disparue, la décision d'un signalement), `server/utils/moderationEmail.test.ts` (l'email en trois langues, la raison, le contact, pas d'image, un email par teneur), `server/utils/reports.test.ts`, `shared/utils/adminLists.test.ts`, `navigation.test.ts`, `routes.test.ts`. Playwright : `tests/e2e/admin-lists.spec.ts` (8 parcours : un autre compte et un visiteur refusés ; la fiche et la page ; la vue en lecture seule ; la raison obligatoire puis la suppression ; la liste n'est plus ouverte par son lien ; la raison vide refusée ; la décision d'un signalement ; pas de retour en arrière). `pnpm lint`, `pnpm typecheck`, `pnpm test` passent ; `reports.spec`, `lists-link.spec` et `navigation.spec` passent aussi.

**Pas vérifié** : `/controle` (non lancé) ; l'email ne part pas dans les e2e (le serveur d'essai n'a pas de clé d'email) : son contenu et son envoi à chaque teneur sont couverts en Vitest, pas l'appel au service d'email ; les maquettes ne sont pas comparées à l'écran au pixel ; les langues anglaise et allemande à l'écran ; le rendu sur un vrai téléphone ; les autres e2e.
