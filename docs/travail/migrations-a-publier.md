# Les migrations à publier

La production est à `0053_v3_push_subscriptions` (publiées par Julien le 25 novembre 2026 : `0048` à `0053`). Les migrations faites ensuite s'ajoutent ici, dans l'ordre, et Julien les publie avec `pnpm db:migrate`, **puis** le code (`pnpm deploy:prod`).

| Ordre | Migration | Ticket | Ce qu'elle change |
|---|---|---|---|
| 1 | `0054_v3_inactive_warned` | 131 | Une colonne `accounts.inactive_warned_at` : le jour où l'email « ton compte sera supprimé » est parti. Sans elle, la purge planifiée échoue. |
| 2 | `0055_v3_reports` | 132 | Deux tables, `content_reports` (les signalements) et `moderation_log` (le journal de modération, un an), et trois colonnes de `gift_lists` (`public_stopped_at`, `public_stopped_reason`, `public_stopped_rule`) : le lien public arrêté par l'administrateur. Avant le code : sans elles, la page d'une liste échoue. |
| 3 | `0056_v3_assistants` | 133 | Deux tables, `assistants` (un jeton par assistant, en empreinte, avec ses permissions) et `assistant_calls` (ce qu'il a fait, montré 30 jours). Avant le code : sans elles, « Mes assistants » et `/mcp` échouent. L'espace `OAUTH_KV` est déjà dans `wrangler.toml` (créé par Julien le 27 novembre 2026) et sert à l'autorisation des IA. |
| 4 | `0057_v3_dashboard` | 127 | Deux tables, `job_runs` (le dernier passage de chaque tâche planifiée, pour « Ce qui tourne tout seul ») et `app_cache` (ce qui est lu chez Cloudflare, gardé une heure). Avant le code : sans elles, le tableau de bord et les tâches planifiées échouent à écrire leur trace. |
| 5 | `0058_v3_news_cleared` | 178 | Une colonne `news.cleared_at` : quand une personne a effacé une nouveauté de « Quoi de neuf ». Avant le code : sans elle, la page « Quoi de neuf » échoue. |

Fait par Julien (27 novembre 2026) : le webhook de Resend vers `https://under-the-tree.party/api/email/events` pour `email.bounced` et `email.complained`, et son secret dans `NUXT_RESEND_WEBHOOK_SECRET`.

À faire quand Julien crée le jeton Cloudflare (ticket 127, Q-039) : trois réglages, tous vides tant qu'ils n'existent pas, et le tableau de bord ne montre alors ni requêtes ni dépense :

- le secret `NUXT_CLOUDFLARE_API_TOKEN`, un jeton en lecture seule de l'analytique (`pnpm wrangler secret put NUXT_CLOUDFLARE_API_TOKEN`) ;
- `NUXT_CLOUDFLARE_ACCOUNT_ID`, l'identifiant du compte, dans `[vars]` de `wrangler.toml` ;
- `NUXT_SPEND_PRICES`, un texte JSON `{"base":…,"perMillionRequests":…,"cap":…,"asOf":"AAAA-MM-JJ"}` avec les prix relevés chez Cloudflare et la date du relevé (`pnpm wrangler secret put NUXT_SPEND_PRICES`) ; sans ces quatre valeurs, pas de jauge de dépense.
