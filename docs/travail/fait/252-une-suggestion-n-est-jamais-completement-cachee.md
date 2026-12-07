# 252 · Une suggestion n'est jamais complètement cachée

## Pourquoi

Julien, 7 décembre 2026, en réponse à Q-115 (ticket 249, fait) : « C'est jamais complètement caché, en fait. » Ce que voit la liste d'une suggestion est **à la discrétion de celui qui l'écrit**, dès qu'il l'écrit, cochée ou non : il peut dire seulement qu'il y a une surprise, montrer l'idée en restant anonyme, ou tout montrer.

Et le filtre ne repose plus sur « la personne » (qu'on ne reconnaît que si sa partie est reliée à son compte : Léo qui écrit dans sa partie non reliée se lisait « Léo ne la voit pas ») mais sur **ceux qui tiennent la liste**. Très souvent, c'est la même chose.

## Les règles (remplacent les règles 6 et 7 du 249)

1. **Qui lit la suggestion selon le choix de l'auteur** : ceux qui **tiennent la liste**, et la personne si sa partie est reliée à son compte (quand le serveur le sait ; supposition de la conception, à confirmer par Julien). **Tous les autres** qui voient la liste la lisent en entier, comme aujourd'hui (« Ajoutée par Lou », ou « par quelqu'un » en mode anonyme), et peuvent la cocher ou s'y joindre.
2. **Le choix de l'auteur**, « Ce qu'Inès voit », dans le menu de la ligne, **dès qu'elle est écrite** (plus seulement une fois cochée) :
   - **Une surprise** (par défaut) : une ligne « Une surprise » · « Quelqu'un te prépare quelque chose », sans le texte ;
   - **L'idée** : le texte, « De quelqu'un » ;
   - **L'idée et ton prénom** : le texte, « De Lou ». Grisé en mode anonyme.
3. **Plus jamais rien** : une suggestion n'est jamais invisible pour ceux qui tiennent la liste. La mention « Inès ne la voit pas » disparaît ; sous la ligne, l'auteur et les autres lisent ce qu'Inès voit (« 🎁 Inès voit une surprise », « Inès voit l'idée »).
4. **Cochée** : ce qu'elle voit ne change pas avec la coche ; ceux qui tiennent la liste ne voient pas qui la coche, sauf s'ils voient aujourd'hui les coches de leur liste (`seesGivers`, comme pour une idée ordinaire). Si d'autres l'offrent, chacun peut choisir plus discret ; le choix le plus discret l'emporte (règle du 249, maintenant aussi avec l'auteur).
5. **Ce que peuvent faire ceux qui tiennent la liste** : inchangé (déplacer, « Insérer une ligne », « Supprimer la ligne »), même sur une ligne « Une surprise » dont ils ne lisent pas le texte.
6. **Une idée écrite par quelqu'un qui tient la liste** n'est jamais une suggestion (inchangé).

## À faire

- [ ] `seesLine` et le filtre de sortie (API, export, MCP, emails, « Quoi de neuf », salle en direct) : le regardeur filtré = ceux qui tiennent la liste (+ la personne reliée) ; le minimum est « Une surprise », jamais rien.
- [ ] « Ce que la personne voit » sur la suggestion elle-même (le choix de l'auteur), plus seulement sur les coches ; `lineRights` : `chooseWhatTheySee` pour l'auteur dès l'écriture.
- [ ] Les compteurs de ceux qui tiennent la liste comptent les suggestions (une surprise compte comme une idée).
- [ ] Les nouvelles : une suggestion compte, pour ceux qui tiennent la liste, comme une nouvelle idée, sous la forme choisie (jamais le texte d'une surprise), dans le groupement existant.
- [ ] Retirer « {name} ne la voit pas » ; textes : « L'idée », « L'idée et ton prénom », « {name} voit l'idée ».
- [ ] Les suggestions déjà écrites, non cochées : « Une surprise ».
- [ ] Tests : les trois choix vus par ceux qui tiennent la liste et par un autre ; Léo qui écrit dans sa partie non reliée ; le choix le plus discret entre l'auteur et ceux qui l'offrent.

## Maquettes

À jour (7 décembre 2026), canvas page 6, section « Une idée pour quelqu'un d'autre », et `docs/refonte/maquettes/` :

| | Maquette |
|---|---|
| L'auteur : « 🎁 Inès voit une surprise » sous sa suggestion, cochée ou non | `V3ListeIdeeAutreAjoutee` |
| Le menu de l'auteur, sur une suggestion non cochée : « Ce qu'Inès voit » | `V3ListeIdeeAutreMenu` |
| Les trois choix : Une surprise, L'idée, L'idée et ton prénom ; « Sur sa liste, dès maintenant. » | `V3ListeIdeeAutreCeQuElleVoit` |
| Celui qui tient la liste (pas la personne) : « Une surprise · Quelqu'un prépare quelque chose pour Léo », et une idée montrée « 🎁 De quelqu'un » | `V3ListeIdeeAutreTeneur` |
| Ma liste : les suggestions avec la case 🎁 violette, jamais la coche verte (ce qu'elle voit ne dit pas si c'est offert) | `V3ListeIdeeAutreMaListe` |

## Spec

`docs/spec/v3/listes.md`, « Une idée pour quelqu'un d'autre » : à mettre à jour avec ce ticket.

## Compte rendu

- **Fait** : l'auteur choisit dès l'écriture « Une surprise » (défaut), « L'idée » ou « L'idée et ton prénom » (grisé en mode anonyme) ; ceux qui tiennent la liste (et la personne, si sa partie est reliée à son compte) lisent ce choix, les autres lisent tout. Le plus discret entre l'auteur et ceux qui l'offrent l'emporte. Ceux qui tiennent la liste voient les coches selon `seesGivers`, la personne jamais ; ils déplacent, insèrent, suppriment, jamais ne modifient ni ne cochent. Compteurs et nouvelles comptent une suggestion comme une idée (jamais le texte d'une surprise). « {name} ne la voit pas » retiré.
- **Migration** : `0070_v3_suggestion_sees` (voir `migrations-a-publier.md`), essayée en local.
- **Choix prudents** : la personne est traitée comme celle qui tient la liste si sa partie est reliée à son compte ; sans session, on ne voit aucune suggestion ; une suggestion n'est jamais reportée sur une nouvelle liste.
- **Écarts** : notés dans `ECARTS-MAQUETTES.md`.
- **Tests** : Vitest (`server/utils/suggestions.test.ts`, `tests/suggestions.test.ts`, migrations) ; Playwright `suggestions.spec.ts` (trois choix, partie non reliée, choix le plus discret) et parcours `lists-*` adaptés ; le choix depuis la pastille est dans `lists-link`.
