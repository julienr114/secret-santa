# 255 · « Proposée par », et des pastilles qui disent clairement ce que la personne voit

## Pourquoi

Julien, 7 décembre 2026 : sur la liste de Christiane, quelqu'un a écrit « Je veux plus d'idées 🤣 » comme suggestion, pour qu'elle le lise. La pastille « 🎁 Christiane voit une surprise » ne lui a pas fait comprendre que **Christiane ne lit pas ce qu'il a écrit**. On peut accepter cet usage (écrire un mot à la personne) : il faut seulement que ce soit clair, et qu'on puisse changer le réglage depuis la pastille.

Décisions de Julien, le même jour :
- **A + B** : la pastille dit clairement ce que la personne lit (A), et elle se touche pour changer le réglage (B).
- **« Proposée par »** remplace « Ajoutée par ».
- Le mot « texte » est remplacé, et jamais de pronom : on nomme **la proposition** (« Proposition cachée à Inès », « Inès voit ta proposition »).

## Maquettes

Canvas page 6, section « Une idée pour quelqu'un d'autre », et `docs/refonte/maquettes/` :

| | Maquette |
|---|---|
| **Tous les cas des pastilles** (référence) | `V3ListeIdeeAutrePastilles` |
| L'auteur : « Proposée par toi », « 🎁 Proposition cachée à Inès › », « 👁 Inès voit ton cadeau › » (cochée) | `V3ListeIdeeAutreAjoutee` |
| Le menu de la ligne | `V3ListeIdeeAutreMenu` |
| Le panneau : « Rien », « La proposition », « La proposition et ton prénom », avec leurs phrases | `V3ListeIdeeAutreCeQuElleVoit` |

## Les textes (`lists.suggestion`, trois langues)

| Clé d'aujourd'hui | Avant | Après |
|---|---|---|
| `by` | Ajoutée par {name} | **Proposée par {name}** |
| `byMe` | Ajoutée par toi | **Proposée par toi** |
| `byAnonymous` | Ajoutée par quelqu'un | **Proposée par quelqu'un** |
| `surprise` (le choix du panneau) | Une surprise · « Quelqu'un te prépare quelque chose » | **Rien** · « {name} voit seulement « Une surprise ». » |
| `gift` | L'idée · (aperçu) | **La proposition** · « {name} voit la proposition, mais pas ton prénom. » |
| `giftAndName` | L'idée et ton prénom · (aperçu) | **La proposition et ton prénom** · « {name} sait que la proposition vient de toi. » (en mode anonyme : grisé, « Mode anonyme : ton prénom reste caché ») |
| (cochée par moi) | | **Rien** · même phrase ; **Le cadeau** · « {name} voit le cadeau, mais pas ton prénom. » ; **Le cadeau et ton prénom** · « {name} sait que le cadeau vient de toi. » |

Le titre du panneau (« Ce que {name} voit ») et sa phrase (« Sur sa liste, dès maintenant. ») ne changent pas. Le choix « Rien » est le choix par défaut ; la ligne du menu dit « Ce que {name} voit · Rien ». Ce que la personne lit sur sa liste ne change pas (« Une surprise · Quelqu'un te prépare quelque chose », « De quelqu'un », « De Lou »).
| `sees` (+ `seesSurprise`, `seesGift`, `seesGiftAndName`) | {name} voit {what} | remplacés par les pastilles ci-dessous |
| `signIn` | Ton adresse, pour ajouter une idée | **Ton adresse, pour proposer une idée** |

`placeholder` (« Une autre idée pour {name}… ») ne change pas.

## Les pastilles

`{names}` = **ceux à qui la proposition est cachée** : la personne d'abord (si le serveur la connaît : sa partie « moi », ou reliée à son compte), puis les autres qui tiennent la liste, comme `heldBy` : « Inès », « Camille et Hugo », « Léo, Camille et Hugo », dès quatre « Léo et 3 autres ». Le verbe s'accorde (« voit » / « voient »).

**Pour qui peut changer le réglage** (l'auteur tant que personne d'autre ne l'a cochée ; puis chacun de ceux qui l'offrent) : la pastille est un bouton, avec « › », qui ouvre directement le panneau « Ce que {name} voit » (sans passer par le menu de la ligne).

Julien : jamais de pronom (« la voit », « l'a choisi ») : on nomme toujours **la proposition**.

| Le réglage qui s'applique | Pour qui peut changer (›) | Pour les autres |
|---|---|---|
| Rien | 🎁 Proposition cachée à {names} › | 🎁 Proposition cachée à {names} |
| La proposition | 👁 {names} voit ta proposition › | 👁 {names} voit la proposition, sans le prénom |
| La proposition et ton prénom | 👁 {names} voit ta proposition et ton prénom › | 👁 {names} voit la proposition et le prénom de Lou |

**Une fois cochée, c'est un cadeau** (Julien, 7 décembre) : on ne parle plus de « proposition » mais de **cadeau**, et « Proposée par toi » s'efface pour qui l'offre (« Tu l'offres » suffit).

| Le réglage | Pour qui l'offre (›) | Pour les autres |
|---|---|---|
| Rien | 🎁 Cadeau caché à {names} › | 🎁 Cadeau caché à {names} |
| Visible | 👁 {names} voit ton cadeau › | 👁 {names} voit le cadeau, sans le prénom |
| Visible, avec le prénom | 👁 {names} voit ton cadeau et ton prénom › | 👁 {names} voit le cadeau et le prénom de Lou |

**Plusieurs l'offrent** (Lou et Marc). Le contenu suit le choix le plus discret ; **les prénoms, chacun décide pour le sien** (change le 249, où le plus discret l'emportait sur tout) :
- quelqu'un d'autre a choisi « Une surprise » et pas moi : « 🎁 Cadeau caché à {names} (choix d'un autre) › » (on ne nomme jamais celui qui a choisi plus discret) ;
- visible, sans prénom pour aucun : « 👁 {names} voit le cadeau, sans vos prénoms › » / autres : « …, sans les prénoms » ;
- visible, Lou montre son prénom et pas Marc : Lou lit « 👁 {names} voit ton cadeau et ton prénom › », Marc « 👁 {names} voit ton cadeau › », les autres « … et le prénom de Lou » ; **Inès lit « De Lou et quelqu'un »** ;
- les deux montrent leur prénom : « 👁 {names} voit le cadeau et vos prénoms › » ; Inès lit « De Lou et Marc ».

**Le panneau**, quand plusieurs tiennent la liste : titre « Ce que Léo voit » (la personne seule), et sous le titre « Comme Camille et Hugo, qui tiennent sa liste. » au lieu de « Sur sa liste, dès maintenant. ».

## Ce que lit la personne (Julien, 7 décembre, après capture « Coucou · De quelqu'un »)

« De quelqu'un » fait penser à un cadeau déjà offert, alors que la personne ne doit pas savoir si c'est coché. On reprend le mot des autres :

| | Avant | Après |
|---|---|---|
| Sans prénom | Coucou · De quelqu'un | Coucou · **Proposée par quelqu'un** |
| L'auteur montre son prénom | Coucou · De Lou | Coucou · **Proposée par Lou** |
| Lou l'a proposée, Marc l'offre et a choisi « Le cadeau et ton prénom » | De Lou et Marc | **Proposée par Lou, offerte par Marc** |

(`giftFrom`, `giftFromNames` ; trois langues.) Ce qui remplace « De Lou et quelqu'un » plus haut : « Proposée par Lou ».

**L'icône** de ces lignes chez la personne (et chez ceux qui tiennent la liste) : des **emoji**, comme dans les maquettes, dans le carré arrondi violet clair de 22 px (rayon 8 px, aligné sur les cases des autres lignes), pas un rond ni une icône Lucide :
- « Une surprise » : 🎁 ;
- la proposition en clair : 💡.
Chez ceux qui tiennent la liste, la pastille d'une proposition en clair : « 💡 Proposée par quelqu'un » (ou « Proposée par Lou »).

## Réponses à Q-116 et Q-117 (7 décembre), à suivre ici aussi

- **Q-117** : sous « Une surprise », une seule phrase, vraie cochée ou non (sinon la personne apprendrait qu'on a coché) : « Quelqu'un a une idée de cadeau pour toi » ; pour ceux qui tiennent la liste : « Quelqu'un a une idée de cadeau pour {name} ». Dans le panneau, la phrase du choix « Rien » devient « {name} voit seulement « Une surprise ». ».
- **Q-116** : sur une suggestion, ceux qui tiennent la liste ne voient le prénom d'une personne qui l'offre que si elle a choisi « … et ton prénom » ; sinon sa coche se lit « quelqu'un ». Auteur compris.

## Corrections vues sur la capture de Julien

- La ligne « Une autre idée pour Christiane… » : la case en pointillés est vide, **le « + » à l'intérieur a disparu**. Le remettre, comme dans la maquette `V3ListeIdeeAutreLigne` (un « + » rouge centré dans la case en pointillés). Vérifier aussi « Une autre idée… » de celui qui tient la liste.

- Dans le panneau, le troisième choix montrait « ezrze » seul : les aperçus sont remplacés par les phrases ci-dessus (Julien, 7 décembre).

## À faire

- [ ] Textes ci-dessus, trois langues ; « idée » n'apparaît plus seul dans ces écrans.
- [ ] La pastille « ce qu'elle voit » : texte selon le tableau, bouton avec « › » pour qui peut changer (`lineRights` : `chooseWhatTheySee`), qui ouvre le panneau.
- [ ] `{names}` calculé côté serveur avec la ligne (on n'y met jamais quelqu'un qu'on ne sait pas protéger).
- [ ] Les prénoms chacun pour soi quand plusieurs l'offrent ; « De Lou et quelqu'un ».
- [ ] Le « + » dans la case de « Une autre idée pour {name}… ».
- [ ] Tests : chaque ligne du tableau ; Lou et Marc avec des choix différents ; une liste tenue par deux ; le troisième choix du panneau montre le prénom.

## Spec

`docs/spec/v3/listes.md`, « Une idée pour quelqu'un d'autre » : à jour (voir la note du 7 décembre).

## Compte rendu

- **Textes** (fr/en/de) : « Proposée par » ; les phrases de Q-117 ; le panneau (« Rien », « La proposition », « La proposition et ton prénom », devenus « Le cadeau… » une fois offert, avec leurs phrases d'aide ; « Comme {names}, qui tiennent sa liste. » quand plusieurs tiennent la liste) ; les pastilles (`lists.suggestion.pill.*`, `names`, accord « voit / voient »).
- **Pastille** (`shared/utils/suggestionPills.ts`, pur, testé) : « Proposition cachée à … » / « Cadeau caché à … (choix d'un autre) » / « … voit ta proposition [et ton prénom] » / « … voit la proposition et le prénom de Lou » ; touchée, elle ouvre le panneau, avec « › » (règle des pastilles : `Chip` `seen` a maintenant son trait et sa flèche).
- **Serveur** : `hiddenTo` (la personne si on la connaît, puis ceux qui tiennent la liste) et `heldBy` sur la suggestion lue en entier ; `seenByPerson` : les prénoms chacun pour soi (`by`, `offeredBy`), le plus discret l'emporte pour ce qui est lu ; la personne lit « Proposée par Lou » ou « Proposée par quelqu'un », avec « , offerte par Marc » si Marc donne son prénom.
- **Icônes** : le carré violet de la ligne lue : 🎁 (surprise) ou 💡 (proposition), emoji ; image `1f4a1.png` copiée dans `public/emoji` (le script `pnpm emoji:copy` ne marche plus : `#shared/i18n` introuvable, sans rapport) ; `tests/emoji-images.test.ts` à jour.
- **Le « + »** est revenu dans la case en pointillés de « Une autre idée pour {name}… ».
- **Pas fait** : les variantes « sans vos prénoms » / « sans les prénoms » quand plusieurs offrent sans prénom (le serveur ne donne pas leur nombre) : Q-118. « dès quatre : Léo et 3 autres » : on garde « A, B et 2 autres » (`heldByPart`). Voir `ECARTS-MAQUETTES.md`.
- **Tests** : Vitest (`suggestionPills`, `seenByPerson`, `tests/suggestions.test.ts`) ; Playwright : `suggestions` (dont `hiddenTo` / `heldBy`) et `lists-link` (la pastille ouvre le panneau, « Le cadeau », « Camille voit ton cadeau »).
