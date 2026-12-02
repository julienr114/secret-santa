# 216 — Partout où l'on crée une liste de cadeaux : proposer d'en reprendre une

- **Dépend de** : 204 (« Quelle liste de cadeaux ? », fait depuis mon Secret Santa)
- **Décision** : Julien, 2 décembre 2026 (« ce principe à tous les endroits où on crée une liste »)
- **Migration** : non
- **Maquettes** : `V3TirageReprendre` (le panneau, par-dessus la page de mon Secret Santa avant le tirage), `V3ListeReprendre`, `V3ListeRepriseFaite`. Le panneau est le même partout.

## Objectif

Avoir la même liste de cadeaux pour plusieurs occasions sans la récrire. Aujourd'hui, le choix n'est proposé que depuis mon Secret Santa.

## La règle

`docs/spec/v3/listes.md`, « Depuis mon Secret Santa, ou une autre occasion », étendue : **chaque fois que je crée une liste de cadeaux pour une occasion**, si je tiens une liste **publiée** dans une autre occasion en cours, le panneau **« Quelle liste de cadeaux ? »** s'ouvre d'abord : « Reprendre une liste de cadeaux » (une ligne par liste, ses icônes, « Pour Léo, Zoé et moi · Famille Camille »), puis « Créer une nouvelle liste de cadeaux ». Toucher suffit. Sans liste à reprendre, la liste se crée directement, sans panneau.

- Reprendre : la liste est aussi dans cette occasion (elle garde son état ; pas de message, la ligne apparaît).
- Ne sont pas proposées : les brouillons (Q-077) ; une liste où figure une personne qui a déjà une liste dans l'occasion (Q-074) ; les listes d'occasions finies.

## Les endroits

- [x] Ma page de Secret Santa : « Écrire ma liste de cadeaux » (avant et après le tirage) — déjà fait par 204, à garder.
- [x] L'accueil : la boîte « Écrire ma liste de cadeaux » d'une occasion (avec ou sans Secret Santa).
- [x] « Créer » › « Une liste de cadeaux » : quand je choisis (ou crée) l'occasion pour laquelle elle est faite. Pour une occasion qui vient d'être créée, une liste reprise y entre aussi.
- [x] « Reprendre ma liste de l'an dernier » (Q-078, point 3) : reste ce qu'elle est (la liste de l'année passée de la même occasion) ; ne pas mélanger les deux.
- [x] L'assistant (outils MCP de création de liste) : rien ne change, il crée toujours une nouvelle liste ; le noter dans `ia-la-doc.md` si besoin.
- [x] Tout autre bouton qui crée une liste dans une occasion (à recenser dans le code) : même panneau.

## C'est fini quand

- [x] Chaque endroit ouvre le panneau quand il y a une liste à reprendre, et crée directement sinon.
- [x] Les tests : un endroit par entrée ; un brouillon n'est pas proposé ; une liste en conflit (personne déjà dans l'occasion) non plus.
- [ ] `/controle` passe.

## Compte rendu

Fait le 2 décembre 2026 (Claude Code), non commité, `/controle` pas lancé. Mené avec le correctif de l'accueil (Q-094).

**Cause du bug de l'accueil** : `sectionBody` n'offrait « Écrire ma liste de cadeaux » que tant que je ne tenais aucune liste dans le panneau (règle de 205), alors que depuis 201 une liste vit dans une seule occasion. Corrigé : une ligne par occasion où je n'en tiens pas (`shared/utils/homeSections.ts`).

**Les entrées** (la même règle : liste publiée ailleurs à reprendre, panneau « Quelle liste de cadeaux ? » par-dessus la page où l'on est, l'adresse ne change pas ; rien à reprendre, la liste se crée) :
- Accueil, carte de Secret Santa (`SantaCard.vue`) : ouvre le panneau en place (`useDrawListQuery`/`useDrawListMutation`, les listes où je figure) ; le lien `/p/<jeton>/liste` ne sert plus que tant que la requête charge, ou sans rien à reprendre.
- Accueil, boîte d'une occasion sans Secret Santa (`WriteBox.vue`) : déjà en place (204), gardée.
- « Créer » › « Une liste de cadeaux » (`CreateSheet.vue`) et « Une autre occasion » pour une liste (`e/nouvelle.vue`, la liste reprise entre dans l'occasion qui vient d'être créée) : par `useListOccasion().start(slug)`.
- Page des membres d'une occasion, « Créer une liste de cadeaux » (`e/[slug]/membres`) : idem.
- Page de mon Secret Santa (204) : gardée telle quelle (en place par `?liste=choisir` seulement pour qui arrive par l'adresse).
- `useListOccasion` (composable) est la porte commune des trois derniers : il interroge les listes reprenables, ouvre `sheet` ou crée. Les deux flux liés au jeton (carte de Secret Santa, page du tirage) gardent leurs routes `/api/p/<jeton>/list`, qui font figurer la personne sur la liste.
- Recensé et inchangé : `/listes/nouvelle` (adresse d'une création directe : sans occasion, « Reprendre ma liste de l'an dernier », repli de `WriteBox`), `Intro.vue` (compte sans occasion), « Reprendre cette liste » (`listes/[id]`, copie d'une liste). L'assistant MCP ne change pas : il crée toujours une nouvelle liste (`ia-la-doc.md` non touché, ni `docs/spec`).

**Tests** : Vitest `sectionBody` (une ligne par occasion, y compris avec une liste ailleurs). E2E : `lists-reuse-entries.spec.ts` (accueil, Créer, occasion créée pour une liste, page des membres ; un brouillon et une liste qui gêne ne sont pas proposés ; l'adresse ne change pas), `home-panels.spec.ts` (le cas du bug : deux occasions, une liste dans l'une, la ligne dans l'autre ouvre le panneau sans quitter `/`), `V3AccueilOccasions` adapté.

**Pas vérifié** : l'œil sur un téléphone ; la page des membres n'est pas lue après la reprise ; l'ouverture du panneau attend une requête (un instant sur « Créer » › « Continuer » avant la navigation, sans indicateur propre sur la feuille).
