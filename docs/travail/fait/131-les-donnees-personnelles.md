# 131 — Les données personnelles

- **Dépend de** : 106, 107, 130
- **Migration** : oui (la purge, ce qui est rendu anonyme)
- **Maquettes** : `Confidentialite`, `CompteDonnees`, `StopEmail` (le pied d'email)

## Objectif

Chacun sait ce que l'application garde sur lui et qui le voit, peut le télécharger, et peut supprimer son compte. L'application dit aussi ce qui fâche : la clé est sur le serveur, l'administrateur voit les comptes. **Les textes sont à faire relire par Julien avant d'être publiés** : ils engagent.

## À lire d'abord

- `README.md`, section 22.26 et 23.3 (« Qui verra ce que j'écris »)
- `docs/spec/v3/listes.md` (qui voit une liste : c'est ce que « Tes données, en clair » doit dire)
- L'archive `docs/refonte/PLAN.md`, section 6, « Lots 35 et 36 »

## À faire

- [x] **Décidé par Julien le 25 novembre 2026** :
  - **la relecture** des textes est la sienne, pas celle d'un juriste : le dire dans le compte rendu, sans écrire nulle part que les textes sont « conformes » ;
  - **le journal d'un événement** vit aussi longtemps que son événement : c'est une fonction (la triche se voit), pas un journal de sécurité ;
  - **l'empreinte d'une adresse qui a refusé nos emails** se garde tant que le refus tient, sans autre usage. La CNIL recommande au moins trois ans pour une telle liste (https://www.cnil.fr/fr/comment-utiliser-une-liste-repoussoir-pour-respecter-lopposition-la-prospection) ;
  - **les journaux de sécurité et de modération** (ticket 132) : un an, dans la fourchette de six mois à un an que recommande la CNIL (https://www.cnil.fr/fr/securite-tracer-les-operations) ;
  - **un compte sans visite depuis trois ans** est supprimé après un email (décidé le 19 novembre) ;
  - **l'adresse de contact** est dans la configuration : Julien prévoit `bonjour@under-the-tree.party` et la donnera quand elle existe. Sans adresse, les pages ne peuvent pas être publiées : le dire au lieu d'en inventer une.
- [x] **Julien** : relire le texte de `Confidentialite` et la liste du README 22.26 ; créer l'adresse de contact (jamais son adresse personnelle). _(fait le 27 novembre 2026 : Julien a relu les textes, `contact@under-the-tree.party` existe et reçoit)_
- [x] **« Tes données, en clair »** (`Confidentialite`) et « Mentions légales », publiques, en trois langues, liées en bas de la page de présentation et de chaque email. Pour une liste, elle dit les stades du partage : ceux que je choisis dans « Qui voit ta liste ? » (« Qui je veux »), et toute personne qui a le lien si elle est ouverte à « Tout le monde ». _(codées, en trois langues, 404 tant que `NUXT_PUBLIC_CONTACT_EMAIL` est vide ; relues par Julien le 27 novembre 2026, adresse configurée dans `wrangler.toml` ; le lien « Mentions légales » en bas de la page de présentation se pose avec le ticket 125)_
- [x] **« Mes données »** dans « Mon compte » (`CompteDonnees`).
- [x] **L'accès de dernier recours de l'organisateur**, dit sous « À qui tu offres » : un résultat à la fois, lu par tous les membres dans le journal ; et le dévoilement du tirage à tous. Aucun écran ne dit plus « même l'organisateur ne voit pas » sans cette précision, page de présentation comprise. _(dit dans « Tes données, en clair » ; aucun écran ne dit « même l'organisateur ne voit pas »)_
- [x] **La CNIL**, sur les deux pages : « Si sa réponse ne te convient pas, tu peux saisir la CNIL », avec le lien. _(la ligne est sur « Mes données » et sur « Tes données, en clair », avec l'adresse de contact)_
- [x] (en partie : la connexion et la création de compte ; le reste des écrans avec maquette retouchée l'avait déjà ; fiche d'une personne, goûts de « Moi » et « Mon compte » : Q-047) **Qui verra ce que j'écris** (README 23.3) : la ligne sous chaque champ de donnée personnelle. Passer en revue tout champ du code : la connexion et la création de compte, rejoindre un événement, ajouter une personne ou son adresse, inviter quelqu'un à tenir une liste, la fiche d'une personne d'une liste (un enfant : prénom, âge, tailles), les goûts de la fiche « Moi », « Mon compte ».
- [x] **« Une allergie… »** disparaît de l'exemple du champ « J'évite, ou j'ai déjà » : on n'invite pas à écrire des données de santé.
- [x] **Le pied de chaque email** : refuser les emails (ticket 130), « Ce que l'application fait de tes données » ; l'email de connexion dit seulement pourquoi il part. _(le lien « Ce que l'application fait de tes données » est au pied dès que l'adresse de contact est configurée)_
- [x] **« Télécharger mes données »** (mon profil, mes événements, mes listes) et **« Supprimer mon compte »**. Supprimer un compte ne casse ni un Secret Santa en cours ni l'historique d'un événement : dire ce qui est effacé et ce qui est rendu anonyme.
- [x] **Le retrait d'une personne sans compte**, sur demande : la marche à suivre pour le super-admin. _(marche à suivre dans `docs/donnees-personnelles.md`, lancée par Julien)_
- [x] **La purge** : une tâche planifiée. Un compte sans visite depuis trois ans reçoit un email qui prévient, puis est supprimé ; des anciens Secret Santa, il ne reste que ce qui sert à la règle « pas la même personne ».
- [x] (en partie : une liste publique n'est déjà pas lisible par les moteurs de recherche, en-tête et balise `noindex`, vérifiés par `security.spec.ts`) **Les listes** : l'âge plutôt que la date de naissance là où il suffit (un visiteur ne reçoit jamais la date) ; une liste publique n'est pas lisible par les moteurs de recherche. _(Le mot à celui qui rend publique une liste où figure une personne sans compte : fait le 27 novembre 2026, d'après la réponse à Q-047 : « Elle y verra aussi les prénoms, âges et tailles. »)_
- [x] (relu avec les textes par Julien le 27 novembre 2026) **Le registre** : `docs/donnees-personnelles.md`, un tableau des traitements, et la marche à suivre en cas de fuite.

## Hors périmètre

- Les règles d'usage et les signalements (ticket 132).

## C'est fini quand

- [x] Le fichier téléchargé contient tout ce que la page dit que l'application sait, et rien d'un autre compte.
- [x] Supprimer un compte qui participe à un Secret Santa tiré ne change le résultat de personne.
- [x] Les textes de `Confidentialite` ont été relus par Julien (le dire dans le compte rendu). _(Relus par Julien le 27 novembre 2026 : c'est bon. Sans écrire qu'ils sont « conformes » : ce n'est pas l'avis d'un juriste.)_
- [x] `/controle` passe.

## Relu le 24 novembre 2026 (conception)

- Les règles d'écran d'aujourd'hui s'appliquent (`docs/spec/v3/regles-d-ecran.md`) : « Mes données » dans « Mon compte » est une ligne qui ouvre sa page ; « Supprimer mon compte » se confirme sur une page, en recopiant un mot si l'on veut un garde-fou ; aucun champ dans un panneau.
- « Qui verra ce que j'écris » : sur une ligne qui s'écrit sur place, la phrase se dit sous la ligne, pendant qu'on écrit seulement.

## Compte rendu

**Fermé le 27 novembre 2026**, après la relecture de Julien : il a relu « Tes données, en clair », les mentions légales, les règles d'usage et l'email de modération (c'est bon, **relus par Julien**, ce qui n'est pas l'avis d'un juriste : aucun texte ne dit « conforme »). L'adresse de contact `contact@under-the-tree.party` existe, reçoit, et est dans `wrangler.toml` : les pages publiques sont donc publiées au prochain déploiement.

Fait le 27 novembre 2026, au moment de fermer :
- **La phrase sur les enfants** (réponse à Q-047, B pour la confirmation d'ouverture seulement) : quand la liste a une personne qui n'est pas un compte, « Ouvrir à tout le monde ? » dit aussi « Elle y verra aussi les prénoms, âges et tailles. » (`lists.sharing.open.bodyChildren`, trois langues, vérifié dans `tests/e2e/lists.spec.ts`).
- **Les textes publics**, réécrits avec Julien : voix à la première personne, ce que l'application garde puis qui le voit sur chaque ligne, une icône Lucide devant chaque titre, des sections plus espacées, « Sur quelle base » en dernier. Mentions légales : Julien reste anonyme auprès du public (identité communiquée à l'hébergeur), sans téléphone pour Cloudflare, Resend nommé « Plus Five Five, Inc. » (Q-046).
- **Q-045** : comme codé (un événement que j'organise seul, avec d'autres dedans, empêche la suppression).

Ce qui reste hors du ticket : le lien « Mentions légales » (et « Tes données, en clair », « Règles d'usage ») au pied de la page de présentation, avec le ticket 125.

**Migration** : `0054_v3_inactive_warned` (voir `docs/travail/migrations-a-publier.md`).

### Compte rendu précédent (25 et 26 novembre 2026)

**Commencé le 25 novembre 2026, en fin de séance, sans l'adresse de contact** : aucune page qui en a besoin n'est faite. `Confidentialite`, « Mentions légales » et `CompteDonnees` (qui porte « Télécharger mes données », « Supprimer mon compte », et la ligne « Une question ? Écris à Julien ») attendent l'adresse ; la purge et la suppression d'un compte vont avec eux (la même migration, ce qui est rendu anonyme). Les textes de ces pages restent à faire relire par Julien : ce compte rendu ne dit nulle part qu'ils sont « conformes ».

Fait :
- **« Une allergie… »** sort de l'exemple de « J'évite, ou j'ai déjà » : « Ce que tu n'aimes pas, ce que tu as en trop… », comme le dit le README 22.26, en trois langues.
- **Qui verra ce que j'écris, à la connexion** (`Connexion`, `ConnexionCreer`) : sous l'adresse, « Ton adresse sert à te connecter et à te prévenir. Les organisateurs des événements que tu rejoins la voient, personne d'autre. » ; sous le prénom, « Celui que verront les autres dans tes Secret Santa. ». Le lien « Tes données, en clair » de la maquette attend sa page (noté dans `ECARTS-MAQUETTES.md`). Les autres champs (`PersonneNouvelle`, `EnvoiAjouterEmail` avaient déjà leur ligne) restent à passer en revue.
- **Les moteurs de recherche** : une liste publique envoie déjà `X-Robots-Tag: noindex` et la balise `robots`, vérifiés par `tests/e2e/security.spec.ts`. Rien à changer.
- **Le registre**, en brouillon : `docs/donnees-personnelles.md`, les traitements (données, qui les voit, durées décidées), où sont les données, et la marche à suivre en cas de fuite. À relire par Julien.
- **Les phrases « personne, toi compris, ne voit »** des écrans de l'organisateur (`ConfirmerTirage`, le suivi : « Personne, organisateur compris, ne voit les résultats ici ») suivent leurs maquettes ; la page de présentation d'aujourd'hui n'en dit rien. Laissées telles quelles : la précision de l'accès de dernier recours viendra avec `Confidentialite` (« À qui tu offres ») et la nouvelle page de présentation.

Question : Q-044 (les services de notifications des téléphones, absents de « deux prestataires »).

Tests : `tests/e2e/account.spec.ts` lit la ligne sous l'adresse. `pnpm controle --e2e` passé.

**Reste** : tout ce qui n'est pas coché, dont les pages qui attendent l'adresse de contact.

### Suite, le 26 novembre 2026

**Ajouté** (migration `0054_v3_inactive_warned`, à publier avant le code) :
- **« Mes données »** (`/compte/donnees`, `CompteDonnees`) : « Télécharger mes données » (un fichier JSON, tout de suite : profil, mes proches, mes événements avec mon prénom et mes pistes, mes listes, ce que j'ai coché, ce que je suis ; jamais un résultat, un lien personnel ni ce qu'un autre compte a écrit — vérifié par un test), « Les emails », « Supprimer mon compte ».
- **« Supprimer mon compte »** (`/compte/donnees/supprimer`) : une page, le mot « supprimer » à écrire, un bouton rouge. Efface l'adresse, les listes, les coches, les appareils, les nouveautés ; dans les événements il reste le prénom (adresse, nom et icône retirés), donc aucun tirage ni historique des autres ne change. Testé sur une vraie base SQLite avec les clés étrangères (`server/database/personalData.test.ts`).
- **La purge** (`server/plugins/purge.ts`, chaque matin) : compte (hors super-admin) sans visite depuis trois ans → un email, puis suppression 30 jours plus tard s'il n'est pas revenu ; sans le service d'email, rien n'est prévenu donc rien n'est supprimé ; 20 comptes par passage.
- **Les pages publiques** « Tes données, en clair » (`/confidentialite`) et « Mentions légales » (`/mentions-legales`), en trois langues, **404 tant que `NUXT_PUBLIC_CONTACT_EMAIL` est vide** ; « Ce que l'application sait de moi », « Écris à Julien » et la CNIL, sur « Mes données », n'apparaissent qu'avec cette adresse ; le pied des emails ne lie « Ce que l'application fait de tes données » qu'alors. La phrase sur les services de notification des téléphones (Q-044, réponse A) est dans la page.
- **Le registre** (`docs/donnees-personnelles.md`) : les demandes (compte, retrait d'une personne sans compte avec ses commandes, purge).

**Décidé seul** : la suppression est refusée si l'on organise seul·e un événement où d'autres participent (Q-045) ; les listes que je tiens sont effacées avec moi ; mes coches et mes suivis aussi ; la page de suppression et « Mentions légales » n'ont pas de maquette (écarts notés).

**Questions** : Q-045 (organiser seul·e, listes à plusieurs), Q-046 (qui est l'éditeur, par son nom), Q-047 (les lignes « qui verra » des écrans sans maquette retouchée, un mot sur les enfants à l'ouverture d'une liste).

**Ce qui attend** : l'adresse de contact (`NUXT_PUBLIC_CONTACT_EMAIL`, puis un déploiement), la relecture des textes par Julien, le lien « Mentions légales » en bas de la page de présentation (ticket 125). Le ticket reste donc dans `en-cours/`.

**Contrôle** : `pnpm controle --e2e` passé, suite entière (lint, types, tests, parcours).

**Commits** : `feat(privacy): download my data, delete my account, purge after three years` ; `feat(privacy): the data page's link in every email foot once published, the registry's procedures, questions`.
