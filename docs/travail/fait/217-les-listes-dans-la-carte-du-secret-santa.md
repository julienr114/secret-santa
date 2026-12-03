# 217 — L'accueil : les listes de cadeaux dans la carte du Secret Santa, ma liste en tête du carrousel

- **Dépend de** : 209, 213 (faits ou en cours)
- **Décision** : Julien, 3 décembre 2026 (« je mettrais les listes finalement dans les cartes des Santa, et notre liste dans le même format carrousel, rendue un peu différemment, plus un état vide en pointillés »)
- **Migration** : non
- **Maquettes** : `V3AccueilOccasions`, `V3AccueilParticipante` (ma liste pas encore créée), `V3AccueilGrandParent` (sans Secret Santa), `V3AccueilDeuxListes`, `V3AccueilAvantTirage` (publiées le 3 décembre au matin).

## La règle

`docs/spec/v3/accueil-et-creation.md`, « L'accueil » (« Un Secret Santa », « Ma liste de cadeaux, hors Secret Santa », « Qui veut quoi ? »). En bref :

- **« Qui veut quoi ? » dans la carte de chaque Secret Santa**, sous ses tuiles, après un trait fin : le carrousel des listes de ses participants, qui déborde au bord de la carte. Deux Secret Santa : deux carrousels.
- **Ma liste en premier** : l'icône de la liste dans un **carré arrondi** (les personnes restent des ronds), « Ma liste » en gras, « 6 idées » dessous ; elle ouvre ma liste.
- **Pas encore créée** : un carré en **pointillés** avec un « + » rouge, « Ma liste », « À écrire » en rouge ; la toucher crée la liste ou ouvre « Quelle liste de cadeaux ? » (204, 216).
- **En brouillon** : l'icône pâlie dans un carré en pointillés gris, l'œil barré dans un petit rond en bas à droite, « Brouillon » dessous ; `aria-label` « Ma liste de cadeaux, en brouillon : personne ne la voit » (`V3AccueilDeuxListes`, carte du Bureau). **Sous le carrousel, la tuile « Personne ne voit ta liste » · « Publier ma liste de cadeaux »**, **seulement si ma liste a au moins une idée de cadeau et qu'elle est encore en brouillon** (vide, elle n'a que le signe du carrousel) ; elle ouvre la liste et disparaît une fois la liste publiée.
- Plus de ligne « Modifier ma liste de cadeaux » ni d'« Écrire ma liste de cadeaux » dans la carte ; plus de carrousel sur le fond quand l'occasion a un Secret Santa.
- **Sans Secret Santa** : le carrousel reste en haut de la section, sur le fond, avec ma liste en premier. Une occasion où il n'y a que ma liste (ou celle d'un seul autre) garde sa boîte ou sa carte.
- Une liste à plusieurs : inchangé (deux têtes l'une sur l'autre, « +2 », « Hugo et 3 autres »).

## À faire

- [x] Le carrousel dans la carte du Secret Santa (les listes de ses participants, sans doublon avec les autres carrousels de la section).
- [x] L'élément « Ma liste » : publiée (carré, icône de la liste), en brouillon (pointillés gris, œil barré, « Brouillon ») et pas encore créée (pointillés, « + », « À écrire »).
- [x] Retirer la ligne « Modifier ma liste de cadeaux » des cartes et le carrousel du fond pour une occasion à Secret Santa.
- [x] Le squelette (`V3ChargementAccueil`) : le carrousel passe dans la carte (ronds sous les deux demi-tuiles).
- [x] **Qu'on voie que ça défile** : le dernier élément visible coupé à moitié au bord (64 px de large au moins, 12 px d'écart, jusqu'au bord de la carte ou de l'écran), un dégradé sur les derniers 16 %, `scroll-snap`, pas de barre. Vérifier sur un vrai téléphone (largeurs 360 à 430 px) qu'un élément est toujours coupé.
- [x] Accessibilité : « Ma liste de cadeaux » pour les lecteurs d'écran ; le carrousel au clavier (flèches), comme avant.
- [x] Trois langues ; les tests : chaque maquette comme cas de test.

## C'est fini quand

- [x] Les cinq maquettes sont à l'écran, sur téléphone.
- [ ] `/controle` passe.

## Compte rendu

Fait le 3 décembre 2026 (Claude Code), non commité, `/controle` pas lancé (la case reste vide ; le ticket reste en `en-cours`).

**Ce qui change**
- `shared/utils/homeSections.ts` : `sectionBody` donne à chaque carte (la première de son occasion) un `who` (`me` : ma liste ou « à écrire », puis `heads` sans doublon dans la section) ; `ground` pour les occasions sans Secret Santa (carrousel en haut, ma liste en premier) ; boîtes, `writes` et `single` gardés quand il n'y a que ma liste (ou une seule autre).
- Composants : `home/Who.vue` (le bloc « Qui veut quoi ? », trait fin dans la carte, tuile « Personne ne voit ta liste », panneau `ListsReuseSheet` par `useListOccasion().start(slug)`), `home/MineHead.vue` (publiée : carré 52 px ; brouillon : pointillés gris, œil barré, « Brouillon », `aria-label` dédié ; à écrire : pointillés, « + » rouge, « À écrire »), `Head.vue` (64 px au moins), `ListIcon.vue` (52 et 38 px), `SantaCard.vue` (plus de ligne « Modifier/Publier/Écrire », plus de flux par jeton), `Section.vue`.
- `UiCarousel` : 12 px d'écart, jusqu'au bord (14 px dans la carte, 16 sur le fond), `scroll-snap`, dégradé de 16 % tant qu'il reste à défiler, marges négatives du rognage gardées, flèches gardées ; `shared/utils/carousel.ts` (`fitCut`) élargit de 24 px au plus la largeur minimale pour que le dernier élément visible soit coupé à moitié (sans cela, selon les prénoms, il tombait pile au bord).
- `HomeMine` : `draft`, `ideas`. Squelette (`Skeleton.vue`, partie `parties`) refait d'après `V3ChargementAccueil`. Jetons `--color-home-rule`, `--color-dash-*`, `--color-ring-*`. Clés `home.heads.mine*`, `toWrite`, `draft`, `home.hidden` en fr/en/de. Aucune clé supprimée : `home.mine.*` sert encore aux boîtes et à « Publier » de la tuile.
- Écarts : `ECARTS-MAQUETTES.md` (lignes fausses de 205/209/213 retirées, section 217) ; `ARBORESCENCE.md` ; question Q-095.

**Tests** : Vitest (`sectionBody`, `carousel`, `homeParties`) ; Playwright `home-panels.spec.ts` (chaque maquette ; carrousel : 64 px, 12 px, bord, élément coupé, dégradé, snap, sans barre, à 360 et 430 px, dans la carte et sur le fond), `lists-publish-draft`, `skeletons` ; passent aussi home, news, past-years, navigation, lists-reuse-entries, membership.

**Pas vérifié** : l'œil sur un vrai téléphone (captures Playwright seulement, lues à l'œil sur deux écrans) ; le geste au doigt et l'effet de `scroll-snap` ; l'allemand et l'anglais des nouveaux textes ; le rendu large ; `pnpm controle` ; les autres fichiers e2e qui lisent l'accueil (non relancés). Un serveur e2e d'une session précédente tournait sur le port 3100 : les tests ont été lancés sur le port 3190 (`E2E_PORT=3190 E2E_SKIP_BUILD=1 pnpm exec playwright test`).
