# 249 · Une idée pour quelqu'un d'autre : la suggérer, ou l'offrir

## Pourquoi

Julien, 6 décembre 2026 : pouvoir **suggérer une idée de cadeau sur la liste de quelqu'un, sans l'offrir soi-même**, pour que d'autres l'offrent. Et c'est la même chose que « J'offre autre chose à Inès », sauf qu'on coche : **une idée ajoutée par quelqu'un d'autre que la personne est une suggestion ; la cocher, c'est l'offrir.** La ligne « J'offre autre chose à … » disparaît au profit de cette seule ligne.

## Les maquettes

Canvas, page « 6 · Listes de cadeaux », section « Une idée pour quelqu'un d'autre » (et `docs/refonte/maquettes/`) :

| | Maquette |
|---|---|
| La ligne | `V3ListeIdeeAutreLigne` |
| Elle s'écrit | `V3ListeIdeeAutreEcrire` |
| Ajoutée (suggestion, et cochée) | `V3ListeIdeeAutreAjoutee` |
| Le menu de la ligne, pour celui qui l'a ajoutée | `V3ListeIdeeAutreMenu` |
| « Ce qu'Inès voit », touché | `V3ListeIdeeAutreCeQuElleVoit` |
| Celui qui tient la liste | `V3ListeIdeeAutreTeneur` |
| Ma liste (la personne elle-même) | `V3ListeIdeeAutreMaListe` |

## Les règles (Julien, 6 décembre 2026)

1. **La ligne** : sous les idées d'une personne, pour qui n'est pas cette personne : « Une autre idée pour Inès… » (gris, italique, la case en pointillés), à la place de « J'offre autre chose à Inès ». Partout où l'on voit la partie d'une autre personne : la liste d'un membre, la page de la personne tirée, la liste par son lien. Pour celui qui tient la liste, rien ne change : sa ligne « Une autre idée… » écrit une idée de la liste.
2. **Elle s'écrit sur sa ligne** (comme `ListeIdee`) : pas de bouton ; « Ajouter un lien » dessous ; Entrée ou un toucher ailleurs enregistre (« Enregistré » en bas), une ligne vide n'ajoute rien, Échap annule. **La case se coche quand on veut** : cochée, je l'offre ; vide, c'est une suggestion que d'autres peuvent offrir.
3. **Il faut un compte.** Sans session (la liste par son lien), toucher la ligne passe par « Ton adresse, pour ajouter une idée » (`/l/[jeton]/connexion`, comme pour cocher), puis revient sur la liste, la ligne ouverte.
4. **Ce que voient les autres** (pas la personne) : l'idée, mêlée aux idées de la personne, à la place où elle a été ajoutée (déplaçable comme les autres par ceux qui tiennent la liste) ; dessous « Ajoutée par Lou » (« Ajoutée par toi » pour son auteur ; **« Ajoutée par quelqu'un » en mode anonyme**) et « Inès ne la voit pas ». Ils peuvent **la cocher** (l'offrir) ou **s'y joindre à plusieurs**, comme une idée de la liste.
5. **Qui peut quoi** :

| | Modifier | Supprimer | Cocher, se joindre |
|---|---|---|---|
| Celui qui l'a ajoutée | oui, en touchant son texte | oui (« Supprimer la ligne ») ; plus seul dès qu'un autre l'a cochée (« Lou l'offre : tu ne peux plus la supprimer. ») | oui |
| Celui qui tient la liste | non | oui (« Supprimer la ligne ») ; il peut aussi la monter ou la descendre | oui |
| Les autres | non | non | oui |
| La personne elle-même | ne la voit pas (voir 6) | | |

   **Le menu est celui de la ligne d'aujourd'hui** (la poignée aux six points, `LineMenu.vue`, `V3ListeLigneMenu`), avec ce que chacun a le droit de faire : pour **celui qui l'offre** (qui l'a cochée, que ce soit l'auteur ou un autre), une ligne de plus **« 🎁 Ce qu'Inès voit · Une surprise › »** ; pour **celui qui l'a ajoutée**, « Supprimer la ligne » ; pour **celui qui tient la liste**, « Insérer une ligne » (ticket 250 : une idée à lui, vide, juste en dessous), « Monter », « Descendre », « Supprimer la ligne » (pas d'envie, pas de « En faire un titre », pas de « Déplacer vers… » : la suggestion est pour cette personne-là).
6. **Ce que voit la personne, sur sa propre liste.** Une idée **non cochée** (une suggestion) : rien. Une idée **cochée** : selon ce que choisit **celui qui l'offre** (Julien, 6 décembre 2026 : si Lou l'a suggérée et que Marc la coche, c'est Marc qui choisit), dans **le menu de la ligne**, ligne « Ce qu'Inès voit ». **À plusieurs**, chacun choisit le sien et **le plus discret l'emporte** (une surprise avant le cadeau, le cadeau avant les prénoms) ; si tous ont choisi leur prénom : « De Lou et Marc » :
   - (« Ce qu'Inès voit » ouvre un panneau du bas, `V3ListeIdeeAutreCeQuElleVoit`, trois choix ; toucher suffit.)
   - **Une surprise** (par défaut) : « Une surprise » · « Quelqu'un te prépare quelque chose » (plusieurs : « 2 surprises ») ;
   - **Le cadeau** : « Un cours de poterie pour deux » · « De quelqu'un » ;
   - **Le cadeau et ton prénom** : « … » · « De Lou ». **Grisé en mode anonyme** (« Mode anonyme : ton prénom reste caché »).
   
   Sous l'idée cochée, celui qui l'offre lit ce qu'Inès voit (« 🎁 Inès voit une surprise »). Chez la personne, ces lignes sont **mêlées à ses idées**, sans section à part ; elle peut **seulement les déplacer** (pas les modifier, ni les supprimer, ni les décocher).
7. **Celui qui tient la liste et qui n'est pas la personne** (un parent pour la liste de Léo) voit tout : les suggestions et les idées cochées, avec qui les offre (comme aujourd'hui pour les cases), et « Léo ne la voit pas ». **Si la personne tient sa liste**, elle ne voit que ce que décrit la règle 6 ; ceux qui la tiennent avec elle voient le reste.
8. **Une liste à plusieurs** : la règle est par personne. Hugo, sur la liste de Camille et Hugo, voit les idées ajoutées pour Camille, pas celles pour lui.

## À faire

- [ ] **Données** : une idée a un auteur et une marque « ajoutée par un autre que la personne » (suggestion), son mode anonyme, et, pour chacun de ceux qui l'offrent, « ce que la personne voit » (`surprise` | `gift` | `gift_and_name`, `surprise` par défaut). Les cases, le cadeau à plusieurs : les tables d'aujourd'hui (`gift_giver_claims`…).
- [ ] **Migration** : chaque « J'offre autre chose » (`gift_off_list`) devient une idée ajoutée par son auteur, cochée par lui, à sa place (`position`), anonyme s'il l'était, « ce que la personne voit » = `surprise` (validé par Julien : les personnes verront désormais « Une surprise » pour ces cadeaux). Puis `gift_off_list` disparaît.
- [ ] **Droits côté serveur** : la règle 5 (modifier : l'auteur ; supprimer : l'auteur tant que personne d'autre ne l'a cochée, ceux qui tiennent la liste toujours) ; la règle 6 et 7 dans **tout** ce que l'API renvoie à la personne (jamais une suggestion, jamais le texte d'une « surprise », jamais le prénom hors `gift_and_name` ou en mode anonyme), y compris l'export de données, l'IA (MCP), les emails et « Quoi de neuf ».
- [ ] **Écrans** : `IdeaLine.vue`, `VisitorLine.vue`, la liste de la personne tirée, la liste d'un membre, la liste par son lien, ma liste ; la poignée et ses menus.
- [ ] **Retirer** l'entrée « J'offre autre chose à … » et ses textes ; « Quoi de neuf » et les emails qui en parlaient suivent.
- [ ] **Textes** (trois langues) : « Une autre idée pour {name}… », « Ajoutée par {name} », « Ajoutée par toi », « Ajoutée par quelqu'un », « {name} ne la voit pas », « Ce que {name} voit », « Une surprise », « Quelqu'un te prépare quelque chose », « {count} surprises », « Le cadeau », « Le cadeau et ton prénom », « De quelqu'un », « De {name} », « Mode anonyme : ton prénom reste caché », « {name} l'offre : tu ne peux plus la supprimer. », « Sur sa liste, une fois que tu l'offres. », « Ton adresse, pour ajouter une idée ».
- [ ] **Tests** : chaque ligne du tableau de la règle 5 ; une suggestion de Lou cochée par Marc (c'est Marc qui choisit) ; à deux, le choix le plus discret l'emporte ; ce que l'API renvoie à la personne pour chacun des trois choix, en mode anonyme ou non ; la migration d'un « J'offre autre chose » ; une suggestion ajoutée par lien sans compte passe par la connexion.

## Côté code : des droits par ligne ? (piste à évaluer, 6 décembre 2026)

Julien n'est pas sûr que ce soit la bonne idée : **c'est à juger côté technique, avant de coder.** La piste : à la place de nouveaux `canX` calculés un par un dans `IdeaLine.vue` (aujourd'hui `canTitle`, `canUp`, `canDown`, `canMove`), **un système de droits générique sur les lignes** :

- **Le serveur calcule, pour chaque ligne et pour celui qui regarde, ce qu'il peut faire** (par exemple : `edit`, `delete`, `up`, `down`, `moveTo`, `insertBelow`, `toTitle`, `wish`, `tick`, `chooseWhatTheySee`), en un seul endroit (`server/utils/`), à partir de qui regarde, de son rôle sur la liste (tient la liste, la personne, un autre) et de la ligne (idée de la liste, suggestion, cochée par un autre…).
- **Les mêmes règles servent à refuser** les écritures dans l'API : ce qui n'est pas dans les droits de la ligne est refusé (403), quel que soit l'écran.
- **Le front ne fait qu'afficher** : `LineMenu.vue` montre les entrées présentes dans les droits, dans un ordre fixe ; plus de règle recopiée côté écran.
- **Ce que la personne voit (règles 6 et 7) n'est pas un droit** : c'est un filtre sur ce que l'API renvoie. Il reste à part, lui aussi en un seul endroit, et tout ce qui sort vers la personne passe par lui (API, export, MCP, emails, « Quoi de neuf »).
- Le ticket 250 (« Insérer une ligne ») s'y branche : `insertBelow`.

Claude Code juge si ça vaut le coup (ce que ça coûte de reprendre les `canX` existants, ce que ça simplifie pour le 249 et le 250). **Avant de coder, il écrit sa décision et sa raison dans `questions.md`**, que ce soit oui ou non.

## Hors ticket

`V3ListeSeule` montrait « Tonton » sous une idée cochée de Camille, sur sa propre liste : c'était une erreur de maquette (la personne ne voit pas qui offre ses idées). La maquette `V3ListeIdeeAutreMaListe` est la bonne référence.

## Spec

`docs/spec/v3/listes.md`, « Une idée pour quelqu'un d'autre » : à jour.

## Compte rendu

**Fait.**

- **Modèle** : migration `0069_v3_suggestions.sql` (`gift_list_ideas.suggested_by`, `suggestion_anonymous`, `what_they_see` sur `gift_claims` et `gift_giver_claims`, reprise de `gift_off_list` en suggestions cochées « Une surprise »). Essayée en local sur une base avec des lignes `gift_off_list` : rien n'est perdu. **Pas sûre pour l'ancien code : migrer puis déployer d'un seul geste** (voir `docs/travail/migrations-a-publier.md`).
- **Droits** : `server/utils/suggestions.ts` (`lineRights`, `seesLine`, `seenByPerson`), pur, testé. Les routes d'écriture refusent par les mêmes règles (404 si la ligne est cachée, 403 sinon) ; `LineMenu` n'affiche que ce que `can` autorise.
- **Ce que la personne voit** : un filtre (`peopleOfLists` avec un `viewer` obligatoire) ; export, assistant, e-mails et « Quoi de neuf » passent par lui. Aucune actualité ne révèle une suggestion à la personne.
- **Front** : `SeenSheet`, `SuggestionNote`, ligne de suggestion, offrir une suggestion, « Ce qu'elle voit ».
- `OffListLine` et les routes `off-list` supprimées ; `DrawNote` et `draw_notes` gardés (ticket 251).
- Écarts de maquette : 4 lignes dans `ECARTS-MAQUETTES.md`. Décision Q-114 dans `questions.md`.

**Tests** : `tests/suggestions.test.ts` (14), `tests/e2e/suggestions.spec.ts` (10), parcours adaptés (`lists-link`, `lists-single`, `lists-anonymous`, `lists-drag`, `lists-resume`, `lists-isolation`, `lists-draw-right`, `birthday-for`). Le test e2e du plafond de 600 idées est retiré (trop long ; couvert en Vitest). `pnpm controle --e2e` : la suite entière passe (lint, types, Vitest, 447 parcours). Trouvés et corrigés en route : le seed appelait la route `off-list` supprimée ; une idée écrite à l’instant (optimiste) n’avait aucun droit, donc pas de champ.
