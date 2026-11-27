# 126 — « Qui a fait ça, et pourquoi ? », et le café

- **Décidé par Julien le 25 novembre 2026** : les textes de la maquette `APropos` sont les bons ; pas de photo, le rond de la maquette suffit ; on arrive à la page par le menu de l'avatar, « À propos » ; l'adresse de contact et le lien du café sont en configuration, et Julien les donnera.
- **Vient de** : l'ancien plan, « Lot 33 » ; README 22.24
- **Dépend de** : rien ; se fait avec le 125 ou avant lui
- **Migration** : non
- **Maquettes** : `APropos` (ses textes sont validés), `MenuAvatarOuvert` (l'entrée « À propos »)

## Objectif

Une page publique dit qui a fait Under the Tree et pourquoi, donne un moyen d'écrire à Julien, et propose de lui offrir un café. Elle ne demande rien dans l'application et ne suit personne.

## À lire d'abord

- `docs/refonte/PLAN.md`, « Lot 33 » et ses points à relire (section 6)
- la maquette `APropos`

## À faire

- [x] **La page `/a-propos`**, publique, rendue côté serveur : l'icône et « Salut, moi c'est Julien », « Pourquoi j'ai fait ça », « Mon métier », « Un café ? », « Une idée, un souci ? Écris-moi ».
- [x] **Les textes sont ceux de la maquette `APropos`**, validés par Julien le 25 novembre 2026. Pas de photo : le rond de la maquette.
- [x] **« Mon métier »** : deux liens en texte, LinkedIn et GitHub, dont les adresses sont dans la configuration ; sans adresse, le lien ne s'affiche pas. Pas de logo de marque.
- [x] **Le code reste privé** : le lien GitHub mène au profil, jamais au dépôt. Vérifier avant la mise en ligne : le dépôt est privé ; aucune adresse du dépôt dans les pages, les emails ni les fichiers servis ; pas de fichiers `.map` servis au navigateur.
- [x] **« M'offrir un café »** : un lien vers le service de dons, dans un nouvel onglet (`rel="noopener"`). Son adresse est dans la configuration ; sans adresse, le bloc « Un café ? » ne s'affiche pas. Aucun script ni traceur du service.
- [x] **« Écris-moi »** : l'adresse de contact de la configuration, une adresse créée pour ça sur le domaine (Julien prévoit `bonjour@under-the-tree.party` ; il la donnera quand elle existe). **Jamais l'adresse personnelle de Julien.** Sans adresse, la ligne ne s'affiche pas.
- [ ] *(le pied de la page de présentation attend le ticket 125)* **Les liens vers la page** (le menu de l'avatar est fait ; le pied de la page de présentation attend le ticket 125) : en bas de la page de présentation (ticket 125) et dans **le menu de l'avatar**, une entrée « À propos » (`MenuAvatarOuvert`).
- [x] Trois langues, tests de parcours (la page sans session, chaque bloc absent quand son adresse manque), README 11 et 22.24 à jour.

## Hors périmètre

- Comment déclarer des dons : à voir par Julien avec un comptable.

## C'est fini quand

- [x] La page s'ouvre sans compte, dans les trois langues, avec les textes de la maquette, et le menu de l'avatar y mène.
- [x] Sans adresse de dons ni de contact dans la configuration, la page n'en parle pas.
- [x] `/controle` passe.

## Compte rendu

**Fait.** `/a-propos`, publique, rendue côté serveur, sans compte : l'icône de Julien (un rond, pas de photo), « Salut, moi c'est Julien », « Pourquoi j'ai fait ça », « Mon métier », « Un café ? », « Écris-moi ». L'entrée « À propos » est dans le menu de l'avatar, entre « Langue » et « Se déconnecter ». Les textes de la maquette `APropos` sont repris, dans les trois langues, sauf une phrase (voir plus bas).

**La configuration** : `NUXT_PUBLIC_LINKEDIN_URL`, `NUXT_PUBLIC_GITHUB_URL`, `NUXT_PUBLIC_COFFEE_URL`, vides ; l'adresse de contact est celle de `wrangler.toml`. Un bloc sans adresse n'est pas montré. `shared/utils/about.ts` (pure, testée) décide : une adresse est gardée si elle est en https ; GitHub doit être un profil (`github.com/nom`), jamais un dépôt (`github.com/nom/depot` est refusé) ; LinkedIn doit être sur `linkedin.com`. Aucun script ni traceur du service de dons : un simple lien, `rel="noopener"`, nouvel onglet.

**Le code reste privé** (vérifié) : aucun fichier `.map` dans `.output/public`, aucune occurrence du nom du dépôt dans le build servi, ni dans `package.json`. Le parcours `about.spec.ts` vérifie qu'aucun lien de la page ne mène à un dépôt et qu'aucun `.map` n'est servi. Le dépôt est privé : à confirmer par Julien sur GitHub, je ne peux pas le voir d'ici.

**Décidé seul**
- La phrase « un tirage que même l'organisateur ne peut pas regarder » devient « un tirage que la personne qui organise ne regarde pas, sauf en dernier recours » : l'accès de dernier recours existe (README 8.7) et le ticket 131 interdit « même l'organisateur ne voit pas » sans cette précision. Q-053.
- « Mon métier » garde son texte sans adresse ; « Tu as un projet ? Parlons-en. » et les boutons n'apparaissent qu'avec un profil.
- La page reste en cartes, comme la maquette (sans icône devant les titres ni espacement agrandi) : c'est une mise en page validée, pas un texte courant.

**Écarts** : quatre lignes dans `ECARTS-MAQUETTES.md`.

**Questions** : Q-053.

**Reste (pas à moi)** : le lien en bas de la page de présentation (ticket 125) ; les trois adresses (LinkedIn, GitHub, café), à donner par Julien.

**Contrôle** : lint, types, tests unitaires ; `about.spec.ts` (4 parcours) ; `pnpm controle --e2e` : tout est passé (270 parcours en trois parties, 1200 tests unitaires). Un premier passage a échoué sur `tabs.spec.ts` (le menu de l'avatar a une ligne de plus) : le test est corrigé.
