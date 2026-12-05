# Le registre des données personnelles

**Brouillon écrit par Claude Code le 25 novembre 2026 (ticket 131), à relire par Julien.** Ce n'est pas un avis juridique ; rien ici ne se dit « conforme ». Les durées sont celles que Julien a décidées (ticket 131, README 22.26).

Le responsable : Julien, qui fait et héberge l'application. L'adresse de contact est dans la configuration : `contact@under-the-tree.party` (Cloudflare Email Routing, qui transmet vers la boîte de Julien).

## Les traitements

| Traitement | À quoi il sert | Les données | Qui les voit | Combien de temps |
|---|---|---|---|---|
| Les comptes (`accounts`, `sessions`) | Se connecter, retrouver ses événements et ses listes | Adresse email, prénom, icône, langue, choix des emails, date de dernière visite | La personne ; les organisateurs de ses événements (adresse, prénom) ; le super-admin (adresse, événements, dernière visite) | Trois ans sans visite, puis suppression après un email qui prévient (fait, ticket 131) |
| La connexion (`login_links`, `login_codes`, `signup_links`, `signup_codes`) | Envoyer un lien ou un code ; pour une adresse sans compte, ses propres tables, jusqu'à ce qu'elle donne son prénom (aucun compte n'est fait pour une adresse que personne n'a prouvée, ticket 180) | Empreinte du lien ou du code, empreinte de l'adresse IP (pour limiter les essais) ; pour une adresse sans compte, l'adresse elle-même et le prénom donné sur « Créer un compte » | Personne | Un quart d'heure d'usage ; à purger |
| Les événements et leurs membres (`parties`, `persons`, `party_organisers`) | Organiser une fête, un Secret Santa | Prénom, nom s'il faut distinguer deux homonymes, adresse si on la donne, icône, langue | Les membres de l'événement ; l'adresse, les organisateurs | Tant que l'événement existe |
| Le tirage (`participations`, dont `joined_by` : par le lien ou ajouté par un organisateur, `assignments`, `draw_answers`) | Dire à chacun à qui il offre | Le lien personnel et le receveur, **chiffrés** avec la clé du serveur | La personne seule ; l'organisateur en dernier recours, un résultat à la fois, inscrit au journal | Des anciens Secret Santa, il ne reste que ce qui sert à la règle « pas la même personne » |
| Le journal d'un événement (`audit_log`) | Que la triche se voie | Qui a fait quoi, quand ; jamais qui a tiré qui | Tous les membres | Aussi longtemps que l'événement (décidé le 25 novembre 2026) |
| Les listes de cadeaux (`gift_lists`, `gift_list_people`, `family_members`, `gift_list_ideas`, `gift_claims`…) | Dire ce qui ferait plaisir, ne pas offrir deux fois | Prénoms, âge ou date de naissance, tailles, goûts, idées ; qui coche (ou « Anonyme ») | Ceux que choisit celui qui tient la liste ; avec un lien public, toute personne qui a le lien (jamais les moteurs de recherche) | Tant que la liste existe |
| Les nouveautés (`news`) | « Quoi de neuf » | Ce qui s'est passé, pour un compte | Le compte seul | Trente jours après avoir été vues |
| Les emails (`email_blocks`, `email_seen`, `email_reports`) | Ne jamais écrire à qui a refusé ; dire au premier email d'où vient l'adresse ; les envois signalés | Empreinte de l'adresse (jamais en clair), la raison, la date | Le super-admin (les signalements) | Le refus, tant qu'il tient (la CNIL recommande au moins trois ans) |
| Les notifications du téléphone (`push_subscriptions`, et sur chaque nouveauté `pushed_at`, `push_delivered_at`) | Prévenir de ce qui presse, une seule fois : ce qu'un téléphone a reçu ne part plus par email | L'adresse de l'appareil chez son service de notifications, ses clés | Personne ; le message passe chiffré par le service du téléphone (Apple, Google, Mozilla), qui ne peut pas le lire | Jusqu'à ce que l'appareil se désabonne ou que son service l'oublie |
| Les compteurs (`app_counters`) | Rester sous les plafonds de l'offre gratuite | Des nombres par jour, sans personne | Le super-admin | À décider |
| Les signalements et le journal de modération (`content_reports`, `moderation_log`, ticket 132) | Traiter ce qu'un visiteur signale, dire pourquoi à l'auteur, garder la décision | Le motif, les mots libres, l'adresse pour répondre si elle est donnée (jamais le nom de qui signale), le nom de la page et son auteur, la décision, chaque ligne datée | Le super-admin ; l'auteur lit la raison, jamais qui a signalé | Un an après la décision (le journal : un an après chaque ligne) ; un signalement qui attend reste |

## Les demandes

### Un compte

« Télécharger mes données » et « Supprimer mon compte » sont dans « Mon compte » > « Mes données » (ticket 131). Le fichier contient le profil, mes proches, mes événements (mon prénom, mes pistes), mes listes, ce que j'ai coché et ce que je suis ; jamais un résultat de tirage, un lien personnel ni ce qu'un autre compte a écrit. La suppression efface l'adresse, les listes, les coches, les appareils et les nouveautés ; dans les événements, il reste le prénom, sans adresse, nom ni icône. Elle est refusée tant que la personne est la seule à organiser un événement où d'autres participent (Q-045).

### Une personne sans compte (retrait sur demande)

Quelqu'un dont l'adresse a été saisie par un autre (une fiche d'événement, un proche, une invitation) écrit à l'adresse de contact. Marche à suivre, sous un mois :

1. Retrouver l'adresse dans la base : `pnpm wrangler d1 execute secret-santa --remote --command "SELECT id, party_id, first_name FROM persons WHERE lower(email) = 'adresse@exemple.fr'"` (et `family_members`, `gift_list_givers`, `gift_list_invites` de la même façon).
2. La retirer, en gardant le prénom, comme le fait la suppression d'un compte :
   - `UPDATE persons SET email = NULL, last_name = NULL, avatar_emoji = NULL, avatar_color = NULL WHERE lower(email) = 'adresse@exemple.fr'`
   - `UPDATE family_members SET email = NULL, linked_account_id = NULL WHERE lower(email) = 'adresse@exemple.fr'`
   - `UPDATE gift_list_givers SET email = NULL WHERE lower(email) = 'adresse@exemple.fr'`
   - `DELETE FROM gift_list_invites WHERE lower(email) = 'adresse@exemple.fr'`
3. Si la personne ne veut plus d'emails, le lien « Ne plus recevoir d'emails » d'un de ses emails, ou l'empreinte de son adresse dans `email_blocks`, suffit : jamais l'adresse en clair.
4. Répondre à la personne, et noter la demande (date, ce qui a été fait) hors du dépôt.

Ces commandes touchent la production : elles sont lancées par Julien, jamais par l'assistant de code.

### La purge

Tous les matins, un compte (hors super-admin) sans visite depuis trois ans reçoit un email, puis est supprimé trente jours plus tard s'il n'est pas revenu (`server/plugins/purge.ts`). Sans le service d'email, rien n'est prévenu, donc rien n'est supprimé.

## Où sont les données

- **Cloudflare** : l'application (Workers) et sa base (D1).
- **Resend** : l'envoi des emails (l'adresse, l'objet, le texte).
- **Les services de notifications** des téléphones (Apple, Google, Mozilla) : seulement l'adresse de l'appareil et un message chiffré qu'ils ne peuvent pas lire (Q-044).

Leurs contrats de sous-traitance et le pays des serveurs : à vérifier et à noter ici.

## Ce qui n'est jamais demandé ni gardé

Un mot de passe, un numéro de téléphone, une position. Aucune publicité, aucun traceur, aucune revente. Deux cookies, sans traceur : celui de la session, et celui de la dernière langue choisie (`i18n_redirected`, lu à la racine seulement, un an). L'ancien cookie de langue (`locale`) est remplacé à la première visite.

## En cas de fuite

1. **Arrêter la fuite** : couper ce qui fuit (déployer une correction, suspendre les emails ou les inscriptions depuis `/admin`), et exporter la base pour garder l'état.
2. **Mesurer** : quelles données, combien de personnes, depuis quand. Noter chaque constat, daté, dans un fichier hors du dépôt.
3. **La clé a fui** : la changer (README 16, « Changer la clé ») ; régénérer les liens personnels des tirages en cours.
4. **Prévenir la CNIL sous 72 heures** quand la fuite présente un risque pour les personnes (RGPD, article 33), par son téléservice de notification.
5. **Prévenir les personnes** quand le risque est élevé (article 34) : un email simple, ce qui s'est passé, ce qu'elles peuvent faire.
6. **Garder la trace** de la fuite, même sans notification : ce qui s'est passé, ses effets, ce qui a été fait.
