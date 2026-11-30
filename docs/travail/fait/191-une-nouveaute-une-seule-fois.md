# 191 — Une nouveauté n'arrive qu'une fois : notification ou email, pas les deux

- **Dépend de** : 121, 124 (faits)
- **Migration** : peut-être (savoir qu'une notification est bien partie, par nouveauté)
- **Maquettes** : `NotifReglage` (une phrase change)

## Objectif

Julien, le 30 novembre 2026 : avec les notifications du téléphone activées (« Tout de suite, quand quelque chose presse »), il reçoit aussi les mêmes choses par email, dans le résumé du jour ou à part. Ça fait doublon.

## La règle

**Une nouveauté ne sort qu'une fois de l'application.**

- Arrivée sur un téléphone par une notification (au moins un appareil l'a acceptée), elle **ne part plus par email** : ni tout de suite (« Tout de suite »), ni dix minutes après (ce qui presse, quand on n'a pas ouvert l'application), ni dans le résumé du matin.
- L'email ne sert que **si aucun téléphone ne l'a reçue** : pas de téléphone, notifications coupées, service du téléphone en panne, abonnement expiré. Le délai d'attente actuel (trente minutes au plus sans notification partie) reste le filet.
- Le résumé du matin ne contient que ce qui n'est sorti nulle part : ni vu dans l'application, ni envoyé sur un téléphone, ni parti par email.
- Ce qui ne passe pas par les nouveautés (le lien de connexion, l'email du tirage, les rappels de l'organisateur) ne change pas.

## À lire d'abord

- `server/utils/newsEmail.ts` (`emailWhen`, `planNewsEmails`), `server/database/push.ts` (`sendNewsPushes`), `server/database/newsMail.ts`
- `docs/spec/v3/accueil-et-creation.md`, « Hors de l'application »

## À faire

- [x] **Trouver d'abord par où passe le doublon** que Julien voit (« Tout de suite » par email avec un téléphone ? l'email dix minutes après une notification non ouverte ? une nouveauté regroupée dans le résumé alors qu'une partie est partie sur le téléphone ?) et le dire dans le compte rendu.
- [x] **Noter, par nouveauté, qu'elle est partie sur un téléphone** (`pushedAt` quand au moins un envoi est accepté par le service) ; `emailWhen` rend `none` pour une nouveauté déjà partie sur un téléphone, quel que soit le choix « Par email ».
- [x] **Avec « Tout de suite » par email et un téléphone qui reçoit** : ce qui presse part sur le téléphone seulement ; le reste (qui ne va jamais sur le téléphone) part par email comme aujourd'hui.
- [x] **Le résumé** n'inclut aucune nouveauté partie sur un téléphone ; une nouveauté regroupée (« 3 idées de plus ») ne compte que ce qui n'est pas parti.
- [x] **« Me prévenir »** : la phrase de « Ce qui presse » devient « Ton enveloppe t'attend, une invitation, quelqu'un te demande des idées : ces emails-là partent tout de suite, même avec le résumé. Sur un téléphone où les notifications sont activées, ils arrivent là, et pas par email. » (trois langues, tournures neutres).
- [x] Les tests : chaque cas de la règle dans `newsEmail.test.ts` ; un parcours avec un téléphone abonné : une enveloppe arrive en notification, aucun email ne suit, le résumé du lendemain ne la contient pas.

## C'est fini quand

- [x] Avec les notifications activées, aucune nouveauté n'arrive deux fois.
- [x] Sans téléphone, rien ne change.
- [x] `/controle` passe.

## Compte rendu

**Fait le 30 novembre 2026.** Une nouveauté ne sort qu'une fois de l'application : ce qu'un téléphone a reçu ne part plus par email, ni tout de suite, ni après un délai, ni dans le résumé du matin. L'email ne sert que si aucun téléphone ne l'a reçue.

**Par où passait le doublon** (prouvé, avant la correction, par `tests/newsOnce.test.ts`, 6 tests rouges sur le code d'avant) :
1. **« Tout de suite » par email, avec un téléphone** : `emailWhen` rendait `now` pour tout, ce qui presse compris. La notification partait au même passage de la tâche et l'email aussi, dans le même quart d'heure.
2. **Le résumé, avec un téléphone** : ce qui presse attendait dix minutes après la notification (`wait`, compté depuis `pushedAt`, qui se pose *avant* l'envoi, qu'il soit accepté ou refusé), puis partait par email si la notification n'était pas ouverte : c'est l'email « à part » que Julien voit après la notification. Le lendemain matin, le résumé en ajoutait un autre sur le reste.
3. **Une nouveauté recomptée** : `addNews` remet `emailed_at` à zéro quand le compte monte, mais `pushed_at` reste : l'email repartait après la notification (Q-066).
4. **Une notification après un email** : l'envoi sur les téléphones ne regardait pas `emailed_at` : une nouveauté partie par email au filet des trente minutes pouvait ensuite partir sur le téléphone.
Le résumé, lui, ne contenait pas de nouveauté qui presse (elles vont en `now` ou `wait`, jamais en `summary`) : l'email « à part » et le résumé d'un même jour étaient deux emails de la même chose.

**Ce qui change**
- **Une colonne `news.push_delivered_at`** (migration `0061_v3_news_push_delivered`), posée quand au moins un téléphone a répondu « accepté » : `pushed_at` reste « les téléphones ont été essayés », posé avant l'envoi pour qu'aucun passage n'envoie deux fois.
- **`emailWhen`** (`server/utils/newsEmail.ts`) rend `none` pour une nouveauté qu'un téléphone a reçue, quel que soit le choix « Par email ». Ce qui presse, avec un téléphone, passe par `wait` pour « Tout de suite » comme pour le résumé : la notification part d'abord. Sans téléphone, rien ne change.
- **`planNewsEmails`** : un `wait` part à l'instant quand les téléphones ont été essayés et qu'aucun n'a reçu (service en panne, abonnement expiré : 5xx, 410), et au filet des trente minutes après l'événement quand ils n'ont jamais été essayés (clés de l'application absentes, ou plus de dix notifications dans un passage). Le résumé n'inclut rien de ce qu'un téléphone a reçu (SQL et règle pure).
- **`sendNewsPushes`** note, par nouveauté, si un téléphone a reçu ; et ne pousse plus ce qui est déjà parti par email.
- **L'ordre** : la tâche planifiée envoie les téléphones puis les emails, dans le même passage, l'un après l'autre : aucune course. Les gardes `pushed_at` et `emailed_at` (posées avant l'envoi) restent.
- **« Me prévenir »** : la phrase de « Ce qui presse » dit maintenant que, sur un téléphone où les notifications sont activées, ces emails arrivent là et pas par email (trois langues, `news.settings.urgentText`).

**Décidé seul**
- **Q-066** : une nouveauté recomptée après la notification ne repart ni par email ni sur le téléphone (lecture A, la plus calme, facile à défaire).
- **Le « parcours »** du ticket est un test d'intégration sur une vraie base (`tests/newsOnce.test.ts`, 11 cas) qui joue la tâche planifiée comme elle tourne (téléphones, puis emails, puis le résumé du lendemain), plutôt qu'un parcours Playwright : le serveur des parcours n'a ni service de notifications ni clé d'email, donc ni l'un ni l'autre ne peut partir. Le parcours `notify-settings` vérifie la nouvelle phrase.
- La phrase de « Tout de suite » (« Un email à chaque nouveauté ») n'a pas changé ; la maquette `NotifReglage` n'a pas la nouvelle phrase de « Ce qui presse » : écarts notés dans `ECARTS-MAQUETTES.md`.

**Migration** : `0061_v3_news_push_delivered` (une colonne, à publier avant le code ; voir `docs/travail/migrations-a-publier.md`). Les nouveautés d'avant n'ont pas la date : une nouveauté non vue déjà partie sur un téléphone peut recevoir un email une dernière fois.

**Questions** : Q-066.

**Contrôle** : `pnpm lint`, `pnpm typecheck`, `pnpm test` (1335 tests) et `pnpm controle --vite` passent ; parcours `notify-settings`, `notify`, `news`, `email`, `draw-emails` passent (16). `pnpm controle --e2e` : à lancer par le coordinateur.

**Contrôle** : `pnpm controle --e2e` passé le 30 novembre 2026 (1335 tests unitaires, 324 parcours en trois parties).
