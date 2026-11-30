# 187 — Ouvrir la page de présentation et `/ia` aux moteurs de recherche

- **Dépend de** : 185 (la page de présentation revue), 183 (fait)
- **Migration** : non
- **Maquettes** : aucune

## Objectif

Julien, le 28 novembre 2026 (Q-061, B) : aujourd'hui `nuxt.config.ts` pose `robots: noindex` sur toutes les pages, et personne ne trouve Under the Tree en cherchant. On ouvre aux moteurs les trois pages faites pour être trouvées ; tout le reste reste caché.

## À faire

- [x] **Indexables** : `/` (la page de présentation), `/ia`, `/ia/outils`, dans les trois langues. Partout ailleurs, `noindex` reste.
- [x] **Jamais indexables** : tout ce qui porte un jeton ou un compte (`/l/…`, `/p/…`, `/rejoindre/…`, la connexion, `/prenom`, l'accueil connecté, l'administration…). Le `robots.txt` les écarte en plus du `noindex`.
- [x] **`/robots.txt`** : ouvre les trois pages, ferme le reste, pointe vers le sitemap.
- [x] **`/sitemap.xml`** : les trois pages et leur adresse canonique. _(Pas de `hreflang` : la langue ne vient pas de l'adresse, Q-062.)_
- [x] **Sur les trois pages** : un titre et une description par langue (la description reprend l'accroche, « La surprise, sans les doublons. »), l'adresse canonique, et une image de partage (Open Graph) : le sapin et le nom.
- [x] `/llms.txt` reste servi et lié depuis le `robots.txt` en commentaire.
- [x] Un test vérifie, page par page, qui est `noindex` et qui ne l'est pas, et qu'aucune adresse à jeton n'est dans le sitemap.

## Hors périmètre

- Les pages publiques « Tes données, en clair », « Les règles d'usage », « Qui a fait ça », « Mentions légales » : elles restent en `noindex` pour l'instant.
- Soumettre le site à Google Search Console : Julien le fera s'il le souhaite.

## C'est fini quand

- [x] Les trois pages sont indexables, avec titre, description et image de partage ; aucune autre ne l'est.
- [x] `/controle` passe.

## Compte rendu

**Fait le 30 novembre 2026.** Seules `/` (la page de présentation, pour un visiteur sans session), `/ia` et `/ia/outils` sont indexables : une seule fonction (`shared/utils/seo.ts`, testée) dit quelles pages, donne l'adresse canonique et écrit `robots.txt` et `sitemap.xml`. Les trois pages posent `robots: index, follow` (ce qui prend la place du `noindex` global de `nuxt.config.ts`), leur titre, leur description par langue, l'adresse canonique, les balises Open Graph et Twitter, et l'image de la carte, par `usePublicSeo`. Tout le reste garde `noindex` ; les pages à jeton gardent aussi l'en-tête `X-Robots-Tag` (`security.spec.ts` inchangé).

- **`/robots.txt`** : ouvre les trois pages (et `llms.txt`, les fichiers de `_nuxt`, `landing`, `emoji` et les icônes, pour que les pages se dessinent et se partagent), ferme le reste, pointe vers le sitemap, et cite `/llms.txt` en commentaire.
- **`/sitemap.xml`** : les trois pages, par leur adresse canonique ; jamais une adresse à jeton ni une page exclue. L'adresse de base vient de `NUXT_PUBLIC_BASE_URL`.
- **La description de `/`** reprend l'accroche (« La surprise, sans les doublons. », en trois langues). `/ia` et `/ia/outils` ont chacune une description (`ia.description`, `ia.outils.description`).
- **La carte de partage** : refaite dans les trois langues (1200 × 630, de 58 à 67 Ko) par un script sans serveur, `pnpm og:images` (`scripts/og-images.ts`) : le sapin et le nom, puis l'accroche et sa ligne.
- **Le titre** de ces pages passait derrière celui du cadre de l'écran (« Under the Tree » seul) : il est posé en priorité haute.

**Décidé seul** : pas de `hreflang`, une adresse par page (la langue vient du cookie ou du navigateur, pas de l'adresse : **Q-062**). `llms.txt` est autorisé dans `robots.txt` (le ticket disait « cité en commentaire » : il l'est aussi). Les pages `/confidentialite`, `/regles-d-usage`, `/a-propos` et `/mentions-legales` restent en `noindex`, comme le ticket le dit. Le texte public « Les moteurs de recherche ne lisent pas les listes » reste vrai (une liste par son lien garde `noindex` et son en-tête).

**Tests** : `shared/utils/seo.test.ts` (6) et `tests/e2e/search-engines.spec.ts` (10 : les trois pages indexables avec leur titre, description, adresse et image ; les autres en `noindex`, l'accueil d'un compte aussi ; les liens à jeton fermés par leur réponse ; `robots.txt`, `sitemap.xml`, `llms.txt`, les trois images de la carte).

**Question** : Q-062. **Migration** : aucune.


**Contrôle** : `pnpm controle --e2e` passé le 30 novembre 2026 (1283 tests unitaires, 313 parcours en trois parties). Un premier passage avait un échec dans `lists.spec.ts` (« a list is written in its document »), sans lien avec ce ticket : la flèche du clavier partait avant que le champ de la première ligne ait le focus, sur une machine chargée. Le test attend maintenant le focus avant d'appuyer.
