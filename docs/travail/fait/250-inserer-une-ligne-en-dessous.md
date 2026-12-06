# 250 · « Insérer une ligne » dans le menu d'une ligne

## Pourquoi

Julien, 6 décembre 2026 : une nouvelle idée s'écrit tout en bas de la partie d'une personne (« Une autre idée… »). Pour la placer plus haut, il faut la glisser sur toute la longueur de la liste. Il veut pouvoir **écrire directement à la bonne place**.

## À faire

- [ ] Dans le menu d'une ligne (`app/components/lists/LineMenu.vue`, ouvert par la poignée, maquette `V3ListeLigneMenu`), une entrée **« Insérer une ligne »** (le libellé tient sur une ligne dans le menu de 236 px ; la ligne s'insère toujours en dessous), avec l'icône `i-lucide-plus` ; placée en tête du bloc des déplacements (avant « Monter », « Descendre », « Déplacer vers… »).
- [ ] La toucher ferme le menu et ouvre **une ligne vide juste sous celle-ci**, dans la même partie (la même personne), le curseur dedans : elle s'écrit comme « Une autre idée… » (Entrée ou un toucher ailleurs enregistre, avec « Enregistré » ; vide, rien n'est créé ; Échap annule). L'idée prend la position juste après la ligne de départ ; les suivantes descendent d'un cran.
- [ ] Sur un **titre** de section (`toTitle`) : la ligne s'insère sous le titre, en tête de sa section.
- [ ] Pour qui peut écrire des idées sur cette partie : ceux qui tiennent la liste, et la personne dans sa propre partie. Sur une suggestion du ticket 249, celui qui tient la liste a aussi l'entrée : la ligne vide créée est une idée à lui, pas une suggestion (maquette `V3ListeIdeeAutreTeneur`). Celui qui a écrit la suggestion ne l'a pas.
- [ ] Faire le 249 d'abord : s'il met en place des droits par ligne (sa section « Côté code », à évaluer), cette entrée en est un, `insertBelow`.
- [ ] Texte (trois langues) : `lists.line.insertBelow` : « Insérer une ligne ».
- [ ] Test : insérer sous la 2ᵉ idée d'une partie de cinq crée l'idée en 3ᵉ position, et l'ordre se garde au rechargement.

## Compte rendu

**Fait.**

- `LineMenu` : entrée « Insérer une ligne » (`insertBelow`, icône `i-lucide-plus`) avant « Monter », présente seulement si les droits de la ligne (ticket 249) la donnent. Clé `lists.line.insertBelow` en fr, en, de.
- Toucher l'entrée ferme le menu, enregistre la ligne en cours d'écriture, et ouvre une ligne vide juste dessous (rangée `insert` de `PersonSection`, et de la page par lien pour la personne dans sa partie), curseur dedans. Entrée enregistre et ferme ; vide ou un toucher ailleurs, rien n'est créé ; Échap annule. L'idée prend la place juste après la ligne (le serveur gérait déjà `after`). Sous un titre : en tête de sa section.
- État partagé : `useLineInsert` (une seule ligne ouverte à la fois).
- Piège rencontré : la ligne insérée, mise comme voisine dans le même fragment `v-for`, faisait lire à `lists-untick` de mauvais libellés. Elle est donc une rangée à part dans `rows`.
- Idée créée en optimiste : elle reçoit les droits complets (trouvé au passage du 249).

**Tests** : `tests/e2e/lists-insert.spec.ts` (insérer sous la 2ᵉ de cinq → 3ᵉ, ordre gardé au rechargement ; ligne vide ne crée rien ; Échap annule). Les droits sont déjà couverts en Vitest (`suggestions.test.ts`). `pnpm controle --e2e` : tout passé.
