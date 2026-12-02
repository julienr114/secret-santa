# 213 — L'accueil : sans panneau, un label par occasion, un verbe en tête

- **Dépend de** : 209 (en cours : tuiles, icônes en dégradé vif, effet cliqué)
- **Avant** : 212 (la page de mon Secret Santa) — Julien, 2 décembre 2026 : l'accueil d'abord.
- **Décision** : Julien, 2 décembre 2026, en dessinant (déjà signalé à 209 dans `questions.md`, Q-090 et les notes qui suivent)
- **Migration** : non
- **Maquettes** : `V3AccueilOccasions`, `V3AccueilParticipante`, `V3AccueilGrandParent`, `V3AccueilDeuxListes`, `V3AccueilAvantTirage`, `V3AccueilApresNoel` (publiées le 2 décembre au soir).

## Objectif

Un accueil plus léger, où l'on voit tout de suite où agir.

## La règle

`docs/spec/v3/accueil-et-creation.md`, « L'accueil ». En bref :

- **Plus de panneau rose par occasion.** Pour chaque occasion : un petit label en capitales selon son type (« 🎄 NOËL », « 🎂 ANNIVERSAIRE », « 💍 MARIAGE », « 🍼 NAISSANCE », sinon « 🎉 OCCASION »), le titre à gauche, le décompte à droite, puis ses éléments sur le fond de la page. **48 px entre deux occasions**, 14 px entre les blocs.
- Les boîtes posées sur le fond restent blanches ; les tuiles dans une carte blanche restent rose pâle (règle de 209).
- **Un verbe en tête** : « Organiser » (plus « J'organise », « Tu l'organises ») ; « Organiser Chez Mamie » sur le panneau mêlé de Noël ; « Modifier ma liste de cadeaux » quand elle existe, « Publier ma liste de cadeaux » en brouillon, « Écrire ma liste de cadeaux » vide ou absente. Le sous-titre dit où on en est.
- **« Organiser » avant ma liste de cadeaux**, dans toutes les occasions.
- **« Lancer le tirage »** : 🎲 sur le rond jaune d'« Organiser » (mêmes droits), sans sous-titre.
- **Le jeu** : « Joue avant le 25 déc. » (fin du jeu, 18 h le jour de la fête), « Plus que 3 jours pour jouer » les trois derniers jours, puis « Le palmarès ».
- **« Préparer Noël 2027 »** : 🗓️ sur le rond jaune.

## À faire

- [x] Retirer le panneau ; le label, le titre et le décompte ; les espacements.
- [x] Les libellés à verbe (trois langues : en « Organize », « Edit my gift list », « Publish my gift list », « Write my gift list » ; de « Organisieren », « Meine Wunschliste bearbeiten », « … veröffentlichen », « … schreiben »).
- [x] L'ordre « Organiser » puis ma liste de cadeaux.
- [x] « Lancer le tirage » en jaune, sans sous-titre ; « Préparer Noël 2027 » 🗓️.
- [x] Le texte du jeu.
- [x] Les tests : chaque maquette comme cas de test.

## C'est fini quand

- [x] Les six maquettes sont à l'écran, sur téléphone. (Reproduites par un parcours chacune, mesures comprises ; pas regardées à l'œil sur un vrai téléphone.)
- [ ] `/controle` passe.

## Compte rendu

Fait le 2 décembre 2026 (Claude Code), non commité, `/controle` pas lancé.

**Ce qui change**
- Plus de panneau : `Section.vue` pose le label (emoji de la catégorie, capitales : Noël, Anniversaire, Mariage, Naissance, sinon Occasion), le titre à gauche, le décompte à droite, puis les éléments sur le fond de la page (14 px entre blocs, 48 px entre deux occasions : `gap-12` dans `Dashboard.vue`). `UiTonePanel` et le jeton `--color-panel` sont supprimés (aucun autre usage : la page « Organiser » du 207 ne s'en sert pas) ; la prop `lucide` de `ToneTile` aussi.
- Verbes : « Organiser » (tuile, boîte), « Organiser {nom} » (boîte du panneau mêlé de Noël) ; ma liste de cadeaux dit « Modifier » / « Publier » (brouillon) / « Écrire » (vide ou absente), par `mineVerb` (pure, `shared/utils/lines.ts`) et `HomeMine.verb`. Le sous-titre de `mineHomeLine` ne dit plus « Pas encore partagée » / « Pas encore d'idées » : « Pour … », sinon « N idées de cadeaux », sinon rien. L'ordre « Organiser » puis ma liste existait déjà dans toutes les occasions.
- « Lancer le tirage » : 🎲 sur le rond jaune, sans sous-titre. « Préparer Noël 2027 » : 🗓️ sur le rond jaune (image ajoutée à `public/emoji`, `homeEmojis.ts`).
- Le jeu : « Joue avant le {date} » ; les trois derniers jours « Plus que N jours pour jouer » (`gameClosing`, pure) ; le jour de la fin « Dernier jour pour jouer » ; « Le palmarès » inchangé. Le décompte se lit côté navigateur, comme la date.
- Clés : ajoutées `home.label.*`, `home.mine.*`, `home.tile.play*` ; supprimées `home.organise`, `home.box`, `home.tile.on` ; valeurs de `home.tile.organise` et `home.panel.organises` changées. Trois langues.

**Tests**
- Vitest : `occasionLabel`, `gameClosing`, `mineVerb`, `mineHomeLine`, texte du jeu, `homeParties` (verbe de ma liste). 1548 tests passent ; `pnpm lint` et `pnpm typecheck` passent.
- E2E (un serveur à la fois, en avant-plan) : `home-panels.spec.ts` adapté (label, pas de fond, 14 et 48 px, verbes, jeu, 🎲 jaune) avec un parcours de plus (brouillon, vide, crémaillère, derniers jours du jeu) ; `home.spec.ts` et `news.spec.ts` ajustés. Passent aussi, sans changement, les fichiers qui lisent l'accueil : past-years, birthday-for, navigation, organise-page, skeletons, other-emoji, past-list, email, signup, invite, membership, lists-sharing, lists-resume, lists-reuse, design, admin-edition, lists-draw, edition-cases, draw-emails, participant, elsewhere, guess.

**Écarts et questions** : `docs/refonte/ECARTS-MAQUETTES.md` (section du ticket 213, et les lignes de 205 et 209 que le ticket rend fausses sont retirées) ; Q-092 (où va « Écrire ma liste de cadeaux », le dernier jour du jeu, le jeu déjà joué, l'allemand).

**Pas vérifié** : l'œil sur un téléphone ; l'allemand (à relire) ; le squelette de chargement de l'accueil, qui reste celui des anciennes cartes ; `pnpm emoji:copy` ne tourne pas (import `#shared` hors Nuxt, déjà le cas avant le ticket) : l'image 🗓️ a été copiée à la main depuis `emoji-datasource-apple`.
