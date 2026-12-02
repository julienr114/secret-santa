# Les migrations à publier

La production est à `0062_v3_news_grouped_email` (`0059` à `0061` appliquées le 30 novembre 2026, `0062` le 2 décembre 2026, code déployé chaque fois). **Une migration attend : `0063_v3_list_sharing_simple`** (ticket 201). Les suivantes s'ajoutent ici, dans l'ordre, et Julien les publie avec `pnpm db:migrate`, **puis** le code (`pnpm deploy:prod`).

## `0063_v3_list_sharing_simple` (ticket 201, partage d'une liste en trois états)

- **Ce qu'elle change** : une seule instruction, `UPDATE gift_list_parties SET visibility = 'party', giver = 0 WHERE visibility = 'giver' OR giver = 1`. « Celui qui m'a tiré » n'est plus un stade : une liste que seul celui qui avait tiré son auteur voyait (les pistes devenues listes, les listes liées à un Secret Santa) est vue par **tous les membres de son événement** (Julien, 2 décembre 2026 : « tout ouvrir »). Une liste publique par lien reste publique (`shared_at` ne bouge pas), un brouillon reste un brouillon (aucune ligne), une personne dans plusieurs listes d'un même événement les garde toutes. **Aucune liste, aucune idée, aucune coche n'est touchée.**
- **Sûre pour le code d'avant** : elle ne supprime ni ne renomme rien. Entre la migration et le déploiement, l'ancienne version lit les mêmes colonnes (qui disent maintenant « membres »). Retour en arrière du code possible sans toucher à la base. Les colonnes `visibility` et `giver` ne sont plus lues ; une migration ultérieure les supprimera, une fois le code d'avant sorti.
- **Ordre** : `pnpm db:migrate`, puis `pnpm deploy:prod`. Rien d'autre.
- **Essayée** : sur une copie de l'export du 25 novembre 2026 (`sauvegardes/secret-santa-2026-11-25.sql`, à `0047`, plus les migrations `0048` à `0062`) : 8 listes, 49 idées, 3 coches avant et après ; 14 couples « ce compte voit cette liste » avant, 44 après, **aucun perdu** ; 5 lignes « celui qui m'a tiré » ouvertes aux membres de leur événement (4 listes) ; la liste publique est restée publique ; contrôle des clés étrangères propre. Ce n'est **pas** la base d'aujourd'hui : refaire l'essai sur un export du jour avant de publier (`pnpm wrangler d1 export secret-santa --remote --output=…`, puis rejouer `0063` sur une copie du fichier). Sont ignorés par cet essai : les participants sans compte qui lisaient la liste de qui ils avaient tiré par leur lien personnel (`?p=`) ; sans compte, ils ne voient plus rien (« sans compte, il ne voit rien », `listes.md`).
- **À regarder après** : un participant dont la personne n'est plus « active » dans l'événement (parti, sans adresse) ne voit plus la liste de qui il a tiré, alors qu'avant le tirage suffisait.

Fait par Julien (27 novembre 2026) : le webhook de Resend vers `https://under-the-tree.party/api/email/events` pour `email.bounced` et `email.complained`, et son secret dans `NUXT_RESEND_WEBHOOK_SECRET`.

À faire quand Julien crée le jeton Cloudflare (ticket 127, Q-039) : deux réglages, vides tant qu'ils n'existent pas : le tableau de bord ne montre alors pas la jauge « Requêtes, aujourd'hui » (plus de jauge « Dépense », ticket 181) :

- le secret `NUXT_CLOUDFLARE_API_TOKEN`, un jeton en lecture seule de l'analytique (`pnpm wrangler secret put NUXT_CLOUDFLARE_API_TOKEN`) ;
- `NUXT_CLOUDFLARE_ACCOUNT_ID`, l'identifiant du compte, dans `[vars]` de `wrangler.toml` ;
