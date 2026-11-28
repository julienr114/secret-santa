# 179 — Le haut d'une liste, sans doublon

- **Dépend de** : 177 (fait)
- **Migration** : non
- **Maquette** : `V3ListeEntete`

## Objectif

Julien, le 28 novembre 2026, sur une vraie liste « Famille Camille, Chez Mamie » tenue par Inès : quelqu'un qui n'utilise l'application que pour son Secret Santa arrive là et ne comprend pas. La pastille répète le titre, la grande tuile prend la place, et tout a le même poids. On range le haut, sans rien enlever d'utile.

## À lire d'abord

- `docs/spec/v3/listes.md`, « Le haut d'une liste, pour qui ne la tient pas » : tout y est

## À faire

- [x] **La barre « Mode anonyme »** reste où elle est, telle quelle.
- [x] **La pastille de l'événement** : ne pas l'afficher quand le titre de la liste est le nom de l'événement (comparaison sans tenir compte des majuscules ni des espaces autour).
- [x] **Une ligne** : l'icône de la liste en 52 px, le titre, la cloche au bout (`FollowBell`, inchangée).
- [x] **« Tenue par … »** (codé avec Q-058) : sa propre ligne sous la date, avec la pile d'avatars, même quand celui qui la tient est la seule personne de la liste. Caché pour qui tient la liste, et pour une liste sans personne, qui dit déjà « La liste de Karim ».
- [x] **À partir de quatre personnes** : « Tenue par Inès, Hugo et 2 autres » (pluriel géré dans les trois langues).
- [x] Le bas de la liste ne change pas.
- [x] Trois langues, tests et parcours à jour.

## Hors périmètre

- La page de celui qui tient la liste.
- « Claire préfère » sur la carte de résultat : on garde une ligne par « peu importe » (Julien, 28 novembre 2026).

## C'est fini quand

- [x] Sur une liste dont le titre est le nom de l'événement, le titre n'est écrit qu'une fois.
- [x] Le haut ressemble à `V3ListeEntete` : barre, une ligne icône + titre + cloche, la date, « Tenue par ».
- [x] `/controle` passe.

## Compte rendu

**Fait le 28 novembre 2026.** Le haut d'une liste ouverte par son lien (`app/pages/l/[token]/index.vue`), de haut en bas : la barre « Mode anonyme » (inchangée) ; la pastille de l'événement, seulement si le titre de la liste n'est pas le nom de l'événement (`sameName` : sans tenir compte des majuscules ni des espaces) ; **une ligne** avec l'icône de la liste à 52 px (`ListsTile size="head"`, nouvelle taille), le titre en 28 px et la cloche (`FollowBell`, inchangée) ; la date ; « Tenue par … » avec les avatars ; le mot d'accueil.

**« Tenue par »** : codé avec Q-058, il suit maintenant la règle de la spec : toujours, même quand la personne qui tient la liste est seule ; caché pour qui la tient et pour une liste sans personne. Les prénoms passent par `heldByPart` (`shared/utils/listHead.ts`, testé) : un, deux, trois, et à partir de quatre « Inès, Hugo et 2 autres », avec le pluriel dans les trois langues (`lists.visitor.heldBy.one`, `two`, `three`, `more`).

**Décidé seul**
- La clé allemande `more.one` a le même texte que `more.other` : le test des trois langues exige les mêmes marques, et « un autre » n'arrive jamais (la forme n'est prise qu'à partir de quatre personnes).
- Un compte sans prénom n'est pas dans « Tenue par » (comme pour Q-058) : le ticket 180 le rend impossible.

**Écarts avec la maquette** : aucun connu.

**Questions** : aucune de plus.

**Tests** : `shared/utils/listHead.test.ts` (4 tests) ; le parcours `tests/e2e/follow.spec.ts` vérifie l'icône à 52 px, alignée sur le titre et la cloche, et « Tenue par Hugo » pour qui ne tient pas la liste.

**Commits** : voir `git log` du 28 novembre 2026 (« feat(lists): the top of a list… »).
