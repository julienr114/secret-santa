# 193 — Un choix dans un panneau : toucher suffit

- **Dépend de** : aucun
- **Migration** : non
- **Maquette** : `V3ChoixLangue`

## Objectif

Julien, le 30 novembre 2026 : pour changer de langue, il faut cocher la langue puis confirmer. Ce n'est pas naturel. Toucher la langue doit suffire, comme un bouton dans une liste. La règle vaut pour tous les panneaux du même genre (`UiChoiceSheet`).

## À lire d'abord

- `docs/spec/v3/regles-d-ecran.md`, « Un choix dans un panneau : toucher suffit »
- `app/components/ui/ChoiceSheet.vue` et ses neuf usages : `AppMenu.vue` (la langue), `compte/index.vue` (la langue des emails), `admin/PersonFields.vue`, `admin/[slug]/editions/[id]/reglages.vue`, `admin/[slug]/editions/[id]/message.vue`, `e/[slug]/reglages/index.vue` (deux), `e/[slug]/membres/[id].vue`, `p/[token]/liste.vue`, et le guide de style

## À faire

- [x] **`UiChoiceSheet` devient une liste de boutons** : une ligne par choix (56 px de haut au moins, un trait fin entre deux), toucher une ligne émet le choix et ferme le panneau. Plus de bouton radio, plus de « Valider », plus d'« Annuler » ; le panneau se ferme en le glissant ou en touchant à côté, sans rien changer.
- [x] **Le choix en cours** : texte en gras rouge foncé, coche rouge à droite, `aria-current="true"` ; les lignes sont de vrais `<button>`, joignables au clavier, la première qui a le focus est le choix en cours.
- [x] **La langue** (menu de l'avatar, « Mon compte ») : toucher une langue la met tout de suite (et l'enregistre pour le compte), le panneau se ferme, un message court le dit dans la nouvelle langue si l'écran le fait déjà.
- [x] **Les autres usages** : vérifier un par un qu'aucun ne déclenche quelque chose qu'on ne défait pas (un envoi, une suppression) ; si l'un le fait, il garde une confirmation hors du panneau. Le dire dans le compte rendu.
- [x] Le guide de style suit. Trois langues : les textes « Valider » et « Annuler » du panneau qui ne servent plus sont retirés s'ils ne servent nulle part ailleurs.
- [x] Les tests : la langue change en un toucher ; un autre usage, un toucher change la valeur et ferme le panneau ; fermer sans toucher ne change rien.

## C'est fini quand

- [x] Changer de langue se fait en un toucher, partout.
- [x] `/controle` passe.

## Compte rendu

**Fait le 30 novembre 2026.** `UiChoiceSheet` (`app/components/ui/ChoiceSheet.vue`) est une liste de boutons : une ligne par choix (56 px au moins, un trait fin entre deux), toucher une ligne émet `choose` puis ferme le panneau. Plus de bouton radio, de « Valider » ni d'« Annuler » ; il se ferme en le glissant, en touchant à côté ou avec « Échap », sans rien changer. Le choix en cours est en gras rouge foncé avec une coche rouge à droite et `aria-current="true"` ; les lignes sont de vrais `<button>`, et la ligne en cours reçoit le focus à l'ouverture. Les props `validate-label`, `cancel-label`, `error` et `loading` et l'événement `validate` n'existent plus ; la clé `participant.myList.which.continue` (« Continuer ») est retirée dans les trois langues (`common.actions.validate` et `cancel` servent encore ailleurs).

**Les neuf usages**, un par un : aucun ne déclenche quelque chose qu'on ne défait pas, donc aucun ne garde de confirmation hors du panneau.
1. `AppMenu` (la langue de l'interface) : change l'adresse et le cookie ; rien n'est envoyé ; choisir la langue en cours ne fait rien.
2. `compte/index.vue` (la langue des emails de mon compte) : un réglage du compte, enregistré tout de suite, qui se rechange d'un geste.
3. `admin/PersonFields.vue` (la langue d'une personne dans un formulaire) : change le brouillon du formulaire, enregistré seulement par le bouton du formulaire.
4. `reglages.vue` d'un Secret Santa (« Éviter la même personne ») : une règle du tirage à venir, changeable tant qu'il n'a pas eu lieu.
5. `message.vue` (la langue d'une personne pour son message) : change la langue de ses messages ; rien n'est envoyé ; l'échec passe par un message d'erreur.
6. `e/[slug]/reglages` (la catégorie) : un réglage de l'événement, sans envoi.
7. `e/[slug]/reglages` (« Pour qui ») : un réglage de l'événement, sans envoi ; l'ancien choix d'un autre organisateur reste s'il n'a pas changé.
8. `e/[slug]/membres/[id]` (la langue d'un membre) : enregistrée avec « Enregistré » ; rien n'est envoyé.
9. `p/[token]/liste` (« Quelle liste pour ton Secret Santa ? ») : toucher une liste l'ouvre ; toucher « Une nouvelle liste » en crée une, un brouillon vide qui disparaît si on le quitte sans rien écrire ; fermer sans toucher ramène à son Secret Santa, comme avant.
Le guide de style montre le panneau sur le même modèle.

**Décidé seul**
- L'événement émis est `choose` (et non plus `validate`), pour dire qu'on a touché une ligne.
- Toucher la ligne déjà en cours émet quand même le choix (la liste du Secret Santa en a besoin : sa liste par défaut s'ouvre en la touchant) ; les écrans qui n'ont rien à faire d'un choix inchangé le disent eux-mêmes (la langue de l'interface, celle du compte, celle d'une personne).
- La langue de l'interface (menu de l'avatar) ne s'enregistre pas pour le compte : elle est dans l'adresse (ticket 189) ; c'est « Mon compte » qui enregistre la langue des emails, comme avant.
- Pas de message « Langue changée » : les écrans de la langue ne le font pas aujourd'hui.

**Écarts avec la maquette** : deux lignes dans `docs/refonte/ECARTS-MAQUETTES.md` (mot d'aide et icône possibles sur une ligne ; poignée et titre de `UiSheet`).

**Tests** : `design.spec.ts` (la ligne en cours, fermer avec « Échap » ne change rien, toucher change et ferme), `language.spec.ts` (la langue en un toucher), `lists-draw.spec.ts` (la liste choisie s'ouvre au toucher), `birthday-for.spec.ts` (« Pour qui » en un toucher). Aucune fonction pure n'en sort : pas de test Vitest de plus.

**Questions** : aucune. **Migration** : aucune.

**Contrôle** : `pnpm controle --e2e` passé le 30 novembre 2026 (1332 tests unitaires, 330 parcours en trois parties), au premier passage.
