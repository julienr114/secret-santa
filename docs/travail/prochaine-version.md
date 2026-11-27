# La prochaine version

Décidé par Julien le 27 novembre 2026 : **pas de publication avant que l'IA (ticket 133) et la page de présentation (ticket 125) soient prêtes.** Elles sortent ensemble, et l'IA est une fonction dès le premier jour, pas une promesse.

## Ce qu'elle contient

Déjà codé, pas encore en ligne : 169 (au tirage, l'application prévient chacun), 170, 171, 173, 176, 177 (une seule cloche pour suivre), 126 (« Qui a fait ça »), 132 (« Signaler »), 131 (les données personnelles), et les correctifs 174 et 175.

## Ce qui reste, dans l'ordre

| Ordre | Ticket | Ce qui manque |
|---|---|---|
| 1 | 131, les données personnelles | Le fermer : Julien a relu les textes et l'adresse de contact existe (`questions.md`, 27 novembre) |
| 2 | 133, brancher son IA | **L'autorisation OAuth** (Q-051 : B ; l'espace `OAUTH_KV` existe) ; les textes « IA » à l'écran (note du 27 novembre dans `questions.md`). La clé à coller reste pour le super-admin seulement |
| 3 | 127, le tableau de bord | Le finir (en cours) |
| 4 | 178, « Quoi de neuf » dans l'ordre d'arrivée | Tout |
| 5 | 125, la page de présentation | Tout. **En dernier**, parce qu'elle montre ce que font les autres. Le bloc « Demande-le à ton IA préférée » s'affiche dès le départ |
| 6 | Vérifier la version entière | `pnpm controle --e2e` en entier ; Julien parcourt tout en local, sur son téléphone aussi |

## Hors de cette version

- **128**, payer l'envoi des emails : attend l'abonnement Cloudflare.
- **172**, la politique de contenu pour de bon : à partir du 2 décembre.

## Ce que Julien fait avant de publier

- Les gestes chez Cloudflare du ticket 129 (la règle de débit du pare-feu ; la limite de dépense et l'alerte de budget le jour de l'abonnement).
- Publier les migrations, dans l'ordre de `migrations-a-publier.md` (aujourd'hui `0054` à `0056`, et celles qui s'ajoutent), puis le code.

## Après la publication

- Julien essaie sur son iPhone : coller le code de connexion (174), la notification qui s'efface (175), brancher son IA. Ces tickets se ferment alors.
- L'essai sur un Android (124), quand il en a un sous la main.
