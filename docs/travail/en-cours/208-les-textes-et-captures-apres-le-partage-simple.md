# 208 — Les textes et les captures après le partage simple

- **Dépend de** : 201 (fait) ; les captures `santa` et `home` attendent 207 et 205
- **Migration** : non
- **Maquettes** : `Landing`, `LandingDesktop` (textes et captures, mis à jour par Claude dans la foulée)

## Objectif

Audit du 2 décembre 2026 (Julien : « s'il faut changer des wordings par rapport au changement de fonctionnement ; le MCP ; la landing page surtout »). Ce qui reste hors des écrans des tickets 204, 205, 206, 207.

## La page de présentation (`shared/i18n/locales/*/landing.ts`)

| Clé | Aujourd'hui | Devient |
|---|---|---|
| `ideas.text` (fin) | « Pour tout le monde, ou juste pour celui qui l'a tiré. » | « Celui qui t'a tiré saura quoi t'offrir. » |
| `lists.p4` | « Invités une fois, les proches retrouvent toutes les listes de cadeaux. » | « Toutes les listes de cadeaux de la fête, au même endroit. » |
| `also.yearly.text` | « Les événements, les exclusions et les anciens tirages restent. » | « Les occasions, les exclusions et les anciens tirages restent. » |

Trois langues, tournures neutres.

## Les captures (`public/landing/*-{fr,en,de}.jpg`)

| Capture | Quoi faire | Quand |
|---|---|---|
| `list` | La refaire : la barre du haut est celle du 201 (« 21 personnes la voient » ou « Famille Camille la voit », la flèche, « Copier le lien »), plus « Modifier » | **maintenant** |
| `santa` | La remplacer par **le résultat d'un tirage** (« Tu offres un cadeau à Inès » et sa liste de cadeaux) : la page de l'occasion qu'elle montre disparaît pour un membre (207). `shots.santa` : « Un tirage, sur le téléphone de chacun » | **avec 207** |
| `home` | La refaire : l'accueil repensé (205) ; aujourd'hui elle dit encore « seul celui qui t'a tiré la voit » | **après 205** |
| `bylink`, `palmares` | rien | — |

Garder le format actuel (2x, `bars.json` à jour pour la couleur de la barre d'état et du bas).

**Le modèle à suivre** : la maquette `LandingDesktop` montre déjà, dans ses téléphones, les nouveaux écrans tirés des maquettes (`TelV3AccueilOccasions` pour l'accueil, `TelV3PartageMembres` pour la liste de cadeaux, `TelV3TirageVersListe` pour le résultat d'un tirage). Les captures de l'app doivent leur ressembler, une fois 205, 201 et 207 livrés. Le script `pnpm landing:captures` ouvre ces pages-là ; `shots.*` (les textes alternatifs) suivent.

## La doc du serveur MCP (`/ia/outils`, `docs/spec/v3/ia-la-doc.md` et sa page)

- « Les mots » : « Liste » → **« Liste de cadeaux »** ; « Événement : … Ses membres voient les listes qui y sont partagées » → **« Occasion : un Noël, un anniversaire… Ses membres voient les listes de cadeaux publiées pour elle. Elle peut avoir des Secret Santa. »** Les noms d'outils (`*_event`, `eventId`) ne changent pas.
- `list_my_lists` : « Les listes de cadeaux que tu tiens, de cette année et d'avant, et qui voit chacune (brouillon, les membres, quiconque a le lien) ».
- Partout dans la page : « liste » seul → « liste de cadeaux » (ticket 206).
- Les outils eux-mêmes : rien (déjà à jour avec 201).

## L'application, hors des écrans de 204, 205, 207

- `notify.ts` `openParty` « Ouvrir l'événement » : avec 207, un membre n'a plus de page d'occasion ; le lien mène à l'accueil (membre) ou à « Organiser » (organisateur), et le texte devient « Ouvrir l'application » / « Organiser ».
- `lists.ts` `titlePlaceholder`, `titleLabel` « Nom de l'événement » (le titre d'une liste de cadeaux) → « Nom de la liste de cadeaux ».
- `lines.ts` « aussi dans {count} autre(s) événement(s) » → « aussi dans {count} autre(s) occasion(s) ».
- `news.ts` « L'événement a été supprimé » : peut rester (nom commun) ; à revoir avec 207 si la page change de nom.
- `party.ts`, `home.ts` (« Réglages de l'événement », « Quitter cet événement », « Gérer l'événement ») : partent avec 205 et 207.

## C'est fini quand

- [x] Les textes ci-dessus sont changés, trois langues.
- [x] `list` est refaite ; `home` aussi (205 est fait).
- [ ] `santa` : pas refaite, il faut cliquer « Découvrir » (interdit en démo) : Q-086.
- [x] La page `/ia/outils` suit `ia-la-doc.md`.
- [ ] `/controle` passe.

Validé par Julien le 2 décembre 2026.

## Compte rendu

- **Textes de la présentation** : `ideas.text`, `lists.p4`, `also.yearly.text` selon le tableau, trois langues (allemand : « Wer dich gezogen hat, weiß, was dir gefällt. », neutre). `shots.home` et `shots.list` décrivent les nouvelles captures ; `shots.santa` inchangé (sa capture l'est aussi).
- **Doc MCP** : `/ia/outils` gagne le mot « Occasion » (`event` dans les outils) ; « Liste de cadeaux » dit ses trois états ; `list_my_lists` dit qui voit chaque liste ; `list_lists_shared_with_me` dit « par tes occasions ». Les outils, `assistantDoc.ts` et `llmsTxt.ts` (déjà en « gift list ») ne changent pas. `list_my_events` et « 2 événements » restent « événements », comme `ia-la-doc.md`. Un écart avec la spec : la page dit « publier une liste de cadeaux » (la spec : « partager »), gardé car c'est le mot de l'écran.
- **Application** : `notify.summary.openParty` devient « Ouvrir l'application » (le lien menait déjà à l'accueil ; le serveur ne sait pas si le destinataire organise, donc pas de variante « Organiser ») ; `lists.doc.titleLabel` et `titlePlaceholder` « Nom de la liste de cadeaux » ; `lines` « autre(s) occasion(s) » (de : « Anlass/Anlässen ») ; `news.party_deleted` inchangé (nom commun). `party.ts` et `home.ts` : plus rien à ôter pour ce ticket.
- **Captures** : `list-*` et `home-*` refaites sur un serveur local jetable (build neuve, `e2e-server.sh` sur le port 3300, base `.wrangler/e2e-3300`, `seed:v3`, liste de Camille publiée pour les membres par l'API, aucun super-admin, serveur arrêté ensuite). `home` est l'accueil de Hugo. `scripts/landing-captures.ts` ne prend plus `santa` et lit la liste « Famille… » publiée ; `bars.json` relu (couleurs inchangées). `santa` n'est pas refaite : Q-086. Les écarts sont dans `ECARTS-MAQUETTES.md`.
- **Tests** : `ia-pages.spec.ts` vérifie les mots « Liste de cadeaux » et « Occasion » ; `ia-pages` et `landing-buttons` (15) passent. `pnpm lint`, `pnpm typecheck`, `pnpm test` (1518) passent. `/controle` non lancé.
- **Non vérifié** : les e2e hors de ces deux fichiers ; les captures en anglais et en allemand n'ont été regardées qu'en anglais (home français).
