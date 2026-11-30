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

- [ ] **Lancer le seed sur un serveur local neuf** et relever **tout ce qui échoue**, pas seulement `/persons` : chaque appel du script à une route qui a changé depuis le ticket 117 (membres), 180 (prénom), 184 à 193. Le dire dans le compte rendu.
- [ ] **Remplacer l'ajout de membres** : le moyen qu'ont les parcours (`seedMembers`, ou la route et le lien d'entrée qui existent aujourd'hui) ; jamais une route de contournement ajoutée pour le seul seed.
- [ ] **Le seed va au bout** sur une base vide : les mêmes événements, personnes, listes, coches et tirages qu'avant (la liste est dans le script) ; il se relance sans échouer sur une base qui contient déjà ses données, ou il dit clairement qu'il faut une base vide.
- [ ] **Aucun résultat de tirage ne sort du script** : ni dans ce qu'il affiche, ni dans un fichier.
- [ ] **Un test** (Vitest ou Playwright, au plus simple) lance le seed sur le serveur des parcours et vérifie le nombre d'événements, de listes et de Secret Santa tirés : il échoue la prochaine fois qu'une route change, au lieu de laisser le seed casser en silence.
- [ ] `CLAUDE.md` et `docs/travail/README.md` ne changent que si la commande change.
- [ ] `pnpm landing:captures` marche sur le seed réparé, sans la base locale de quelqu'un.

## Hors périmètre

- Changer les données d'essai elles-mêmes (qui est dans quel événement).
- Ajouter de nouvelles données.

## C'est fini quand

- [ ] `pnpm seed:v3` remplit un serveur local neuf du début à la fin.
- [ ] Le test qui le surveille passe.
- [ ] `/controle` passe.

## Compte rendu

À remplir par Claude Code à la fin.
