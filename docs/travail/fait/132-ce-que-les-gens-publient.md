# 132 — Ce que les gens publient : signaler, retirer, les règles d'usage

- **Dépend de** : 106, 130, 131
- **Migration** : oui (les signalements, le journal de modération)
- **Maquettes** : `Signaler`, `SignalerEnvoye`, `AdminSignalements`, `AdminSignalement`, `ModerationEmail`, `V3ListeLienArreteRepliee`, `V3ListeLienArrete`, `Regles`, `CompteCreerRegles`

## Objectif

Une liste publique, un mot d'organisateur, un prénom sont du contenu écrit par des inconnus et hébergé par l'application. N'importe qui peut le signaler, le super-admin peut le rendre inaccessible, et celui qui l'a écrit sait pourquoi. **Les textes sont à faire relire** : ce ticket n'est pas un avis juridique.

## À lire d'abord

- L'archive `docs/refonte/PLAN.md`, section 8.5
- `docs/spec/v3/listes.md` (le partage par stades : ce qu'un signalement arrête)
- `docs/spec/v3/administration.md`

## À faire

- [x] (en partie : pas encore dans le pied des emails, où « Signaler cet envoi » du ticket 130 reste le seul lien) **« Signaler »**, en bas de toute page ouverte par un lien sans être membre (une liste publique, une page de participant, une invitation) et dans le pied des emails (même file que le ticket 130). Sans compte. Un motif à choisir (contenu illégal, harcèlement, données d'un tiers ou d'un enfant, arnaque ou publicité, autre), un mot libre, une adresse facultative pour la réponse. Accusé de réception si une adresse est donnée.
- [x] **La file du super-admin** (la pastille de l'onglet « Admin ») : le contenu signalé, qui l'a écrit, les signalements précédents du même compte. Trois gestes : classer ; **arrêter le lien public** de la liste (elle reste partagée dans ses événements) ou couper l'envoi d'emails de l'événement ; **suspendre le compte**. Rien n'est effacé sur un simple signalement : le contenu est d'abord rendu inaccessible.
- [x] **Celui qui tient la liste le voit, dans la barre de sa liste** (`V3ListeLienArreteRepliee`, `V3ListeLienArrete`, décidé par Julien le 25 novembre 2026). La liste s'ouvre comme d'habitude, elle n'est pas remplacée par une page : c'est là qu'il corrige ce qu'on lui reproche. **Repliée**, la barre dit « Lien public arrêté » en rouge sous le nom de ses événements, et son bouton dit **« Pourquoi ? » à la place de « Modifier »**. « Pourquoi ? » fait exactement ce que fait « Modifier » : il déroule la barre. **Déroulée** : « Arrêté par l'administrateur », la raison, deux boutons (« Les règles d'usage », « Contester ») ; « Tout le monde » est grisé, avec un cadenas, tant que l'administrateur ne l'a pas rouvert ; le reste de la barre ne change pas, et les membres de ses événements voient toujours la liste. L'email de modération et la ligne de « Quoi de neuf » mènent à la liste, barre déroulée. Pas de page à part.
- [x] **Dire pourquoi** : un email (`ModerationEmail`) et la ligne dans l'application, avec le motif, la règle visée et comment contester (répondre à l'adresse de contact). Dire au signaleur ce qui a été décidé.
- [x] (la page est codée mais **en 404 tant que l'adresse de contact n'est pas configurée**) **« Les règles d'usage »** (`Regles`), une page publique courte, en trois langues, liée en bas de chaque page et acceptée à la création d'un compte (`CompteCreerRegles` : une phrase avec un lien, pas une case de plus) : à quoi sert l'application ; ce qu'on n'y met pas ; n'ajouter que des adresses de gens qu'on connaît ; ce qui arrive en cas d'abus ; le service est gratuit, fourni tel quel, et peut s'arrêter ; comment signaler.
- [x] (dans la configuration : `NUXT_PUBLIC_CONTACT_EMAIL` ; `/.well-known/security.txt` et les règles d'usage le lisent, 404 sans lui) **Un point de contact unique** (l'adresse du ticket 131), écrit dans les mentions légales, les règles d'usage et `security.txt`.
- [x] **Le journal de modération** : chaque signalement et chaque décision, avec sa date, gardés un an (validé par Julien le 25 novembre 2026).
- [x] **Pas de surveillance automatique des contenus** : on agit sur signalement. Seuls garde-fous automatiques : les plafonds et le refus d'une adresse web dans un nom.
- [x] **Les enfants** : dire dans les règles d'usage on peut créer un compte seul à partir de **15 ans** (décidé par Julien le 25 novembre 2026 : l'âge où un mineur consent seul en France, d'après la CNIL) ; une fiche d'enfant est écrite par un parent.
- [x] Trois langues, `tests/e2e`.

## Hors périmètre

- Signaler une liste qu'on voit comme membre d'un événement : entre gens qui se connaissent, on en parle à l'organisateur. À rouvrir si le besoin apparaît.

## C'est fini quand

- [x] Un signalement sans compte arrive dans la file, et le nombre de « Signalements » monte (la pastille de l'onglet « Admin » n'existe pas avant le ticket 127).
- [x] Arrêter le lien public rend l'adresse inaccessible à qui n'est pas membre, et laisse la liste visible dans ses événements (un parcours le vérifie).
- [x] Les huit maquettes sont reproduites (écarts dans `ECARTS-MAQUETTES.md`). Les pages `Regles` et `CompteCreerRegles` ne se voient qu'une fois l'adresse de contact configurée.
- [x] `/controle` passe.

## Relu le 24 novembre 2026 (conception)

- « Signaler » a un motif, un mot libre et une adresse : c'est **une page**, pas un panneau (`regles-d-ecran.md`).
- `V3ListeLienArrete` remplace `ListePartageSuspendu`, qui datait d'avant la barre repliée d'une liste : l'état « arrêté par l'administrateur » se lit dans la barre (repliée : « Lien public arrêté » ; déroulée : la raison, « Les règles d'usage », « Contester », et « Tout le monde » grisé). La maquette est refaite (25 novembre 2026).

## Compte rendu

**Textes relus par Julien le 27 novembre 2026** (règles d'usage, email de modération, textes de signalement) : c'est bon, sans écrire qu'ils sont « conformes » : ce n'est pas l'avis d'un juriste. L'adresse de contact `contact@under-the-tree.party` existe et reçoit (Q-050 : l'email de modération dit « réponds à cet email », la barre a « Les règles d'usage » et « Contester »).

**Fait.**
- **« Signaler »** : une page `/signaler?via=…&token=…` (`Signaler`, `SignalerEnvoye`), sans compte, avec un motif (cinq), quelques mots, une adresse facultative ; `POST /api/report` (limité comme les demandes de connexion) ; un accusé de réception part si l'adresse est donnée. La ligne « Signaler » est au pied de la liste par son lien, de la page d'un participant, d'une invitation à tenir une liste et de `/rejoindre/…`.
- **La file du super-admin** : `/admin/signalements` et `/admin/signalements/[id]` (`AdminSignalements`, `AdminSignalement`) ; le nombre à traiter est dans « À surveiller ». Quatre décisions : classer, arrêter le lien public d'une liste, couper les emails d'un événement, suspendre le compte (jamais le sien) ; une décision se reprend (« Revenir sur la décision »). Rien n'est effacé.
- **Le lien public arrêté** : la liste perd son « Tout le monde » (`shared_at` vide, `public_stopped_*`), reste partagée dans ses événements. Dans la barre de la liste de qui la tient : « Lien public arrêté » en rouge, « Pourquoi ? » à la place de « Modifier », la raison, « Tout le monde » grisé avec un cadenas. Le serveur refuse de le rouvrir (409 `public_stopped`).
- **Dire pourquoi** : l'email de modération à l'auteur (raison, règle, ce qui change, comment contester) et celui du signaleur (accusé, puis décision), partis comme un email de connexion ; une ligne « Quoi de neuf » (`link_stopped`) qui ouvre la barre sur la raison.
- **Les règles d'usage** (`Regles`), la phrase de la création de compte (`CompteCreerRegles`) et `/.well-known/security.txt` : codés ; ils lisent `NUXT_PUBLIC_CONTACT_EMAIL` (404 / absents si elle est vide). Julien l'a renseignée (`contact@under-the-tree.party`, commit `6c0b2884`) : ils sont donc publiés, et les parcours le vérifient. La page dit les 15 ans. Julien a relu et retouché les textes de `Regles` et de `moderation.ts` (« je ») : gardés tels quels.
- **Le journal de modération** : chaque signalement et chaque décision est datée ; la tâche du matin oublie, après un an, ce qui est décidé (les signalements qui attendent restent).
- Registre mis à jour (`docs/donnees-personnelles.md`).

**Décidé seul.** `Signaler` pour tout visiteur qui ne tient pas la liste (Q-048) ; pour une page d'événement, « Couper les emails » plutôt qu'« Arrêter le lien » (Q-049) ; l'email sans adresse de contact ne dit pas où répondre (Q-050). Une nouvelle sorte de nouveauté, `link_stopped`, urgente.

**Q-050** : l'adresse de contact existe désormais ; la question ne reste ouverte que pour le cas où elle serait vide.

**Ce que je n'ai pas fait.** Le « Signaler » dans le pied des emails (le ticket 130 en a déjà un, « Signaler cet envoi », même file côté données mais pas la même page) ; la page publique n'est donc pas encore liée au pied des emails. Les textes des règles et des emails sont à relire par Julien : ce ticket n'est pas un avis juridique.

**Écarts** avec les maquettes : huit lignes dans `ECARTS-MAQUETTES.md`.

**Questions** : Q-048, Q-049, Q-050.

**Migration** : `0055_v3_reports` (à publier avant le code), dans `docs/travail/migrations-a-publier.md`.

**Contrôle** : `pnpm controle --e2e` passé en entier (88 + 90 + 85 parcours, 1158 tests unitaires, lint, types). Deux parcours ont dû changer : `lists-invite` (le « Signaler » de la page n'est pas « Signaler cet envoi ») et `personal-data` (l'adresse est configurée : les pages publiques sont publiées).
