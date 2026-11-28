# 181 — Retirer la jauge « Dépense » du tableau de bord

- **Dépend de** : 127 (fait), 179
- **Migration** : non (`app_cache` garde les requêtes)
- **Maquettes** : `V3Admin` (la jauge « Dépense, ce mois » n'y sera plus)

## Objectif

Julien, le 28 novembre 2026 (Q-055, réponse B) : pas de jauge « Dépense ». Elle ne compterait que les requêtes, ni le temps de calcul ni la base D1, et serait plus basse que la vraie facture de Cloudflare : un chiffre faux et rassurant, ce qu'on ne veut pas. On garde la jauge « Requêtes, aujourd'hui » (plafond de 100 000 par jour), la ligne vers le tableau de bord de Cloudflare reste pour le reste.

## À lire d'abord

- `docs/travail/questions.md`, Q-055 et sa réponse
- `docs/travail/fait/127-le-tableau-de-bord-du-super-admin.md`, son compte rendu

## À faire

- [ ] **Le calcul** : retirer la dépense du mois (`monthSpend` et ce qui n'est lu que pour elle dans `server/http/cloudflareUsage.ts`, `server/utils/spend.ts` et son test, `server/api/admin/dashboard.get.ts`, `server/utils/dashboard.ts` et son test). Garder les requêtes du jour et leur plafond de 100 000, et les plafonds d'emails de `server/utils/spend.ts` s'ils y vivent : ce fichier peut changer de nom (`caps.ts`) si « spend » ne dit plus ce qu'il fait.
- [ ] **La configuration** : retirer `spendPrices` de `server/http/context.ts` et de `nuxt.config.ts`. `NUXT_SPEND_PRICES` n'existe plus.
- [ ] **L'écran** : retirer de `app/pages/admin/index.vue` la jauge « Dépense, ce mois », la phrase « Prix relevés le… » et la monnaie. « Les plafonds » garde les emails (jour et mois) et les requêtes du jour.
- [ ] **Les textes** : retirer `spendMonth` et `spendAsOf` des trois langues, avec toute clé qui ne sert plus.
- [ ] **Les docs** : `docs/travail/migrations-a-publier.md` (le bloc « à faire quand Julien crée le jeton » passe de trois réglages à deux : `NUXT_CLOUDFLARE_API_TOKEN` et `NUXT_CLOUDFLARE_ACCOUNT_ID`), `docs/refonte/ECARTS-MAQUETTES.md` (la ligne de `V3Admin` qui parlait de la jauge « Dépense »).
- [ ] Les tests et le parcours `admin-dashboard.spec.ts` suivent.

## Hors périmètre

- Une vraie dépense lue chez Cloudflare (facturation) : si on en veut une un jour, c'est un autre ticket, avec une autre source que les requêtes.

## C'est fini quand

- [ ] Aucune trace de « dépense », `spend` pour de l'argent, ni `NUXT_SPEND_PRICES` dans le code, les textes et la configuration.
- [ ] La jauge « Requêtes, aujourd'hui » et ses 100 000 par jour marchent comme avant (avec un jeton), et sans jeton aucune jauge n'est montrée.
- [ ] `/controle` passe.

## Compte rendu

À remplir par Claude Code à la fin : ce qui a été fait, ce qui a été décidé seul (et pourquoi), les écarts avec les maquettes, les questions posées, les commits.
