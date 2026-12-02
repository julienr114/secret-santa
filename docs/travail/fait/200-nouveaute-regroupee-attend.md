# 200 — Une nouveauté regroupée attend que ça se calme

- **Dépend de** : 191 (fait)
- **Migration** : probablement (retenir ce qui a déjà été dit par email)
- **Maquettes** : aucune

## Objectif

Julien, le 2 décembre 2026, avec « Tout de suite » par email : trois emails en peu de temps, « 3 cadeaux ont été cochés », puis « 6 », puis « 7 ». Il croit en avoir 16. Il y en a 7 en tout.

Pourquoi : chaque email donne le total du jour, et chaque recompte remet `emailedAt` à zéro (`addNews`), donc un email repart à chaque passage de la tâche (toutes les 15 minutes).

## La règle

- **Une nouveauté regroupée** (« X cadeaux ont été cochés », « X idées de plus »…) part par email **30 minutes après son dernier changement**, avec le total.
- **Au plus 2 heures** après le premier changement non envoyé, même si ça bouge encore : l'email part avec ce qu'il y a.
- **Après cet email**, d'autres changements font une nouvelle phrase qui ne compte **que les nouveaux** : « 2 autres cadeaux ont été cochés », 30 minutes après le dernier d'entre eux.
- **Ne change pas** : ce qui presse (part tout de suite, ticket 191), le résumé du matin (il compte ce qui n'est sorti nulle part), le téléphone (une nouveauté ne sort qu'une fois, ticket 191).
- Dans l'application, la ligne des nouveautés garde le total du jour.

## À lire d'abord

- `server/database/news.ts` (`addNews`, le `.set({ count, updatedAt, emailedAt: null })`)
- `server/utils/newsEmail.ts` (`emailWhen`, `planNewsEmails`), `server/database/newsMail.ts`
- `docs/spec/v3/accueil-et-creation.md`, « Hors de l'application »

## À faire

- [x] Avec « Tout de suite », une nouveauté regroupée n'est prête qu'à `updatedAt + 30 min` ; la tâche des 15 minutes l'envoie au premier passage après.
- [x] Retenir, par nouveauté, le compte déjà envoyé par email ; un recompte après l'email n'envoie que la différence, avec la tournure « autres » (trois langues, tournures neutres).
- [x] Le résumé du matin compte ce qui n'est pas encore parti, sans doublon avec un email de la veille.
- [x] Les tests : 3 coches en 10 minutes → un seul email « 3 » ; 2 coches de plus une heure après → un email « 2 autres » ; une coche toutes les 20 minutes → un email au bout de 2 heures au plus.

## C'est fini quand

- [x] Le cas de Julien (3, 6, 7) donne un seul email « 7 cadeaux ont été cochés ».
- [x] Aucun email ne répète un cadeau déjà compté.
- [x] `/controle` passe.

## Compte rendu

**Fait.** Une nouveauté regroupée (« X cadeaux ont été cochés », « X idées de plus » d'une liste suivie : les genres `ticked` et `followed_ideas`, `GROUPED_KINDS`) ne part plus par email à chaque passage de la tâche :

- elle part **30 minutes après son dernier changement** (`GROUP_QUIET_MS`), avec le total ;
- **au plus 2 heures** après le premier changement non envoyé (`GROUP_MAX_MS`), même si ça bouge encore (`groupReady`, pure, testée) ;
- après un email, un recompte ne dit **que les nouveaux** : « 2 autres cadeaux ont été cochés », « 1 autre cadeau a été coché » (clés `…Others`, trois langues, objet et corps) ;
- le résumé du matin compte lui aussi ce qui n'est pas parti (même tournure « autres » s'il y a eu un email avant) ;
- inchangés : ce qui presse, le téléphone, la ligne de « Quoi de neuf » (total du jour).

**Migration** `0062_v3_news_grouped_email` : deux colonnes sur `news`, `emailed_count` (ce qu'un email a déjà dit, 0 par défaut) et `pending_since` (premier changement non envoyé). À publier **avant** le code. Sans elle, l'envoi des nouveautés échoue.

**Décisions seul.**
- Seuls les genres dont le texte porte un nombre sont « regroupés » ; les autres nouveautés partent comme avant.
- À l'envoi, `emailed_count` prend le compte du moment de la réservation (au plus quelques millisecondes après la lecture).
- Une nouveauté d'avant la migration n'a pas de `pending_since` : on prend alors son dernier changement.

**Tests.** `tests/newsGrouped.test.ts` : 3 coches en 10 minutes → un email « 3 » ; le cas 3, 6, 7 → un seul email « 7 » ; 2 coches de plus une heure après → « 2 autres » ; une coche toutes les 20 minutes → un email à 2 heures ; résumé sans doublon. Plus `groupReady`, `newsText` et l'ancien test de `newsMail` mis à jour (un recompte ne part plus à l'instant).

**Écarts avec une maquette** : aucun. **Questions** : aucune.
