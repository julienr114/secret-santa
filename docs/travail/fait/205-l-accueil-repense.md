# 205 — L'accueil repensé : une occasion par panneau, ce que j'ai à faire

- **Dépend de** : 201 (le partage simple, en cours), 204 (choisir sa liste de cadeaux depuis le tirage), 206 (jamais « liste » ni « idée » seules)
- **Décision** : `docs/decisions/2026-12-02-une-liste-vit-dans-son-evenement.md` ; Julien, 2 décembre 2026, en dessinant
- **Migration** : non
- **Maquettes** : `V3AccueilOccasions`, `V3AccueilParticipante`, `V3AccueilGrandParent`, `V3AccueilDeuxListes`, `V3AccueilAvantTirage`, `V3AccueilApresNoel` (page « Accueil et connexion », première ligne). Remplacent `V3Accueil`, `V3AccueilAvantNoel`, `V3AccueilSansSecret`, `V3AccueilJeu` pour l'accueil.

## Objectif

Julien : certains ne comprennent pas ce qu'ils doivent faire sur l'accueil, et avec 201 toutes les listes de cadeaux d'une occasion sont visibles. L'accueil n'est plus rangé par événement mais par ce que j'ai à faire, dans l'ordre du temps : mon tirage, Devine qui, ce que j'organise, ma liste de cadeaux, et « Qui veut quoi ? ».

## La règle

`docs/spec/v3/accueil-et-creation.md`, « L'accueil » (réécrit le 2 décembre 2026). En bref :

- Une section par occasion dans l'ordre des dates, chacune dans un panneau teinté ; Noël 2026 en une seule section pour toutes les occasions de Noël.
- Un Secret Santa : carte blanche ; tuiles en dégradé doux (tirage corail, Devine qui vert, j'organise jaune), icône au trait, texte à gauche ; deux par ligne au plus ; « Lancer le tirage » pour l'organisateur avant le tirage ; ma liste de cadeaux de cette occasion dans la carte.
- Ma liste de cadeaux hors Secret Santa : boîte violette. Une occasion organisée sans Secret Santa : boîte jaune.
- « Qui veut quoi ? » : carrousel de têtes (icônes de compte), hors carte, qui déborde ; suivies d'abord.
- Une occasion à une seule liste de cadeaux : son panneau et la carte de la liste.
- Après la date (Q-009) : palmarès en tuiles dorées, « Revoir Noël 2026 ».
- Plus de lien vers la page d'une occasion depuis l'accueil (sauf pour l'organisateur, par sa tuile ou sa boîte).
- Jamais à qui j'offre.

## À faire

- [x] Le panneau, la carte de Secret Santa et ses tuiles, les boîtes, le carrousel : des composants à part (Nuxt UI 4, `Ui*`), réutilisables.
- [x] L'ordre des sections et le regroupement de Noël (la règle actuelle reste : catégorie Noël, même année).
- [x] Le carrousel : défilement horizontal au doigt, accessible au clavier (flèches), sans barre visible ; « Qui veut quoi ? » en titre ; l'ordre (suivies, j'offre ou du nouveau, prénom) ; sans doublon entre occasions.
- [x] Les états : avant le tirage, tirage fait, Devine qui (bientôt, à jouer, palmarès), après la date ; une seule tuile en ligne.
- [x] Trois langues, tournures neutres, textes courts (les tuiles sont petites).
- [x] Les tests : chaque maquette comme cas de test ; l'accueil ne contient jamais le prénom tiré.

## C'est fini quand

- [x] Les six maquettes sont à l'écran, sur téléphone (le rendu large n'est pas vérifié : l'application est mobile seulement, colonne `max-w-md`).
- [ ] `/controle` passe.

## Compte rendu

- **Fait** : l'accueil par panneaux (`app/components/home/Section.vue` et ses composants `SantaCard`, `Head`, `ListCard`, `WriteBox`, `Prepare` ; génériques `UiTonePanel`, `UiToneTile`, `UiFaces`, `UiCarousel`), la logique pure dans `shared/utils/homeSections.ts` (date d'un panneau, tuiles d'un Secret Santa, rangement d'un panneau, ordre des têtes, sans doublon) et `shared/utils/lines.ts`, `confetti.ts`. Le serveur (`server/database/homeParties.ts`, `lines.ts`) donne par occasion : les Secret Santa avec ce qu'il faut aux tuiles, ma liste, les listes des autres en têtes ; jamais le prénom tiré. Supprimés : `PartyCard`, `daysUntilChristmas`, « Plus tard », `home.manage`. Jetons de couleur de l'accueil dans `main.css`. Trois langues. `docs/ARBORESCENCE.md`, `ECARTS-MAQUETTES.md` à jour.
- **Décidé seul** (voir Q-078, Q-079) : pas de « Plus tard » ; « Le tirage · Pas encore fait » et « 8 participants » (aucune date de tirage ni « inscrit » dans les données) ; « Préparer » et « Reprendre » en boîtes ; « Écrire ma liste de cadeaux » seulement sans liste dans le panneau ; « 6 cadeaux » sous une tête (règle 206) ; décompte jusqu'à 60 jours, la date au-delà.
- **Questions posées** : Q-078, Q-079.
- **Tests** : Vitest (`homeSections`, `confetti`, `lines`, `homeParties`) ; Playwright `home-panels.spec.ts` (les six maquettes, le carrousel au clavier et sans barre, le prénom tiré absent de la page et de `/api/home`) ; `home`, `news`, `past-years`, `navigation`, `membership`, `email`, `skeletons`, `other-emoji`, `birthday-for`, `signup`, `invite`, `admin-edition` adaptés.
- **Pas fait / pas vérifié** : `/controle` (non lancé) ; le rendu large ; l'icône d'un événement n'est plus sur l'accueil (les maquettes n'en ont pas) ; le geste au doigt du carrousel n'est pas simulé (défilement natif `overflow-x`, vérifié par ses styles).
