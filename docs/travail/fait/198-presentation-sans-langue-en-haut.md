# 198 — La page de présentation : plus de « FR » dans la barre du haut

- **Dépend de** : 196 (fait)
- **Migration** : non
- **Maquettes** : `Landing`, `LandingDesktop`, `V3LandingDefile`

## Objectif

Julien, le 30 novembre 2026 (piste B) : le « FR » de la barre du haut ne va pas avec le reste. La langue se choisit déjà en bas de page (« Français · English · Deutsch »), et la page s'ouvre dans la langue de l'adresse ou du navigateur (ticket 189).

## À faire

- [ ] **Sur la page de présentation seulement**, la barre du haut n'a plus de choix de langue : sur ordinateur, le nom à gauche, « Se connecter » et « Créer un compte » à droite ; sur téléphone, le nom à gauche et « Se connecter » à droite. La barre reste collée en haut (Q-063).
- [ ] Le choix de langue du pied de page ne change pas, et mène à la même page dans l'autre langue (ticket 189).
- [ ] Les autres pages publiques (connexion, « Tes données, en clair », `/ia`…) gardent leur choix de langue pour l'instant.
- [ ] Les tests qui cherchaient le « FR » de la barre de la page de présentation suivent.

## C'est fini quand

- [ ] La barre ressemble à `Landing` et `LandingDesktop`.
- [ ] `/controle` passe.

## Compte rendu

Fait. Le choix de langue est retiré de la barre du haut de la page de présentation (`Intro.vue`, `setLocale` en moins) ; celui du pied de page est inchangé. Le test de la barre (`account.spec.ts`) vérifie qu'il n'y a plus de bouton « Changer de langue » en haut et que le pied le garde. Écart noté dans `ECARTS-MAQUETTES.md`.

**Contrôle** : `pnpm controle --e2e` passé le 30 novembre 2026, groupé avec l'autre ticket du lot (198 et 199 : 1423 tests unitaires, 350 parcours en trois parties, 293 s). Plusieurs passages avaient échoué avant, pour des raisons sans rapport avec le code : un test de style (`flex-end` rendu `flow-end` par le navigateur), puis des conflits de ports et de dossiers temporaires entre deux contrôles lancés en même temps.
