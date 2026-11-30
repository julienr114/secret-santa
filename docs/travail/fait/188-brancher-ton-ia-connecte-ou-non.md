# 188 — « Brancher ton IA » : une version sans compte, une version connectée

- **Dépend de** : 183 (fait)
- **Migration** : non
- **Maquettes** : `BrancherIA` (sans compte), `BrancherIAConnecte` (connecté), `BrancherIAOutils` (la documentation)

## Objectif

Julien, le 30 novembre 2026 : sur `/ia`, parler de la connexion (« OAuth : tu dis oui ici ») ne sert à rien à qui n'a pas de compte. La page a deux versions, selon qu'on est connecté ou non.

## À lire d'abord

- `docs/spec/v3/assistant.md`, « Les écrans », « Brancher ton IA »

## À faire

- [x] **Les deux versions** : sous l'adresse et « Copier », une phrase, « Ajoute-la comme connecteur dans ton IA. ». Les lignes « Protocole » et « Connexion » disparaissent de `/ia` (elles restent sur `/ia/outils`).
- [x] **Sans compte** : « Il te faut un compte. Ton IA passe par lui, avec ta permission. », puis « Créer un compte » et « Se connecter » (qui reviennent sur `/ia` une fois connecté). Le haut de page garde le choix de la langue.
- [x] **Connecté** : à la place, « IA branchées » : chaque IA branchée, avec ses permissions et sa date (« Lire, modifier, cocher · branchée le 26 novembre »), et « Gérer dans « Mes IA » » ; sans IA : « Aucune IA branchée pour l'instant. ». Le haut de page montre l'avatar, comme le reste de l'application.
- [x] **Plus de « Ce qu'elle peut faire », « Ce qu'elle ne pourra jamais faire » ni « Tes données »** (Julien, 30 novembre 2026 : ça fait trop « écrit par une IA »). À la place, deux blocs qui parlent à la personne :
  - **« Exemples de demandes »** : des phrases en bulles, rangées sous « Listes » (« Ajoute un vélo 16 pouces à la liste de Léo. », « Quelle pointure fait Zoé ? »), « Cadeaux » (« Qu'est-ce qu'il reste à offrir à Mamie ? », « Dis que j'offre la draisienne. »), « Secret Santa » (« Organise le Secret Santa de Noël, budget 30 €. ») ;
  - **« Questions fréquentes »** : « Je choisis ce qu'elle a le droit de faire ? » · « Oui, en la branchant : lire, modifier, cocher pour toi, organiser. » ; « Elle peut cocher un cadeau pour moi ? » · « Oui, si tu l'autorises. 10 par jour au plus. » ; « Elle peut organiser le Secret Santa ? » · « Elle le prépare. Le tirage et les invitations restent à toi. » ; « Elle saura à qui j'offre ? » · « Non, jamais. Même pour ton propre tirage. » ; « Elle peut écrire à ma famille ? » · « Non. Aucun email, aucune invitation. » ; « Je peux la débrancher ? » · « Oui, d'un geste, dans « Mes IA ». ».
- [x] **La doc** (`/ia/outils`, `BrancherIAOutils`) a pour titre « Le serveur MCP », avec au-dessus « Documentation technique » ; le lien de `/ia` dit « Documentation technique ».
- [x] **Des titres de blocs généraux**, qui ne s'adressent pas à la personne : « L'adresse du serveur » (au lieu de « L'adresse à lui donner »), « IA branchées » (au lieu de « Tes IA »). Le texte dessous peut lui parler.
- [x] **Les moteurs de recherche** voient la version sans compte (ticket 187).
- [x] **« Mes IA »** : accorder au féminin (« branchée le », « utilisée hier »), ici et dans `CompteAssistants`, s'il reste des « branché » ou « utilisé ».
- [x] Trois langues, tournures neutres.

## C'est fini quand

- [x] `/ia` sans compte ressemble à `BrancherIA`, et connecté à `BrancherIAConnecte`.
- [x] `/controle` passe.

## Compte rendu

**Fait le 30 novembre 2026.** `/ia` a deux versions d'une même page (`app/pages/ia/index.vue`), d'après `BrancherIA` et `BrancherIAConnecte` : le haut (titre, une phrase), « L'adresse du serveur » avec « Copier » et « Ajoute-la comme connecteur dans ton IA. », puis **sans compte** « Il te faut un compte. Ton IA passe par lui, avec ta permission. » avec « Créer un compte » et « Se connecter » (qui reviennent sur `/ia` : `?next=/ia`), ou **connecté** « IA branchées » (chaque IA, « Lire, modifier, cocher pour moi · branchée le 26 novembre », ou « Aucune IA branchée pour l'instant. », et « Gérer dans « Mes IA » »). Dans les deux : « Exemples de demandes » (neuf bulles rangées sous « Listes », « Cadeaux », « Secret Santa »), « Questions fréquentes » (les six questions du ticket, mot pour mot), « Documentation technique » vers `/ia/outils`, le contact et le pied des pages publiques. Plus de « Protocole », « Connexion », « Ce qu'elle peut faire », « Ce qu'elle ne pourra jamais faire » ni « Tes données ». Le haut de page garde le choix de la langue sans compte et montre le compte quand on est connecté (c'était déjà le cadre `AuthScreen`).

**La doc** (`/ia/outils`) a pour titre « Le serveur MCP » avec « Documentation technique » au-dessus, et garde « Adresse », « Protocole » et « Connexion », que `/ia` n'a plus.

**Les moteurs** lisent la version sans compte : le rendu serveur d'un visiteur sans session est celui-là. Un parcours le vérifie sur le HTML brut (« Il te faut un compte » y est, « IA branchées » n'y est pas). Titre, description et adresse canonique ne changent pas (le titre de `/ia/outils` devient « Le serveur MCP »).

**Féminin** : « branchée le », « utilisée {quand} », « jamais utilisée » dans « Mes IA ». Les clés qui ne servaient plus sont supprimées dans les trois langues (`ia.can`, `ia.never.*`, `ia.data*`, `ia.protocol*`, `ia.connection*`, `ia.tools`).

**Code partagé** : `shared/utils/assistantPerms.ts` (les permissions d'une IA et leur ligne, testé) sert « Mes IA » et `/ia` ; `safeNext` accepte le chemin exact `/ia` (testé) ; `useAssistantsQuery` prend un `enabled` pour ne rien demander sans compte.

**Décidé seul** : les écarts avec les maquettes sont dans `docs/refonte/ECARTS-MAQUETTES.md` (cartes sans icônes, « cocher pour moi » en entier, « Mon IA » pour une IA sans nom, les trois lignes gardées sur la doc). L'anglais et l'allemand traduisent les six questions fidèlement, avec « AIs plugged in » et « Verbundene KIs » pour les titres, comme « Mes IA ».

**Tests** : `tests/e2e/ia-pages.spec.ts` (sans compte avec le HTML brut, connecté sans IA puis avec une IA branchée par la clé du super-admin `super-ia@example.com`, le retour sur `/ia` après connexion, la doc), `search-engines.spec.ts` (titre de la doc), `shared/utils/assistantPerms.test.ts`, `server/utils/invite.test.ts`. `super-ia@example.com` est ajouté à la liste des super-admins de `scripts/e2e-server.sh`.

**Questions** : aucune. **Migration** : aucune.

**Note de la conception intégrée le 30 novembre 2026** : « Questions fréquentes » commence par « Avec quelles IA ? » (Claude, ChatGPT en mode développeur, Le Chat de Mistral, toute IA qui accepte un connecteur MCP ; trois langues), et les bulles d'« Exemples de demandes » sont des messages envoyés : à droite, fond `bg-lilac-800` (`#5f37a6`), texte blanc en gras, coin en bas à droite à 6 px, 250 px au plus. `ia-pages.spec.ts` le vérifie.

**Contrôle** : `pnpm controle --e2e` passé le 30 novembre 2026 (1291 tests unitaires, 316 parcours en trois parties). Un premier passage avait un échec dans `lists.spec.ts` (« Mes proches »), sans lien avec ce ticket : le test lisait « Mes proches » avant la réponse de la suppression envoyée en quittant la liste ; il attend maintenant cette réponse.
