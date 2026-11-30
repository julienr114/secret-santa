# 196 — La page de présentation : des boutons qui disent ce qu'on vient faire, les limites, la barre du bas des captures

- **Dépend de** : 190 (fait)
- **Migration** : non
- **Maquettes** : `Landing`, `LandingDesktop`, `V3LandingDefile`

## Objectif

Julien, le 30 novembre 2026 :
- « Créer un compte » n'est pas ce qu'on vient faire sur la page de présentation : les boutons disent le but, le compte vient avec ;
- la page dit les limites du Secret Santa ;
- sur les captures des sections, la barre d'onglets du bas est coupée.

## À faire

### Les boutons

- [x] **En haut et en bas de page** (sous « Prêt pour Noël ? »), à la place de « Créer un compte » et « Se connecter » : **« Organiser un Secret Santa »** (le bouton plein) et **« Faire ma liste de cadeaux »** (le bouton à bordure). Sur ordinateur, côte à côte ; sur téléphone, l'un sous l'autre.
- [x] **La barre du haut ne change pas** : « Se connecter » (et « Créer un compte » sur ordinateur) y restent.
- [x] **Où ils mènent** : à la création du compte (`/login?mode=signup`), avec la suite dans `next`. Une fois le compte créé (ou si la personne est déjà connectée, ou si son adresse a déjà un compte et qu'elle se connecte), elle arrive directement :
  - « Organiser un Secret Santa » : sur la première étape de « Créer › Un Secret Santa » (« Pour quelle occasion ? ») ;
  - « Faire ma liste de cadeaux » : sur la création d'une liste.
  - « Comment tu t'appelles ? » (`/prenom`) passe avant, pour une adresse neuve, sans perdre la suite.
- [x] Trois langues, tournures neutres.

### Les limites

- [x] Dans la carte du Secret Santa, un quatrième point : « De 3 à 30 participants, et jusqu'à 3 Secret Santa organisés à la fois. » Les chiffres viennent des constantes du code (`MIN_PARTICIPANTS`, le plafond de membres d'un événement, la limite de Secret Santa par compte), pas écrits en dur dans le texte.

### La barre du bas des captures

- [x] **`HomePhone`** : la capture n'est plus coupée en bas. L'écran fait la hauteur de la barre d'état, plus celle de la capture à sa largeur (716 × largeur / 390), plus une petite zone pour le trait d'accueil (environ 6 % de la largeur), de la couleur du **bas** de la capture (à ranger avec la couleur du haut dans `public/landing/bars.json`). Aujourd'hui la taille « md » (240 × 440) coupe environ 28 px, et la barre d'onglets passe dessous.
- [x] Le trait d'accueil se pose dans cette zone, pas sur la barre d'onglets.

## C'est fini quand

- [x] La page ressemble à `Landing` et `LandingDesktop`.
- [x] Un parcours : « Organiser un Secret Santa » sans compte → création du compte → prénom → « Pour quelle occasion ? » ; « Faire ma liste de cadeaux » connecté → la création d'une liste.
- [x] `/controle` passe.

## Compte rendu

**Fait le 30 novembre 2026.**

**Les boutons** (`app/components/home/Intro.vue`) : en haut de page et sous « Prêt pour Noël ? », « Organiser un Secret Santa » (plein) et « Faire ma liste de cadeaux » (à bordure) remplacent « Créer un compte » et « Se connecter » du corps, côte à côte sur grand écran, l'un sous l'autre sur téléphone. La barre du haut ne change pas. Les clés `landing.create` et `landing.login` restent, elles servent à la barre.

**Où ils mènent.** Les deux vont à `/login?mode=signup&next=…` :
- « Organiser un Secret Santa » : `/e/nouvelle?pour=secret-santa`, la page « Pour quelle occasion ? » (c'est ce que « Créer › Un Secret Santa » ouvre quand on n'organise encore rien) ;
- « Faire ma liste de cadeaux » : `/listes/nouvelle`, la création d'un brouillon de liste.

`safeNext` (`server/utils/invite.ts`, que la connexion, le lien par email et `/prenom` lisent tous) accepte ces deux chemins **exactement**, avec ou sans préfixe de langue, et rien d'autre : ni `/e/nouvelle` sans son paramètre, ni `/listes/nouvelle?reprendre=…`, ni `/compte`. C'est la liste blanche minimale demandée pour Q-068 : l'application ne reprend toujours pas toute page après le prénom. Une adresse neuve passe par `/prenom` et la suite survit (parcours). Déjà connecté, ou adresse déjà connue : arrivée directe.

**Les limites** : quatrième point de la carte du Secret Santa, « De 3 à 30 participants, et jusqu'à 3 Secret Santa organisés à la fois. », avec `MIN_PARTICIPANTS` (`server/utils/draw.ts`), `MAX_PARTY_MEMBERS` (`server/utils/parties.ts`) et `SECRET_SANTA_LIMIT` (`server/utils/quota.ts`) passés en paramètres `{min}`, `{max}`, `{limit}`. Trois langues. Le parcours lit les constantes du code.

**La barre du bas des captures** : `shared/utils/statusBar.ts` gagne `phoneScreen(largeur, barre)` (testée) : la capture garde sa hauteur vraie (716 × largeur / 390), plus une zone d'environ 6 % de la largeur pour le trait d'accueil. `Phone.vue` prend `bottom` : la zone a la couleur du bas de la capture, le trait s'y pose. `public/landing/bars.json` est maintenant `{ "home-fr": { "top": "#fff6f1", "bottom": "#ffffff" }, … }`, lu dans les images **sans les reprendre** par `pnpm landing:bars` (`scripts/landing-bars.ts`) ; `pnpm landing:captures` écrit les deux couleurs aussi, par `scripts/landing-edges.ts`. Vu à l'écran : la capture est entière, la barre d'onglets visible, le trait d'accueil dessous (blanc sous l'accueil, vert sous le palmarès).

**Tests** : `server/utils/invite.test.ts` (les deux chemins, les refus), `shared/utils/statusBar.test.ts` (`phoneScreen`), `tests/landingPictures.test.ts` (haut et bas de chaque capture), `tests/e2e/landing-buttons.spec.ts` (8 parcours : les boutons et la barre inchangée ; « Organiser » sans compte ; « Faire ma liste » avec une adresse déjà connue ; une adresse neuve sans prénom garde sa suite ; déjà connecté ; seulement ces deux destinations ; les limites ; la zone du téléphone). `account.spec.ts` suit les nouveaux boutons.

**Décidé seul**
- « Organiser un Secret Santa » mène toujours à « Pour quelle occasion ? » (la page de création d'un événement), même pour un compte qui organise déjà d'autres événements : la feuille de choix d'un de ses événements n'est pas une page, on ne peut pas la nommer dans `next`.
- Avec une adresse déjà connue, le prénom tapé sur l'écran de création est ignoré (comme avant) : le champ reste obligatoire sur cet écran.

**Écarts avec les maquettes** : aucun connu pour les boutons, les limites et la barre. Une ligne dans `ECARTS-MAQUETTES.md` pour la destination de « Organiser un Secret Santa ».

**Questions** : aucune de plus. **Migration** : aucune.

**Contrôle** : `pnpm controle --e2e` passé le 30 novembre 2026 (1344 tests unitaires, 342 parcours en trois parties, 290 s), au premier passage.
