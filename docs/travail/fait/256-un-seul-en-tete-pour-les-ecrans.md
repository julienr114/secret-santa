# 256 · Un seul en-tête pour les écrans

## Pourquoi

Julien, 7 décembre 2026 : deux en-têtes collants presque identiques (`admin/Screen.vue`, utilisé par 63 pages, et `lists/Screen.vue`, par les 2 pages visiteur) ont fait changer un z-index au mauvais endroit : les pastilles d'une ligne (`z-20`) passaient par-dessus l'en-tête de la page d'une liste (`z-20` aussi). « C'est pas logique d'avoir deux headers. »

## À faire

- [x] Un composant `AppHeader` qui porte le balisage de la barre (`sticky`, `z-40`, bordure, fond, `h-14`) : la barre « Annuler / titre / contexte » (`bar`) et la barre « retour / logo / menu », avec, sans compte, « Se connecter » ou la langue.
- [x] `AdminScreen` et `ListsScreen` l'utilisent : plus qu'un seul endroit où régler la hauteur, la bordure et le z-index.
- [x] `AdminScreen` devient `AppScreen` (c'est le cadre de presque toute l'application, pas de l'admin). Changement mécanique, dans un commit à part.
- Laissé de côté : `home/Intro.vue` (l'en-tête de l'accueil, avec ses transitions, à `z-30`), `auth/Screen.vue` et `participant/Screen.vue` (cadres à part).

## Compte rendu

- **Fait** : `app/components/AppHeader.vue` (la barre collante, `z-40`, avec ses deux variantes et, sans compte, « Se connecter » ou la langue) ; `AppScreen` (ex-`AdminScreen`, déplacé en `app/components/AppScreen.vue`) et `ListsScreen` l'utilisent. Le trait de l'en-tête passe par-dessus tout ce qui défile dessous. `README.md` : le nom est mis à jour.
- **Pas touché** : `home/Intro.vue`, `auth/Screen.vue`, `participant/Screen.vue`. Les z-index ne sont pas encore rangés en jetons (en-têtes `z-40`, barre de partage `z-30`, pastilles `z-20`, feuilles `z-50`) : à faire si ça devient un sujet.
- **Contrôle** : `pnpm lint`, `pnpm typecheck`, `pnpm test` verts ; Playwright : tout passe sauf `birthday-for.spec.ts:122`, qui dépend de la date du jour (sans rapport).
