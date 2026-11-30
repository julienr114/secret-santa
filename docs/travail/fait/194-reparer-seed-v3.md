# 194 — Réparer `pnpm seed:v3`

- **Dépend de** : aucun
- **Migration** : non
- **Maquettes** : aucune

## Objectif

`pnpm seed:v3` crée les données d'essai de la V3 (des événements, des Secret Santa tirés, des listes, des coches) sur un serveur local. Il s'est cassé : il appelle `POST /api/admin/<événement>/persons`, une route qui n'existe plus (`server/api/admin/[slug]/persons/` n'a que `GET`, `PATCH` et `DELETE` : personne n'ajoute plus quelqu'un à un événement de force, `tests/e2e/membership.spec.ts`). Constaté le 30 novembre 2026 pendant le ticket 190 : les captures de la page de présentation (`pnpm landing:captures`) ont dû se contenter des données déjà présentes dans une base locale.

Le seed doit remarcher, rester **sans effet hors du serveur local**, et rester **le seul moyen** de remplir une base d'essai propre.

## À lire d'abord

- `CLAUDE.md` : la commande (`NUXT_DEV_LOGIN_LINKS=true NUXT_RESEND_API_KEY= NUXT_SUPER_ADMIN_EMAILS=admin@example.com pnpm dev`, puis `pnpm seed:v3`) et la règle : ne pas se connecter en super-admin sur le serveur local avec un vrai email, ne pas cliquer « Découvrir » en démo
- `scripts/seed-v3.ts` (la connexion, `addMembers`, `makeSecretSanta`, les listes, les coches)
- `docs/travail/fait/180-un-prenom-pour-tout-le-monde.md` (une adresse neuve ne crée un compte qu'avec un prénom) et `117` (« Arriver par le lien » : comment quelqu'un entre dans un événement aujourd'hui)
- `tests/e2e/helpers.ts` (`seedMembers`, `seedSql`) : comment les parcours remplissent un événement

## À faire

- [x] **Lancer le seed sur un serveur local neuf** et relever **tout ce qui échoue**, pas seulement `/persons` : chaque appel du script à une route qui a changé depuis le ticket 117 (membres), 180 (prénom), 184 à 193. Le dire dans le compte rendu.
- [x] **Remplacer l'ajout de membres** : le moyen qu'ont les parcours (`seedMembers`, ou la route et le lien d'entrée qui existent aujourd'hui) ; jamais une route de contournement ajoutée pour le seul seed.
- [x] **Le seed va au bout** sur une base vide : les mêmes événements, personnes, listes, coches et tirages qu'avant (la liste est dans le script) ; il se relance sans échouer sur une base qui contient déjà ses données, ou il dit clairement qu'il faut une base vide.
- [x] **Aucun résultat de tirage ne sort du script** : ni dans ce qu'il affiche, ni dans un fichier.
- [x] **Un test** (Vitest ou Playwright, au plus simple) lance le seed sur le serveur des parcours et vérifie le nombre d'événements, de listes et de Secret Santa tirés : il échoue la prochaine fois qu'une route change, au lieu de laisser le seed casser en silence.
- [x] `CLAUDE.md` et `docs/travail/README.md` ne changent que si la commande change.
- [x] `pnpm landing:captures` marche sur le seed réparé, sans la base locale de quelqu'un.

## Hors périmètre

- Changer les données d'essai elles-mêmes (qui est dans quel événement).
- Ajouter de nouvelles données.

## C'est fini quand

- [x] `pnpm seed:v3` remplit un serveur local neuf du début à la fin.
- [x] Le test qui le surveille passe.
- [x] `/controle` passe.

## Compte rendu

**Fait le 30 novembre 2026.** `pnpm seed:v3` va au bout sur un serveur local neuf (4,7 s une fois le serveur prêt), avec le même monde qu'avant : 8 événements, 8 Secret Santa (la famille en a trois : 2024 et 2025 fermés, 2026 tiré ; deux autres tirés, trois en préparation), 7 listes, 8 coches, « Le grand Noël des cousins » à 30 membres, un compte désactivé. Vérifié par des requêtes sur la base locale du serveur d'essai, puis par un test.

**Tout ce qui était cassé** (lancé sur un serveur neuf, appel par appel : seuls ces deux points cassaient) :
1. **`POST /api/admin/<événement>/persons`** : la route n'existe plus (404). Depuis le ticket 117, on entre dans un événement par un Secret Santa (`POST …/editions/<id>/persons`, qui met la personne dans l'événement et dans ce Secret Santa) ou par une liste (`POST /api/lists/<id>/members`, par son adresse). `makeSecretSanta` prend maintenant les personnes qui entrent par lui ; les Secret Santa suivants d'un événement reprennent ceux du précédent. L'anniversaire (sans Secret Santa) fait entrer Mamie et Hugo par sa liste, une fois partagée.
2. **Les deux années passées de la famille** : `POST …/editions` pour 2024 et 2025 répond `year_over` (une année finie ne se crée plus : ticket 108 et la règle des dates). Le script les fait dans l'année en cours, tirées et fermées par l'API, puis les recule d'un an par **une instruction sur la base locale** (`UPDATE party_years …`), comme le font déjà les parcours (`seedSql`, `past-years.spec.ts`). C'est le seul moyen propre : aucune route de contournement n'est ajoutée. Cette étape ne marche que pour un serveur local (le script refuse sinon) et lit le dossier d'état de `wrangler` : `.wrangler/state` par défaut, ou `SEED_STATE=.wrangler/e2e-3100` pour un serveur de test.

**Ce qui marchait déjà** : la connexion par lien et le prénom (`/api/auth/name`, ticket 180), les listes, les coches, « Cocher pour quelqu'un », le tirage, « Devine qui », le palmarès, le super-admin.

**Une relance** sur une base qui a déjà son monde le dit et ne touche à rien : « existe déjà : cette base a déjà son monde… Pour repartir de zéro, vide la base locale (puis `pnpm db:migrate:local`) ». Aucun résultat de tirage n'est écrit par le script (il n'affiche que des adresses et des liens de listes).

**Le test** : `tests/e2e/seed.spec.ts` lance le seed sur le serveur des parcours, compte les événements, les Secret Santa par état, les années de la famille, les listes, les coches et les 30 membres des cousins (seulement les lignes du seed, par les noms de ses événements : les autres fichiers écrivent dans la même base), vérifie qu'aucun « offre à » n'est écrit, puis qu'une seconde exécution ne change rien. Il échoue dès qu'une route du seed change.

**`pnpm landing:captures`** marche sur le seed réparé (29 s, trois langues, `bars.json` recalculé). Les images n'ont pas été gardées : elles étaient déjà celles du ticket 190, et les relire donne des JPEG un peu différents sans rien changer à l'écran.

**Décidé seul**
- Les années passées par une instruction sur la base locale (le seul moyen sans route de contournement), limitée à un serveur local.
- `CLAUDE.md` et `docs/travail/README.md` ne changent pas : la commande est la même ; `SEED_STATE` n'est utile que pour un serveur de test et est écrit dans l'en-tête du script.

**Question** : aucune. **Migration** : aucune.

**Contrôle** : `pnpm controle --e2e` passé le 30 novembre 2026 (1332 tests unitaires, 340 parcours en trois parties). Un premier passage avait un échec dans le nouveau `seed.spec.ts` : il comptait par noms d'événements, que d'autres parcours réutilisent dans la même base (10 au lieu de 8) ; il compte maintenant par les comptes du seed (`<prénom>@example.com`) et le seed a son propre super-admin (`SEED_ADMIN`, `super-seed@example.com` pour le test).
