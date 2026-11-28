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

- [x] **Le calcul** : retirer la dépense du mois (`monthSpend` et ce qui n'est lu que pour elle dans `server/http/cloudflareUsage.ts`, `server/utils/spend.ts` et son test, `server/api/admin/dashboard.get.ts`, `server/utils/dashboard.ts` et son test). Garder les requêtes du jour et leur plafond de 100 000, et les plafonds d'emails de `server/utils/spend.ts` s'ils y vivent : ce fichier peut changer de nom (`caps.ts`) si « spend » ne dit plus ce qu'il fait.
- [x] **La configuration** : retirer `spendPrices` de `server/http/context.ts` et de `nuxt.config.ts`. `NUXT_SPEND_PRICES` n'existe plus.
- [x] **L'écran** : retirer de `app/pages/admin/index.vue` la jauge « Dépense, ce mois », la phrase « Prix relevés le… » et la monnaie. « Les plafonds » garde les emails (jour et mois) et les requêtes du jour.
- [x] **Les textes** : retirer `spendMonth` et `spendAsOf` des trois langues, avec toute clé qui ne sert plus.
- [x] **Les docs** : `docs/travail/migrations-a-publier.md` (le bloc « à faire quand Julien crée le jeton » passe de trois réglages à deux : `NUXT_CLOUDFLARE_API_TOKEN` et `NUXT_CLOUDFLARE_ACCOUNT_ID`), `docs/refonte/ECARTS-MAQUETTES.md` (la ligne de `V3Admin` qui parlait de la jauge « Dépense »).
- [x] Les tests et le parcours `admin-dashboard.spec.ts` suivent.

## Hors périmètre

- Une vraie dépense lue chez Cloudflare (facturation) : si on en veut une un jour, c'est un autre ticket, avec une autre source que les requêtes.

## C'est fini quand

- [x] Aucune trace de « dépense », `spend` pour de l'argent, ni `NUXT_SPEND_PRICES` dans le code, les textes et la configuration.
- [x] La jauge « Requêtes, aujourd'hui » et ses 100 000 par jour marchent comme avant (avec un jeton), et sans jeton aucune jauge n'est montrée.
- [x] `/controle` passe.

## Compte rendu

**Fait le 28 novembre 2026.** La dépense du mois n'existe plus : retirés `monthSpend`, `parseSpendPrices` et `SpendPrices` (`server/utils/dashboard.ts` et son test), la lecture des requêtes du mois (`server/http/cloudflareUsage.ts` ne lit plus que celles du jour, sans changer de forme de cache), `spendMonth` de la réponse du tableau de bord et de son type, la jauge et la phrase « Prix relevés le… » de `app/pages/admin/index.vue`, `spendPrices` de `server/http/context.ts` et de `nuxt.config.ts`, les clés `spendMonth` et `spendAsOf` des trois langues, et la ligne du parcours qui vérifiait l'absence de la jauge. `NUXT_SPEND_PRICES` n'existe plus.

**Gardé** : la jauge « Requêtes, aujourd'hui » (plafond de 100 000 par jour, avec le jeton), les jauges d'emails, et la ligne vers le tableau de bord de Cloudflare quand le jeton manque. Le fichier `server/utils/spend.ts`, qui porte les plafonds d'emails et les compteurs, garde son nom : il ne parlait pas que de dépense.

**Docs** : `migrations-a-publier.md` (deux réglages au lieu de trois), `ECARTS-MAQUETTES.md` (la ligne de `V3Admin`).

**Décidé seul** : le cache `app_cache` d'un déploiement précédent (`{today, month}`) se relit sans erreur : le champ `month` est ignoré.

**Migration** : aucune. **Questions** : aucune.

**Contrôle** : `pnpm controle --e2e` passé le 28 novembre 2026 (1241 tests unitaires, 286 parcours en trois parties).
