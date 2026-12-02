# 209 — L'accueil : emojis, effet cliqué, « Qui veut quoi ? » en premier

- **Dépend de** : 205 (l'accueil repensé, fait)
- **Décision** : Julien, 2 décembre 2026, en dessinant
- **Migration** : non
- **Maquettes** : `V3AccueilOccasions`, `V3AccueilParticipante`, `V3AccueilGrandParent`, `V3AccueilDeuxListes`, `V3AccueilAvantTirage`, `V3AccueilApresNoel` (régénérées le 2 décembre au soir), la tuile du jeu y dit déjà « Qui m'offre ? » (ticket 210).

## Objectif

Les tuiles colorées de 205 rendent mal dans l'application, et « Qui veut quoi ? » est trop bas sur un Noël chargé.

## La règle

`docs/spec/v3/accueil-et-creation.md`, « L'accueil » (le style, le tableau des tuiles, ma liste de cadeaux). En bref :

- « Qui veut quoi ? » en premier dans chaque panneau, juste sous le titre.
- Une seule règle de fond : rose pâle `#fff3ee` dans une carte blanche, blanc posé sur le panneau. Aucune autre couleur de fond.
- Icônes : emojis sur un rond en dégradé vif à deux teintes, sans liseré blanc (pas le dessin des icônes de compte, pour ne pas confondre ; couleurs dans la spec) : ✉️ tirage, 🕵️ jeu, 📣 j'organise (plus de chapeau ni de roue), 🎲 lancer le tirage, 🏆 palmarès, 📝 écrire ma liste de cadeaux.
- Ma liste de cadeaux : l'icône de la liste (celle de sa page) dans un carré arrondi en dégradé. Sous-titre « Pour Léo, Zoé et moi », ou « 2 idées de cadeaux » si elle n'est que pour moi.
- Effet cliqué sur les tuiles et les boîtes : fond plus foncé (`#fbe1d6` pour une tuile), échelle 0,95, retour en 120 ms environ. Respecter `prefers-reduced-motion` (fond seul).
- « Écrire ma liste de cadeaux » : ✏️ sur rond violet ; le fond suit la règle.
- « Lancer le tirage » : tuile en ligne rose pâle comme les autres (plus de corail franc), 🎲, sous-titre corail.
- Le palmarès : tuile blanche à confettis, 🏆 sur rond vert, sous-titre vert (la couleur du jeu).
- Point rouge : inchangé (205).

## À faire

- [x] Style des tuiles et des boîtes, icônes emojis.
- [x] Icône de liste en carré arrondi sur l'accueil.
- [x] « Qui veut quoi ? » en tête de panneau.
- [x] Effet cliqué.
- [x] Les tests : les maquettes comme cas de test .

## C'est fini quand

- [x] Les six maquettes sont à l'écran, sur téléphone (en Playwright, viewport mobile ; pas d'appareil réel).
- [ ] `/controle` passe.

## Compte rendu

Fait (sans commit). Le style : un seul fond (`--color-tile` rose pâle dans une carte, boîte blanche sur le panneau, `--color-tile-pressed`, `--color-box-pressed`), `UiToneTile` réécrit (emoji sur rond en dégradé, `lucide` pour « Préparer », slot `icon` pour l'icône de liste, `plain` pour le palmarès à confettis), `HomeListIcon` (carré arrondi 36/40 px), jetons `tone-*`/`launch` et dégradés de 205 supprimés (`app/utils/tones.ts`). « Qui veut quoi ? » passe en tête de panneau (`Section.vue`). Ma liste dit « Pour … » ou « N idées de cadeaux » (`mineHomeLine`), son icône vient du serveur (`HomeMine.icon`). Point rouge avant la flèche (ou en haut à droite d'une demi-tuile), comme la note de conception. Les images de ✉️ 🕵️ 📣 🎲 🏆 ✏️ ajoutées à `public/emoji` (`homeEmojis.ts`).

Tests : Vitest (emojis des tuiles, `mineHomeLine`, `loadHome`, images d'emoji) ; `home-panels.spec.ts` vérifie par maquette les fonds, dégradés, emojis, ordre, effet cliqué (fond et échelle 0,95, et fond seul en `reduced-motion`). Passent : home-panels, home, organise-page, news, navigation, party, past-years, membership (un serveur chacun). Carrousel : le changement de Julien (`Carousel.vue`) est conservé, noté dans les écarts.

Écarts et questions : `ECARTS-MAQUETTES.md` (section ticket 209), Q-090. Pas fait : sous-titre corail de « Lancer le tirage » (aucune donnée), « Qui m'offre ? » (ticket 210). Non vérifié : rendu sur appareil réel, durée exacte du retour (120 ms réglé en CSS, non mesuré). `pnpm emoji:copy` est cassé avant ce ticket (import `#shared/i18n`) : les trois images ont été copiées à la main.
