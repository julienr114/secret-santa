# Les migrations à publier

La production est à `0058_v3_news_cleared` (vérifié le 28 novembre 2026 : `0054` à `0058` sont appliquées). Les migrations faites ensuite s'ajoutent ici, dans l'ordre, et Julien les publie avec `pnpm db:migrate`, **puis** le code (`pnpm deploy:prod`).

| Ordre | Migration | Ticket | Ce qu'elle change |
|---|---|---|---|
| 1 | `0059_v3_first_name_required` | 180 | `accounts.first_name` passe en `NOT NULL` (la table est refaite, clés étrangères différées comme en `0034`) et deux tables, `signup_links` et `signup_codes`, gardent les liens et les codes d'une adresse qui n'a pas encore de compte. **Ne se publie qu'après la correction des comptes sans prénom par Julien : c'est fait (comptage à 0 le 28 novembre 2026). Refaire le comptage juste avant : `SELECT COUNT(*) FROM accounts WHERE first_name IS NULL OR TRIM(first_name) = ''` doit donner 0.** La copie s'arrête d'elle-même (`NOT NULL constraint failed`) s'il reste un compte sans prénom, et rien n'est changé. Le compte `acc_default_super_admin` de `0007`, qui n'avait pas de prénom, reçoit « Admin » si c'est encore le cas. Avant le code : sans elle, une adresse neuve ne peut plus se connecter. |
| 2 | `0060_v3_assistant_organize` | 184 | Une colonne `assistants.can_organize` (faux par défaut) : la permission « Organiser » d'une IA. Avant le code : sans elle, « Mes IA » et `/mcp` échouent. |

Fait par Julien (27 novembre 2026) : le webhook de Resend vers `https://under-the-tree.party/api/email/events` pour `email.bounced` et `email.complained`, et son secret dans `NUXT_RESEND_WEBHOOK_SECRET`.

À faire quand Julien crée le jeton Cloudflare (ticket 127, Q-039) : deux réglages, vides tant qu'ils n'existent pas : le tableau de bord ne montre alors pas la jauge « Requêtes, aujourd'hui » (plus de jauge « Dépense », ticket 181) :

- le secret `NUXT_CLOUDFLARE_API_TOKEN`, un jeton en lecture seule de l'analytique (`pnpm wrangler secret put NUXT_CLOUDFLARE_API_TOKEN`) ;
- `NUXT_CLOUDFLARE_ACCOUNT_ID`, l'identifiant du compte, dans `[vars]` de `wrangler.toml` ;
