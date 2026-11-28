# 180 — Un prénom pour tout le monde : plus de compte sans prénom

- **Migration** : oui, une fois les deux comptes sans prénom corrigés (`first_name` passe en `NOT NULL`)
- **Maquette** : `V3Prenom` (la connexion `Connexion` ne change pas)
- **Dépend de** : 182 (plus de morceau d'adresse affiché), à faire avant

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

## La conception (28 novembre 2026, validé par Julien)

**Le prénom se demande après le lien, jamais dans le formulaire de connexion.** Le demander « quand l'adresse est neuve » dirait à n'importe qui si une adresse a un compte. Donc :

- la connexion garde un seul champ, l'adresse, et répond toujours la même chose ;
- après le lien (ou le code de l'application installée), une adresse **sans compte** arrive sur **« Comment tu t'appelles ? »** (`V3Prenom`), avant toute autre page, et y revient tant qu'elle n'a pas répondu ; la page où elle allait s'ouvre ensuite ;
- **le compte naît à ce moment-là, avec son prénom.** Avant, il n'y a qu'une adresse vérifiée, gardée dans la session ;
- « Créer un compte » garde son champ prénom : le compte naît après le lien avec ce prénom, sans passer par `V3Prenom`.

Un seul écran pour tous les chemins : la connexion, la connexion d'une liste (suivre, cocher), l'invitation, l'application installée. La page de connexion d'une liste reste sans prénom.

## À faire

- [x] **Le compte naît avec son prénom.** `POST /api/auth/link` ne crée plus de compte pour une adresse neuve ; la vérification du lien ou du code ouvre une session « adresse vérifiée, sans compte ». Un compte qui existe se connecte comme avant. La réponse de `/api/auth/link` ne change pas selon que l'adresse a un compte ou non.
- [x] **`V3Prenom`** : « Comment tu t'appelles ? », le champ « Ton prénom » (`autocomplete="given-name"`), « Tes proches le verront sur tes listes et dans tes événements. », « Continuer ». Pas de retour, pas d'onglets. Elle crée le compte, puis ouvre la page demandée au départ (la liste, l'invitation, l'accueil).
- [x] **Tous les chemins y passent** : un middleware renvoie vers `V3Prenom` toute session vérifiée sans compte. Les autres endroits qui créent un compte (`groups.ts`, `server/api/p/[token]/first-idea.post.ts`, l'acceptation d'une invitation) exigent un prénom côté serveur (`first_name_required`).
- [x] **Le prénom ne se vide pas** : l'API de profil refuse un prénom vide ou d'espaces, ou qui ressemble à une adresse web ou email (comme les noms de liste, `server/utils/limits.ts`). 50 caractères au plus.
- [x] **Les deux comptes sans prénom en production** : Julien les corrige lui-même (un prénom, ou la suppression du compte d'essai). Ensuite seulement, une migration passe `accounts.first_name` en `NOT NULL` (reconstruction de la table avec Drizzle, dans `migrations-a-publier.md`, jamais appliquée à distance). Avant de la publier, Julien refait le compte : zéro.
- [x] Pas de refus action par action pour un compte sans prénom : avec `NOT NULL`, ce compte ne peut plus exister.
- [x] **Les tests** : `apiLogin` donne un prénom par défaut ; un parcours montre une adresse neuve qui passe par `V3Prenom` puis arrive sur la liste qu'elle voulait ouvrir ; un test vérifie que `/api/auth/link` répond pareil pour une adresse connue et une adresse neuve.
- [x] Trois langues, tournures neutres ; `docs/donnees-personnelles.md`, `docs/refonte/ECARTS-MAQUETTES.md` et `docs/ARBORESCENCE.md` à jour.

## Hors périmètre

- Le nom de famille : il reste facultatif.
- Retirer le prénom d'un compte qui le demande : c'est la suppression du compte (ticket 131).
- Le prénom affiché dans les listes d'événement et « Qui voit ta liste ? » : ils lisent déjà le prénom du compte.

## C'est fini quand

- [x] Une adresse neuve passe par « Comment tu t'appelles ? » avant tout, et le compte naît avec son prénom.
- [x] Le formulaire de connexion ne dit jamais si une adresse a un compte.
- [ ] Aucun compte n'a plus de prénom vide (`first_name` est `NOT NULL`, après la correction des deux comptes). _(la migration `0059` est écrite et testée, elle reste à publier par Julien : comptage à 0 le 28 novembre 2026, à refaire juste avant)_
- [ ] `/controle` passe. _(lancé par le coordinateur)_

## Compte rendu

**Fait le 28 novembre 2026** (sans commit : le coordinateur lance `pnpm controle --e2e`).

**Le compte naît avec son prénom.**
- `POST /api/auth/link` ne crée plus de compte : une adresse neuve reçoit un lien ou un code dans deux tables à elle (`signup_links`, `signup_codes`) et la même réponse qu'une adresse connue (test `first-name.spec.ts`). Les limites de débit comptent aussi ces tables.
- Le lien ou le code prouve l'adresse (`/api/auth/confirm`, `/api/auth/code`). Si le prénom est venu avec la demande (« Créer un compte »), le compte naît à ce moment, avec ce prénom ; sinon la session ne garde que l'adresse prouvée (cookie scellé, une heure, jamais envoyée à l'écran) et l'écran ouvre `/prenom`.
- `/prenom` (`V3Prenom`) : « Comment tu t'appelles ? », « Ton prénom », « Continuer ». `POST /api/auth/name` crée le compte avec ce prénom, ouvre la session, puis la page demandée (`?next=`) ou l'accueil. Un garde (`app/middleware/pending.global.ts`) y renvoie toute autre page tant que la personne n'a pas répondu ; `/login` reste ouverte.
- `link-email` lit aussi l'adresse d'un lien sans compte ; l'application installée suit le même chemin avec son code.

**Partout où un compte naît, un prénom.** `createAccount` exige un prénom (type et colonne). `POST /api/admin/groups` accepte, pour un organisateur, une adresse seule (compte qui existe) ou `{ firstName, email }` ; une adresse sans compte et sans prénom est refusée (`first_name_required`). Le prénom de profil est déjà refusé vide ou en adresse web (`nameSchema`).

**La migration `0059_v3_first_name_required`** : `accounts.first_name` en `NOT NULL` (la table est refaite à la manière de `0034` : copie, suppression, nouvelle table, réinsertion, clés étrangères différées) et les deux tables. Testée avec les clés étrangères allumées (`migrations.test.ts` : les comptes et ce qui en dépend restent ; elle s'arrête et ne change rien s'il reste un compte sans prénom) et appliquée sur la base locale (`pnpm db:migrate:local`). **Elle ne s'applique pas à distance par Claude Code** : `migrations-a-publier.md` dit de refaire le comptage juste avant. Le super-admin que `0007` met dans toute base neuve reçoit « Admin ».

**Les tests.** `apiLogin` donne un prénom à une adresse neuve (celui qu'on lui passe, sinon le premier mot de l'adresse : le helper de test seulement ; l'application ne devine plus rien depuis ticket 182) ; les fixtures SQL donnent un prénom à chaque compte ; `signup`, `account`, `login-code`, `address-leak`, `emergency`, `email`, `lists-sharing`, `membership`, `invite`, `admin-edition`, `lists-anonymous`, `follow` suivent la nouvelle façon d'arriver (`/prenom`, « Bonjour Camille » et non plus « Bonjour »). Nouveau parcours `first-name.spec.ts` (7 tests) : même réponse pour adresse connue et neuve, aucun compte avant le prénom, prénom vide ou adresse refusé, rien sans adresse prouvée, une adresse neuve arrive sur la liste demandée après son prénom, toute page renvoie au prénom, « Créer un compte » sans seconde question, organisateur sans prénom refusé. Vitest : `afterLogin` et `firstNameFrom` (`shared/utils/firstName.ts`), `pendingExpired`.

**Corrections après le contrôle complet** (toujours sans commit) : (1) le formulaire « Nouvel événement » du super-admin (`/admin/groupes/nouveau`) envoyait une adresse d'organisateur sans prénom : il a maintenant un champ « Prénom du premier organisateur », obligatoire dès qu'une adresse est écrite, et envoie `{ firstName, email }` ; (2) `invite.spec.ts` suit le nouveau chemin (prénom à `/prenom`, retour à l'invitation, champ « Prénom » de l'invitation déjà rempli) ; (3) `lists-anonymous.spec.ts` ne vérifie plus un compte sans prénom (impossible avec `NOT NULL`) : la règle de repli côté serveur (`settleMode`, `signals.named`) existe toujours et reste testée par `server/utils/anonymous.test.ts` (« is anonymous when the address asks, or without a first name ») ; la phrase « Sans prénom, tu coches en anonyme. » de la page de l'adresse pour cocher, devenue fausse, est retirée (texte et clé dans les trois langues).

**Décidé seul** (Q-059) : une heure d'attente pour l'adresse prouvée ; `?next=` repris seulement s'il vient du lien ; 60 lettres pour le prénom (comme tout le reste de l'application, pas 50) ; le champ `organizers` de l'API.

**Écarts avec les maquettes** : voir `ECARTS-MAQUETTES.md`, « Un prénom pour tout le monde (ticket 180) ».

**Pas fait** : rien de laissé de côté. Le « Pas de refus action par action » du ticket n'a plus de sens avec `NOT NULL`. La purge des liens et codes d'adresses sans compte (à purger, comme ceux des comptes, noté dans `docs/donnees-personnelles.md`) n'est pas écrite.

**Questions** : Q-059. **Commits** : aucun (le coordinateur commite après son contrôle).

**Contrôle** : `pnpm controle --e2e` passé le 28 novembre 2026 (1249 tests unitaires, 297 parcours en trois parties). Un premier passage avait trois échecs, corrigés : l'écran « Créer un événement pour quelqu'un » du super-admin n'envoyait pas de prénom (champ « Prénom du premier organisateur » ajouté), le parcours d'invitation attendait l'ancien enchaînement, et un test supposait un compte sans prénom en mode anonyme (devenu impossible).
