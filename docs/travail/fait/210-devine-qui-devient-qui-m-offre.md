# 210 — « Devine qui » devient « Qui m'offre ? » ou « Qui offre à qui ? »

- **Dépend de** : rien (peut se faire avant ou après 209)
- **Décision** : Julien, 2 décembre 2026 (« Devine qui » n'est pas clair ; on joue sur l'action que la personne va faire)
- **Migration** : non
- **Maquettes** : les six `V3Accueil*` de 209, `V3Organiser`. Les autres maquettes disent encore « Devine qui » : seuls les textes changent.

## Objectif

Le jeu prend le nom de l'action qu'on y fait, comme « À qui j'offre ? » à côté.

## La règle

`docs/spec/v3/accueil-et-creation.md`, « L'accueil », tableau des tuiles.


- Sur la tuile et partout où le jeu est nommé pour l'utilisateur : « Qui m'offre ? » (mode `who_gives_me`), « Qui offre à qui ? » (mode `all_pairs`).
- Concerné : `shared/i18n` fr/en/de (party, news, adminEdition, messages, participant, lines, notify, landing, journal, auth…), la landing (le titre « Devine qui »), les emails, « Quoi de neuf ».
- Les noms techniques ne changent pas (`who_gives_me`, `all_pairs`, routes, outils MCP). La doc de l'assistant peut garder « Devine qui » entre parenthèses pour qu'on retrouve le jeu.
- Anglais et allemand : la même idée, une question courte (« Who's my Santa? », « Who gives to whom? » ; à vérifier pour l'allemand).
- Le formulaire de création du Secret Santa : à toi de proposer une tournure courte avec les deux questions comme choix ; la noter dans `questions.md` si elle s'écarte des maquettes.

## À faire

- [x] Les textes fr/en/de.
- [x] La landing et les emails.
- [x] Les tests : « Devine qui » n'apparaît plus dans les textes visibles.

## C'est fini quand

- [ ] `/controle` passe.

## Compte rendu

Fait le 2 décembre 2026. Non commité. `/controle` non lancé.

- **Le nom suit le mode.** La tuile du jeu (accueil) et la page du jeu disent « Qui m'offre ? » (`santa`) ou « Qui offre à qui ? » (`all`) ; `SantaFacts.game` et `SantaInput.game` portent maintenant `mode`, `lines.game.title` devient `titleSanta` / `titleAll`, de même `participant.game.title`. Les noms techniques n'ont pas bougé. Les choix du formulaire de création et des réglages : « Sans · Qui m'offre ? · Qui offre à qui ? » (avant « Toutes les paires »).
- **Là où le mode n'est pas connu** (journal, « Quoi de neuf », notifications, emails de fin et de palmarès, réglages, année passée, tableau de bord, titre de la carte du formulaire) : « Le jeu » / « The game » / « Das Spiel ». Les emails de rappel nomment le jeu quand le mode est connu, sinon « un petit jeu de pronostics ». La landing : « Qui m'offre ? » (comme la maquette `Landing`).
- **Anglais** : « Who's my Santa? » / « Who gives to whom? ». **Allemand** : « Wer wichtelt für mich? » / « Wer wichtelt für wen? » (à faire valider).
- **MCP** : les descriptions d'outils disent les deux noms et gardent « formerly "Devine qui" » entre parenthèses. Noms d'outils, `who_gives_me`, `all_pairs`, routes, testids : inchangés.
- **Questions** : Q-091 (lectures prises, allemand, double « Qui offre à qui » avec la page du tirage, `vocabulaire.md` pas encore à jour). Écarts : `ECARTS-MAQUETTES.md`, section « Devine qui devient l'action (ticket 210) ».
- **Tests** : `gameNames.test.ts` (les noms par action, aucun ancien nom dans les trois langues), `homeSections.test.ts` (le nom suit le mode), `messages.test.ts` et six specs Playwright adaptés. `pnpm lint`, `pnpm typecheck`, `pnpm test` (1543) passent ; e2e : guess, game-nudges, home-panels, account, admin-edition, admin-dashboard passent.
- **Reste « Devine qui »** seulement dans des commentaires de code, le README (sections historiques), `scripts/seed-v3.ts` (commentaire), les maquettes et la spec. `modeHint.santaNeutral` (« Chacun devine qui lui offre ») est une phrase de réglage, gardée.
