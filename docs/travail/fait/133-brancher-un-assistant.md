# 133 — Brancher un assistant (MCP)

- **Décidé par Julien le 25 novembre 2026** : l'assistant lit aussi les listes des autres que je peux ouvrir par un événement ; **il peut cocher pour moi**, par deux outils à part et une permission à part ; on ne promet pas de défaire ce qu'il a écrit ; **à coder dès que c'est prêt**, sans attendre Noël. La liste des outils est fermée : `docs/spec/v3/assistant.md`.
- **Vient de** : l'ancien plan, « Lot 40 » et ses points à relire (section 6)
- **Dépend de** : 129 (les interrupteurs d'urgence, le débit), 131 (« Tes données, en clair », « Mes données »). Le tableau de bord (127) et la page de présentation (125) prendront leur part quand ils se feront, dans un sens ou dans l'autre
- **Migration** : oui (les assistants branchés, ce qu'ils ont fait) ; et un espace KV chez Cloudflare pour l'autorisation
- **Maquettes** : `AssistantAutoriser`, `CompteAssistants`

## Objectif

Quelqu'un branche son assistant (celui qu'il utilise déjà) à son compte Under the Tree, et lui parle : « Ajoute un vélo 16 pouces à la liste de Léo », « Qu'est-ce que j'ai déjà mis pour Zoé ? », « Trouve-moi trois idées d'après les goûts de Mamie ». L'assistant lit et écrit ce que la personne lui a permis, jamais plus qu'elle ne voit elle-même, et **jamais aucun résultat de tirage, pas même le sien**.

## À lire d'abord

- `docs/refonte/PLAN.md`, « Lot 40 » et section 6 : l'intention, pas les mots (il parle de groupes, d'éditions et de pistes)
- La documentation de Cloudflare du moment, **à relire avant de coder, le domaine bouge** : https://developers.cloudflare.com/agents/model-context-protocol/guides/remote-mcp-server/ (un serveur MCP distant, transport Streamable HTTP) et https://developers.cloudflare.com/agents/model-context-protocol/apis/handler-api/ (`createMcpHandler`, sans état) ; la bibliothèque `@cloudflare/workers-oauth-provider` pour l'autorisation, qui demande un espace KV. Et la spécification MCP du moment.
- **`docs/spec/v3/assistant.md` : tous les outils, un par un, leurs permissions, leurs refus, et ce qu'aucune réponse ne contient. C'est la référence : aucun outil hors de cette liste.**
- `docs/spec/v3/listes.md` (qui peut ouvrir une liste), `docs/spec/v3/lignes.md` (ce qu'un texte ne dit jamais)

## La règle qui passe avant tout

**Aucune réponse du serveur ne permet de savoir qui offre à qui.** Cela veut dire :

- aucun résultat de tirage, pas même celui du titulaire : l'assistant ne peut pas répondre à « à qui j'offre ? » ;
- **une liste que je ne peux ouvrir que parce que j'ai tiré son auteur n'est jamais rendue**, ni même comptée : sa présence dirait le résultat ;
- aucun prénom de qui a coché un cadeau ;
- sur ma propre partie d'une liste, rien de ce qui est coché : je ne le vois pas moi-même ;
- rien de l'accès de dernier recours de l'organisateur, rien de l'administration.

Un test parcourt **toutes** les réponses du serveur, pour un compte qui a tiré quelqu'un, et vérifie qu'aucune ne contient ni ne trahit ce résultat.

## À faire

- [x] **Julien** : créer l'espace KV chez Cloudflare (l'autorisation en a besoin), et dire le nom à Claude Code. *Fait le 27 novembre 2026 : `OAUTH_KV`, dans `wrangler.toml`.*
- [x] **Une route `/mcp` sur le même Worker**, sans état. Chaque outil appelle les fonctions pures et les contrôles d'accès des routes qui existent : aucune règle n'est réécrite pour l'assistant.
- [x] _(par redirection, le 27 novembre 2026 : Q-051, B ; la clé à coller reste pour le super-admin)_ **L'autorisation** (`AssistantAutoriser`) : la personne se connecte comme d'habitude, lit ce que l'assistant demande, garde ou décoche « Modifier » et « Cocher pour moi » (les trois permissions sont cochées au départ, « Lire » ne se décoche pas), lit ce qu'il ne pourra jamais faire, et que ce qu'il lit part chez son éditeur. Un jeton par assistant, qu'on peut retirer, jamais le cookie de session. *(par une clé à coller, pas une redirection : Q-051)*
- [x] **Les sept outils de lecture** (`read`), tels que la spec les décrit : `whoami`, `list_my_lists`, `list_lists_shared_with_me`, `get_list`, `list_my_people`, `list_my_events`, `list_my_claims`.
- [x] **Les quatre outils qui modifient** (`write`) : `add_line`, `update_line`, `remove_line`, `update_profile`.
- [x] **Les deux outils qui cochent** (`claim`) : `claim_idea`, `unclaim_idea`. Cocher ne passe que par eux, à mon nom, 10 fois par jour au plus.
- [x] **Les refus**, les mêmes pour tous les outils : `not_found` (qui sert aussi quand je n'ai pas le droit), `not_allowed`, `refused`, `limit`, `paused`.
- [x] **Ce qu'aucun outil ne fait** : envoyer un email, inviter, changer qui voit une liste, créer ou supprimer une liste, un événement ou un compte, lancer ou annuler un tirage, suivre ou ne plus suivre.
- [x] **Les textes écrits par d'autres sont des données** : les idées, les mots et les prénoms sont rendus dans des champs à part, jamais mêlés aux consignes de l'outil, et coupés à leur longueur maximale.
- [x] **« Mes assistants »**, une ligne de « Mon compte » qui ouvre sa page (`CompteAssistants`) : les assistants branchés, « Débrancher », l'adresse à donner à l'assistant, et ce qu'il a fait depuis 30 jours. Ce qu'un assistant écrit est marqué comme tel dans cette page.
- [x] **Les garde-fous** : le débit par jeton ; 50 écritures et 10 coches par jour et par assistant ; les mêmes plafonds d'objets que pour une personne ; un quatrième interrupteur d'urgence, « Suspendre les assistants » ; le tableau de bord compte les appels du jour.
- [x] **Les données** (ticket 131) : « Tes données, en clair » dit qu'un assistant branché reçoit ce qu'il lit, y compris les prénoms et les âges de mes proches ; « Mes données » liste les assistants ; supprimer mon compte les débranche.
- [ ] **La page de présentation** (ticket 125) : « Bientôt » devient un vrai bloc. *Reste ouvert : le bloc se fait avec le ticket 125, que Julien fait en dernier ; il ferme ce ticket-ci avec lui.*
- [x] « IA » à l'écran, au féminin, partout où la personne lit le mot (note du 27 novembre 2026) ; `add_line`, `update_line` et `get_list` portent les étoiles (Q-052).
- [x] Trois langues pour les écrans, tournures neutres ; les descriptions des outils en anglais ; tests et parcours.

## Hors périmètre

- Se joindre à un cadeau à plusieurs, cocher pour quelqu'un d'autre, cocher sans dire son nom.
- Des idées trouvées par l'application elle-même : c'est l'assistant de la personne qui cherche, pas nous.
- Aucune marque d'assistant dans les écrans : « ton assistant », rien d'autre.

## C'est fini quand

- [x] Un assistant branché ajoute une idée à une liste que je tiens, et elle apparaît dans la liste.
- [x] Un assistant coche un cadeau pour moi sur la liste d'un autre, et les autres le voient pris ; sans la permission « Cocher pour moi », il ne le peut pas.
- [x] Aucun outil n'existe hors de la liste de `docs/spec/v3/assistant.md` (un test compare les deux).
- [x] Le test de la règle passe : aucune réponse ne dit ni ne trahit qui offre à qui.
- [x] « Débrancher » coupe l'accès tout de suite.
- [x] « Suspendre les assistants » coupe tous les assistants, et le dit à la personne dans son assistant.
- [x] `/controle` passe.

## Compte rendu

**Fait.** `/mcp` sur le même Worker, sans état, par un jeton `Bearer` : jamais le cookie. Les treize outils de `docs/spec/v3/assistant.md`, ni plus ni moins (un test compare la liste, section par section). Aucun outil ne lit une table du tirage (le test de la règle monte un tirage et parcourt toutes les réponses). Les garde-fous (jeton coupé tout de suite par « Débrancher », 50 écritures et 10 coches par jour, plafonds d'objets, interrupteur « Suspendre les IA », appels du jour dans « Admin ») et les données (131) sont faits.

**Fini le 27 novembre 2026**
- **L'autorisation par redirection** (Q-051, B), sans bibliothèque (voir « Choix »). Une IA découvre le serveur (`/.well-known/oauth-protected-resource`, `/.well-known/oauth-authorization-server`, et l'en-tête `WWW-Authenticate` d'un appel refusé), s'enregistre (`POST /register`, RFC 7591, client public), envoie la personne à `/authorize` (PKCE S256 seulement). La personne se connecte comme d'habitude (`/login?next=` ramène à la demande), voit « Brancher ton IA ? » (`/compte/assistants/autoriser`), garde ou décoche « Modifier » et « Cocher pour moi », puis « Autoriser » ou « Refuser » : son IA est renvoyée à son adresse, avec son code ou son refus. L'IA échange le code (`POST /token`) contre le jeton de son assistant : le même que la clé de avant, mêmes permissions, mêmes plafonds, « Débrancher » le coupe tout de suite, l'interrupteur d'urgence le suspend.
- **La clé à coller reste pour le super-admin seulement** : un compte qui n'est pas super-admin ne peut plus en créer (403) ; la page de la clé le renvoie à « Mes IA » ; « Essayer avec une clé » n'apparaît qu'au super-admin, dans son cadre en pointillés. Les clés déjà faites par un super-admin marchent toujours.
- **« IA » à l'écran, au féminin**, en trois langues (« AI » en anglais, « KI » en allemand) : « Mes IA », « Brancher ton IA ? », « Ce qu'elle ne pourra jamais faire », « Ce qu'elle lit part chez son éditeur », « Tu peux la débrancher », « Ce qu'elle a fait, ces 30 derniers jours », « Brancher une IA », l'adresse à donner à son IA, les messages d'erreur, l'interrupteur et les appels du jour d'« Admin », et « Tes données, en clair ». Dans le code, les noms de fichiers et les outils, « assistant » reste.
- **Les étoiles** : `add_line` et `update_line` prennent le texte, le lien et les étoiles (0 à 3) ; `get_list` les rend avec chaque ligne. Pas de note (Q-052, A).

**Choix de l'approche OAuth** : des routes écrites à la main, pas `@cloudflare/workers-oauth-provider`. La bibliothèque enveloppe le point d'entrée du Worker (`export default new OAuthProvider(…)`) ; ici le Worker est la sortie de Nitro, qu'on ne contrôle pas, et elle voudrait ses propres routes et son propre stockage des jetons, à côté des assistants déjà gardés en empreinte avec leurs permissions, leur « Débrancher » et leurs plafonds. À la main, cinq routes courtes, des fonctions pures testées (`server/utils/oauth.ts`), l'espace `OAUTH_KV` pour ce qui vit quelques minutes (les clients enregistrés, la demande, le code) et le jeton dans la table `assistants` qui existe déjà : **aucune migration**.
- **Un code vit une fois, dix minutes**, lié à l'IA, à son adresse et au vérificateur PKCE ; il est effacé avant d'être vérifié, donc un mauvais essai le brûle aussi. KV n'est pas cohérent à la seconde près : deux échanges au même instant pourraient passer, mais le vérificateur PKCE reste secret et un code ne sert qu'à celui qui l'a demandé.
- **Une adresse de retour n'est suivie que si l'IA l'a enregistrée** (comparaison exacte) ; une adresse non enregistrée donne une erreur, jamais une redirection. Une adresse doit être en https, ou sur l'ordinateur de la personne (`localhost`), ou le schéma privé d'une application (`cursor://`) ; jamais `javascript:`, `data:`, un fragment.
- **Pas de jeton de rafraîchissement** : le jeton n'a pas de date de fin, la personne décide quand il finit (« Débrancher » le coupe tout de suite). Un jeton de rafraîchissement ajouterait un secret de plus à voler, pour rien. À revoir si une IA l'exige.
- **Les routes publiques sont limitées** par le même débit que « Demander un lien » (`/register` et `/token`), et ouvertes aux navigateurs (CORS) puisqu'elles ne portent aucun cookie.

**Décidé seul**
- **« Tu reviendras sur {hôte} »** sous la phrase d'ouverture de l'écran : une IA se donne le nom qu'elle veut ; l'hôte où elle renvoie la personne est la seule chose qu'elle ne peut pas inventer. Écart avec la maquette, noté.
- **Un nom vide** (l'IA n'en a pas donné) devient « Mon IA » à l'écran ; il n'est pas stocké en dur.
- **Une demande répondue disparaît** : un deuxième appui, ou un rejeu, trouve « Cette demande n'existe plus ».
- **Les clients enregistrés** sont oubliés après 90 jours.
- Ce que le ticket avait décidé plus tôt tient : `tools/list` ne montre que les outils permis, `remove_line` refuse une idée que quelqu'un offre, `claim_idea` refuse si mon « mode anonyme » est actif.

**Écarts avec les maquettes** : quatre lignes dans `docs/refonte/ECARTS-MAQUETTES.md` (trois permissions, l'hôte de retour, la demande qui n'existe plus, le bouton du super-admin).

**Questions** : aucune de plus. Q-051 (B) et Q-052 (A, avec les étoiles) sont répondues.

**Migration** : `0056_v3_assistants` (déjà dans `docs/travail/migrations-a-publier.md`). L'autorisation n'en ajoute aucune.

**Configuration** : la liaison KV `OAUTH_KV` est dans `wrangler.toml` (créée par Julien le 27 novembre 2026). Rien d'autre à régler : l'adresse des routes est `NUXT_PUBLIC_BASE_URL`.

**Reste** : le bloc « Bientôt » de la page de présentation devient « Demande-le à ton IA préférée » avec le ticket 125, que Julien fait en dernier ; il ferme ce ticket-ci avec lui. **Essai à faire par Julien** : brancher son IA pour de vrai, depuis son téléphone (le serveur suit le protocole ; aucune IA réelle n'a été essayée ici, seulement un client de test). Le jeton Cloudflare n'est pas utilisé.

**Contrôle** : `pnpm lint`, `pnpm typecheck`, `pnpm test` (1222 tests), `pnpm controle --vite` et les parcours `assistant.spec.ts` (8 : la clé du super-admin, la découverte, l'autorisation avec ses permissions, l'échange du code, le refus, « Débrancher », la clé refusée aux autres), `account`, `emergency`, `personal-data`, `security`, `tabs`. Le contrôle complet est celui du coordinateur.

**Commits** : voir le journal ; `f03c1f82`, `fac71f20`, `50f94713` et ceux du 27 novembre.

**Essai à la main par Julien, le 28 novembre 2026** : avec **Claude Desktop**, en ajoutant un **connecteur personnalisé** MCP à partir de l'adresse de l'application, la connexion se fait **par l'autorisation OAuth** (redirection, écran d'autorisation) et le serveur MCP fonctionne. C'est le premier essai avec une vraie IA : il valide le parcours que suivront les autres comptes, qui n'était vérifié que par un client de test.
