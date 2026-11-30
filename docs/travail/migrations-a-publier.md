# Les migrations à publier

La production est à `0060_v3_assistant_organize` (`0059` et `0060` appliquées par Julien le 30 novembre 2026). Les migrations faites ensuite s'ajoutent ici, dans l'ordre, et Julien les publie avec `pnpm db:migrate`, **puis** le code (`pnpm deploy:prod`).

| Ordre | Migration | Ticket | Ce qu'elle change |
|---|---|---|---|
| 1 | `0061_v3_news_push_delivered` | 191 | Une colonne `news.push_delivered_at` : quand au moins un téléphone du compte a reçu une nouveauté (le service de notifications a répondu « accepté »). Une nouveauté partie ainsi ne part plus par email. **Avant le code : sans elle, l'envoi des nouveautés (notifications et emails) échoue.** Les nouveautés d'avant n'ont pas cette date : à la première exécution, celles qui n'ont pas encore été vues et qui sont déjà parties sur un téléphone (`pushed_at` rempli) restent sans date, donc l'email peut encore les envoyer une fois ; elles se règlent d'elles-mêmes dès que ce qui presse est lu. |

Fait par Julien (27 novembre 2026) : le webhook de Resend vers `https://under-the-tree.party/api/email/events` pour `email.bounced` et `email.complained`, et son secret dans `NUXT_RESEND_WEBHOOK_SECRET`.

À faire quand Julien crée le jeton Cloudflare (ticket 127, Q-039) : deux réglages, vides tant qu'ils n'existent pas : le tableau de bord ne montre alors pas la jauge « Requêtes, aujourd'hui » (plus de jauge « Dépense », ticket 181) :

- le secret `NUXT_CLOUDFLARE_API_TOKEN`, un jeton en lecture seule de l'analytique (`pnpm wrangler secret put NUXT_CLOUDFLARE_API_TOKEN`) ;
- `NUXT_CLOUDFLARE_ACCOUNT_ID`, l'identifiant du compte, dans `[vars]` de `wrangler.toml` ;
