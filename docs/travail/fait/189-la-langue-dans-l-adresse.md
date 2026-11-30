# 189 — La langue dans l'adresse

- **Dépend de** : 187 (fait), 188
- **Migration** : non
- **Maquettes** : aucune (les écrans ne changent pas ; le choix de la langue change d'adresse)

## Objectif

Julien, le 30 novembre 2026 (Q-062, B) : la langue se voit dans l'adresse, et tout est propre. Aujourd'hui elle vient d'un cookie ou du navigateur, et une même adresse sert trois langues : un moteur de recherche ne lit que le français, un lien partagé ne garde pas la langue.

## La règle

- **Le français à la racine, les autres avec leur préfixe** : `/`, `/en/`, `/de/` ; `/ia`, `/en/ia`, `/de/ia` ; et ainsi de suite.
- **Toutes les pages publiques** : la page de présentation, `/ia`, `/ia/outils`, « Tes données, en clair », « Les règles d'usage », « Qui a fait ça », « Mentions légales », la connexion, « Comment tu t'appelles ? ».
- **Les pages de l'application** (accueil connecté, listes, événements, Secret Santa, compte, administration) et **les adresses à jeton** (`/l/…`, `/p/…`, `/rejoindre/…`, `/invitation/…`, liens des emails) : la même règle, pour que l'adresse dise toujours la langue de la page. Un lien à jeton déjà envoyé sans préfixe continue de marcher, en français ou dans la langue du compte (redirection vers l'adresse préfixée).
- **Une seule source pour la langue d'une page : l'adresse.** Le cookie et la langue du navigateur ne servent plus qu'à la première visite de la racine : `/` redirige vers `/en/` ou `/de/` si le navigateur le demande et qu'aucun choix n'a été fait ; jamais ensuite, et jamais pour un robot.
- **Choisir une langue** (le sélecteur, « Mon compte ») mène à la même page dans l'autre langue, et retient le choix. Un compte connecté garde sa langue dans ses réglages : ses emails partent dans cette langue, avec des liens préfixés.

## À faire

- [x] Le routage en `prefix_except_default` (Nuxt i18n, ou l'équivalent du projet), sur toutes les pages.
- [x] Les anciennes adresses sans préfixe restent valides : la racine française ne change pas ; `?lang=` ou le cookie d'avant redirigent une fois (301) vers l'adresse préfixée.
- [x] Tous les liens internes, les emails, les notifications, le manifeste de l'application installée, `llms.txt` et les réponses de l'IA qui donnent une adresse : préfixés selon la langue.
- [x] **Les moteurs** (ticket 187) : chaque page indexable a son adresse canonique par langue, les liens `hreflang` (`fr`, `en`, `de`, `x-default` vers le français), et le sitemap liste les trois versions. Titre, description et image de partage suivent la langue de l'adresse.
- [x] L'attribut `lang` de la page suit l'adresse.
- [x] Les tests : chaque page répond dans la langue de son adresse ; le sélecteur garde la page ; un ancien lien à jeton redirige vers la bonne adresse ; le sitemap et les `hreflang` sont justes ; aucune adresse à jeton dans le sitemap.

## Hors périmètre

- Traduire d'autres langues.
- Changer les mots des adresses (`/confidentialite` reste `/en/confidentialite`) : des adresses traduites seraient un autre ticket.

## C'est fini quand

- [x] Chaque page dit sa langue dans son adresse, et un lien partagé s'ouvre dans la même langue.
- [x] `/controle` passe.

## Compte rendu

**Fait le 30 novembre 2026, en une passe, sans migration.**

**Le module.** `@nuxtjs/i18n` **10.6.0**, version exacte (publiée le 30 juillet 2026 ; la 10.7.0 date du 25 novembre, de moins de deux semaines). Il ne sert qu'aux adresses : `strategy: 'prefix_except_default'`, `fr` par défaut, `en` et `de` avec leur préfixe ; ses messages sont vides ; les textes restent dans `shared/i18n` et `useT` (`useLocale` lit la langue du module). Compatible avec Nuxt 4.6.4 et le build Cloudflare Workers (build, `wrangler dev` et les parcours passent). **Poids** : le JavaScript du client passe de 786,9 Ko à 815,4 Ko en gzip, soit **+28,5 Ko** (+124 Ko avant compression), mesuré par deux builds, avant et après ; réglé au plus léger (`bundle: { compositionOnly, runtimeOnly, fullInstall: false }`, aucun chargement de messages).

**Les adresses.**
- Toutes les pages ont les trois versions (`/`, `/en`, `/de`, `/ia`, `/en/ia`…), les mots des adresses ne changent pas.
- **Les liens** passent par un `NuxtLink` à nous (`app/components/NuxtLink.ts`) qui donne la langue de la page à tout lien, y compris ceux de Nuxt UI ; `app/plugins/00.locale-links.ts` fait de même pour `navigateTo`, `router.push` et `router.replace` (pas pour les boutons précédent et suivant du navigateur). Une seule fonction pure, `localizedPath` (`shared/utils/localizedPath.ts`), sert au client, au serveur et aux tests ; elle laisse tel quel ce qui n'est pas une page (API, fichiers, autre site).
- **Les comparaisons de chemin** lisent l'adresse sans son préfixe (`stripLocale`) : « Retour », les onglets, les intergiciels `admin`, `redirects`, `pending`, les pages d'une liste et d'une édition, `safeNext` (qui accepte `/de/ia` comme `/ia`).
- **Les en-têtes** des pages à jeton (`noindex`, pas de référent) couvrent `/en/…` et `/de/…` (`routeRules`).
- **Le sélecteur de langue** mène à la même page dans l'autre langue et retient le choix ; le compte garde sa langue dans ses réglages (inchangé).
- **Les anciennes adresses** : `?lang=` mène (301) à l'adresse préfixée ; l'ancien cookie `locale` mène une fois (302), puis est remplacé par celui du module ; un lien personnel sans préfixe va à l'adresse dans la langue de la personne ; la racine française ne change pas. (`server/middleware/locale.ts`.)

**Ce qui sort de l'application** porte l'adresse dans la langue de celui qui lit : tous les emails (connexion, tirage, nouveautés, résumé, modération, purge, rappels, « Signaler », « Refuser »), les notifications du téléphone, les liens à copier (liste, invitation), `llms.txt` (en anglais), le plan du site. Le manifeste garde `start_url: "/"` (Q-064).

**Les moteurs.** Chaque page indexable a son adresse canonique par langue et les liens `hreflang` (`fr`, `en`, `de`, `x-default` vers le français) ; le plan du site liste les neuf adresses avec leurs alternatives ; le `robots.txt` ouvre les trois pages dans chaque langue et ferme le reste (adresses préfixées comprises) ; titre, description et image de partage suivent la langue ; `<html lang>` suit l'adresse. Aucune adresse à jeton dans le plan du site.

**Les tests.** `localizedPath.test.ts` (dont le contrôle que `PAGE_ROOTS` est exactement le dossier `app/pages`), `seo.test.ts`, `invite.test.ts` (`safeNext`), `llmsTxt.test.ts`, `tests/linkGuard.test.ts` (aucun `<a href="/…">` simple, aucune adresse construite à la main) ; le parcours `language-address.spec.ts` (8 tests : chaque page dans la langue de son adresse, liens préfixés, `hreflang`, sélecteur, `?lang=`, ancien cookie, navigateur à la racine, email) ; `language.spec.ts`, `search-engines.spec.ts` et `lists-link.spec.ts` mis à jour. Les autres parcours passent tels quels : le français n'a pas de préfixe.

**Décidé seul** (Q-064) : l'adresse fait foi, même pour un compte dont les réglages disent une autre langue ; le cookie du module est lu à la racine seulement ; le cookie `locale` d'avant sert une fois ; 301 pour `?lang=`, 302 pour le cookie. `docs/donnees-personnelles.md` dit maintenant « deux cookies » (la session et la langue) : l'ancien texte disait « un seul ».

**Un détail de test** : sur `lists-link.spec.ts`, le lien « Se connecter » écrit maintenant `next=/l/…` (le routeur laisse une barre oblique) au lieu de `next=%2Fl%2F…` ; le test lit le paramètre au lieu de comparer le texte.

**Laissé de côté** : les mots des adresses (`/en/confidentialite` reste `/en/confidentialite`), les captures de la page de présentation par langue (ticket 190), une règle ESLint contre les liens non localisés (le test de garde les voit).

**Questions** : Q-064. **Migration** : aucune.

**Contrôle** : lint, types, `pnpm test` (1305 tests) et `pnpm controle --vite` passent. Les parcours de tous les fichiers de `tests/e2e/` sont passés par lots (`language-address`, `language`, `search-engines`, `ia-pages`, `account`, `security`, `login-code`, `signup`, `first-name`, `invite`, `membership`, `tabs`, `navigation`, `about`, `home`, `email`, `draw-emails`, `notify`, `participant`, `news`… les listes, l'administration et les éditions : 170 + 61 + 46 + 21 parcours), sauf `lists-link` corrigé ci-dessus. `pnpm controle --e2e` n'a pas été lancé, comme demandé.

**Contrôle** : `pnpm controle --e2e` passé le 30 novembre 2026 (1305 tests unitaires, 324 parcours en trois parties). Un premier passage avait un échec dans `language-address.spec.ts` (« the choice of the language keeps the page ») : le test lisait l'attribut `lang` juste après le changement d'adresse, avant sa mise à jour ; il attend maintenant l'attribut.
