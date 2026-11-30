# 185 — La page de présentation : l'accroche, et l'IA en section

- **Dépend de** : 125 (fait), 184 (l'IA prépare un Secret Santa), 183 (la page `/ia`)
- **Migration** : non
- **Maquettes** : `Landing`, `LandingDesktop`

## Objectif

Julien, le 28 novembre 2026 : le haut de la page « fait trop IA », et le serveur MCP doit être mis en avant comme le reste. L'idée de l'application, c'est d'apporter du fun à Noël : l'accroche le dit en peu de mots.

## À faire

- [x] **L'accroche** : « La surprise, sans les doublons. » (plus grande qu'avant), et dessous « Le Secret Santa et les listes de cadeaux de toute la famille. ». Sur ordinateur, c'est le grand titre.
- [x] **Plus de petit titre « Ce qu'on y fait »** au-dessus des sections.
- [x] **L'IA devient une section comme les autres**, juste après « Les listes » : l'icône 💬, « Ton IA » · « Tu lui dis, elle s'en occupe », « Branche l'IA que tu utilises déjà. Tu lui parles, elle tient les listes et prépare le Secret Santa. », trois bulles (« Ajoute un vélo 16 pouces à la liste de Léo. », « Qu'est-ce qu'il reste à offrir à Mamie ? », « Organise le Secret Santa de Noël, budget 30 €. »), « Tu retrouves tout dans l'application. », et « Brancher ton IA › » vers `/ia`. Sur ordinateur, les bulles à gauche, le texte à droite.
- [x] **Le bloc « Demande-le à ton IA préférée »** du bas disparaît.
- [x] Trois langues, tournures neutres ; « IA » au féminin, jamais un nom de marque.

## C'est fini quand

- [x] La page ressemble à `Landing` et `LandingDesktop`.
- [x] `/controle` passe.

## Compte rendu

**Fait le 30 novembre 2026** (`app/components/home/Intro.vue`, `shared/i18n/locales/*/landing.ts`).

- **L'accroche** : « La surprise, sans les doublons. » en 26 px gras sur téléphone (20 px avant), grand titre de 56 px sur ordinateur, et dessous « Le Secret Santa et les listes de cadeaux de toute la famille. ». Les deux textes sont les clés `landing.tagline` et `landing.lead`.
- **Plus de « Ce qu'on y fait »** : le petit titre (`landing.what`) et sa clé sont retirés des trois langues.
- **L'IA est une section comme les autres**, juste après « Les listes » : la tuile 💬 (teinte lilas), « Ton IA » · « Tu lui dis, elle s'en occupe », le texte, les trois bulles, « Tu retrouves tout dans l'application. » et « Brancher ton IA › » vers `/ia`. Sur ordinateur, les bulles sont à gauche, dans un halo lilas, et le texte à droite.
- **Le bloc du bas** (« Demande-le à ton IA préférée », son encadré lilas) disparaît, avec les clés `landing.ai.title` (ancien sens) et `landing.ai.secret`.
- **Trois langues** : « La surprise, sans les doublons. » / « The surprise, without the duplicates. » / « Die Überraschung, ohne doppelte Geschenke. » ; l'IA est « AI » en anglais et « KI » en allemand.
- **Tests** : `tests/e2e/account.spec.ts` vérifie l'accroche, l'absence de « Ce qu'on y fait » et du bloc du bas, la section IA juste après « Les listes » et son lien vers `/ia`. Le parcours de `ia-pages.spec.ts` (le lien de la page de présentation) passe tel quel.
- **Image de l'emoji 💬** : `public/emoji/1f4ac.png`, copiée à la main depuis `emoji-datasource-apple` (le script `pnpm emoji:copy` ne tourne plus sur ce dépôt, voir le ticket 125), et `💬` ajouté à `LANDING_EMOJIS` pour que le script et le test d'images la connaissent.

**Décidé seul**
- Les deux textes en anglais et en allemand de l'accroche sont de moi, à faire relire.
- La phrase « Le tirage, lui, reste secret : aucune IA ne saura qui offre à qui » n'est plus sur la page : la maquette ne l'a plus, et le bloc « Un tirage vraiment secret » dit déjà que l'organisateur ne voit pas qui offre à qui.
- Les bulles prennent `bg-lilac-50` (#f8f3fe), la teinte la plus proche du `#f3ecfb` de la maquette dans les jetons (écart noté dans `ECARTS-MAQUETTES.md`).

**Écarts avec la maquette** : voir `ECARTS-MAQUETTES.md`, « La page de présentation, l'accroche et l'IA (ticket 185) ».

**Questions** : aucune. **Migration** : aucune.

**Contrôle** : `pnpm lint`, `pnpm typecheck`, `pnpm test` (1273 tests) et `pnpm controle --vite` avec `account`, `ia-pages`, `security` et `about` (25 parcours) passent ; le contrôle complet est lancé par le coordinateur avant le commit.

**Contrôle** : `pnpm controle --e2e` passé le 30 novembre 2026 (1273 tests unitaires, 303 parcours en trois parties).
