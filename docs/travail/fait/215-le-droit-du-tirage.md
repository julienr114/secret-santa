# 215 — Le droit du tirage : celui qui a tiré quelqu'un lit toujours sa liste de cadeaux

- **Dépend de** : 201 (fait, pas encore en production)
- **Avant** : la publication de `0063_v3_list_sharing_simple` et du code de 201 (`migrations-a-publier.md`). **Bloquant pour la mise en production.**
- **Décision** : Julien, 2 décembre 2026 (« on peut challenger » les deux cas que l'essai de `0063` ne couvre pas)
- **Migration** : non
- **Maquettes** : les écrans sans compte, `V3SantaSansCompte` (ma page par le lien personnel), `V3ListeTireeSansCompte` (la liste de qui j'ai tiré), `V3TirageFiniSansCompte` (après la fin) ; sinon la carte de résultat (`V3SantaRecto`, `V3SantaVerso`) et la liste filtrée (`V3ListeSurligne`).

## Objectif

Depuis 201, voir une liste passe par l'appartenance à l'occasion. Deux personnes perdent alors la liste de qui elles ont tiré, alors qu'elles doivent un cadeau :

1. **un participant sans compte**, qui la lisait par son lien personnel (`?p=`) : sans compte, il ne voit plus rien ;
2. **un participant que l'occasion ne compte plus comme actif** (parti, sans adresse) : avant, le tirage suffisait.

## La règle

`docs/spec/v3/listes.md`, « Le droit du tirage » (et une ligne dans `secret-santa.md`, « Du résultat à la liste »). En bref : en plus des membres, celui qui a tiré une personne lit la liste de cadeaux où elle figure, filtrée sur elle, en mode anonyme, **avec ou sans compte, membre ou non, même si la personne tirée a quitté l'occasion, jusqu'à la fin de ce Secret Santa** (Jour J + 14 jours). Liste publiée seulement (un brouillon reste invisible). Ne s'affiche pas dans « … la voit ».

## À faire

- [x] La lecture d'une liste : ajouter le droit du tirage aux règles d'accès (compte qui a tiré une des personnes de la liste dans un Secret Santa pas fini ; ou lien personnel `?p=` de ce participant).
- [x] Sans compte : depuis la carte de résultat ouverte par `?p=`, la liste filtrée s'ouvre ; rien d'autre (ni l'accueil, ni les autres listes). Cocher comme avant 201 par ce lien.
- [ ] Le droit tient si le participant n'est plus membre ou plus actif, et si la personne tirée a quitté l'occasion ou retiré sa liste. *(Fait pour : participant parti ou inactif, liste retirée de l'occasion tant qu'elle est publiée ailleurs, personne tirée inactive. **Pas fait** : une personne tirée qui a quitté l'occasion voit son adresse effacée, le droit ne la retrouve plus ; un participant parti n'est retrouvé que par son lien `?p=`. Q-096, sans migration.)*
- [ ] Les trois écrans sans compte, comme les maquettes *(la liste et « Ce Secret Santa est fini » : faits ; ma page : seule la barre du haut, la maquette reposant sur 212 et 218, Q-097)* : « Se connecter » en haut, pas de barre du bas ; « Écrire ma liste de cadeaux » mène à la connexion ; la liste sans « Toute la liste » ; « Ce Secret Santa est fini » après la fin (`listes.md`, « Les écrans sans compte »).
- [x] Le droit s'éteint à la fin du Secret Santa (la même fin que « Après la date », Q-009).
- [x] Un brouillon n'est pas ouvert.
- [x] Les tests : les deux cas de `migrations-a-publier.md` ; un participant sans compte lit et coche ; un participant parti lit ; après la fin, refus ; un brouillon, refus ; un non-participant sans compte, refus ; l'accueil d'un lien `?p=` ne montre pas d'autre liste.
- [ ] Refaire l'essai de `0063` sur un export du jour (copie, lecture seule) en comptant aussi ces deux cas : aucun participant ne perd la liste de qui il a tiré. *(Au coordinateur : Claude Code n'accède jamais à la base distante, ni pour l'export.)*

## C'est fini quand

- [ ] Les deux cas de `migrations-a-publier.md` sont couverts par des tests *(fait : `drawRight.test.ts`, `lists-draw-right.spec.ts`)* et par l'essai sur l'export *(au coordinateur)*.
- [ ] `/controle` passe.

## Compte rendu

**Ce qui est fait**

- **Une seule règle, pure** : `drawnPeopleOf` (`server/utils/listAccess.ts`, test à côté) dit de qui je lis la partie : celles des personnes que j'ai tirées, dans un Secret Santa tiré et pas fini, qui figurent sur la liste, si elle est publiée (brouillon : rien). `listArrival` prend `drawn` : la porte d'accès commune est `listOfLink` (`server/http/listLink.ts`), qui ajoute le droit aux trois autres (teneur, membre, public) et rend `only`, les comptes dont on lit la partie (`null` : toute la liste). Aucun cas dispersé : tous les gestes par lien passent par elle.
- **Lecture** (`server/database/anonymous.ts`, `drawnOnList`) : par l'adresse du compte **ou** par la participation que `?p=` atteste (signée), avec ou sans compte, membre ou non, actif ou non ; le tirage est déchiffré là, pour celui qui tire seul, et seuls sortent les comptes de personnes **de cette liste** (jamais qui tire qui, ni dans quel Secret Santa). Fin : `yearsOver` (`server/database/years.ts`) réutilise `yearIsOver`, la règle d'« Après la date » et des écritures `year_over` (Q-098).
- **Le document** (`visitorDocument(…, only)`) ne contient que la partie de la personne tirée (les autres personnes et leurs idées n'y sont pas), sans bandeau d'année passée, avec `viaDraw`. Cocher et « J'offre autre chose » : même porte plus `requireReach` (404 pour une autre personne de la liste) ; « Suivre » refusé (403). `?p=` accompagne aussi les coches, le mode et « J'offre autre chose » (`from`), si bien qu'un compte créé en route avec une autre adresse coche (Q-099).
- **Après la fin** : le lien personnel d'un Secret Santa fini, sur une liste que rien d'autre n'ouvre : 403 `secret_santa_over`, qui ne dit rien de la liste ; l'écran « Ce Secret Santa est fini » (`list-over`) avec « Se connecter ». Sans `?p=`, rien de changé (401).
- **La carte du résultat** (`receiverListOf`) montre la liste **publiée où la personne tirée figure**, dans n'importe quelle occasion, et plus seulement celle qu'elle tient dans l'occasion du tirage ; sans compte, seulement ce que le droit ouvre.
- **Écrans** : `UiSignInLink` (« Se connecter », bouton à bordure, nom à gauche) sur la liste ouverte par le droit sans compte et sur `/p/[jeton]` sans compte ; pas de barre du bas (elle n'y était déjà pas) ; liste : « Tu vois la partie d'Inès, à qui tu offres un cadeau. », ni « Toute la liste », ni cloche, ni « Tenue par », mode anonyme activé et grisé sans compte ; la connexion de la coche garde `anonyme` et `p` (`useListFrom.ts`) et les rend au lien reçu.
- **Trois langues** : `lists.visitor.drawnPart`, `lists.sharing.closed.over.*` (fr, en, de). Rien à supprimer : l'ancien droit « celui qui m'a tiré » avait déjà disparu avec 201.

**Tests**

- Vitest : `listAccess.test.ts` (la règle et `listArrival`), `drawRight.test.ts` (base réelle, tirage chiffré : sans compte par le lien, parti, par l'adresse, un participant ne lit **pas** la partie d'un autre, qui n'a tiré personne de la liste, inconnu, avant le tirage, brouillon, liste retirée d'une occasion mais publiée ailleurs, fin au Jour J + 14 jours et le lendemain, fermé, le document ne contient que la partie tirée). 1583 tests passent.
- Playwright : `lists-draw-right.spec.ts` (8 parcours, un seul serveur) : la carte et la liste sans compte, les trois écrans, le lien d'un autre ou falsifié refusé (401), l'accueil et les listes sans accès, la coche par le lien par un compte créé en route, une autre liste fermée, un brouillon fermé, un participant devenu inactif, la fin et « Ce Secret Santa est fini ». Passent aussi, après le changement : `lists-draw`, `lists-anonymous`, `lists-sharing`, `hints`, `lists-link`, `lists-link-only`, `first-idea`, `language`, `lists-tick-at-once`, `lists-live`, `lists-isolation`, `lists-single`, `participant`, `navigation`, `reports`.

**Écarts avec les maquettes** : `docs/refonte/ECARTS-MAQUETTES.md`, section « Le droit du tirage : les écrans sans compte ». `docs/ARBORESCENCE.md` à jour.

**Questions posées** : Q-096 (une personne qui quitte perd son adresse : le droit ne retrouve plus une personne tirée partie, et un participant parti n'est retrouvé que par son lien), Q-097 (ma page sans compte repose sur 212 et 218), Q-098 (la fin du Secret Santa, par l'année), Q-099 (ce que le droit permet).

**À la main, par Julien** (et le coordinateur) : l'essai de `0063` sur un export du jour, en comptant ces deux cas ; Q-096 à Q-099 ; l'écran sans compte dans le navigateur sur un téléphone.

**Pas vérifié** : la page `/p/[jeton]` sans compte et les trois écrans à l'œil (les captures n'ont pas été comparées aux maquettes, seulement les textes et la structure dans les parcours) ; `pnpm controle` n'a pas été lancé ; l'essai sur l'export du jour ; les assistants (aucun outil ne lit par le droit : `assistant.md`) ; le chemin « personne tirée partie » (Q-096) n'a pas de test, puisqu'il n'est pas couvert.
