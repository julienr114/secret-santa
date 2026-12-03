# 212 — La page de mon Secret Santa : l'enveloppe et la carte

- **Dépend de** : 209 (le style de l'accueil : tuiles, icônes en dégradé vif, effet cliqué), **213 (l'accueil sans panneau, les verbes : à faire avant ce ticket)**, 210 (« Qui m'offre ? »)
- **Décision** : Julien, 2 décembre 2026, en dessinant
- **Migration** : non
- **Maquettes** : page « Participant », première ligne : `V3SantaAvant`, `V3SantaBCache` (fermée), `V3SantaOuverture` (l'animation, en boucle), `V3SantaRecto`, `V3SantaApres`, `V3SantaAvantBrouillon`. (`V3SantaVerso` et `V3SantaRetourne` : abandonnés le 3 décembre, la carte ne se retourne plus ; ticket 218.) Remplacent la mise en page de `V3TirageVersListe` et `TirageDecouvrir`.

## Objectif

La page d'un participant suit ce qu'il vient chercher : à qui j'offre et quoi lui offrir, ce qu'on m'offre, la vie du groupe. Le résultat garde un vrai moment de découverte : une enveloppe qu'on touche, une carte qui sort et se pose dessus ; sa tuile « Ce qui lui ferait plaisir » ouvre sa liste (ticket 218).

## La règle

`docs/spec/v3/secret-santa.md`, « La page de mon Secret Santa : l'enveloppe » (les états, les animations pas à pas, le mouvement réduit). Le contenu de la carte ne change pas (« Le résultat »).

## À faire

- [x] L'en-tête (nom, décompte, « Noël 2026 · ven. 25 déc. ») et la frise sur toute la largeur ; plus de « Salut … ! ».
- [x] **Le mot de l'organisateur monte dans l'en-tête** (Julien, 3 décembre 2026) : une ligne sous la date, la tête en petit (22 px), « **Hugo** · On ouvre les cadeaux après le dessert ! » (14 px), sans bulle. Plus de bulle en bas. Pas de mot : pas de ligne.
- [x] **La frise, l'étape à venir** (Julien, 3 décembre 2026) : un rond rose pâle plein (`#f7dcd3`), l'emoji en couleur ; plus de rond blanc à bord, ni de sapin grisé.
- [x] Trois groupes, sans panneau : « À qui j'offre », « Pour moi » (« Ce qui me ferait plaisir » · « Mes goûts et mes idées de cadeaux », « Qui m'offre ? » ; libellés du ticket 218), puis, sans titre, « Le journal · Tout ce qui s'est passé » et « Quitter … » (le mot de l'organisateur est dans l'en-tête).
- [x] L'enveloppe : un composant (`UiEnveloppe` ou équivalent), CSS seulement, états `avant` (pas d'enveloppe), `fermee`, `recto`, `apres`. Pas de verso.
- [x] Les animations : remuement au repos, ouverture (1,5 s), remise dans l'enveloppe (0,4 s) ; plus de retournement ni de déroulement ; `prefers-reduced-motion` : fondus seulement.
- [x] Toucher l'enveloppe l'ouvre (rôle bouton, « Ouvrir mon enveloppe ») ; à la fin, le focus va au nom.
- [x] Le résultat se referme en quittant la page (inchangé) ; « Remettre dans l'enveloppe » : un lien discret en bas de la carte (l'œil barré ; plus de « Cacher mon résultat »).
- [x] Le squelette de la page : `V3ChargementSanta` (une pièce grise à la place de l'enveloppe ou de la carte : rien ne laisse deviner l'état ; une ligne pour le mot dans l'en-tête, plus de bulle en bas).
- [x] Avant le tirage : pas d'enveloppe, « Le tirage n'est pas encore fait · Hugo te fera signe », frise « Tirage · bientôt », pas de « Qui m'offre ? » ; « Ce qui me ferait plaisir · Rien d'écrit pour l'instant » (crée, ou reprend une liste publiée ailleurs) ou, en brouillon, « Ce qui me ferait plaisir · Brouillon : personne ne le voit encore » (`V3SantaAvant`, `V3SantaAvantBrouillon`).
- [x] Après le Jour J : la carte reste ouverte, le palmarès en haut.
- [x] Le budget passe de l'en-tête à la carte.
- [ ] La présentation : la capture `santa` vient de `V3SantaRecto` (ticket 211, `docs/refonte/captures/`).
- [x] Sans compte (Q-097, Julien, 3 décembre 2026) : ni « Qui m'offre ? », ni le journal, ni « Quitter », comme `V3SantaSansCompte` ; la barre du haut n'a que le nom et « Se connecter » ; **le choix de langue passe au pied de la page**, comme la présentation (198).
- [x] Trois langues ; « Qui m'offre ? » (210).
- [x] Les tests : chaque maquette comme cas de test ; fermée, aucun élément ne contient le prénom tiré (ni texte, ni `aria-label`, ni `alt`) ; le prénom n'apparaît jamais ailleurs que sur cette page.

## C'est fini quand

- [ ] Les six maquettes (le code et les tests y sont ; à regarder sur un vrai téléphone : fait par Julien en direct) sont à l'écran, sur téléphone ; l'ouverture ressemble à `V3SantaOuverture`.
- [ ] `/controle` passe.

## Compte rendu

**Fait** (3 décembre 2026, non commité, non poussé).

- **Page** `app/pages/p/[token]/index.vue` réécrite : `ParticipantHead` (nom, décompte, « Noël 2026 · ven. 25 déc. », mot de l'organisateur en une ligne, tête de 22 px, un toucher le lit en entier), `ParticipantFrise` (pleine largeur, étape à venir en rond `#f7dcd3` + 🎄), trois groupes sans panneau, `ParticipantEnvelope` (CSS seulement), `ParticipantCard`, `ParticipantHalf`. Le squelette est une pièce `santa` de `UiSkeleton` (`V3ChargementSanta`).
- **Logique pure** (`server/utils/personal.ts`, testée) : `envelopeStage`, `frise`, `giftBoxState`, `countdown`, `partyDay`.
- **Enveloppe** : états `before` (boîte ⏳, hors composant), `answer`, `closed`, `recto`, `after`. Remuement au repos, ouverture 1,5 s (étapes de la spec, en keyframes sur 1,5 s), remise dans l'enveloppe = **les mêmes keyframes jouées à l'envers en 0,4 s** (durée de la spec ; la hauteur de la zone, la légende et le rabat suivent la même courbe, sans saut : mesuré image par image par Playwright). Focus au nom à la fin de l'ouverture, retour sur l'enveloppe à la fin de la remise (`preventScroll`). `prefers-reduced-motion` : fondus de 200 ms, pas de transform. La carte n'est dans le DOM qu'une fois le résultat reçu.
- **Règle absolue** : le résultat n'est que dans la réponse de `POST /reveal`. J'ai retiré de `GET /api/p/[jeton]` ce qui parlait de la personne tirée (`receiverHints`, `canAskHints`) et ce qui ne sert plus (`hasHints`, `hintsEditable`, `avatar`, `avatarEditable`) ; ajouté `organizer`, `myListIdeas`. Test Playwright : fermée, ni la page (`main`) ni la réponse de l'état ne contiennent les trois autres prénoms ; sans compte, le document entier et toutes les réponses non plus. Les « nouveautés » du compte et le journal, lus par tout le groupe (« Inès est de la partie »), sont d'autres données : hors de la règle.
- **Droit du tirage (215)** : inchangé ; la tuile de la carte mène au lien `listPathFromDraw` de `receiverListOf`.
- « Ce qui me ferait plaisir » : crée la liste ou ouvre en place « Quelle liste de cadeaux ? » (`useListOccasion().start`), jamais de redirection ; `?liste=choisir` (adresse `/liste`) ouvre le même panneau ici.
- **Sans compte** : barre du haut nom + « Se connecter », langue au pied de la page (`HomeLanguages`), ni « Qui m'offre ? », ni journal, ni « Quitter », pas de barre du bas.
- **Supprimés** : `RevealCard`, `OrganizerNote`, `JournalRow`, `GameInvite`, `UiTile`, `UiGiftTag`, `UiEnvelope` + `Pending/Sealed/Opened`, `useGameLines`, `envelopeState`, `useSaveAvatarMutation`, une vingtaine de clés `participant.*` et `hints.result.listOf/listHelp` (les trois langues). Le guide de style montre `ParticipantEnvelope`. Ajoutés : ton `slate`, jetons `--color-frise-*`, images ⏳ et 📜 (copiées à la main : `pnpm emoji:copy` est cassé depuis avant).
- **Tests** : Vitest (`personal.test.ts`) ; Playwright `santa-page.spec.ts` (chaque maquette, secret, ouverture/remise avec états intermédiaires et mesure image par image, mouvement réduit) ; adaptés `participant`, `hints`, `edition-cases`, `lists-anonymous`, `lists-draw-right`, `revealed`, `guess`, `game-nudges`, `elsewhere`, `language`, `lists-publish-draft`, `lists-reuse`. Passent : ces fichiers, plus `navigation`, `invite`, `lists-draw`, `first-idea`, `security`, `news`, `skeletons`, `design`. `pnpm lint`, `pnpm typecheck`, `pnpm test` : verts. `pnpm controle` non lancé.
- **Écarts** : `docs/refonte/ECARTS-MAQUETTES.md` (section 212). **Questions** : Q-100 à Q-104 (organisateur nommé, demi-tuiles de « Pour moi » apparues en cours de ticket dans les maquettes `V3SantaBCache/Ouverture/Recto`, tuile sans liste avant 218, Jour J pour qui n'a pas regardé, ce que la page retire). `docs/ARBORESCENCE.md` à jour.

**Pas vérifié** : les animations à l'œil et sur un vrai téléphone (seuls les états, les durées, les noms de keyframes et l'absence de saut sont testés) ; `home-panels.spec.ts` et le reste de la suite e2e non relancés ; la capture `santa` de la présentation (ticket 211) non touchée. Le script e2e ne reconstruit pas quand seul le contenu d'un fichier non suivi par Git change : supprimer `.output/.e2e-stamp`.
