# 125 — La page de présentation

- **Décidé par Julien le 25 novembre 2026** : les textes de `Landing` sont validés (« c'est très bien la version mobile ») ; `LandingDesktop` porte les mêmes textes sur un écran large ; le bloc « Le tirage » s'appelle « Le Secret Santa » ; « Des listes de cadeaux, pour Noël ou pour autre chose » ; depuis le ticket 169, « Chacun reçoit son lien par email. Sans adresse, tu le partages par WhatsApp ou SMS. » ; la page sort **après le 131, le 132 et le 126**, sans attendre le 124, dont le bloc s'ajoutera.
- **Vient de** : l'ancien plan, « Lot 32 » ; README 22.23
- **Dépend de** : 126, 131, 132, **133** : la page sort avec eux, dans la même version (Julien, 27 novembre 2026 ; `docs/travail/prochaine-version.md`). Elle se fait en dernier.
- **Migration** : non
- **Maquettes** : `Connexion`, `ConnexionCreer` (la page de connexion, revue avec celle-ci) ; `Landing` (téléphone), `LandingDesktop` (écran large)

## Objectif

Quelqu'un qui arrive sur `/` sans être connecté comprend en un écran ce qu'est Under the Tree, et peut créer un compte ou se connecter. Aujourd'hui il tombe sur la connexion.

## À lire d'abord

- `docs/refonte/PLAN.md`, « Lot 32 » et ses points à relire (section 6)
- `docs/spec/v3/vocabulaire.md`
- les deux maquettes

## À faire

- [x] **`/` sans session** devient la page de présentation ; avec une session, rien ne change. « Créer un compte » et « Se connecter » mènent aux écrans de connexion, qui gardent leurs adresses.
- [x] **L'accroche** : « Le Secret Santa et les listes de cadeaux, pour toutes les occasions. », puis « Chacun découvre en secret à qui il offre. Personne ne triche, et personne n'offre deux fois la même chose. ».
- [x] **L'encadré « Tu as reçu un lien personnel ? »** juste sous les boutons.
- [x] **Quatre blocs, « Ce qu'on y fait »**, chacun avec sa tuile (44 px à gauche du titre sur téléphone, 52 px au-dessus du texte sur un écran large) : le Secret Santa, les idées, « Devine qui », les listes de cadeaux. Les textes : ceux de la maquette, une fois relus par Julien.
- [x] **Ne montrer que ce qui existe** : un bloc, ou une ligne de « Et aussi », ne s'affiche que si son ticket est fait. « Tes données » attend le 131 ; « Sur ton téléphone, comme une application » le 124 ; « Prévenu quand il faut » les 121 et 124 ; « un code reçu par email » le 123 ; le bloc de l'IA, le 133 : **il s'affiche dès le départ**, puisque l'IA sort dans la même version (« Demande-le à ton IA préférée », « se branche », trois exemples dont « Dis que j'offre la draisienne. », pas de pastille « Bientôt »).
- [x] **Ne rien promettre de faux sur le secret** : la phrase sur l'organisateur dit le dernier recours (« S'il regarde un résultat en dernier recours, tous les membres le savent »), comme le demande le ticket 131.
- [x] **Sur un écran large** : l'en-tête avec « Se connecter » et « Créer un compte » à droite, le titre à gauche de deux captures, les blocs qui alternent texte et capture, « Et aussi » sur trois colonnes. Une seule page qui s'adapte.
- [x] **Les captures, sur un écran large seulement** : de vraies captures de la V3, faites par un script à partir des données de démonstration, à 390 px, dans les trois langues, légères et chargées à la demande. Jamais de données réelles. Écrans : l'enveloppe à ouvrir, une liste avec ses titres et ses étoiles, deux écrans du palmarès, une liste par son lien. Sur téléphone, pas de capture : l'icône seule.
- [x] **Un téléphone dessiné** autour de chaque capture, incliné vers son texte (`docs/refonte/sorbet/capture.py` fait foi).
- [x] **La fin de page** : « Prêt pour cette année ? », « Un compte suffit, pour tenir une liste comme pour organiser un Secret Santa. », les deux boutons, les trois langues, « Qui a fait ça, et pourquoi ? ».
- [x] **Pour les moteurs de recherche et le partage du lien** : un titre, une description et une image d'aperçu par langue, rendus côté serveur.
- [x] Trois langues, tests de parcours (sans session : la page ; connecté : l'accueil), README 11 et 22.23 à jour. _(22.23 est à jour ; la section 11 renvoie déjà à `docs/ARBORESCENCE.md`, mise à jour.)_

- [x] **La page de connexion va avec** (Julien, 27 novembre 2026 : « on fait tout ça parce qu'il faudra revoir la page de connexion ») : maintenant que la page de présentation présente l'application, la connexion ne le fait plus. Maquettes `Connexion`, `ConnexionCreer` (et la même chose sur `V3FeteRejoindre`) :
  - une flèche de retour en haut à gauche, vers la page de présentation ;
  - **plus de cadre blanc** (Julien, 27 novembre 2026, piste A) : les onglets, le champ et le bouton sont posés sur le fond ; le champ et le bouton font 56 px ;
  - le sapin et le nom restent ; la phrase « Le Secret Santa en famille, entre amis… », le bloc « Tu as reçu un lien personnel ? » et la phrase du bas « Si un organisateur t'a déjà ajouté… » partent (le bloc du lien personnel reste sur la page de présentation) ;
  - sous l'adresse, une seule ligne : « Pas de mot de passe : tu reçois un lien valable 15 minutes. » ; la phrase sur qui voit l'adresse part ;
  - **en bas de la page, discrets** : « Tes données, en clair », « Les règles d'usage », « Mentions légales », « Qui a fait ça », en petit et en gris, sans soulignement (comme le bas de la page de présentation) ;
  - le bouton dit « Recevoir mon lien » ;
  - dans l'application installée, rien ne change à l'écran du code.

## Hors périmètre

- La page « Qui a fait ça » (ticket 126) et « Tes données, en clair » (ticket 131).

## C'est fini quand

- [x] Sans session, `/` montre la page ; connecté, l'accueil.
- [x] Aucun bloc ne promet une chose qui n'est pas encore en ligne.
- [x] `/controle` passe.

## Compte rendu

**Fait le 27 novembre 2026.** Sans session, `/` est la page de présentation ; connecté, rien ne change. La connexion est sur `/login`, revue comme le ticket le dit.

**La page** (`app/components/home/Intro.vue`, une seule page pour les deux mises en page) :
- **Téléphone** : l'arbre et le nom, l'accroche, « Créer un compte » / « Se connecter », l'encadré « Tu as reçu un lien personnel ? », « Ce qu'on y fait » en quatre cartes (le Secret Santa, les idées, « Devine qui », les listes) puis « Tes données », « Et aussi » (cinq lignes), « Demande-le à ton IA préférée », « Prêt pour cette année ? », les trois langues en mots et les pages publiques en pied.
- **Écran large** (`lg`) : l'en-tête porte « Se connecter » et « Créer un compte », le titre est à gauche de deux téléphones inclinés (`Phone.vue`, dessiné d'après les valeurs de la maquette), les blocs alternent texte et téléphone, « Et aussi » tient sur trois colonnes.
- **L'IA dès le départ** : le bloc « Demande-le à ton IA préférée » n'a pas de pastille « Bientôt », décrit ce qui existe (ticket 133), ne nomme aucune marque, et dit que le tirage reste secret.
- **Le secret** : « S'il regarde un résultat en dernier recours, tous les membres le savent. » Aucun écran de la page ne dit « même l'organisateur ne voit pas ».
- **Ne montrer que ce qui existe** : « Tes données » (131), « un lien ou un code » (123), « Sur ton téléphone, comme une application » et « Au bon moment » (124 : codés, à essayer par Julien sur son iPhone après la publication) s'affichent ; les liens « Tes données, en clair », « Les règles d'usage », « Mentions légales » seulement avec l'adresse de contact de la configuration.
- **Pour les moteurs de recherche et le partage** : titre, description et image d'aperçu par langue (`landing.title`, `landing.description`, `public/landing/og-<langue>.png`), écrits par le serveur (`useSeoMeta`, vérifié dans le HTML servi).
- **Les captures** : `pnpm landing:captures` (`scripts/landing-captures.ts`) prend de vrais écrans de la V3 sur les données d'essai (`pnpm seed:v3`), à 390 px, en trois langues : l'accueil, la page d'un événement, une liste, une liste par son lien, deux écrans du palmarès. 18 images de 20 à 40 Ko, chargées à la demande (`loading="lazy"`) et jamais sur un téléphone (le parent est caché). Le script ne clique rien : aucun « Découvrir », aucun résultat de tirage ouvert.

**La page de connexion** (`HomeLogin`, `AuthEmailLogin`, `AuthScreen`) : une flèche de retour vers `/`, plus de cadre blanc, le champ et le bouton de 56 px, « Pas de mot de passe : tu reçois un lien valable 15 minutes. » sous l'adresse (la phrase sur qui voit l'adresse est retirée avec sa clé), le bouton « Recevoir mon lien », les quatre pages publiques en pied. La même forme vaut pour `/rejoindre/[code]` (V3FeteRejoindre). Dans l'application installée, l'écran du code ne change pas.

**Décidé seul** (détail dans `docs/refonte/ECARTS-MAQUETTES.md`) : les captures sont de vrais écrans, sans le rouge de la maquette pour le palmarès ni l'enveloppe à ouvrir (on ne clique jamais « Découvrir ») ; l'encadré du lien personnel n'est pas un lien ; les icônes de « Et aussi » sont des icônes Lucide ; la phrase d'acceptation des règles d'usage (132) reste à la création de compte.

**Questions** : aucune.

**Tests** : `tests/e2e/account.spec.ts` (la page sans session, ses liens, la langue, la flèche de retour ; les pages publiques en pied), `signup`, `login-code`, `invite` adaptés ; `shared/utils/publicLinks.test.ts` ; `tests/emoji-images.test.ts` (quatre images d'emoji de plus). `pnpm controle --vite` et 66 parcours touchés passés ; le contrôle complet est fait par le coordinateur.

**Fichiers à connaître** : `public/emoji/` reçoit quatre images pour les tuiles (✉️ 🏷️ 🕵️ 🔒) ; `pnpm emoji:copy` ne tourne plus sur ce dépôt (`#shared/i18n` mal résolu par Node dans `server/utils/lists.ts`, avant ce ticket) : je les ai copiées à la main depuis `emoji-datasource-apple`, et le script les connaît (`shared/utils/landingEmojis.ts`).

**Pour Julien** : les cases du 131 (le lien « Mentions légales » en pied de la page) et du 133 (le bloc « Bientôt » devenu « Demande-le à ton IA préférée ») qui renvoyaient à ce ticket sont faites ici. L'essai de la page sur un vrai téléphone et sur un écran large reste à faire à la main.

**Commits** : voir `git log` (page de présentation, puis connexion, puis docs).
