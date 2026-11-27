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

- [ ] **Julien** : créer l'espace KV chez Cloudflare (l'autorisation en a besoin), et dire le nom à Claude Code. *Reste ouvert : Q-051 (en attendant, une clé à coller, sans KV).*
- [x] **Une route `/mcp` sur le même Worker**, sans état. Chaque outil appelle les fonctions pures et les contrôles d'accès des routes qui existent : aucune règle n'est réécrite pour l'assistant.
- [x] **L'autorisation** (`AssistantAutoriser`) : la personne se connecte comme d'habitude, lit ce que l'assistant demande, garde ou décoche « Modifier » et « Cocher pour moi » (les trois permissions sont cochées au départ, « Lire » ne se décoche pas), lit ce qu'il ne pourra jamais faire, et que ce qu'il lit part chez son éditeur. Un jeton par assistant, qu'on peut retirer, jamais le cookie de session. *(par une clé à coller, pas une redirection : Q-051)*
- [x] **Les sept outils de lecture** (`read`), tels que la spec les décrit : `whoami`, `list_my_lists`, `list_lists_shared_with_me`, `get_list`, `list_my_people`, `list_my_events`, `list_my_claims`.
- [x] **Les quatre outils qui modifient** (`write`) : `add_line`, `update_line`, `remove_line`, `update_profile`.
- [x] **Les deux outils qui cochent** (`claim`) : `claim_idea`, `unclaim_idea`. Cocher ne passe que par eux, à mon nom, 10 fois par jour au plus.
- [x] **Les refus**, les mêmes pour tous les outils : `not_found` (qui sert aussi quand je n'ai pas le droit), `not_allowed`, `refused`, `limit`, `paused`.
- [x] **Ce qu'aucun outil ne fait** : envoyer un email, inviter, changer qui voit une liste, créer ou supprimer une liste, un événement ou un compte, lancer ou annuler un tirage, suivre ou ne plus suivre.
- [x] **Les textes écrits par d'autres sont des données** : les idées, les mots et les prénoms sont rendus dans des champs à part, jamais mêlés aux consignes de l'outil, et coupés à leur longueur maximale.
- [x] **« Mes assistants »**, une ligne de « Mon compte » qui ouvre sa page (`CompteAssistants`) : les assistants branchés, « Débrancher », l'adresse à donner à l'assistant, et ce qu'il a fait depuis 30 jours. Ce qu'un assistant écrit est marqué comme tel dans cette page.
- [x] **Les garde-fous** : le débit par jeton ; 50 écritures et 10 coches par jour et par assistant ; les mêmes plafonds d'objets que pour une personne ; un quatrième interrupteur d'urgence, « Suspendre les assistants » ; le tableau de bord compte les appels du jour.
- [x] **Les données** (ticket 131) : « Tes données, en clair » dit qu'un assistant branché reçoit ce qu'il lit, y compris les prénoms et les âges de mes proches ; « Mes données » liste les assistants ; supprimer mon compte les débranche.
- [ ] **La page de présentation** (ticket 125) : « Bientôt » devient un vrai bloc. *Reste ouvert : le bloc se fait avec le ticket 125.*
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

**Fait.** `/mcp` sur le même Worker, sans état (Streamable HTTP, `initialize`, `ping`, `tools/list`, `tools/call`), par une clé `Bearer` : jamais le cookie. Les treize outils de `docs/spec/v3/assistant.md`, ni plus ni moins : `server/utils/assistant.ts` les range par permission et un test les compare, section par section, avec la spec. Chaque outil passe par les contrôles d'accès et les fonctions d'écriture de l'application (`visitorDocument`, `memberWhereShared`, `createIdeaFor`, `changeIdeaFor`, `dropIdeaFor`, `tickIdea`, `leaveClaim`) : seules `createIdeaFor`, `changeIdeaFor` et `dropIdeaFor` ont été extraites de `server/http/ideas.ts`, pour que les routes et l'assistant écrivent par le même chemin. Les nouveautés partent comme si la personne l'avait fait (`tellNewIdeas`, `tellTicked`).

**La règle qui passe avant tout.** Aucun outil ne lit une table du tirage. Une liste que la personne n'ouvre que pour avoir tiré son auteur n'est ni rendue, ni listée, ni comptée ; `get_list` répond `not_found`, comme pour une liste qui n'existe pas ; ce qu'elle y a coché sort de `list_my_claims` ; `claim_idea` et `unclaim_idea` répondent de même. Le test `tests/assistant.test.ts` monte un tirage (une paire chiffrée, une liste ouverte « à celui qui m'a tiré », une coche dessus) et parcourt les réponses de tous les outils : aucune ne contient la liste, ses idées, la paire ni un mot du tirage. Sur ma propre partie d'une liste, aucun état ; jamais un prénom de qui a coché, ni une adresse.

**Les écrans.** « Mes assistants » (`/compte/assistants`, `CompteAssistants`) : les assistants branchés avec leurs permissions et « Débrancher », ce qu'ils ont fait depuis 30 jours en phrases (lectures et refus compris), l'adresse à copier. « Brancher un assistant ? » (`/compte/assistants/brancher`, `AssistantAutoriser`) : les trois permissions, ce qu'il ne pourra jamais faire, « Autoriser » ou « Refuser », puis la clé, montrée une fois. Une ligne « Mes assistants » dans « Mon compte ». Un quatrième interrupteur « Suspendre les assistants » dans « Admin », et les appels du jour dans « À surveiller » (compteur `assistant_calls`).

**Les garde-fous.** Un jeton par assistant, en empreinte ; « Débrancher » le coupe tout de suite (testé, y compris en parcours) ; le débit par assistant (le binding `RATE_WRITE`) ; 50 écritures et 10 coches par jour (comptées sur ce qui est passé) ; les plafonds d'objets sont ceux d'une personne (`requireRoom`) ; `paused` pour tout, lectures comprises ; `not_allowed` sans la permission, sans rien faire ; au plus 10 assistants branchés par compte. Les textes écrits par d'autres sont des champs de données, coupés à leur longueur maximale ; les descriptions des outils sont en anglais et fixes.

**Les données (131).** « Télécharger mes données » contient les assistants (nom, permissions, dates, jamais un jeton) et ce qu'ils ont fait ; supprimer le compte les débranche et efface leur journal ; « Tes données, en clair » dit qu'un assistant branché reçoit ce qu'il lit, jamais un résultat de tirage. Le journal des appels se vide au bout de 30 jours à chaque lecture de la page (`callsKeptSince`) ; une purge planifiée n'est pas ajoutée.

**Décidé seul.**
- **Une clé à coller, pas une redirection OAuth** : il faut un espace KV chez Cloudflare que personne n'a créé. Les outils, les permissions et les plafonds ne changent pas quand l'OAuth viendra : Q-051.
- **`tools/list` ne montre que les outils permis** ; un appel sans permission répond quand même `not_allowed`.
- **`remove_line` refuse une idée que quelqu'un offre** (`refused`, sans prénom) : l'application demande d'abord confirmation, l'assistant ne peut pas la donner.
- **`claim_idea` refuse si mon « mode anonyme » est actif sur la liste** : l'application cocherait en anonyme, et la spec dit « pas de coche anonyme ».
- **`add_line` et `update_line` sans note** : une idée n'en a pas, la spec en parle : Q-052.
- **`list_my_lists` et `list_lists_shared_with_me`** donnent l'identifiant de la liste et, pour les personnes, celui de leur place sur la liste (celui que prennent `get_list` et `add_line`).
- **Une liste ouverte par l'événement** s'entend de « partagée avec tous les membres » (`memberWhereShared`) : une liste ouverte à tout le monde par son lien, hors événement, n'est pas rendue.

**Écarts avec les maquettes** : quatre lignes dans `docs/refonte/ECARTS-MAQUETTES.md` (trois permissions, le champ « Son nom », la clé à la place de la redirection, la phrase du bas).

**Questions posées** : Q-051 (le KV, la clé à coller), Q-052 (la note d'une idée).

**Migration** : `0056_v3_assistants` (ajoutée à `docs/travail/migrations-a-publier.md`), à publier avant le code.

**Reste ouvert** : l'espace KV et l'OAuth (Julien, Q-051) ; le bloc « Bientôt » de la page de présentation devient vrai avec le ticket 125 ; le jeton Cloudflare n'est pas utilisé.

**Contrôle** : `pnpm controle --e2e` est passé en entier (lint, types, 1188 tests unitaires, 266 parcours en trois parties). Un premier passage avait échoué sur un seul parcours de la partie 2, `lists-link` « something else, and what the holder sees » (la liste du titulaire disait 4 cadeaux prévus au lieu de 3), sans rapport avec ce ticket ; le même fichier passe seul et le second passage complet est passé. Soupçon, non prouvé : une course sous charge entre la création de la ligne « J'offre autre chose » et sa suppression immédiate. À surveiller.

**Commits** : `f03c1f82` (les outils, les permissions, la règle du tirage, la base) ; `fac71f20` (le point d'entrée, « Mes assistants », l'interrupteur, les données) ; puis les docs.
