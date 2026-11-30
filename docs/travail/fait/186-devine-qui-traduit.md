# 186 — « Devine qui » et « le palmarès », traduits en anglais et en allemand

- **Dépend de** : aucun
- **Migration** : non
- **Maquettes** : aucune

## Objectif

Julien, le 28 novembre 2026 : en anglais et en allemand, le jeu garde son nom français, « Devine qui » (68 textes), et « palmarès » n'est pas traduit (18 textes en anglais, 11 en allemand). On les traduit.

## À lire d'abord

- `docs/spec/v3/vocabulaire.md`, « « Devine qui » dans les autres langues »

## À faire

- [x] **Anglais** : « Devine qui » → « Guess the Giver » ; « le palmarès » → « the awards » (« The awards are here », « See the awards »…). Jamais « Guess Who ».
- [x] **Allemand** : « Devine qui » → « Rate den Wichtel » ; « le palmarès » → « die Siegerehrung ».
- [x] Partout où le texte sort : `shared/i18n/locales/{en,de}` (party, news, adminEdition, messages, participant, lines, notify, landing, journal…), les emails, les notifications, les images du palmarès, l'objet des emails, et les descriptions des outils de l'IA si elles nomment le jeu.
- [x] Revoir chaque phrase où le nom change : l'accord et l'article suivent (« Last day to play Guess the Giver! », « Nur noch ein Tag für Rate den Wichtel! »).
- [x] Le français ne change pas. Les noms dans le code et la base (`guesses`, `palmares`…) ne changent pas.
- [x] Un test vérifie qu'aucun texte anglais ou allemand ne contient plus « Devine qui » ni « palmarès ».

## C'est fini quand

- [x] En anglais et en allemand, le jeu et son palmarès ont leur nom traduit, partout.
- [x] `/controle` passe.

## Compte rendu

**Fait le 30 novembre 2026.** En anglais « Devine qui » devient « Guess the Giver » et « le palmarès » « the awards » ; en allemand « Devine qui » devient « Rate den Wichtel » et « le palmarès » « die Siegerehrung » (`vocabulaire.md`). Le français ne change pas, ni les noms dans le code et la base.

**Textes changés** : 10 fichiers par langue dans `shared/i18n/locales/{en,de}` (party, news, adminEdition, messages, participant, lines, notify, landing, journal, auth), soit **45 lignes de texte en anglais** et **48 en allemand** (compte de `git diff --numstat`). Pour le jeu, « Guess who » (page de présentation, onglet des pronostics) et « Rate mal, wer » / « Rate mal » sont remplacés ; pour le palmarès, « Rangliste » et « Auswertung » deviennent « Siegerehrung ». Aussi les deux descriptions d'outils de l'IA qui nomment le jeu (`server/assistant/tools.ts`, en anglais). Les emails, les notifications du téléphone, le journal et le texte des images du palmarès lisent les mêmes dictionnaires : ils suivent sans autre changement.

**Phrases revues** : « The awards are ready: they start as soon as you reveal the draw. » (pluriel), « The Guess the Giver awards are here », « the guesses for Guess the Giver are closed », « Last day to play Guess the Giver! », « Nur noch ein Tag, um Rate den Wichtel zu spielen! », « Die Siegerehrung von Rate den Wichtel ist da », « Rate den Wichtel, das Tippspiel, hat seine Siegerehrung ». Les guillemets français d'une phrase allemande sont devenus « „…“ ».

**Test** : `shared/i18n/gameNames.test.ts` échoue si un texte anglais ou allemand dit encore « Devine qui » ou « palmarès » (sans tenir compte de la casse ni des accents), ou « Guess Who » / « Rate mal, wer » comme nom du jeu, et vérifie les deux noms. Le script des mots interdits (`scripts/controle.mots.json`) lit les trois langues : il ne peut pas tenir ces deux noms, que le français garde.

**Décidé seul** : « the awards » est un pluriel : « are » partout. Le nom du jeu s'écrit « Guess the Giver » avec ses majuscules, même au milieu d'une phrase.

**Laissé de côté** : les images de la page de présentation du palmarès (`public/landing/palmares*-en.jpg`, `palmares*-de.jpg`) ont été prises avant ce ticket : elles montrent encore l'ancien nom du jeu dans leur en-tête et l'ancien mot du palmarès. Les refaire demande un serveur local seedé et `pnpm landing:captures`, dont le script se connecte par `/api/auth/link` : il est à vérifier après le ticket 180 (un compte neuf demande maintenant son prénom). `docs/spec/v3/ia-la-doc.md` (la conception) cite encore « Devine qui » dans ses exemples : à elle de le voir.

**Questions** : aucune. **Migration** : aucune.


**Contrôle** : `pnpm controle --e2e` passé le 30 novembre 2026 (1277 tests unitaires, 303 parcours en trois parties).
