# 190 — La page de présentation : les vrais écrans, des bulles qui se voient, des textes plus légers

- **Dépend de** : 185 (fait), 189 (la langue dans l'adresse : les captures par langue)
- **Migration** : non
- **Maquettes** : `Landing`, `LandingDesktop`

## Objectif

Julien, le 30 novembre 2026 :
- les téléphones de la page ne vont pas : la barre d'état n'a pas la couleur de l'écran (le palmarès vert sous une barre corail, près de l'appareil photo), et les captures sont floues ;
- les bulles de l'IA ne se voient pas sur le fond ;
- les textes « font IA » : trop de « tu », des phrases en balancier. On veut un ton plus léger, plus cool.

Les maquettes utilisent maintenant **les mêmes captures que la page en ligne** (`public/landing/*-fr.jpg`).

## À faire

### Les téléphones

- [x] **La barre d'état prend la couleur du haut de la capture**, lue dans l'image par `scripts/landing-captures.ts` et rangée avec elle (un petit JSON `public/landing/bars.json`, ou un champ par capture) ; `HomePhone` reçoit cette couleur, et le texte de la barre passe en blanc sur une couleur foncée. Fini `bg-page` / `bg-coral-700` fixes : le palmarès est vert (`#085a43`).
- [x] **Des captures nettes** : `landing-captures.ts` prend les écrans en `deviceScaleFactor: 2` (780 × 1432), toujours affichés à 390 px de large ; JPEG de qualité 82 environ.
- [x] Les captures restent celles des données de démonstration, sans rien cliquer (pas de « Découvrir »).

### Les bulles de l'IA

- [x] Des messages envoyés : alignés à droite, fond violet foncé (`#5f37a6`), texte blanc en gras, coin en bas à droite moins arrondi (`18px 18px 6px 18px`), 250 px de large au plus sur téléphone.

### Les textes (français ; l'anglais et l'allemand dans le même ton)

| Avant | Après |
|---|---|
| Tu as reçu un lien personnel ? | Un lien reçu par email ? |
| Ouvre-le directement : il fonctionne sans compte. | Il s’ouvre tel quel, sans compte. |
| Chacun ouvre son enveloppe sur son téléphone. L’organisateur ne voit pas qui offre à qui. S’il regarde un résultat en dernier recours, tous les membres le savent. | Chacun découvre son nom sur son téléphone. Même l’organisateur ne sait pas qui offre à qui. |
| Pas soi-même, pas son conjoint, pas la même personne que les années passées. | Pas soi-même, pas son conjoint, pas la même personne que l’an dernier. |
| Chacun reçoit son lien par email. Sans adresse, tu le partages par WhatsApp ou SMS. | Le lien part par email, ou par WhatsApp pour ceux qui n’en ont pas. |
| Un journal que tous les membres peuvent lire : la triche se voit. | Tout est noté dans un journal ouvert à tous. La triche ne passe pas. |
| Chacun écrit sa liste et ses goûts, pour tous les membres ou seulement pour celui qui l’a tiré. | Chacun note ses envies, ses goûts et ses tailles. Pour tout le monde, ou juste pour celui qui l’a tiré. |
| Avant le jour J, chacun parie sur qui offre à qui. Le jour venu, le palmarès arrive en images : le détective, le mieux caché, le suspect idéal. | Le petit truc en plus. Avant le jour J, tout le monde mène l’enquête pour démasquer qui lui offre. Le jour venu, place au palmarès… et à quelques surprises. |
| Des listes de cadeaux, pour Noël ou pour autre chose | Une liste pour chaque fête |
| Pour Noël, un anniversaire, une naissance, un mariage ou une crémaillère. Tu écris les idées de chacun, et tes proches cochent ce qu’ils offrent. | Noël, anniversaire, naissance, mariage, crémaillère. Les idées sont notées, les proches cochent ce qu’ils offrent. |
| Personne n’offre deux fois la même chose. | Fini les deux cadeaux identiques. |
| Un cadeau trop gros ? On s’y met à plusieurs. | Un gros cadeau ? On se met à plusieurs. |
| Une liste se tient à deux, et tout se met à jour en direct. | À deux sur la même liste, en direct. |
| Tes proches la voient sans lien à envoyer : tu les invites une fois, pas à chaque liste. | Invités une fois, les proches retrouvent toutes les listes. |
| Ton IA | L’IA |
| Tu lui dis, elle s’en occupe | Une phrase, et c’est fait |
| Branche l’IA que tu utilises déjà. Tu lui parles, elle tient les listes et prépare le Secret Santa. | Une IA branchée sur Under the Tree remplit les listes et prépare le Secret Santa. Avec Claude, ChatGPT, Le Chat, ou toute autre IA compatible MCP. |
| Tu retrouves tout dans l’application. | Tout se retrouve ensuite dans l’application. |
| Tes données | Les données |
| En clair, et le moins possible | Rien à vendre |
| Under the Tree est fait par une seule personne, pour ses proches. Il ne vit pas de tes données. | Une application faite par une seule personne, pour ses proches. Pas un modèle économique. |
| Aucune publicité, aucun traceur, aucune revente : l’application ne suit personne. | Zéro pub, zéro pistage, zéro revente. |
| À chaque écran, tu sais qui verra ce que tu écris. | Chaque écran dit qui verra ce qu’on écrit. |
| Tu refuses les emails d’un geste. Tu télécharges ou tu supprimes tes données quand tu veux. | Les emails se coupent d’un geste, les données se téléchargent ou s’effacent à tout moment. |
| Sur ton téléphone, comme une application | Comme une vraie app |
| Elle s’installe sur l’écran d’accueil, sur iPhone comme sur Android. | Elle s’installe sur l’écran d’accueil, iPhone ou Android. |
| Au bon moment | Pas de spam |
| Une notification sur le moment, un résumé par email le matin. Pas un email à chaque geste. | Une notif quand il le faut, un résumé le matin, et c’est tout. |
| Un lien ou un code reçu par email suffit. | Un lien ou un code par email, et c’est parti. |
| D’une année sur l’autre | D’une année à l’autre |
| L’événement, les exclusions et les Secret Santa passés sont gardés. | Les événements, les exclusions et les anciens tirages restent. |
| Français, anglais, allemand : chacun choisit la sienne. | Français, anglais, allemand. |
| Prêt pour cette année ? | Prêt pour Noël ? |
| Un compte suffit, pour tenir une liste comme pour organiser un Secret Santa. | Un seul compte pour les listes et les Secret Santa. |

- [x] La description de la page (balise `description` et carte de partage) : « La surprise, sans les doublons. Le Secret Santa et les listes de cadeaux de toute la famille. Gratuit, sans pub, sans pistage. »
- [x] L'anglais et l'allemand : même ton, phrases courtes, peu de « you » / « du » ; pas une traduction mot à mot.
- [x] Les liens vers d'autres pages gardent leur nom (« Tes données, en clair », « Brancher ton IA »). « Un tirage vraiment secret » et « Des idées pour ne pas tomber à côté » gardent leur titre.
- [x] **Les IA sont nommées** (Julien, 30 novembre 2026, à la place de « jamais le nom d'une marque ») : Claude, ChatGPT, Le Chat, « ou toute autre IA compatible MCP ». Seulement pour dire avec quoi ça marche, jamais comme logo ni comme partenaire.
- [x] **« Devine qui »** ne dévoile plus les distinctions du palmarès : elles restent une surprise.
- [x] **« Rien à vendre »** : à côté de « Tes données, en clair › », un lien « Qui a fait ça › » vers la page « Qui a fait ça », sur la même ligne.
- [x] **« Et aussi »**, sur grand écran : cinq cartes, trois en haut, et les deux du bas centrées (plus de trou à droite).

## C'est fini quand

- [x] La page ressemble à `Landing` et `LandingDesktop`, avec des captures nettes et une barre d'état de la couleur de l'écran.
- [x] `/controle` passe.

## Compte rendu

**Fait le 30 novembre 2026.**

**Les téléphones.** `HomePhone` (`app/components/home/Phone.vue`) prend une prop `bar` (la couleur, `#rrggbb`) à la place de `dark` : la barre d'état et l'écran prennent cette couleur, et le texte de la barre, la barre du bas et le trait de l'accueil passent en blanc ou en foncé selon le contraste (`shared/utils/statusBar.ts` : `medianColor`, `barInk`, testé). `scripts/landing-captures.ts` lit la couleur dans l'image même (la médiane de pixels sur les premières lignes, décodée dans Chrome) et l'écrit dans `public/landing/bars.json` (une entrée par capture) ; `Intro.vue` la lit par `barOf(nom)`. Résultat : le palmarès a une barre verte `#085a43`, les autres la crème `#fff6f1`.

**Des captures nettes.** Toutes refaites en `deviceScaleFactor: 2` (780 × 1432, affichées à 390 px), JPEG de qualité 82, de 17 à 99 Ko, dans les trois langues, sur les données de démonstration, sans rien cliquer. Le script prend la langue dans l'adresse (`/en/…`, `/de/…`, ticket 189) et non plus par un cookie. Vérifié à l'œil : le palmarès dit « Guess the Giver » en anglais et « Rate den Wichtel » en allemand. Le script marche de nouveau : le `seed:v3` de ce dépôt était resté d'avant la V3 (`POST /api/admin/<slug>/persons` n'existe plus : il échoue au premier événement), donc j'ai pris les données de démonstration de la base locale, copiées dans un serveur d'essai sans clé d'email (la connexion par `devLink` marche). **`pnpm seed:v3` est à réparer** (autre ticket). La carte de partage n'est plus faite par ce script mais par `pnpm og:images`.

**Les bulles de l'IA**, la grille « Et aussi » (trois cartes puis deux centrées), le lien « Qui a fait ça › » à côté de « Tes données, en clair › », les IA nommées (Claude, ChatGPT, Le Chat, « toute autre IA compatible MCP »).

**Les textes**, en français puis en anglais et en allemand dans le même ton (phrases courtes, peu de « you » / « du », pas du mot à mot) : `shared/i18n/locales/{fr,en,de}/landing.ts`, description « La surprise, sans les doublons. Le Secret Santa et les listes de cadeaux de toute la famille. Gratuit, sans pub, sans pistage. » (et ses équivalents).

**« Devine qui » ne dévoile plus ses distinctions** : le texte ne cite plus le détective, le mieux caché ni le suspect idéal ; la page n'utilise plus que la première image du palmarès (« Qui offrait à qui ? »). La seconde (`palmares2`) montrait « Sur le fil » puis « Démasqués » : les images suivantes disent qui a gagné quoi. Elle n'est plus prise ni servie.

**Décidé seul**
- Quand le tableau du ticket et la maquette diffèrent (« La petite touche de fun en plus » contre « Le petit truc en plus »), la maquette, republiée après, l'emporte.
- Le second téléphone du bloc « Devine qui » reprend la capture du haut, faute d'une image neutre de plus.
- « Même l'organisateur ne sait pas qui offre à qui » est écrit comme le ticket et la maquette le disent, alors que le ticket 131 demandait la précision de l'accès de dernier recours : **Q-065**.

**Tests** : `shared/utils/statusBar.test.ts` (8), `tests/landingPictures.test.ts` (une entrée par capture, des couleurs valides, l'encre de chaque barre), `tests/e2e/account.spec.ts` (nouveaux textes, anciens absents, distinctions du palmarès absentes, IA nommées, bulles, lien « Qui a fait ça »). **Vu à l'écran sur ordinateur** : la page à 1280 px, le haut, « Et aussi », l'IA.

**Question** : Q-065. **Migration** : aucune.

**Laissé de côté** : `pnpm seed:v3` (voir plus haut).

**Contrôle** : `pnpm controle --e2e` passé le 30 novembre 2026 (1316 tests unitaires, 324 parcours en trois parties), au troisième passage. Le premier avait un échec dans `invite.spec.ts` (« with an address already known ») : l'accueil était lu avant que la session soit prête ; le test relit maintenant jusqu'à ce qu'elle le soit. Le deuxième avait un échec dans `first-name.spec.ts` (« every other page sends a proved address back to its first name ») : on arrivait sur l'accueil au lieu de la page demandée au départ. Il passe seul, fichier entier, deux fois de suite, et au troisième passage complet ; **la cause n'a pas été trouvée dans le code**. Parcours à surveiller : s'il échoue encore, c'est un défaut à chercher dans `app/pages/prenom.vue` ou dans la mise à jour de la session après la création du compte.

**Décision du coordinateur** : la phrase de « Un tirage vraiment secret » garde la précision de l'accès de dernier recours (Q-065), par la règle de Julien du ticket 131.
