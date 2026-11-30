# 195 — Des tests stables, et rapides

- **Dépend de** : aucun
- **Migration** : non
- **Maquettes** : aucune

## Objectif

`pnpm controle --e2e` est le garde-fou avant chaque commit. Du 28 au 30 novembre 2026, il a **échoué plus d'une fois sur trois** sans qu'aucun code ne soit en cause, et sa durée a monté. Chaque échec coûte un passage de plus (5 à 8 minutes) et pousse à « corriger le test » sans savoir si l'application avait un défaut. On veut un contrôle **qui échoue seulement quand quelque chose est cassé**, et **qui dure moins longtemps**.

## Ce qu'on a trouvé (constaté, pas supposé)

- **Le contrôle complet** : 1332 tests unitaires et 330 parcours Playwright ; une construction (~25 s) ; **trois serveurs en parallèle** (`E2E_SERVERS=3`, un travailleur par serveur, `scripts/e2e.ts`, `playwright.config.ts`). Les trois parties durent entre **3,5 et 6,6 minutes** selon la charge de la machine : le contrôle complet entre 4 et 8 minutes.
- **Aucun filet** : `retries: 0` hors CI, délai de 60 s par test. Un échec isolé arrête tout.
- **Les échecs sous charge du 28 au 30 novembre**, tous passés seuls, un par un, tous corrigés **côté test** :
  - `lists.spec.ts` : « a document left empty is not kept » (le brouillon n'était pas encore chargé quand on quittait) ; « a list is written in its document » (la flèche du clavier avant que le champ ait le focus) ; « Mes proches » (la page lue avant la réponse de la suppression envoyée en quittant la liste) ;
  - `lists-several.spec.ts` (une autre personne lit une idée avant qu'elle soit enregistrée), `invite.spec.ts` (l'accueil lu avant la session), `language-address.spec.ts` (l'attribut `lang` lu avant sa mise à jour) ;
  - `admin-dashboard.spec.ts` (un compteur qui change pendant que d'autres parcours créent des comptes) ;
  - **`first-name.spec.ts` (« every other page sends a proved address back to its first name ») : la cause n'a pas été trouvée.** Une fois, après avoir donné son prénom, on arrivait sur l'accueil au lieu de la page demandée.
- **Le motif commun** : un test lit un état **asynchrone** (une écriture du serveur, un focus, un attribut, une session) **sans l'attendre**. Sur une machine rapide ça passe ; sous charge, non.
- **Deux défauts de l'application** y ont été vus en passant (à vérifier, ils ne sont pas tous des défauts de test) : quitter une liste vide **avant qu'elle soit chargée** la laisse en brouillon ; une suppression envoyée en quittant une page peut être **lue trop tôt** par la page suivante.
- `pnpm seed:v3` est cassé (ticket 194), donc les données d'essai ne sont pas un point d'appui sûr.

## À faire

- [ ] **Mesurer d'abord**, dans le compte rendu, avant tout changement : la durée de chaque partie, de la construction, des tests unitaires ; les **20 parcours les plus lents** (rapporteur `json` ou `list` de Playwright) ; la répartition des fichiers entre les trois serveurs (par nombre de fichiers aujourd'hui : est-elle équilibrée en durée ?) ; combien de temps chaque partie passe à attendre (`waitForTimeout`, `networkidle`, `timeout`).
- [ ] **Un rapport des tests instables** : lancer la suite complète **au moins 5 fois d'affilée** sur une base neuve, noter chaque échec (fichier, ligne, message). La liste de départ est celle ci-dessus ; le rapport dit ce qui est instable **vraiment**.
- [ ] **Trouver la cause de `first-name.spec.ts`** (« every other page… »), sans l'écarter : reproduire sous charge (par exemple en lançant le fichier pendant qu'une autre partie tourne), lire la trace, conclure : défaut de l'application (la session ou `next` perdus après la création du compte, `app/pages/prenom.vue`, `useFirstNameMutation`) ou défaut du test. Si c'est l'application, la corriger et le dire.
- [ ] **Les deux défauts vus en passant** : le brouillon vide laissé quand on quitte avant le chargement, et la suppression lue trop tôt : décider pour chacun s'il faut changer l'application ; si oui, le faire avec son test, sinon écrire pourquoi.
- [ ] **Une règle pour les tests**, écrite dans `docs/travail/README.md` ou dans un fichier de règles des tests, et **tenue par un garde-fou** (une règle de lint ou un test) : aucune lecture immédiate d'un état asynchrone (`expect(await …)` sur du DOM, d'un attribut, d'une réponse d'API qui suit un geste) ; on attend (`expect(locator)`, `expect.poll`, `waitForResponse`). Des **aides communes** dans `tests/e2e/helpers.ts` pour les cas qui reviennent (attendre qu'une écriture soit enregistrée, taper dans un champ qui a pris le focus, se connecter par l'API).
- [ ] **Rendre le contrôle plus rapide**, chaque gain mesuré : équilibrer les parties **par durée mesurée** (pas par nombre de fichiers) ; se connecter par l'API ou par un état de session partagé au lieu de l'interface quand le parcours ne teste pas la connexion ; retirer les attentes fixes ; ne pas reconstruire l'application quand rien n'a changé ; lancer les tests unitaires en parallèle des parcours si la machine le permet ; chercher les parcours qui font par l'interface ce que l'API ferait ; **un budget** : le contrôle complet **sous 5 minutes** sur la machine de Julien, sans changer ce qui est testé.
- [ ] **Un filet qui ne cache rien** : si on ajoute un nouvel essai (`retries: 1`), le contrôle **imprime les tests qui n'ont passé qu'au second essai** et **échoue** s'il y en a plus d'un certain nombre, pour qu'un test instable se voie au lieu de se perdre. Sinon, ne pas en ajouter.
- [ ] **Le script de contrôle** (`scripts/controle.ts`, `scripts/e2e.ts`) dit à la fin, pour chaque échec : le fichier, la ligne, le message, et la commande exacte pour le relancer **seul avec la même base** (les parcours de `lists.spec.ts` dépendent les uns des autres : un `-g` seul peut échouer pour une autre raison).
- [ ] **Les tests qui dépendent d'un ordre** (par exemple `lists.spec.ts`, où « Mes proches » suppose les listes d'un test précédent) : les rendre indépendants, ou le dire au début du fichier.

## Hors périmètre

- Changer ce que les parcours vérifient, sauf pour retirer ce qui est fragile sans rien vérifier de plus.
- Supprimer des tests pour gagner du temps.
- Changer l'application, sauf pour un vrai défaut trouvé (à lister dans le compte rendu ; un défaut gros va dans son propre ticket).

## C'est fini quand

- [ ] **Cinq passages complets d'affilée sans aucun échec**, sur la machine de Julien, avec la même base neuve à chaque fois.
- [ ] Le contrôle complet dure **moins de 5 minutes** (ou le compte rendu dit pourquoi pas, avec les mesures).
- [ ] La cause de `first-name.spec.ts` est trouvée et notée.
- [ ] La règle des lectures asynchrones est écrite et tenue par un garde-fou.
- [ ] `/controle` passe.

## Compte rendu

À remplir par Claude Code à la fin : les mesures avant et après, la liste des tests instables, les défauts de l'application trouvés, ce qui est décidé seul.
