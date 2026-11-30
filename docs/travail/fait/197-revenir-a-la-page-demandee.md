# 197 — Après la connexion ou le prénom, revenir à la page demandée

- **Dépend de** : 180, 196 (faits)
- **Migration** : non
- **Maquettes** : aucune

## Objectif

Q-068 (30 novembre 2026) : après la connexion ou « Comment tu t'appelles ? », on ne revient qu'à une poignée de pages (`safeNext`, `NEXT_SHAPE` : les liens à jeton, `/ia`, et depuis le ticket 196 la création d'un Secret Santa et d'une liste). Ouvrir `/compte`, un événement ou un réglage sans session, ou avec une session expirée, ramène à l'accueil après la connexion. Comme dans une app, on revient là où l'on voulait aller.

## La règle

`next` accepte **toute page de l'application**, et seulement elle :

- une adresse **relative**, qui commence par un seul `/` (jamais `//`, ni `/\`, ni un schéma comme `javascript:` ou `https:`), sans caractère de contrôle, ni retour à la ligne, ni `@` avant le premier `/` ;
- relue avec `new URL(next, origine)` : son origine doit être celle de l'application ; on garde le chemin, la recherche et l'ancre normalisés, jamais la chaîne d'origine telle quelle ;
- **jamais** `/login`, `/prenom`, `/api/…`, la déconnexion, ni une page de connexion par lien (`/login/[jeton]`) : sinon, l'accueil ;
- 512 caractères au plus ; la langue de l'adresse (ticket 189) est gardée.

Ce qu'on ne peut pas voir une fois connecté (une liste d'un autre, un événement dont on n'est pas membre) se comporte comme si l'on y allait depuis l'application : la page dit ce qu'elle dit déjà (`V3ListeFermeeConnecte`, etc.).

## À faire

- [x] `safeNext` selon la règle, à un seul endroit, partagé par le client et le serveur (le lien de connexion par email, le code, `/prenom`, la création de compte).
- [x] Les gardes qui renvoient vers la connexion ou vers `/prenom` passent la page demandée dans `next` (chemin, recherche, langue).
- [x] Les tests : une liste de `next` refusés (`//exemple.com`, `/\\exemple.com`, `https://exemple.com`, `javascript:alert(1)`, `/login`, `/prenom`, `/api/me`, une adresse trop longue, un retour à la ligne) et acceptés (`/compte`, `/e/famille-camille/reglages`, `/de/compte`, `/listes/abc?visite=creer`) ; un parcours : `/compte` sans session → connexion → `/compte`.
- [x] `first-name.spec.ts` : « toute autre page renvoie vers le prénom » vérifie qu'on revient ensuite à cette page.

## C'est fini quand

- [x] Après la connexion ou le prénom, on arrive sur la page qu'on voulait ouvrir, et jamais hors de l'application.
- [x] `/controle` passe.

## Compte rendu

**Fait le 30 novembre 2026.** `next` accepte toute page de l'application, et seulement elle.

**Une seule `safeNext`** : `shared/utils/safeNext.ts`, pure, utilisée par le client (`/login`, `/prenom`, `/login/[jeton]`, les gardes) et le serveur (`/api/auth/link`). L'ancienne (`NEXT_SHAPE`, `server/utils/invite.ts`) est supprimée : plus aucune seconde définition. Ce qu'elle fait :
- refuse tout ce qui n'est pas une adresse relative commençant par un seul `/` (`//…`, un schéma, une origine), tout caractère de contrôle ou saut de ligne (`\p{Cc}`, séparateurs de ligne), tout `\`, et plus de 512 caractères ;
- relit l'adresse avec `new URL(next, 'https://app.invalid')`, exige que l'origine soit celle de l'application, décode **une fois** le chemin pour juger (contrôles, `//`), et ne garde que **le chemin, la recherche et l'ancre relus**, jamais le texte reçu ;
- refuse `/login` (et `/login/…`, `/en/login`, `/de/login`, en capitales), `/prenom` (avec ou sans préfixe de langue), `/api` et `/api/…` ;
- n'accepte qu'un chemin dont le premier segment est une page de l'application (`PAGE_ROOTS`, vérifié contre `app/pages` par un test du ticket 189) : `/robots.txt`, `/_nuxt/…` sont refusés ;
- garde la langue de l'adresse ; `loginFrom(page)` donne `/login?next=…` ou `/login` si la page ne peut pas être demandée.

**Les gardes** : le middleware `admin` et `AdminQueryState` (une session absente ou expirée, un 401) envoient maintenant vers `/login?next=<page>` (chemin, recherche, ancre, langue). `pending.global.ts` envoie vers `/prenom?next=<page>` par `firstNameFrom`, qui ne porte plus que ce que `safeNext` accepte. Le lien de connexion par email, le code, `/prenom` et la création de compte gardaient déjà `next` : ils lisent la nouvelle règle. La liste blanche étroite du ticket 196 est remplacée par la règle générale ; `landing-buttons.spec.ts` reste vert.

**Contournements testés** (`shared/utils/safeNext.test.ts`, 60 cas) : `//exemple.com`, `///exemple.com`, `/\exemple.com`, `/compte\..\exemple.com`, `https://exemple.com`, `javascript:alert(1)`, `data:…`, une adresse sans `/`, `/login` en capitales, `/en/login`, `/de/login`, `/login/<jeton>`, `/login?next=…`, `/prenom`, `/de/prenom`, `/api/me`, `/api`, `/en/api/me`, un saut de ligne, un retour chariot, une tabulation, un caractère nul, `U+0085`, `U+2028`, `/%2F/exemple.com`, `/%2f/…`, `/%5Cexemple.com`, `/..//exemple.com`, `/%2e%2e/login`, `/%6Cogin`, `/compte/../login`, `/login%2F..`, `/compte/../prenom`, un mauvais encodage `%E0%A4%A`, `/robots.txt`, `/_nuxt/entry.js`, vide, un espace, un nombre, un objet, `null`, `undefined`, un **tableau** (`?next=a&next=b`), 513 caractères (et 512 accepté), `@` avant le premier `/`. Acceptés avec leur forme relue : `/compte`, `/e/famille-camille/reglages`, `/de/compte`, `/en/ia`, `/listes/abc?visite=creer`, `/compte#emails`, `/compte/./reglages` → `/compte/reglages`, `/e/a/../b` → `/e/b`.

**Parcours** (`tests/e2e/return-to-page.spec.ts`, 6) : `/compte` sans session → connexion → `/compte` ; une adresse neuve → connexion → `/prenom` → `/compte` ; la recherche et l'ancre gardées ; `//exemple.com` → l'accueil ; une adresse neuve avec un `next` hostile → prénom → l'accueil ; `/login` n'est jamais une page de retour. `first-name.spec.ts` vérifie maintenant qu'on revient à `/compte` après le prénom, `landing-buttons.spec.ts` et `ia-pages.spec.ts` (qui encodaient l'ancienne liste étroite : `/compte` et `/ia/outils` refusés) disent la nouvelle règle, et `account.spec.ts` lit `/login?next=/admin/comptes`.

**Décidé seul** : une page que l'on ne peut pas voir une fois connecté (une liste d'un autre, un événement dont on n'est pas membre) n'est pas touchée : elle dit ce qu'elle dit déjà. `/` est accepté (l'accueil) mais `loginFrom('/')` ne le porte pas. Le seul filtre par premier segment est `PAGE_ROOTS` : une nouvelle page de premier niveau doit y être ajoutée (le test du ticket 189 le signale).

**Questions** : aucune. **Migration** : aucune.

**Contrôle** : `pnpm controle --e2e` passé le 30 novembre 2026 (1405 tests unitaires, 351 parcours en trois parties, 299 s), au premier passage.
