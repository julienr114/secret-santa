# 180 — Un prénom pour tout le monde : plus de compte sans prénom

- **Dépend de** : aucun
- **Migration** : oui, une fois les deux comptes sans prénom corrigés (`first_name` passe en `NOT NULL`)
- **Maquettes** : à dessiner (voir « Ce qui manque »)

## Objectif

Aucun compte n'existe sans prénom. Aujourd'hui on peut se connecter avec une adresse neuve et obtenir un compte sans prénom : ce compte tient ensuite des listes et des événements que personne ne sait nommer (vu en production le 28 novembre 2026 : une carte d'accueil montrait « La liste de », sans personne derrière). Et là où le prénom manque, l'application montre le début de l'adresse email à la place : un morceau d'adresse lisible par quiconque a le lien.

Décidé par Julien le 28 novembre 2026 : **on impose un prénom, partout, et on blinde tout.**

## À lire d'abord

- `docs/travail/questions.md` : Q-057 (une liste que personne ne peut nommer) et Q-058 (qui tient une liste)
- `docs/donnees-personnelles.md` : ce que l'application garde, et qui le voit
- `server/api/auth/link.post.ts`, `server/database/accounts.ts`, `server/api/invitations/[token]/accept.post.ts`, `app/pages/l/[token]/connexion.vue`

## Ce qu'on a trouvé (le code, le 28 novembre 2026)

- `accounts.first_name` accepte le vide. `POST /api/auth/link` crée le compte à la volée avec un prénom facultatif : se connecter avec une adresse que l'application ne connaît pas donne un compte sans prénom.
- La page de connexion d'une liste (`/l/[jeton]/connexion`, pour suivre ou cocher) écarte le prénom exprès (« sans le prénom : personne ne voit qui suit », `ECARTS-MAQUETTES.md`).
- Seule l'acceptation d'une invitation à tenir une liste, sans compte, exige déjà un prénom.
- Aucune étape ne le redemande ensuite, ni avant de créer une liste ou un événement.
- Là où il manque, **huit endroits** écrivent `firstName ?? email.split('@')[0]` : le début de l'adresse devient le nom affiché, y compris pour quelqu'un qui n'a pas le compte (`server/http/lists.ts` `holderView`, `server/database/claims.ts`, `server/http/live.ts`, `server/http/listInvite.ts`, `server/api/lists/[id]/members/index.post.ts`, `server/api/invitations/[token]/index.get.ts`, `server/utils/people.ts`, `app/pages/p/[token]/index.vue`).

## À faire

- [ ] **Créer un compte demande un prénom, côté serveur.** `POST /api/auth/link`, quand l'adresse est neuve : refus (`first_name_required`) sans prénom valide. Un compte qui existe déjà se connecte comme avant. Même règle pour tout autre endroit qui crée un compte (`createAccount` : `server/database/accounts.ts`, `groups.ts`, `server/api/p/[token]/first-idea.post.ts`, l'acceptation d'une invitation).
- [ ] **Les écrans qui créent un compte le demandent** : la connexion (adresse neuve), « Créer un compte », la connexion d'une liste (suivre, cocher), le code de l'application installée. Le texte et la place du champ sont à dessiner.
- [ ] **Un compte qui n'aurait pas de prénom ne peut rien engager** : tant qu'il manque, le serveur refuse tout ce qui engage son nom (créer ou tenir une liste, organiser un événement, cocher, écrire une idée, inviter) : `first_name_required`, avec son texte d'erreur en trois langues. Filet de sécurité, qui ne devrait plus servir une fois le prénom obligatoire partout.
- [ ] **Plus jamais le début d'une adresse affiché comme un nom.** Les huit endroits ci-dessus : sans prénom, ils ne devraient plus arriver (le compte en a un), et si l'un arrive quand même, l'écran dit « Quelqu'un », jamais un morceau d'adresse. Un test parcourt les réponses de l'API pour un compte sans prénom et vérifie qu'aucune ne contient le début de son adresse.
- [ ] **Le prénom ne se vide pas** : l'API de profil refuse un prénom vide ou d'espaces, et un prénom qui ressemble à une adresse web ou email (comme pour les noms de liste, `server/utils/limits.ts`).
- [ ] **Les deux comptes sans prénom qui existent en production** (compté par Julien le 28 novembre 2026) : **Julien les corrige lui-même**, en donnant un prénom à chacun ou en supprimant celui qui est un compte d'essai. Rien n'est deviné, aucun écran n'est dessiné pour eux. Ensuite seulement, une migration passe `accounts.first_name` en `NOT NULL` (une reconstruction de la table avec Drizzle, jamais appliquée à distance par Claude Code : elle va dans `migrations-a-publier.md`). Avant de la publier, Julien refait le compte : zéro.
- [ ] **Les tests** : `tests/e2e/helpers.ts` (`apiLogin`) donne un prénom par défaut à chaque compte de test ; un parcours montre la connexion avec une adresse neuve, le refus sans prénom, et le refus d'une action par un compte de test sans prénom. Vitest pour la fonction qui décide « ce compte peut-il agir ? ».
- [ ] **Les trois langues, tournures neutres** ; `docs/donnees-personnelles.md`, `docs/refonte/ECARTS-MAQUETTES.md` (la page de connexion d'une liste ne dit plus « sans le prénom ») et `docs/ARBORESCENCE.md` à jour.

## Hors périmètre

- Le nom de famille : il reste facultatif.
- Retirer le prénom d'un compte qui le demande : c'est la suppression du compte (ticket 131).
- Le prénom affiché dans les listes d'événement et « Qui voit ta liste ? » : ils lisent déjà le prénom du compte.

## C'est fini quand

- [ ] Se connecter avec une adresse neuve, sans prénom, est refusé ; avec un prénom, le compte est créé.
- [ ] Aucun compte n'a plus de prénom vide (`first_name` est `NOT NULL`), et si un compte de test en a un, le serveur refuse tout ce qui engage son nom.
- [ ] Aucune réponse de l'API ni aucun écran n'écrit le début d'une adresse email à la place d'un prénom.
- [ ] `/controle` passe.

## Ce qui manque (seulement dans `a-concevoir/`)

À dessiner et à décider :

1. **Où et comment on demande le prénom** : « Créer un compte » le demande déjà ; la connexion avec une adresse neuve aussi, mais le champ, ses mots et ce qu'il dit sur qui verra le prénom (règle 23.3 : « Qui verra ce que j'écris ») sont à dessiner.
2. **La connexion d'une liste** (suivre, cocher) : le prénom y était écarté pour que personne ne voie qui suit. Si on l'impose, il faut dire que seul le prénom du compte est vu, et par qui (celui qui tient la liste voit « Hugo » sur un cadeau coché, ou « Anonyme »). Ou garder cette page sans prénom et faire donner le prénom juste après, à l'arrivée sur la liste.
3. **L'installation** : l'application installée se connecte par un code (ticket 123) : où y demande-t-on le prénom ?

Réglé : **combien de comptes sont concernés** (deux, comptés en production le 28 novembre 2026), donc pas d'écran pour les comptes anciens : Julien les corrige à la main, puis la colonne devient obligatoire.

## Compte rendu

À remplir par Claude Code à la fin : ce qui a été fait, ce qui a été décidé seul (et pourquoi), les écarts avec les maquettes, les questions posées, les commits.
