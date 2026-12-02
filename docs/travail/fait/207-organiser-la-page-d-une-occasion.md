# 207 — « Organiser » : la page d'une occasion, pour l'organisateur seul

- **Dépend de** : 205 (l'accueil n'y mène plus)
- **Maquettes** : `V3Organiser` (avec un Secret Santa), `V3OrganiserSansSecret` (page « Organisateur · événement », première ligne). Remplacent `V3Fete`, `V3FeteOrganisateur`, `V3FeteAnniversaire` ; `V3FeteReglages` est fondu dedans.
- **Migration** : non

## Objectif

Julien, 2 décembre 2026 : « est-ce que cette page, elle a du sens ? ». Pour un membre, tout ce qu'elle montrait est sur l'accueil repensé (tirage, Devine qui, listes de cadeaux) ou dans « Les événements passés ». Il ne restait que ce qui sert à organiser.

## La règle

- **Seul l'organisateur ouvre la page d'une occasion**, renommée **« Organiser »** (petit titre), avec le nom de l'occasion en grand et sa date.
- On y arrive par la boîte jaune « Tu organises Chez Mamie » de l'accueil, ou depuis le suivi d'un Secret Santa (tuile « J'organise »).
- Dedans, dans cet ordre :
  1. **Le Secret Santa de l'année** : une carte (titre, « Tiré le 28 nov. »), les tuiles « Le suivi » (jaune, « 6 sur 8 ont vu ») et « Devine qui » (vert), « Les réglages du Secret Santa ». Puis « + Un autre Secret Santa ». Sans Secret Santa : la boîte corail « Créer un Secret Santa · Chacun tire au sort à qui il offre ». « Préparer Noël 2027 » prend cette place l'année suivante.
  2. **Les membres** : les icônes l'une sur l'autre et « 12 membres » (ouvre `V3FeteMembres`), « Inviter quelqu'un · Un lien à envoyer, ou une adresse email ».
  3. **L'occasion** : Date, Catégorie, « Revient chaque année » (interrupteur), « Les années passées · 2025, 2024 ».
  4. **« Supprimer Famille Camille »** · « Pour tous ses membres », en rouge.
- **« L'occasion » et « Supprimer » sont les listes pleine largeur des réglages** (le dessin de `V3FeteReglages` : fond blanc d'un bord à l'autre, traits en haut et en bas, une icône en pastille, « Revient chaque année » avec son interrupteur), pas des cartes (Julien, 2 décembre 2026).
- **Pour un membre, plus de page d'occasion.** « Quitter Famille Camille » passe dans la page de mon Secret Santa et dans le menu « … » de ma liste de cadeaux de l'occasion (à dessiner si besoin). La liste des membres reste à l'organisateur (c'était déjà la règle Q-029).

## Les liens qui menaient à la page d'une occasion

À repasser (spec et code) : `navigation.md` (parents par défaut : « son événement » → l'accueil pour un membre, « Organiser » pour l'organisateur ; la ligne « Supprimer un Secret Santa pas encore tiré »), `lignes.md` (l'en-tête d'une carte, « Les autres lignes de la page d'un événement »), `listes.md` (« La liste d'un autre membre » : la pastille de l'occasion ne ramène plus nulle part pour un membre ; elle disparaît), `regles-d-ecran.md` (l'en-tête d'une carte d'événement), `fete.md` (« La page d'un événement »), `categories.md` si besoin.

## À faire

- [x] La page « Organiser » (deux maquettes), réservée aux organisateurs ; un membre qui arrive sur son adresse retourne à l'accueil.
- [x] Les réglages de l'occasion fondus dans la page (plus d'écran « Réglages de l'événement » à part).
- [x] « Quitter » pour un membre : dans la page de son Secret Santa et dans le menu « … » de sa liste de cadeaux de l'occasion.
- [x] Les liens listés plus haut, dans le code. La spec n'est pas touchée par Claude Code : ce qu'elle doit réécrire est en Q-085.
- [x] Trois langues, tournures neutres ; règle du ticket 206.
- [x] Les tests : un membre n'ouvre pas la page ; l'organisateur y arrive par la boîte de l'accueil et par le suivi.

## C'est fini quand

- [x] Les deux maquettes sont à l'écran.
- [x] Plus aucun lien d'un membre vers la page d'une occasion.
- [ ] `/controle` passe.

Validé par Julien le 2 décembre 2026 (« parfait »).

## Compte rendu

**Fait.** « Organiser » (`app/pages/e/[slug]/index.vue`, `app/components/party/`) : petit titre, nom, date ; la carte du Secret Santa de l'année (« Le suivi », « Devine qui » si l'organisateur joue, « Tiré le … », « Les réglages du Secret Santa »), « Un autre Secret Santa », la boîte corail sans Secret Santa, « Préparer Noël 2027 » à sa place l'année suivante ; les membres et « Inviter quelqu'un » ; « L'occasion » (catégorie, date, « Revient chaque année », « Les années passées ») ; « Supprimer … » (super-admin). `GET /api/parties/[slug]` est réservé à l'organisateur ; un membre sur l'adresse retourne à l'accueil. L'écran de réglages est supprimé, `/e/[fête]/reglages` mène à la page (`gonePathOf`). « Quitter Famille Camille » : `GET /api/parties/[slug]/leave` (ce que le panneau dit), rangée dans la page de mon Secret Santa et dans « Réglages de la liste de cadeaux ». Plus de lien d'un membre vers la page : pastille de l'occasion d'une liste et `?depuis=` retirés, le résumé par email ouvre l'accueil. Retirés : `UiOrganiseRow`, `sameName`, des clés de texte (`party.settings`, `party.lists.titleSomeone`/`none`, `party.reglages.party`/`short`, `adminGroup.dashboard.deleteGroup`). Trois langues. Tests : Vitest (`leaveNotes`, `organiseTiles`, `loadLeaveFacts`, `gonePathOf`), Playwright `organise-page.spec.ts` plus les specs existantes adaptées.

**Décidé seul** (Q-080 à Q-085, écarts dans `ECARTS-MAQUETTES.md`) : « Pour » et « Organisateurs » gardés ; suppression pour le super-admin seul ; « Les années passées » ouvre la plus récente ; « Inviter quelqu'un » comme « Ajouter quelqu'un » de « Membres » ; « Quitter » dans les réglages de la liste (pas de menu « … »). L'entrée « depuis l'occasion » de la reprise d'une liste (204) n'existe plus que par la boîte violette de l'accueil ; ses tests passent par l'API.

**Pas vérifié** : `/controle` (non lancé), les e2e hors des fichiers touchés, les autres langues à l'écran, le rendu sur un vrai téléphone.
