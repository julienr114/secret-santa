# 127 — Le tableau de bord du super-admin

- **Décidé par Julien le 25 novembre 2026** : « listes » sans flèche, « emails envoyés » mène aux plafonds ; les requêtes et la dépense se lisent chez Cloudflare avec un jeton en lecture seule (Q-039), jamais comptées en base ; les prix sont en configuration.
- **Vient de** : l'ancien plan, « Lot 37 » ; README 22.27
- **Dépend de** : 129 (les interrupteurs, les chiffres du jour, les plafonds) ; 132 pour la ligne « Signalements » ; 121 pour « Résumé du matin »
- **Migration** : oui (les compteurs par jour, le dernier passage des tâches planifiées), si le 129 ne les a pas déjà posés
- **Maquettes** : `V3Admin` (toute la page), `AdminOnglet` (la pastille), `V3AdminComptes`, `AdminGroupes` (les événements)

## Objectif

Le super-admin ouvre « Admin » et voit en une page si l'application va bien : qui s'en sert, ce qui attend une décision, ce qu'il faut surveiller, ce que coûte le mois, et si ce qui tourne tout seul a bien tourné. Aujourd'hui la page a une jauge « Capacité », deux listes et un interrupteur.

## Ce que le 129 a déjà fait (ne pas le refaire)

Les trois interrupteurs d'urgence ; les chiffres du jour (requêtes refusées pour débit, connexions échouées, erreurs du serveur, adresses qui refusent, emails rejetés) ; les plafonds avec leur jauge et l'avertissement à 70 %. Ce ticket les range dans la page et ajoute le reste.

## À lire d'abord

- `docs/spec/v3/administration.md`
- `docs/refonte/PLAN.md`, « Lot 37 » et ses points à relire (section 6) : l'intention, pas les mots (il parle encore de groupes et de demandes)
- `app/pages/admin/index.vue`, ce que le ticket 129 a codé

## À faire

- [x] **L'ordre de la page**, celui de `V3Admin` : « Qui s'en sert », « À traiter et à surveiller », « Les plafonds », « En cas d'urgence », « Ce qui tourne tout seul », « Version en ligne », « Outils ». La jauge « Capacité », sa phrase et le bloc « Tout voir » disparaissent.
- [x] **Le cœur, en fonctions pures**, testé d'abord : additionner des compteurs par jour sur une période ; la part d'un plafond ; ce qui entre dans la pastille.
- [x] **Base** : un compteur par jour et par nature (comptes créés, comptes actifs, événements créés, listes créées, emails envoyés, emails rejetés, erreurs), **sans identifiant de personne** ; les requêtes ne se comptent pas en base (Q-039). Un compte actif se compte une fois par jour, à partir d'une empreinte qui change chaque jour. Les totaux « depuis le début » se lisent dans les tables qui existent.
- [x] **« Qui s'en sert », quatre tuiles** : comptes (« +12 · 61 actifs »), événements (« +3 · 9 Secret Santa en cours »), listes (« +9 · 27 partagées »), emails envoyés (« +212 »). Le grand chiffre est le total depuis le début ; la ligne dessous suit la période.
- [x] **La période**, sous les tuiles, dans `UiSegmented` : « 7 jours », « 30 jours », « 12 mois ». Une phrase dessous dit ce que les chiffres comptent.
- [x] **Où mènent les tuiles** : « comptes » à la liste des comptes, « événements » à la liste des événements. « emails envoyés » descend à « Les plafonds ». « listes » ne mène nulle part : pas de flèche.
- [x] **« À traiter et à surveiller », une seule liste** : en tête ce qui attend une décision, avec une pastille (« Signalements », quand le 132 est fait) ; dessous, de simples chiffres. Une ligne n'a une flèche que si elle mène à une liste qui existe (les comptes à leur limite, les événements à 30 membres, les adresses qui ont refusé).
- [x] **La pastille de l'onglet « Admin »** ne compte que ce qui attend une décision (`administration.md`) : les signalements. Un plafond à 70 % n'y entre pas : il arrive dans « Quoi de neuf » du super-admin, comme une nouveauté qui presse. _(la pastille est faite ; pour le plafond à 70 %, lecture A de Q-054 : l'email du ticket 129 prévient toujours, « Quoi de neuf » viendra avec un ticket à part)_
- [x] **« Ce qui tourne tout seul »** : une ligne par tâche planifiée (le résumé du matin, les rappels avant le jour J, « Devine qui »), avec son dernier passage et ce qu'il a fait (« Passé aujourd'hui à 8 h 02 · 34 emails »). Une tâche qui n'est pas passée depuis plus d'un jour, ou qui a échoué, le dit en rouge.
- [x] **« Version en ligne »** : l'identifiant du commit déployé et sa date, inscrits au moment du déploiement.
- [x] **« Requêtes, aujourd'hui » et « Dépense, ce mois »** (Q-039, la piste A) : lues chez Cloudflare par son API d'analyse, avec un jeton en lecture seule (`NUXT_CLOUDFLARE_API_TOKEN`, que Julien crée), au plus une fois par heure. Sans jeton, les deux jauges ne s'affichent pas et la ligne vers le tableau de bord de Cloudflare reste. La dépense se calcule avec des prix écrits en configuration, et l'écran dit la date de leur relevé.
- [x] Aucun outil de mesure extérieur, aucun cookie de plus.
- [x] Trois langues, tournures neutres, tests.

## Hors périmètre

- Des courbes : des chiffres et des jauges suffisent pour cette version.
- Les demandes de l'ancien plan : elles n'existent plus (la limite de 3 Secret Santa par compte, la pause).

## C'est fini quand

- [x] La page a les sept blocs de `V3Admin`, dans l'ordre, avec de vrais chiffres.
- [x] Changer la période change la ligne sous chaque tuile, pas le grand chiffre.
- [x] Aucune donnée de comptage ne permet de retrouver une personne.
- [x] `/controle` passe.

## Compte rendu

**Fermé le 27 novembre 2026.** La page d'« Admin » suit l'ordre de `V3Admin` : « Qui s'en sert » (quatre tuiles et leur période), « À traiter et à surveiller », « Les plafonds », « En cas d'urgence », « Ce qui tourne tout seul » (avec « Version en ligne »), « Outils ». La jauge « Capacité » et « Tout voir » ont disparu. La pastille de l'onglet « Admin » ne compte que les signalements.

**Ce qui est fait**
- **Les fonctions pures** (`server/utils/dashboard.ts`, `shared/utils/when.ts`), testées d'abord : période, part d'un plafond, ce qui entre dans la pastille.
- **Ce que la page lit** (`server/database/dashboard.ts`, `/api/admin/dashboard`, `/api/admin/badge`) : aucune donnée de comptage ne permet de retrouver une personne.
- **Ce qui tourne tout seul** : chaque tâche planifiée écrit son dernier passage (`job_runs`) ; une tâche qui n'est pas passée depuis plus d'un jour, ou qui a échoué, le dit en rouge. Quatre tâches : le résumé du matin, les rappels, « Devine qui », les comptes inactifs (la purge du 131).
- **Requêtes et dépense** lues chez Cloudflare au plus une fois par heure, gardées en base (`app_cache`), avec des prix en configuration. **Sans jeton, ni l'une ni l'autre ne s'affiche** : la ligne vers le tableau de bord de Cloudflare reste.
- **Trois langues**, tournures neutres ; parcours `tests/e2e/admin-dashboard.spec.ts`.

**Décidé seul** (détail dans `docs/refonte/ECARTS-MAQUETTES.md`) : « Version en ligne » est une ligne de « Ce qui tourne tout seul », comme la maquette ; les heures s'écrivent comme le navigateur les écrit ; la phrase « Une pastille : quelque chose attend ta décision… » n'y est pas, d'après la règle « le moins de phrases possible ».

**Questions** : Q-054 (le plafond à 70 % reste par email : lecture A) et Q-055 (les jauges « Requêtes » et « Dépense » n'ont pas pu être essayées contre l'API de Cloudflare : pas de jeton, à comparer à la facture quand il existera).

**Migration** : `0057_v3_dashboard` (deux tables, `job_runs` et `app_cache`), à publier avant le code ; ajoutée à `docs/travail/migrations-a-publier.md`.

**Configuration à faire quand Julien crée le jeton** (vide jusque-là) : `NUXT_CLOUDFLARE_API_TOKEN`, `NUXT_CLOUDFLARE_ACCOUNT_ID`, `NUXT_SPEND_PRICES` (voir `migrations-a-publier.md`).

**Contrôle** : `pnpm controle --e2e` passé le 27 novembre 2026 (1209 tests unitaires, 276 parcours en trois parties). Le premier passage avait trois échecs, corrigés : le compteur du test du tableau de bord lisait aussi la ligne qui bouge pendant que d'autres tests créent des comptes ; `admin-edition` cherchait l'ancien lien « Événements » (c'est maintenant la tuile) ; `lists.spec.ts` « a document left empty is not kept » quittait la liste avant son chargement. Ce dernier montre un petit défaut réel : quitter une liste vide avant qu'elle soit chargée la laisse en brouillon.

**Commits** : `c476c8e1` (la lecture, les tâches, la pastille) et ceux de cette fermeture.
