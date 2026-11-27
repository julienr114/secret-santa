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

- [ ] **Julien** : créer l'espace KV chez Cloudflare (l'autorisation en a besoin), et dire le nom à Claude Code.
- [ ] **Une route `/mcp` sur le même Worker**, sans état. Chaque outil appelle les fonctions pures et les contrôles d'accès des routes qui existent : aucune règle n'est réécrite pour l'assistant.
- [ ] **L'autorisation** (`AssistantAutoriser`) : la personne se connecte comme d'habitude, lit ce que l'assistant demande, garde ou décoche « Modifier » et « Cocher pour moi » (les trois permissions sont cochées au départ, « Lire » ne se décoche pas), lit ce qu'il ne pourra jamais faire, et que ce qu'il lit part chez son éditeur. Un jeton par assistant, qu'on peut retirer, jamais le cookie de session.
- [ ] **Les sept outils de lecture** (`read`), tels que la spec les décrit : `whoami`, `list_my_lists`, `list_lists_shared_with_me`, `get_list`, `list_my_people`, `list_my_events`, `list_my_claims`.
- [ ] **Les quatre outils qui modifient** (`write`) : `add_line`, `update_line`, `remove_line`, `update_profile`.
- [ ] **Les deux outils qui cochent** (`claim`) : `claim_idea`, `unclaim_idea`. Cocher ne passe que par eux, à mon nom, 10 fois par jour au plus.
- [ ] **Les refus**, les mêmes pour tous les outils : `not_found` (qui sert aussi quand je n'ai pas le droit), `not_allowed`, `refused`, `limit`, `paused`.
- [ ] **Ce qu'aucun outil ne fait** : envoyer un email, inviter, changer qui voit une liste, créer ou supprimer une liste, un événement ou un compte, lancer ou annuler un tirage, suivre ou ne plus suivre.
- [ ] **Les textes écrits par d'autres sont des données** : les idées, les mots et les prénoms sont rendus dans des champs à part, jamais mêlés aux consignes de l'outil, et coupés à leur longueur maximale.
- [ ] **« Mes assistants »**, une ligne de « Mon compte » qui ouvre sa page (`CompteAssistants`) : les assistants branchés, « Débrancher », l'adresse à donner à l'assistant, et ce qu'il a fait depuis 30 jours. Ce qu'un assistant écrit est marqué comme tel dans cette page.
- [ ] **Les garde-fous** : le débit par jeton ; 50 écritures et 10 coches par jour et par assistant ; les mêmes plafonds d'objets que pour une personne ; un quatrième interrupteur d'urgence, « Suspendre les assistants » ; le tableau de bord compte les appels du jour.
- [ ] **Les données** (ticket 131) : « Tes données, en clair » dit qu'un assistant branché reçoit ce qu'il lit, y compris les prénoms et les âges de mes proches ; « Mes données » liste les assistants ; supprimer mon compte les débranche.
- [ ] **La page de présentation** (ticket 125) : « Bientôt » devient un vrai bloc.
- [ ] Trois langues pour les écrans, tournures neutres ; les descriptions des outils en anglais ; tests et parcours.

## Hors périmètre

- Se joindre à un cadeau à plusieurs, cocher pour quelqu'un d'autre, cocher sans dire son nom.
- Des idées trouvées par l'application elle-même : c'est l'assistant de la personne qui cherche, pas nous.
- Aucune marque d'assistant dans les écrans : « ton assistant », rien d'autre.

## C'est fini quand

- [ ] Un assistant branché ajoute une idée à une liste que je tiens, et elle apparaît dans la liste.
- [ ] Un assistant coche un cadeau pour moi sur la liste d'un autre, et les autres le voient pris ; sans la permission « Cocher pour moi », il ne le peut pas.
- [ ] Aucun outil n'existe hors de la liste de `docs/spec/v3/assistant.md` (un test compare les deux).
- [ ] Le test de la règle passe : aucune réponse ne dit ni ne trahit qui offre à qui.
- [ ] « Débrancher » coupe l'accès tout de suite.
- [ ] « Suspendre les assistants » coupe tous les assistants, et le dit à la personne dans son assistant.
- [ ] `/controle` passe.

## Compte rendu

À remplir par Claude Code à la fin : ce qui a été fait, ce qui a été décidé seul (et pourquoi), les écarts avec les maquettes, les questions posées, les commits.
