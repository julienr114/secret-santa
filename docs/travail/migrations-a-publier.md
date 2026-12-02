# Les migrations à publier

La production est à `0061_v3_news_push_delivered` (`0059` à `0061` appliquées par Julien le 30 novembre 2026, code déployé le même jour, version `98f29492`). Les suivantes s'ajoutent ici, dans l'ordre, et Julien les publie avec `pnpm db:migrate`, **puis** le code (`pnpm deploy:prod`).

| Ordre | Migration | Ticket | Ce qu'elle change |
|---|---|---|---|
| 1 | `0062_v3_news_grouped_email` | 200 | Deux colonnes sur `news` : `emailed_count` (ce qu'un email a déjà dit) et `pending_since` (premier changement non envoyé). **Avant le code : sans elle, l'envoi des nouveautés échoue.** |

Fait par Julien (27 novembre 2026) : le webhook de Resend vers `https://under-the-tree.party/api/email/events` pour `email.bounced` et `email.complained`, et son secret dans `NUXT_RESEND_WEBHOOK_SECRET`.

À faire quand Julien crée le jeton Cloudflare (ticket 127, Q-039) : deux réglages, vides tant qu'ils n'existent pas : le tableau de bord ne montre alors pas la jauge « Requêtes, aujourd'hui » (plus de jauge « Dépense », ticket 181) :

- le secret `NUXT_CLOUDFLARE_API_TOKEN`, un jeton en lecture seule de l'analytique (`pnpm wrangler secret put NUXT_CLOUDFLARE_API_TOKEN`) ;
- `NUXT_CLOUDFLARE_ACCOUNT_ID`, l'identifiant du compte, dans `[vars]` de `wrangler.toml` ;
