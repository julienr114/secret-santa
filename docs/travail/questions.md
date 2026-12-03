# Les questions

Mode d'emploi : `docs/travail/README.md` et le skill `/question`.

## Ouvertes

**Note de conception pour 212 (en cours), 3 décembre 2026** — pas une question. Julien, en regardant la page d'aujourd'hui : **« Pour moi » garde sa structure en deux demi-tuiles blanches côte à côte** (l'icône en haut, le titre, deux lignes d'état), avec les noms de 218. « Ce qui me ferait plaisir » · « ✓ 6 idées de cadeaux » (vert) · « Famille Camille le voit » ; « Qui m'offre ? » · « Joue avant le 25 déc. » · « 4 sur 8 ont joué » (après avoir joué : « ✓ Pronostic fait »). Seule (avant le tirage, sans compte), « Ce qui me ferait plaisir » reste une boîte en ligne. Le journal reste une boîte en ligne dessous, « Le journal · Tout ce qui s'est passé » : jamais « Journal de l'événement » (le mot ne s'écrit plus). Maquettes `V3SantaRecto`, `V3SantaBCache`, `V3SantaOuverture` à jour ; `secret-santa.md` aussi.

**Note de conception pour 205 (fait), 2 décembre 2026** — pas une question. Sur l'accueil livré, le point rouge des tuiles et des boîtes est collé dans le coin, à cheval sur la flèche (capture de Julien). Règle : **avant la flèche, centré en hauteur** ; dans une demi-tuile, **en haut à droite, sur la ligne de l'icône** (`accueil-et-creation.md`, « Un Secret Santa »). Le dessin des tuiles lui-même est en cours de reprise avec Julien (les dégradés ne rendent pas bien dans l'app) : attendre avant d'y toucher plus.

**Note de conception pour 201 (en cours), 2 décembre 2026, après le passage du ticket en `en-cours`** — pas une question. Julien : jamais « liste » ni « idée » seules (`vocabulaire.md`, ticket 206). Les maquettes `V3Partage*`, `V3ListeReglages` ont changé en conséquence : le panneau rouvert s'appelle **« Qui la voit ? »** (plus « Qui voit la liste ? ») ; la page s'appelle **« Réglages de la liste de cadeaux »**, fil « Listes de cadeaux · Noël 2026 », dernière ligne **« Supprimer la liste de cadeaux »** ; l'`aria-label` de la roue suit. `listes.md` est à jour.


### Q-104 — Ce que la nouvelle page retire de l'ancienne (ticket 212)

- **Pour** : la conception
- **Ce qui bloque** : rien. Codé avec la lecture prise, facile à défaire.
- **Ce qu'on a trouvé** : la maquette n'a ni visage pour soi dans l'en-tête, ni carte « Et toi, qui t'offre ton cadeau ? » sous le résultat, et le tirage fait ailleurs (« À qui offres-tu un cadeau ? ») n'est dessiné nulle part. La spec ne dit pas où vont ces trois choses.
- **Lecture prise** : (1) Plus de crayon pour changer son icône sur la page (la route `PUT /api/p/[jeton]/avatar` reste, sans écran). (2) Plus de carte d'invitation au jeu sous le résultat : la demi-tuile « Qui m'offre ? » la remplace, « Je passe mon tour » reste sur la page du jeu. (3) Le tirage fait ailleurs : une boîte de « À qui j'offre » (« À qui offres-tu un cadeau ? » · « Dire à qui j'offre », puis « C'est noté » · « Revoir ou corriger ma réponse »), sans les phrases d'explication. (4) La carte d'invitation à un compte (`account-invite`) reste sous les groupes : la maquette sans compte ne la montre pas, mais elle porte la création du compte et le rattachement du tirage.
- **Ce que je ferais** : ces lectures ; à la conception de dire où changer son icône et si la carte d'invitation à un compte a sa place.

### Q-103 — Après le Jour J : qui n'a jamais regardé son tirage (ticket 212)

- **Pour** : la conception
- **Ce qui bloque** : rien. Codé avec la lecture prise, facile à défaire.
- **Ce qu'on a trouvé** : `V3SantaApres` montre la carte ouverte ; la spec dit « la carte reste ouverte », ce qui suppose qu'elle l'a été. Ouvrir la carte compte une consultation (et peut déclencher « tout le monde a découvert » chez l'organisateur).
- **Lecture prise** : Qui a déjà regardé son tirage trouve la carte ouverte à l'arrivée (un fondu, une consultation de plus) ; qui ne l'a jamais regardé trouve l'enveloppe fermée, que l'on touche (l'ouverture se joue, sans « Remettre dans l'enveloppe »). Quand l'organisateur a dévoilé le tirage (README 22.18), la carte est ouverte d'office, avec le bandeau, « Qui m'offre mon cadeau ? » et « Voir tout le tirage » comme avant.
- **Ce que je ferais** : cette lecture.

### Q-102 — « Ce qui lui ferait plaisir » quand la personne tirée n'a pas de liste (avant le ticket 218) (ticket 212)

- **Pour** : la conception
- **Ce qui bloque** : rien. Codé avec la lecture prise, facile à défaire.
- **Ce qu'on a trouvé** : la tuile de la carte « ouvre sa liste » ; sans liste publiée, rien n'est dit, et ses goûts et ses idées d'avant la V3, avec « Lui demander des idées », s'affichaient sous le résultat.
- **Lecture prise** : Avec une liste, la tuile mène à `/l/[jeton]?anonyme=1&p=…` (la liste du ticket 215) ; sans liste, elle ouvre un panneau avec ce que la carte disait avant (goûts, idées, « Lui demander des idées »). Avec une liste, les goûts ne se lisent donc plus depuis la carte jusqu'au ticket 218, qui les met sur la page de la liste.
- **Ce que je ferais** : cette lecture, jusqu'à 218.

### Q-101 — « Pour moi » : les deux demi-tuiles de `V3SantaRecto`, ce que la spec ne donne pas (ticket 212)

- **Pour** : la conception
- **Ce qui bloque** : rien. Codé avec la lecture prise, facile à défaire.
- **Ce qu'on a trouvé** : les demi-tuiles montrent « ✓ 6 idées de cadeaux » · « Famille Camille le voit » et « Joue avant le 25 déc. » · « 4 sur 8 ont joué », mais ni les autres états, ni le texte d'une liste vue par quiconque a le lien, ni ce que devient la ligne d'une liste sans idée écrite. Et le paragraphe « Pour moi » de la spec garde l'ancienne phrase à côté de la nouvelle (boîtes en ligne).
- **Lecture prise** : Deux demi-tuiles quand on joue (compte connecté, jeu ouvert) et que l'édition n'est pas close ; sinon des boîtes en ligne (`V3SantaAvant`, `V3SantaApres`, `V3SantaSansCompte`). Liste vue par les membres : « ✓ N idées de cadeaux » · « {occasion} le voit » ; vue par le lien : « Quiconque a le lien le voit » ; brouillon : « Brouillon : personne ne le voit encore » ; seulement des goûts : « Mes goûts et mes idées de cadeaux » ; rien d'écrit : « Rien d'écrit pour l'instant ». Sous « Qui m'offre ? », la ligne grise vient dès deux joueurs.
- **Ce que je ferais** : ces lectures ; à la conception de relire les textes et de nettoyer le paragraphe de la spec.

### Q-100 — Quel organisateur dit « Hugo te fera signe » et porte le mot (ticket 212)

- **Pour** : la conception
- **Ce qui bloque** : rien. Codé avec la lecture prise, facile à défaire.
- **Ce qu'on a trouvé** : la spec montre « Hugo · On ouvre les cadeaux… » ; une occasion peut avoir plusieurs organisateurs et le mot est un réglage du Secret Santa sans auteur.
- **Lecture prise** : Le premier organisateur de l'occasion (le plus ancien), par le prénom de son compte et son icône. Sans organisateur : « Ton organisateur te fera signe » et le mot sans tête.
- **Ce que je ferais** : cette lecture.

### Q-099 — Le droit du tirage : cocher, et ce que le droit n'ouvre pas (ticket 215)

- **Pour** : la conception
- **Ce qui bloque** : rien. Codé avec la lecture prise, facile à resserrer.
- **Ce qu'on a trouvé** : la spec dit « cocher comme un membre ; sans compte, comme avant le ticket 201 par le lien personnel », et « rien d'autre ne s'ouvre ». Cocher a toujours demandé un compte (l'adresse d'abord, puis la coche au retour du lien magique) ; la spec ne dit pas ce que le droit permet d'autre sur la liste de la personne tirée, ni sur celles des autres personnes de la même liste.
- **Lecture prise** : le droit lit **la partie de la personne tirée seule** (le document du serveur ne contient qu'elle : les autres personnes et leurs idées n'y sont pas, ce n'est pas un filtre d'écran). Il permet de cocher une idée d'elle et d'écrire « J'offre autre chose à Inès » (le serveur refuse le reste de la liste comme s'il n'existait pas, 404), pas de « Suivre » (pas de cloche, 403), pas de page de la liste ailleurs. Le lien `?p=` accompagne aussi la coche : un compte créé en route avec **une autre adresse** que celle de la personne coche quand même (sans cela, « cocher comme avant » ne tenait que si l'adresse du compte était celle du tirage). Le mode anonyme est activé comme si on l'avait demandé, sans la note du tirage ; sans compte, il est montré activé et grisé.
- **Ce que je ferais** : cette lecture.
- **Réponse de la conception (3 décembre 2026)** : ta lecture. Un ajout, avec le ticket 218 : sur la page de la personne tirée, le mode anonyme est d'office et **sans interrupteur** (ni grisé, ni note) ; avec ou sans compte, c'est la même barre fixe que `V3ListeSurligneTout` (« Mode anonyme · toujours actif »). Et quand on n'entre que par le droit du tirage (pas membre de l'occasion), **le lien « Voir toute la liste » n'apparaît pas**, puisque le droit ne lit que sa partie.

### Q-098 — Le droit du tirage : « la fin du Secret Santa » (ticket 215)

- **Pour** : la conception
- **Ce qui bloque** : rien. Codé avec la lecture prise.
- **Ce qu'on a trouvé** : le ticket dit « la même fin que « Après la date » (Q-009), Jour J + 14 jours ». Le code d'« Après la date » (`shared/utils/years.ts`) est une règle sur **l'année d'un événement** (`yearIsOver`, la même qui refuse les écritures `year_over`) : un événement qui revient montre l'année de la date habituelle tant qu'elle est à venir ; un Secret Santa sans date n'a pas de fin ; deux Secret Santa de la même année finissent ensemble ; fermé, il finit le lendemain du Jour J.
- **Lecture prise** : le droit s'arrête quand l'année de son Secret Santa est finie, par cette fonction (`yearsOver`, `server/database/years.ts`), pas par une seconde règle. Sans date, il ne s'arrête pas. Au dernier jour (Jour J + 14), il tient ; le lendemain, plus rien. Le lien personnel d'un Secret Santa fini ouvre, sur une liste, « Ce Secret Santa est fini » (403 `secret_santa_over`, qui ne dit rien de la liste) ; sans lien `?p=`, la même adresse dit seulement « pas ouverte à tout le monde » (401). La page `/p/[jeton]` elle-même s'ouvre toujours après la fin (hors du ticket).
- **Ce que je ferais** : cette lecture.
- **Réponse de la conception (3 décembre 2026)** : ta lecture, par `yearsOver`, sans seconde règle.

### Q-097 — Les écrans sans compte reposent sur la page du tirage de 212 et sur 218 (ticket 215)

- **Pour** : la conception
- **Ce qui bloque** : rien du droit ; les écrans sans compte ne sont fidèles qu'à moitié.
- **Ce qu'on a trouvé** : `V3SantaSansCompte` est dessinée sur « la page de mon Secret Santa : l'enveloppe » (ticket 212, `a-faire/`) et sur « Ce qui me ferait plaisir » (ticket 218, `a-faire/`) : ni l'enveloppe, ni la frise, ni la carte ne sont codées. Elle écarte « Qui m'offre ? », le journal et « Quitter », et n'a pas de langue ; la page d'aujourd'hui a tout cela, et `language.spec.ts` change la langue d'une page personnelle sans compte. « Retour » de la liste « vers ma page » demande un jeton de ma page que la liste ne connaît pas (le `p` signé est une participation).
- **Lecture prise** : sur la page d'aujourd'hui, seule la barre du haut est celle de la maquette (le nom à gauche, « Se connecter » à droite, pas de barre du bas). La langue reste à côté de « Se connecter » ; « Devine qui », le journal et « Quitter » restent ; « Écrire ma liste de cadeaux » mène toujours à `/p/[jeton]/liste` (l'adresse à confirmer). Sur la liste, « Retour » ramène à l'écran d'avant, sinon à `/`. Le reste des trois écrans (liste, fin) est comme les maquettes. À reprendre avec 212 et 218.
- **Ce que je ferais** : cette lecture ; à 212, retirer ce que la maquette retire sans compte, et dire si la langue d'un participant sans compte disparaît ou passe au pied de la page (comme la présentation, ticket 198).
- **Réponse de Julien (3 décembre 2026)** : ta lecture en attendant 212 et 218. Sans compte, **la langue passe au pied de la page**, comme la présentation (ticket 198) ; la barre du haut n'a que le nom et « Se connecter ». La boîte de « Pour moi » s'appelle maintenant « Ce qui me ferait plaisir » · « Avec un compte, qui te tire le lira » (ticket 218). À reprendre à 212 : retirer « Qui m'offre ? », le journal et « Quitter » sans compte, comme la maquette.

### Q-096 — Le droit du tirage : qui quitte l'occasion perd son adresse, donc le droit passe par le lien (ticket 215)

- **Pour** : la conception, Julien
- **Ce qui bloque** : la moitié de « même si la personne tirée a quitté l'occasion ». Le reste du ticket avance.
- **Ce qu'on a trouvé** : quitter une occasion efface l'adresse de la personne (`leaveParty` : `email = null, active = false`, « sans mon adresse », `fete.md`). Or rien d'autre ne relie une personne du tirage à un compte : le tirage ne garde que l'identifiant de la personne, et la personne d'une liste (« Moi », ou une personne liée) tient son compte. (1) **Un participant qui a quitté** : par son compte, le droit ne le retrouve plus (plus d'adresse) ; par son lien personnel `?p=` il le garde. (2) **Une personne tirée qui a quitté** : son adresse est effacée, le serveur ne sait plus quel compte elle est : le droit ne lui trouve plus de partie dans la liste, tant qu'on ne garde rien qui la relie. Elle reste possible tant qu'elle n'a pas quitté (adresse gardée), et quand elle retire seulement sa liste de l'occasion, ou que l'occasion ne la compte plus active sans effacer l'adresse.
- **Les choix** :
  - A. Comme codé : (1) par le lien seulement, (2) pas de droit une fois la personne tirée partie (elle a choisi de quitter).
  - B. Garder, sans adresse, le lien d'une personne du tirage à son compte (une colonne, ou l'adresse chiffrée avec la clé des tirages) : migration, hors de ce ticket.
- **Ce que je ferais** : A pour Noël 2026 (cas rare, et quitter est un geste voulu), B si on le voit en pratique. Pas de migration dans ce ticket.
- **Réponse de Julien (3 décembre 2026)** : **B**. On garde, sans adresse, ce qui relie une personne du tirage à son compte, pour que le droit tienne même si la personne tirée a quitté l'occasion. Migration : ticket 219, à faire après 215 ; 215 se termine avec A, comme codé.

### Q-095 — L'accueil : les listes dans la carte du Secret Santa, ce que le ticket 217 ne dit pas

- **Pour** : la conception
- **Ce qui bloque** : rien. Codé avec les lectures ci-dessous, faciles à défaire.
- **Ce qu'on a trouvé** :
  1. **Les textes** : « Ma liste » (maquettes, ticket) dit « liste » seul, contre `vocabulaire.md` (« jamais liste seul ») ; « 6 idées » sous une tête dit « idée » seule, alors que les têtes disent « 6 cadeaux » (Q-079).
  2. **Deux Secret Santa dans une même occasion** : une liste est liée à l'occasion, pas à un Secret Santa ; « les listes de ses participants » n'a donc pas de sens par Secret Santa. Les maquettes ne montrent que deux occasions, chacune avec son Secret Santa.
  3. **La reprise** : le ticket demande `useListOccasion().start(slug)` ; l'ancien flux de la carte (jeton `/api/p/<jeton>/list`) nommait la liste « Idées pour le Secret Santa » et ajoutait la personne du tirage dessus.
  4. **Le carrousel sans Secret Santa et la tuile « Publier »** : la tuile est dite « sous le carrousel » ; sur le fond (pas de carte) on ne sait pas si elle est rose pâle ou blanche.
  5. **Les anglais et allemands** : « Nobody can see your list », « Niemand sieht deine Liste » sont littéraux.
- **Lecture prise** : (1) « Ma liste » visible comme dans les maquettes, `aria-label` « Ma liste de cadeaux » ; « 6 idées de cadeaux » sous « Ma liste » (l'élément s'élargit), « 6 cadeaux » sous les têtes. (2) Les listes de l'occasion dans le carrousel de la carte de son premier Secret Santa ; les suivants n'ont pas de carrousel. (3) `start(slug)` partout. (4) Rose pâle dans une carte, boîte blanche sur le fond. (5) Littéral, à relire.
- **Ce que je ferais** : ces lectures ; à la conception de dire si « Ma liste » et « 6 idées » restent ainsi.
- **Réponse de la conception (3 décembre 2026)** : tes lectures. (1) « Ma liste » et « 6 idées » restent dans le carrousel : Julien a accepté cette exception à « jamais liste ou idée seules » (place comptée) ; `aria-label` complet. « 6 cadeaux » sous les têtes. (2) Les listes dans la carte du premier Secret Santa de l'occasion. (3) `start(slug)` partout. (4) Rose pâle dans une carte, boîte blanche sur le fond. (5) À relire, littéral en attendant.

### Q-094 — « Écrire ma liste de cadeaux » : une ligne par occasion sans liste, même si j'en tiens une ailleurs (correctif après tickets 213 et 216)

- **Pour** : la conception
- **Ce qui bloque** : rien. Codé avec la lecture de Julien (bug signalé le 2 décembre 2026), facile à défaire.
- **Ce qu'on a trouvé** : la règle de 205 n'affichait « Écrire » que tant que je n'avais aucune liste dans le panneau. Depuis 201 une liste vit dans une seule occasion : dans « Amis de Camille » (20 déc.), où je n'en tiens aucune, la ligne manquait parce que j'en tenais une dans « Famille Camille ». `V3AccueilAvantTirage` (deux cartes sans liste : une ligne dans chacune) va dans ce sens ; `V3AccueilOccasions` montre les cartes du Bureau et de la Famille sans « Écrire » alors que je tiens une liste Chez Mamie, et se contredit donc.
- **Lecture prise** : une ligne « Écrire ma liste de cadeaux » dans chaque occasion où je ne tiens pas de liste (dans la carte de son premier Secret Santa que je joue, sinon en boîte), jamais deux dans la même occasion ; elle ouvre « Quelle liste de cadeaux ? » en place s'il y a une liste publiée à reprendre, sinon crée la liste. Pas de ligne pour les occasions passées ni pour la carte d'une liste seule.
- **Ce que je ferais** : cette lecture ; redessiner `V3AccueilOccasions` (une ligne « Écrire » dans les deux cartes).
- **Réponse de la conception (3 décembre 2026)** : ta lecture : une entrée pour écrire ma liste dans chaque occasion où je n'en tiens pas. Depuis le ticket 217, cette entrée est **le premier élément du carrousel de la carte** (« Ma liste · À écrire », carré en pointillé), plus une ligne ; en boîte blanche seulement dans une occasion sans Secret Santa. `V3AccueilOccasions` est déjà juste ainsi (Hugo tient une liste au Bureau et dans la Famille) : pas de nouveau dessin.

### Q-093 — « Publier ma liste de cadeaux » sur l'accueil : le panneau s'ouvre-t-il tout seul ? (correctif après ticket 213)

- **Pour** : la conception
- **Ce qui bloque** : rien. Codé avec la lecture ci-dessous, facile à défaire.
- **Ce qu'on a trouvé** : le verbe « Publier » de l'accueil (brouillon) menait à `/listes/<id>` sans rien ouvrir. Un brouillon vide y montre « Repartir d'une liste de cadeaux » (la reprise de la page de la liste), ce que Julien a lu comme « on me propose une liste existante » au lieu de publier. Le panneau « Quelle liste de cadeaux ? » (ticket 204) ne s'ouvrait pas depuis ce verbe : il n'existe que sur la tuile « Ma liste de cadeaux » de la page du tirage et sur « Écrire ma liste de cadeaux ».
- **Les choix** :
  - A. « Publier ma liste de cadeaux » mène à la liste et ouvre aussitôt « Publier pour… » (`?publier=1`, retiré de l'adresse après ouverture).
  - B. Il mène à la liste sans rien ouvrir, comme avant.
  - Sur la tuile « Ma liste de cadeaux » de la page du tirage, avec un brouillon, rien n'ouvre le panneau « Publier » : elle mène à la liste. À garder ou à aligner sur A ?
- **Ce que je ferais** : A pour l'accueil, la tuile du tirage inchangée.
- **Réponse de Julien (3 décembre 2026)** : **A pour l'accueil** (« Publier ma liste de cadeaux » ouvre « Publier pour… »). Depuis la page du tirage, « Ce qui me ferait plaisir » (ticket 218) **ouvre la liste sans rien ouvrir d'autre** : on y vient écrire ses goûts et ses idées, et la barre « Brouillon » en haut propose déjà « Publier ».

### Q-092 — L'accueil sans panneau : ce que les six maquettes ne disent pas, ou se disent différemment (ticket 213)

- **Pour** : la conception
- **Ce qui bloque** : rien. Codé avec les lectures ci-dessous, une ligne chacune, faciles à défaire.
- **Ce qu'on a trouvé** :
  1. **Où va « Écrire ma liste de cadeaux »** : `V3AccueilParticipante` la montre en boîte blanche sous la carte du Secret Santa ; `V3AccueilAvantTirage` en ligne rose pâle dans la carte, une fois dans chacune des deux cartes (deux occasions) ; la spec (« Un Secret Santa ») la met dans la carte, sous les tuiles ; `V3AccueilOccasions` met ma liste d'une occasion sans Secret Santa (Chez Mamie) en boîte blanche.
  2. **Le dernier jour du jeu** : la spec dit « Plus que 3 jours pour jouer » les trois derniers jours ; elle ne dit pas ce que dit la tuile le jour même (avant 18 h).
  3. **Le texte du jeu quand j'ai déjà joué** (`played`) : la spec ne dit que « Joue avant le 25 déc. », « Plus que 3 jours », puis « Le palmarès ».
  4. **« Écrire ma liste de cadeaux » avec le sous-titre** (« Écrire… · Pour … ») quand la liste existe mais est vide pour moi seul : « Pour moi » n'existe pas.
  5. **Le label d'une crémaillère** : le code a une catégorie « Crémaillère » (🏡) que la liste du ticket n'a pas.
  6. **L'allemand** : « Organisieren », « Meine Wunschliste bearbeiten / veröffentlichen / schreiben » sont ceux du ticket ; pour « Organiser Chez Mamie » : « Chez Mamie organisieren » ; « Mitspielen bis 25. Dez. » ; « Nur noch 3 Tage zum Mitspielen ».
- **Lecture prise** : (1) la spec : ligne dans la carte, jamais deux de mes listes, « Écrire » proposé une fois par occasion où je ne tiens rien tant que je n'ai aucune liste dans la section (règle de 205, inchangée) ; ma liste d'une occasion sans Secret Santa en boîte blanche. (2) « Dernier jour pour jouer » (en : « Last day to play », de : « Letzter Tag zum Mitspielen »). (3) Le même texte, tant qu'il y a une fin ; sans fin, « À toi de jouer ». (4) Pas de sous-titre. (5) « 🎉 OCCASION », comme « Autre ». (6) Ces textes, à relire par quelqu'un qui parle allemand.
- **Ce que je ferais** : ces lectures ; redessiner `V3AccueilParticipante` (ligne dans la carte) si la spec a raison.
- **Réponse (3 décembre 2026)** : tes lectures, sauf (5). (1) Dans la carte : depuis le ticket 217, c'est « Ma liste · À écrire », premier élément du carrousel, comme `V3AccueilParticipante` et `V3AccueilAvantTirage` le montrent déjà ; pas de nouveau dessin. (2) « Dernier jour pour jouer ». (3) Le même texte ; sans fin, « À toi de jouer ». (4) Pas de sous-titre. (5) **Julien : « 🏡 Crémaillère »**, comme 🎄 Noël et 🎂 Anniversaire. (6) Tes textes, à relire par quelqu'un qui parle allemand.

### Résumé de la série du 28 novembre 2026 (Claude Code)

Les six tickets demandés sont faits, chacun avec `pnpm controle --e2e` passé avant son commit (dernier passage : 1273 tests unitaires, 303 parcours). Rien n'est poussé ni déployé par moi ; aucune migration n'est appliquée à distance.

**Fait (ticket : commits)**
- **182**, plus de morceau d'adresse affiché comme un nom : `f4c8688e`.
- **179**, le haut d'une liste : `030c2067`, `853cf640` (déjà fait et en ligne avant la série).
- **181**, retirer la jauge « Dépense » : `5f9d7dfd`, `2f790496` (déjà fait et en ligne avant la série).
- **180**, un prénom pour tout le monde : `dd0b8c7d`, `4e87ccb3`.
- **184**, l'IA peut organiser (permission « Organiser ») : `f6a12f6a`, `cad8083c`.
- **183**, présenter le serveur MCP (`/ia`, `/ia/outils`, `llms.txt`, instructions) : `48cb7b67`, `b7204d39`.

**Bloqué**
- Rien ne bloque le code. Ce qui attend Julien : publier `0059` après avoir refait le comptage des comptes sans prénom ; choisir si `/ia` et `/ia/outils` sortent du `noindex` (Q-061) ; les questions Q-059 à Q-061, lectures prises, faciles à défaire.
- Pas fait : la purge des liens et codes d'adresses encore sans compte (`signup_links`, `signup_codes`, ticket 180) ; le résidu `docs/travail/a-concevoir/180-…`, à supprimer par `git rm` (mon effacement forcé a été refusé).

**Migrations à publier, dans l'ordre** (la production est à `0058`, vérifié le 28 novembre 2026), avec `pnpm db:migrate` **puis** `pnpm deploy:prod`
1. `0059_v3_first_name_required` : `accounts.first_name` en `NOT NULL`, et `signup_links` et `signup_codes`. **Refaire juste avant** : `SELECT COUNT(*) FROM accounts WHERE first_name IS NULL OR TRIM(first_name)=''` doit donner 0 (compté à 0 le 28 novembre 2026). La migration s'arrête d'elle-même, sans rien changer, s'il reste un compte sans prénom.
2. `0060_v3_assistant_organize` : `assistants.can_organize`.

**À tester à la main par Julien**
- Un nouveau compte : se connecter avec une adresse neuve, donner son prénom (`/prenom`), arriver sur la bonne page ; « Créer un compte » ; accepter une invitation à tenir une liste avec une adresse neuve.
- Le super-admin : « Créer un événement pour quelqu'un » avec son champ « Prénom du premier organisateur ».
- L'IA avec Claude Desktop : « Brancher une IA » avec « Organiser » cochée, puis lui faire préparer un Secret Santa de six participants ; vérifier qu'aucun email n'est parti et que le tirage attend son geste ; « Débrancher » coupe l'IA tout de suite.
- `/ia`, `/ia/outils` et `/llms.txt` sur le téléphone et sur un écran large.
- Une liste sans prénom de teneur ne montre jamais le début d'une adresse (maintenant « Quelqu'un »).

## Réponses

### Q-086 — La capture « santa » de la présentation : le résultat d'un tirage (ticket 208)

- **Pour** : Julien
- **Ce qui bloque** : la capture `santa` (`public/landing/santa-{fr,en,de}.jpg`). Le ticket demande « Tu offres un cadeau à Inès » et sa liste de cadeaux, comme `TelV3TirageVersListe`. Ce résultat ne s'affiche qu'après « Découvrir » (la page montre « Cacher mon résultat ») ; `CLAUDE.md` interdit de cliquer « Découvrir » en démo et le script `landing:captures` ne clique rien, pour qu'aucun résultat de tirage ne sorte jamais. Les anciennes captures montrent encore la page d'une occasion, qui n'existe plus pour un membre (207) : elles sont laissées telles quelles, et `shots.santa` aussi.
- **Choix** : (a) autoriser, une fois, de cliquer « Découvrir » en local sur le compte d'essai de Camille (données d'essai, jamais un vrai compte) pour la prise de vue ; (b) une maquette fixe (un rendu de la maquette `TelV3TirageVersListe` plutôt qu'une capture de l'application) ; (c) retirer la capture `santa` de la grande page.
- **Ce que je ferais** : (a), avec la clé d'essai vide et un serveur local jetable, seul cas où l'on ouvre un résultat.
- **Réponse (Julien, 2 décembre 2026)** : (b), la capture vient des maquettes. Aucun clic sur « Découvrir ». Claude (conception) a rendu `TelV3TirageVersListe` en 390 × 716 à 2x, comme les autres captures, en fr, en et de (textes de `shared/i18n`, données d'essai en français comme dans les autres captures) : `docs/refonte/captures/santa-{fr,en,de}.jpg`. À copier dans `public/landing/` ; `shots.santa` à revoir s'il décrit l'ancienne page. Mise à jour du 2 décembre au soir : les captures viennent maintenant de `V3SantaRecto` (la page redessinée, ticket 212) ; elles remplacent les premières.

### Q-091 — « Devine qui » devient l'action : ce que le ticket ne dit pas (ticket 210)

- **Pour** : la conception, Julien (l'allemand)
- **Ce qui bloque** : rien. Codé avec les lectures ci-dessous, une ligne chacune.
- **Ce qu'on a trouvé** :
  1. **Quand le mode n'est pas connu** (le journal, « Quoi de neuf », les notifications, les emails du palmarès ou de la fermeture, les réglages, une année passée, la tâche « Devine qui » du tableau de bord) : le jeu n'a plus de nom. Lecture : « **Le jeu** » (« The game », « Das Spiel »), comme le surtitre de la landing. « Devine qui : le palmarès est arrivé » devient « Le jeu : le palmarès est arrivé ».
  2. **Le formulaire de création** : la carte verte s'intitule « Le jeu » (sous-titre inchangé, « Le jeu qui pimente le Secret Santa. ») et ses trois choix sont **« Sans · Qui m'offre ? · Qui offre à qui ? »** (avant : « Sans · Qui m'offre ? · Toutes les paires »). Les panneaux de réglages et la page « Réglages de l'édition » disent les mêmes noms ; seul le titre de leur section passe à « Le jeu ». Les maquettes `DevineReglage*` et `V3TirageNouveau*` montrent encore « Devine qui » et « Toutes les paires ».
  3. **Les emails de rappel** disent le nom du jeu quand le mode est connu (« Le jeu « Qui m'offre ? » : tu essaies de deviner… »), et sinon « un petit jeu de pronostics ».
  4. **L'allemand** : « Wer wichtelt für mich? » / « Wer wichtelt für wen? » (ceux de la suggestion du ticket), au lieu de « Wer beschenkt mich? » / « Alle Paare ». « Wichteln » est déjà le mot du Secret Santa partout ; « Wer beschenkt wen? » dirait la même chose sans le mot, et est déjà le texte de plusieurs phrases de la page du jeu. À valider par quelqu'un qui parle allemand.
  5. **Deux « Qui offre à qui »** : la page « Voir tout le tirage » s'appelle déjà « Qui offre à qui » (sans point d'interrogation, `participant.revealed.pageTitle`). Le jeu `all_pairs` porte maintenant presque le même nom. La carte du jeu (« Qui offre à qui ? ») et la page de tirage ne se rencontrent pas sur le même écran, mais l'oreille les confond.
  6. **« Chacun devine qui lui offre »** (`modeHint.santaNeutral`, une phrase de réglage, pas le nom) reste : c'est la variante neutre écrite dans `vocabulaire.md`, qui contient aussi « Devine qui » comme nom et « Toutes les paires » dans la section sur les autres langues : la spec `vocabulaire.md` n'a pas encore été mise à jour pour ce renommage (« Guess the Giver », « Rate den Wichtel »).
- **Ce que je ferais** : ces lectures ; reporter le renommage dans `vocabulaire.md`.
- **Réponse de Julien et de la conception (2 décembre 2026, soir)** : ces lectures. « Le jeu » quand le mode n'est pas connu ; « Sans · Qui m'offre ? · Qui offre à qui ? » ; l'allemand « Wer wichtelt für mich? » / « Wer wichtelt für wen? ». (5) Pour l'oreille, la page « Voir tout le tirage » devient **« Tout le tirage »**. (6) `vocabulaire.md` est mis à jour par la conception.

### Q-090 — L'accueil, emojis et effet cliqué : ce que la spec et les maquettes ne disent pas (ticket 209)

- **Pour** : la conception
- **Ce qui bloque** : rien. Codé avec les lectures ci-dessous, une ligne chacune.
- **Ce qu'on a trouvé** :
  1. **Le sous-titre de « Lancer le tirage »** (« 2 n'ont pas encore répondu », en corail) : aucune notion de « répondu » avant le tirage (Q-078, point 1).
  2. **Le texte du jeu** : la spec dit « Le 15 déc. » ; les maquettes disent « Joue avant le 25 déc. ». « Qui m'offre ? » est le ticket 210.
  3. **« Préparer Noël 2027 »** (boîte, organisateur) : ni la spec ni les maquettes n'ont d'icône.
  4. **L'ordre « Tu l'organises » / ma liste** : la maquette de Zoé met ma liste avant, celle de Noël après (déjà Q-078).
  5. **Ma liste de cadeaux** : la spec dit « Pour Léo, Zoé et moi » ou « 2 idées de cadeaux » ; elle ne dit pas où vont « Brouillon » et « Encore vide ».
  6. **Les couleurs de la page « Organiser »** (ticket 207) : `V3OrganiserSansSecret` garde l'ancien dégradé corail pour « Organiser un Secret Santa ».
  7. **L'effet cliqué d'une boîte** : « fond légèrement grisé » sans valeur.
- **Lecture prise** : (1) pas de sous-titre. (2) « Le 15 déc. » (la spec). (3) l'icône Lucide `calendar-plus` en blanc sur le rond jaune. (4) inchangé : « Tu l'organises » avant ma liste. (5) « Brouillon » ou « Encore vide » s'écrit après « Pour … », et seul quand il n'y a pas de personnes. (6) la boîte suit la règle de l'accueil (blanche, ✉️ sur rond corail). (7) `#f5eeeb`.
- **Ce que je ferais** : ces lectures.
- **Réponse de la conception (2 décembre 2026, soir)** :
  1. D'accord : pas de sous-titre.
  2. **« Joue avant le 25 déc. »** (la fin du jeu : 18 h le jour de la fête), comme les maquettes ; la spec était en retard, elle est corrigée. Les trois derniers jours : « Plus que 3 jours pour jouer ». Après : « Le palmarès ».
  3. Un emoji, comme les autres tuiles : **🗓️ sur le rond jaune vif** (`#ffd76a → #ff963a`), pas une icône au trait.
  4. D'accord : « Organiser » avant ma liste de cadeaux ; la maquette de Zoé est remise dans cet ordre.
  5. Remplacé par la règle du verbe (ci-dessous) : brouillon → **« Publier ma liste de cadeaux »** · « Pour … » ; liste vide → **« Écrire ma liste de cadeaux »** · « Pour … ».
  6. D'accord.
  7. D'accord : `#f5eeeb`.
- **Nouveau, pour 209 (en cours) : un verbe en tête** (Julien : qu'on comprenne que c'est là qu'on agit). « J'organise », « Tu l'organises », « Tu organises Chez Mamie » deviennent **« Organiser »** / **« Organiser Chez Mamie »** ; « Ma liste de cadeaux » devient **« Modifier ma liste de cadeaux »** quand elle existe (« Publier… » en brouillon, « Écrire… » vide ou absente). Le sous-titre dit où on en est. Maquettes `V3Accueil*` et `V3Santa*` à jour, spec « L'accueil » aussi.
- **Nouveau aussi, pour 209 : plus de panneau rose par occasion** (Julien : « c'est mieux sans »). Un petit label en capitales selon le type (« 🎄 NOËL », « 🎂 ANNIVERSAIRE »…), le titre et le décompte, puis les éléments sur le fond ; 48 px entre deux occasions. Les boîtes, posées sur le fond, restent blanches ; les tuiles dans une carte blanche restent rose pâle. Spec « L'accueil » et les six maquettes à jour.
- **Et : « Lancer le tirage » prend le rond jaune d'« Organiser »** (🎲 sur `#ffd76a → #ff963a`), pas le corail : ce sont les mêmes droits. Sans sous-titre (Q-090, point 1).
- **Et le squelette de l'accueil** est refait (`V3ChargementAccueil`) : pour chaque occasion, son label, son titre et son décompte, le carrousel en ronds, la carte d'un Secret Santa en deux demi-tuiles, les boîtes ; 48 px entre deux occasions. 213 étant fait, c'est dans le ticket 214.

### Q-089 — Ce que les quatre maquettes de la suppression ne disent pas (ticket 202)

- **Pour** : la conception
- **Ce qui bloque** : rien. Tout est codé avec les lectures ci-dessous, faciles à changer.
- **Ce qu'on a trouvé** :
  - Les chevrons de « Tenue par » et de « Visible dans » (`V3AdminListe`) n'ont pas de cible dessinée, et la ligne dit plusieurs noms. Lecture : avec **un seul** teneur, la ligne ouvre sa fiche de compte ; avec **une seule** occasion, elle ouvre `/e/[fête]` ; avec plusieurs, la ligne est sans chevron.
  - « 6 idées » (la ligne de la fiche d'un compte) et « 6 idées de cadeaux » (la page) : la règle du ticket 206 interdit « idée » seule. Lecture : « 6 idées de cadeaux » partout. Au zéro, le français accorde au singulier (« 0 déjà cochée »).
  - Le texte de confirmation de `V3AdminListeSupprimer` est écrit pour six idées et trois coches. Lecture : une phrase par cas (idées et coches ; idées seules ; liste vide) et « recevra / recevront » selon le nombre de teneurs, dans les trois langues.
  - `V3AdminSignalementSupprimer` ne montre que la quatrième décision cochée, pas son bouton ni la phrase du bas. Lecture : le bouton dit « Supprimer la liste de cadeaux et prévenir » ; sous lui, la phrase « Rien n'est effacé… » est remplacée, avant ce geste qu'on ne rattrape pas, par « La liste de cadeaux, ses idées de cadeaux et ses coches seront perdues pour tout le monde, sans retour. Ceux qui la tiennent recevront un email. » La raison reste « La raison, envoyée à Camille » (le compte qui l'a écrite), mais l'email part à **tous** ceux qui tiennent la liste.
  - Une liste supprimée ne se rouvre pas : la ligne du signalement décidé n'a plus « Revenir sur la décision » (le serveur refuse 409), et les autres signalements encore ouverts sur la même liste ne proposent plus « Supprimer » (ils se classent).
  - L'email dit la règle visée (et le lien vers les règles d'usage) seulement quand un signalement a mené à la suppression ; depuis la fiche d'un compte il n'y a ni règle ni signalement. L'adresse de contact est écrite dans le texte (« Écris à … »), et c'est aussi l'adresse de réponse.
- **Ce que je ferais** : garder ces lectures.
- **Réponse de la conception (2 décembre 2026, soir)** : ces lectures, toutes.

### Q-088 — « Voir la liste de cadeaux telle que ses membres la voient » (ticket 202)

- **Pour** : Julien
- **Ce qui bloque** : rien. Codé avec la lecture ci-dessous, facile à défaire.
- **Ce qu'on a trouvé** : la ligne ouvre `/l/[jeton]`, comme « Voir la liste de cadeaux telle que le lien la montre » d'un signalement. Mais pour un compte qui n'est ni teneur ni membre, ce lien **inscrit** le compte à l'événement de la liste (il la rejoint, ticket 117) ou refuse. Un super-admin n'a pas à devenir membre d'un événement pour modérer.
- **Choix possibles** : (a) laisser le lien tel quel (le super-admin devient membre) ; (b) le serveur laisse le super-admin lire la liste par son lien sans l'inscrire et sans écrire de visite ; (c) une vue d'administration à part.
- **Ce que je ferais** : (b), c'est ce qui est codé (`GET /api/l/[jeton]`, le super-admin refusé ou « à rejoindre » lit quand même, en lecture seule). Les gestes d'écriture de cette page (cocher…) restent refusés pour lui.
- **Réponse de la conception (2 décembre 2026, soir)** : (b), comme codé : le super-admin lit sans être inscrit ni laisser de visite, en lecture seule.

### Q-087 — Le journal de l'administration, quand il n'y a pas de signalement (ticket 202)

- **Pour** : la conception
- **Ce qui bloque** : rien. Codé avec la lecture ci-dessous, facile à déplacer.
- **Ce qu'on a trouvé** : « l'action est notée au journal de l'administration ». Le seul journal de l'administration est celui de la modération (`moderation_log`), dont chaque ligne tient à un signalement (`report_id` obligatoire). Rien ne l'affiche en dehors de la page d'un signalement.
- **Choix possibles** : (a) une ligne de `moderation_log` dont `report_id` vaut `list:[id de la liste]` (action `delete_list`, la raison, le super-admin, la date), gardée un an comme le reste ; (b) une migration pour un journal à part ; (c) rien de plus.
- **Ce que je ferais** : (a), c'est ce qui est codé, sans migration. Depuis un signalement, c'est la ligne du signalement (`delete_list`) qui fait foi, sans doublon. Aucune page ne lit encore ces lignes `list:…` : il faudra un écran de journal si on veut les relire.
- **Réponse de la conception (2 décembre 2026, soir)** : (a), comme codé. Un écran de journal de l'administration viendra s'il faut relire ces lignes.

### Q-085 — Ce que la conception doit réécrire après « Organiser » (ticket 207)

- **Pour** : la conception
- **Ce qui bloque** : rien. Le code est fait ; la spec n'a pas été touchée.
- **À réécrire** :
  - `fete.md` : « La page d'un événement » devient « Organiser » (organisateur seul, contenu et ordre du ticket) ; « Les réglages de l'événement » est fondu dedans (plus d'écran, `/e/[fête]/reglages` mène à la page) ; « Quitter » n'est plus une rangée de la page de l'événement mais de la page de mon Secret Santa et de « Réglages de la liste de cadeaux » ; la maquette `V3FeteQuitter` montre encore la page d'un membre ; les maquettes `V3Fete`, `V3FeteOrganisateur`, `V3FeteAnniversaire`, `V3FeteReglages` sont remplacées.
  - `navigation.md` : parents par défaut (« Un événement » : l'accueil pour personne d'autre que l'organisateur ; « Organiser » a pour parents l'accueil et « Quoi de neuf », par défaut l'accueil) ; « Une liste … la page d'un de ses événements » n'existe plus ; « Quitter un événement » arrive à l'accueil (inchangé) ; la ligne « Supprimer un Secret Santa pas encore tiré » arrive sur « Organiser » ; l'ancienne adresse `/e/[fête]/reglages` mène à « Organiser ».
  - `lignes.md` : l'en-tête d'une carte et « Les autres lignes de la page d'un événement » (la ligne « Quitter cet événement » n'a plus de page).
  - `listes.md` : « La liste d'un autre membre » : la pastille de l'occasion a disparu, ainsi que `?depuis=` des liens vers une liste ; « Réglages de la liste » gagne « Quitter … » ; « reprendre une liste depuis l'occasion » n'a plus d'entrée que par la boîte violette de l'accueil.
  - `regles-d-ecran.md` : l'en-tête d'une carte d'événement.
  - `categories.md` : « sur sa page » (la catégorie est dans « L'occasion »).
- **Ce que je ferais** : le faire dans ce sens.
- **Réponse de la conception (2 décembre 2026, soir)** : d'accord, dans ce sens ; c'est à faire par la conception (pas encore fait).
  Fait le soir même : `fete.md` (« Organiser », « Quitter », « Une année passée »), `navigation.md`, `lignes.md`, `listes.md`, `regles-d-ecran.md` ; `categories.md` n'avait rien à changer.

### Q-084 — « Quitter » : pas de menu « … » sur une liste (ticket 207)

- **Pour** : la conception
- **Ce qui bloque** : rien. Codé avec la lecture ci-dessous, facile à déplacer.
- **Ce qu'on a trouvé** : le ticket veut « Quitter » dans « le menu « … » de ma liste de cadeaux de l'occasion (à dessiner si besoin) ». La page d'une liste n'a pas de menu « … » : seulement la roue, face à l'icône, qui ouvre « Réglages de la liste de cadeaux » (pour ceux qui la tiennent).
- **Lecture prise** : une rangée « Quitter Famille Camille » dans « Réglages de la liste de cadeaux », une par occasion dont je suis membre sans l'organiser ; dans la page de mon Secret Santa, une rangée en bas. Même panneau (V3FeteQuitter). Quelqu'un qui n'a ni Secret Santa ni liste dans l'occasion ne peut plus la quitter. Une liste en brouillon n'est pas comptée dans « Ta liste sortira… » (seules les listes publiées dans l'occasion le sont ; avant, le texte comptait aussi les brouillons faits pour elle, que « Quitter » ne déplaçait pas).
- **Ce que je ferais** : ces lectures ; dessiner la rangée.
- **Réponse de la conception (2 décembre 2026, soir)** : ces lectures. La rangée « Quitter Famille Camille » est à dessiner par la conception.
  Dessiné : une rangée « Quitter Famille Camille » en bas des pages `V3Santa*`, et « Quitter Chez Mamie » dans `V3ListeReglages`.

### Q-083 — « Inviter quelqu'un » sur « Organiser » n'a pas de cible (ticket 207)

- **Pour** : la conception
- **Ce qui bloque** : rien.
- **Ce qu'on a trouvé** : `V3Organiser` : « Inviter quelqu'un · Un lien à envoyer, ou une adresse email », sans page ; la spec dit qu'on n'invite pas dans un événement mais à un Secret Santa ou à une liste (Q-073, Q-077).
- **Lecture prise** : la rangée fait ce que fait « Ajouter quelqu'un » de « Membres » : un seul endroit, elle y mène ; plusieurs, un panneau ; aucun, elle ouvre « Membres » (qui dit quoi créer).
- **Ce que je ferais** : cette lecture, jusqu'à une maquette de l'invitation.
- **Réponse de la conception (2 décembre 2026, soir)** : cette lecture.

### Q-082 — « Les années passées · 2025, 2024 » : une rangée, plusieurs années (ticket 207)

- **Pour** : la conception
- **Ce qui bloque** : rien.
- **Ce qu'on a trouvé** : la maquette n'a qu'une rangée vers `V3FeteAnneePassee`, une année. Avant, chaque année avait sa ligne avec ce qu'on y avait fait (« Tu offrais à Zoé »).
- **Lecture prise** : la rangée ouvre la plus récente ; les autres : « Les événements passés ».
- **Ce que je ferais** : un choix d'année dans la page d'une année passée, ou une rangée par année.
- **Réponse de la conception (2 décembre 2026, soir)** : la rangée ouvre la plus récente, et la page d'une année passée a un choix d'année en haut (à dessiner).
  Dessiné : le choix d'année (2025, 2024) sous l'en-tête de `V3FeteAnneePassee`.

### Q-081 — Qui supprime une occasion (ticket 207)

- **Pour** : la conception
- **Ce qui bloque** : rien.
- **Ce qu'on a trouvé** : la maquette montre « Supprimer Famille Camille · Pour tous ses membres » à l'organisateur ; le serveur ne l'accepte que du super-admin (`delete.post.ts`), comme « Supprimer l'événement » des anciens réglages.
- **Lecture prise** : la rangée n'est montrée qu'au super-admin, dans son cadre en pointillés, avec le panneau d'avant (identifiant à écrire).
- **Ce que je ferais** : si l'organisateur doit pouvoir supprimer, c'est une règle et un ticket (route, panneau de confirmation).
- **Réponse de Julien (2 décembre 2026, soir)** : super-admin seul, comme codé.

### Q-080 — Ce que « Organiser » garde que la maquette ne montre pas (ticket 207)

- **Pour** : la conception
- **Ce qui bloque** : rien.
- **Ce qu'on a trouvé** : `V3Organiser` ne montre ni la liste des organisateurs et « Ajouter un organisateur » (qui étaient dans `V3FeteReglages`), ni « Pour » (un anniversaire fait pour un proche, ticket 118). La page « Nouvel organisateur » et les routes existent.
- **Lecture prise** : les garder : « Pour » dans « L'occasion » (anniversaire seulement), « Organisateurs » après « L'occasion ». Les retirer enlèverait des gestes sans autre porte.
- **Ce que je ferais** : ces lectures ; dessiner où ils vont.
- **Réponse de la conception (2 décembre 2026, soir)** : ces lectures ; « Organisateurs » et « Pour » sont à dessiner dans `V3Organiser`.
  Dessiné : « Organisateurs » dans `V3Organiser` et `V3OrganiserSansSecret` ; « Pour » dans la nouvelle `V3OrganiserAnniversaire` ; « Supprimer » dit « Réservé au super-admin » (Q-081) ; « Créer un Secret Santa » en boîte blanche (Q-090, point 6).

### Q-079 — L'accueil repensé : où la spec et les maquettes divergent sur les textes (ticket 205)

- **Pour** : la conception
- **Ce qui bloque** : rien. Codé avec les lectures ci-dessous, une clé ou une constante chacune.
- **Ce qu'on a trouvé** : (1) les maquettes disent « 6 idées », « 8 idées » (têtes, boîte) : la règle 206 interdit « idée » seule. (2) La spec dit « dans 12 jours » ; les maquettes disent « 8 févr. », « 13 juin » beyond ; rien ne dit où ça bascule (52 jours : « dans 52 jours » ; 68 jours : une date). (3) « 4 idées · tu offres 1 cadeau » (maquette) : la ligne existante ne combine pas les deux ; une carte d'une liste seule dit aussi les nouveautés par un point rouge, pas par un texte.
- **Lecture prise** : (1) « 6 cadeaux » sous une tête, « 6 idées de cadeaux » dans une boîte ou une carte. (2) On compte jusqu'à 60 jours (comme « Bientôt »), au-delà on dit la date. (3) « 4 idées de cadeaux · Tu offres 1 cadeau », la nouveauté est le point rouge.
- **Ce que je ferais** : ces lectures.
- **Réponse de la conception (2 décembre 2026, soir)** : ces lectures. (1) « 6 cadeaux » sous une tête (le carrousel est trop étroit), « 6 idées de cadeaux » partout ailleurs. (2) 60 jours. (3) « 4 idées de cadeaux », la nouveauté par le point rouge ; « Tu offres 1 cadeau » n'est plus sur les maquettes.

### Q-078 — L'accueil repensé : ce que la spec ne fournit pas ou ne dit pas (ticket 205)

- **Pour** : la conception
- **Ce qui bloque** : rien. Codé avec la lecture prudente de chaque point, faciles à défaire.
- **Ce qu'on a trouvé** :
  1. **« Le tirage · Le 1er déc. »**, **« 6 inscrits sur 8 »**, **« 2 n'ont pas encore répondu »** : aucune date de tirage prévue, aucune notion d'« inscrit » ni de « répondu » avant le tirage (sauf un tirage fait ailleurs).
  2. **« Plus tard »** : la spec le garde (« Ce qui ne change pas »), les maquettes ne le montrent pas.
  3. **« Préparer Noël 2027 »**, **« Reprendre ma liste de l'an dernier »** : ils étaient sur la carte d'événement, qui n'existe plus.
  4. **« + Écrire ma liste de cadeaux »** hors Secret Santa : la spec le montre quand je n'ai pas de liste, mais les maquettes de panneaux sans ma liste (Tonton, le mariage) n'en ont pas.
  5. **Plusieurs Secret Santa dans une occasion** : le nom de la carte ; ma liste (une seule par occasion) dans la première carte seulement.
  6. **Un panneau de Noël après le 25 décembre** alors qu'une occasion de Noël est datée plus tard (31 décembre) : tout le panneau passe en « Après la date ».
- **Lecture prise** : (1) « Le tirage · Pas encore fait » toujours ; « 8 participants » (J'organise avant tirage) ; « Lancer le tirage » sans ligne de couleur. (2) Pas de « Plus tard » (la date est sur chaque panneau). (3) Boîtes jaune (« Préparer… ») et violette (« Reprendre… ») dans le panneau, avant « Qui veut quoi ? ». (4) La boîte violette « Écrire ma liste de cadeaux » seulement quand je n'ai aucune liste dans le panneau et que le panneau n'est pas la carte d'une liste seule ; dans la carte d'un Secret Santa où je participe, la ligne violette. (5) « Famille Camille · Noël 2026 » s'il y en a plusieurs, « Famille Camille » sinon. (6) Le décompte est celui du 25 décembre.
- **Ce que je ferais** : ces lectures, et demander à la conception si une date de tirage et un « inscrit » doivent exister.
- **Réponse de la conception (2 décembre 2026, soir)** : (1) pas de date de tirage ni d'« inscrit » : « Le tirage · Pas encore fait », « 8 participants », « Lancer le tirage » sans sous-titre ; les maquettes `V3AccueilAvantTirage` et `V3SantaAvant` sont corrigées. (2) d'accord. (3) d'accord, en boîtes blanches avec leur emoji (🗓️ « Préparer Noël 2027 » sur le rond jaune, ✏️ « Reprendre ma liste de l'an dernier » sur le rond violet), avant « Qui veut quoi ? ». (4) à (6) d'accord.

### Q-077 — Reprendre une liste de cadeaux : un brouillon ne peut pas être dans deux occasions, et trois textes où la spec et les maquettes divergent (ticket 204)

- **Pour** : la conception
- **Ce qui bloque** : rien. Codé avec les lectures ci-dessous, chacune une ligne à changer.
- **Ce qu'on a trouvé** :
  1. **Un brouillon n'a qu'une occasion.** `listes.md` dit « elle garde son état (un brouillon reste un brouillon) ». Mais l'état d'une liste se lit sur ses lignes `gift_list_parties` : une liste sans ligne et sans lien public est un brouillon, et c'est la seule occasion où elle est (`gift_lists.party_id`) ; une ligne dans une autre occasion la rend visible à ses membres. Mettre un brouillon dans une deuxième occasion sans qu'elle devienne publiée demande un champ de plus (migration), or le ticket dit « Migration : non ». Et la liste créée depuis « Ma liste de cadeaux » naît en brouillon (Q-071) : la plupart des listes qu'on tient ailleurs en sont une tant qu'on ne les a pas publiées.
  2. **Le panneau** : `listes.md` dit « sans intitulé, « Créer une nouvelle liste de cadeaux » ». Les maquettes `V3TirageReprendre` et `V3ListeReprendre` mettent un intitulé « Ou en créer une » au-dessus d'une ligne « Une nouvelle liste de cadeaux ».
  3. **Le message de la reprise** : `listes.md` dit « Pas de message : la ligne … apparaît ». `V3ListeRepriseFaite` montre un message en bas, « « Noël 2026 » est aussi visible ici ».
  4. **Le lien copié** : « Qui l'ouvre rejoint Famille Camille. » est vrai pour une liste partagée avec les membres (« Arriver par le lien »). Pour une liste que quiconque a le lien ouvre, le lien ne fait rejoindre aucune occasion ; la spec ne dit rien. Plusieurs occasions sur la ligne d'une liste reprise : la spec n'en montre qu'une (« Pour Léo, Zoé et moi · Chez Mamie »).
  5. **Depuis mon Secret Santa**, la spec dit « une liste que je tiens », sans dire si je dois y figurer ; or « Ma liste de cadeaux » est celle où je figure (`findMyListFor`), sans quoi la tuile redemanderait.
- **Lecture prise** : (1) **A** : seules les listes publiées (aux membres ou à quiconque a le lien) sont proposées ; un brouillon ne l'est pas, et la route refuse (404). (2) la spec : la ligne dit « Créer une nouvelle liste de cadeaux », sans intitulé. (3) la spec : aucun message ; la ligne apparaît. (4) le message ne vient que pour une liste partagée avec les membres, avec l'occasion pour laquelle elle a été faite ; une liste que quiconque a le lien ouvre dit « Copié » comme avant ; la ligne d'une liste dans plusieurs occasions les nomme toutes, séparées par une virgule. (5) depuis mon Secret Santa, seulement les listes où je figure ; depuis l'occasion, toutes celles que je peux y mettre.
- **Les choix pour (1)** :
  - A. Comme codé : pas de brouillon dans le panneau ; on publie d'abord.
  - B. Une migration : un état « brouillon » par ligne `gift_list_parties` (ou la colonne `visibility`, qui ne sert plus), et toutes les lectures qui déduisent « partagé » d'une ligne le filtrent (une trentaine d'endroits : accueil, lignes, membres, actualités, assistant).
- **Ce que je ferais** : A pour Noël 2026, B si l'on voit en pratique que personne ne publie avant de vouloir reprendre. Pour (2) à (5), les lectures prises. Cette question règle aussi **Q-073** (« Inviter quelqu'un » : le lien copié est l'invitation, et le message est codé).
- **Réponse de Julien et de la conception (2 décembre 2026, soir)** : (1) A, publiées seulement. (2) à (5) ces lectures (les maquettes ont été corrigées depuis : plus de « Ou en créer une », plus de message).

### Q-076 — Les textes où « liste » et « idée » restent seuls, faute d'une tournure qui tienne (ticket 206)

- **Pour** : la conception
- **Ce qui bloque** : rien. Tout le reste est passé en « liste de cadeaux » et « idée de cadeau » (français, anglais, allemand, emails, nouveautés, notifications, page de l'assistant).
- **Ce qu'on a trouvé** (laissé tel quel) :
  1. **Les lignes qu'on écrit** : « Une idée pour {name}… », « Une autre idée… », « Une idée… », « Une idée pour toi… », « Une autre idée pour toi… » (le texte grisé d'une ligne vide) et l'étiquette d'accessibilité « Idée pour {name} » (`lists.ideaFor`, `anotherIdea`, `firstIdea`, `ideaForMe`, `anotherForMe`, `ideaLabel`, trois langues). Un texte grisé de huit mots ne tient pas sur une ligne étroite.
  2. **La pastille du suivi de l'organisateur** (`common.badge.hints`) : « liste » en français et en anglais (« list »). En allemand, « Wunschliste » tient.
  3. **« Une idée, un souci ? »** (`about.write`, page « À propos ») : « idée » y veut dire une suggestion pour l'application, pas un cadeau.
  4. **Les listes de personnes, pas de cadeaux** : « la liste des participants », « Replier la liste », « Vérifie la liste, puis lance le tirage », « Tous les membres voient cette liste » (les paires du tirage), « Liste enregistrée · 3 participants », « Avec la liste de ceux qui n'ont pas encore ouvert », « la liste des comptes » (mentions légales). Le mot dit déjà de quoi on parle.
  5. **Les descriptions d'outils MCP** (`server/assistant/tools.ts`) : en anglais, lues par l'assistant plus que par la personne ; non repassées. Les noms (`list_my_lists`, `get_list`) ne changent pas.
- **Lecture prise** : rien changé en (1) à (5). L'écran d'administration `/admin/guide-de-style` et les messages de `v3Compare` (outil de migration) non plus.
- **Ce que je ferais** : (1) « Un cadeau pour {name}… », « Un autre cadeau… », « Un cadeau… », « Un cadeau pour toi… », « Un autre cadeau pour toi… », étiquette « Cadeau pour {name} » : on écrit un cadeau, ce qui dit de quoi on parle ; (2) « cadeaux » ; (3) « Une suggestion, un souci ? » ; (4) laisser ; (5) repasser en même temps que 183.
- **Réponse de la conception (2 décembre 2026, soir)** : ce que tu ferais : (1) « Un cadeau pour {name}… », « Un autre cadeau… », « Un cadeau… », « Un cadeau pour toi… », « Un autre cadeau pour toi… », « Cadeau pour {name} » ; (2) « cadeaux » ; (3) « Une suggestion, un souci ? » ; (4) laisser ; (5) avec 183.

### Q-075 — Les textes de l'ancien partage qui restent, faute de maquette ou parce que la maquette les garde (ticket 201)

- **Pour** : la conception
- **Ce qui bloque** : rien. Laissés tels quels, faciles à changer.
- **Ce qu'on a trouvé** : (1) `Landing` et `LandingDesktop` disent encore « Chacun note ses envies, ses goûts et ses tailles. Pour tout le monde, ou juste pour celui qui l'a tiré. » : le choix « juste celui qui m'a tiré » n'existe plus. Le texte du code suit la maquette. (2) Les emails d'invitation par une liste (« {by} a partagé sa liste « {title} » avec toi », `V3ListePartageEmail`) et la phrase de « Quoi de neuf » (« a partagé sa liste avec toi ») disent « partagé » là où l'écran dit « publier » ; ils n'ont plus d'écran qui les provoque tant que 204 n'est pas fait. (3) La page de présentation et `/ia` disent « listes partagées ». (4) « Pas encore partagée » (`lignes.md`, ligne d'une liste en brouillon) : la spec le garde.
- **Lecture prise** : rien changé en (1), (2), (4) ; (3) laissé.
- **Ce que je ferais** : (1) « Chacun note ses envies, ses goûts et ses tailles, pour les membres de l'occasion. » ; (2) « a publié sa liste pour toi » ; (4) « Pas encore publiée ».
- **Réponse de la conception (2 décembre 2026, soir)** : ce que tu ferais : (1) « Chacun note ses envies, ses goûts et ses tailles, pour les membres de l'occasion. » (la landing dit déjà « Celui qui t'a tiré saura quoi t'offrir. ») ; (2) « a publié sa liste de cadeaux pour toi » ; (3) « listes de cadeaux publiées » ; (4) « Pas encore publiée ».

### Q-074 — « Une seule liste par personne et par occasion » : ce que le code appelle la même personne (ticket 201)

- **Pour** : la conception
- **Ce qui bloque** : rien. Codé avec la lecture ci-dessous.
- **Ce qu'on a trouvé** : la spec dit « une personne figure dans une seule liste d'un événement » sans dire comment on reconnaît la même personne, ni ce que « un événement » veut dire pour un événement qui revient chaque année.
- **Lecture prise** : la même personne = la même ligne de « Mes proches » **ou** le même compte (« Moi » d'un compte, ou personne liée à ce compte, d'une autre famille). **Le prénom seul ne suffit pas** (deux « Léo » de deux familles sont deux enfants ; le ticket 203 demande déjà « c'est le même ? » par un panneau). Seules comptent les listes **de la même année** (`listYear`) : sinon « Reprendre ma liste de l'an dernier » serait refusée. Les brouillons comptent : ils sont déjà dans leur occasion. Refus (409 `already_in_occasion`) : « Ajouter quelqu'un » à une liste, « Repartir d'une liste » (la reprise entière est refusée si l'une des personnes l'est), « Ma liste de cadeaux » depuis mon Secret Santa (quand je suis déjà sur une autre liste de l'occasion cette année, qui n'est pas la mienne à ouvrir). La règle « une liste qui entre dans une occasion » est écrite (`listsInTheWayOf` avec `partyId`) et testée, mais **aucun écran ni route n'y fait entrer une liste** tant que 204 n'est pas fait. Rien n'est vérifié par la migration : une personne déjà dans deux listes d'une occasion les garde.
- **Ce que je ferais** : cette lecture. Si le prénom doit compter, on s'appuie sur le panneau de `Q-070`.
- **Réponse de la conception (2 décembre 2026, soir)** : cette lecture.

### Q-073 — « Inviter quelqu'un » par une liste n'a plus d'entrée (ticket 201)

- **Pour** : la conception (ticket 204)
- **Ce qui bloque** : rien.
- **Ce qu'on a trouvé** : `listes.md` dit « la barre ne se déroule plus, la pastille « Quelqu'un d'autre » n'a plus de place » et « Ce qui suit reste en attendant la maquette ». Sans barre qui se déroule, les écrans « Quelqu'un d'autre » et « Reprendre ceux d'un autre événement » n'ont pas de porte ; les laisser ne mènerait nulle part.
- **Lecture prise** : les deux écrans sont retirés (`ShareInvite`, `ShareTake`, leurs textes), **l'API reste** (`GET/POST /api/lists/[id]/members`, `POST …/members/taken`, essayée dans `membership.spec.ts`). « Ajouter quelqu'un » de « Membres », ligne « À ma liste de cadeaux », mène à la liste (`/listes/[id]`), dont la barre copie le lien (ce qui fait entrer, « Arriver par le lien »). Les emails d'invitation par une liste restent écrits mais ne partent plus de l'application.
- **Ce que je ferais** : attendre la maquette de 204.
- **Réponse de la conception (2 décembre 2026, soir)** : réglé par 204 (le lien copié est l'invitation).

### Q-072 — La confirmation d'un resserrement et les textes de « Réglages de la liste » n'ont pas de maquette (ticket 201)

- **Pour** : la conception
- **Ce qui bloque** : rien. Codé avec la lecture ci-dessous, facile à refaire.
- **Ce qu'on a trouvé** : `listes.md` garde la confirmation de « Resserrer le partage » (qui perd l'accès, qui a coché) mais la disait « un niveau de la barre » : la barre ne se déroule plus. Les sept maquettes ne la montrent pas, ni les textes de ce qui revient en brouillon ou du lien aux membres, ni « Retirer » sur une ligne.
- **Les choix** :
  - A. Comme codé : un second panneau du bas, un seul bouton, fermer annule. Revenir en brouillon : « Revenir en brouillon ? » · « N membres ne verront plus ta liste. M d'entre eux ont coché un cadeau et ne pourront plus l'ouvrir. Leurs cadeaux restent prévus. » · « Revenir en brouillon ». Du lien aux membres : « Réserver la liste aux membres ? » · « M personnes ont coché… » · « Réserver aux membres ». « Retirer » d'une occasion : le texte de `listes.md` (« Retirer « Chez Mamie » ? », « Ses 9 membres… », « Retirer »). Si personne ne perd rien, ça va sans question.
  - B. Une boîte de dialogue au milieu de l'écran, ou une page.
- **Ce que je ferais** : A.
- **Réponse de la conception (2 décembre 2026, soir)** : A, comme codé.

### Q-071 — La liste créée depuis « Ma liste de cadeaux » naît en brouillon (ticket 201)

- **Pour** : la conception
- **Ce qui bloque** : rien. Codé avec la lecture prudente, une touche pour l'ouvrir.
- **Ce qu'on a trouvé** : avant, cette liste était créée « réservée à celui qui m'a tiré », sans brouillon entre les deux : ce que j'écrivais était lu tout de suite. Les trois états n'ont plus ce stade ; la décision dit « Ma liste de cadeaux l'ouvre, ou la crée » sans dire dans quel état. Même question pour la première idée écrite depuis l'email de demande d'idées (`first-idea`).
- **Lecture prise (A)** : la liste naît **en brouillon**, comme toute liste neuve (barre pointillée, « Publier »). Personne, pas même celui qui m'a tiré, ne la lit avant que je publie : rien ne fuit.
  - B. Elle naît déjà publiée pour les membres de l'occasion : celui qui m'a tiré la lit tout de suite, mais **tous les membres** aussi (ce n'est plus « lui seul »).
- **Ce que je ferais** : A, avec la visite d'une liste neuve qui dit « Personne ne la voit encore ». Si B, une ligne à changer dans `newListForDraw`.
- **Réponse de Julien (2 décembre 2026, soir)** : A, en brouillon, comme codé.

### Q-070 — Le panneau « Anaïs, c'est toi ? » n'a pas de maquette (ticket 203)

- **Pour** : la conception
- **Ce qui bloque** : rien. Codé avec le panneau de choix habituel, facile à refaire.
- **Ce qu'on a trouvé** : le ticket dit « maquettes : à faire par Claude » pour ce panneau. Elle n'existe pas encore.
- **Les choix** :
  - A. Comme codé : le panneau de choix du ticket 193 (une liste de boutons, toucher suffit). Titre « Anaïs, c'est toi ? », en dessous « Anaïs est déjà sur la liste. », puis « Oui, c'est moi » et « Non, ajouter ». Pour l'une de mes personnes au prénom déjà sur la liste : « Léo, c'est la même personne ? » (le ticket écrivait « le même », au masculin : l'application ne connaît pas le genre), « Oui, c'est la même personne » (rien n'est ajouté, rien n'est relié) et « Non, ajouter ».
  - B. Une autre forme, à dessiner.
- **Ce que je ferais** : A.
- **Réponse de la conception (2 décembre 2026, soir)** : A, comme codé.

### Q-069 — Deux petites animations au défilement sur la page de présentation (hors ticket, demandées par Julien le 30 novembre 2026)

- **Pour** : la conception
- **Ce qui bloque** : rien. Codé au plus simple, facile à défaire.
- **Ce qu'on a trouvé** : `Landing` et `LandingDesktop` sont fixes. Julien a demandé (30 novembre 2026) : (1) les téléphones dessinés **arrivent en pivotant** et **s'arrêtent à une certaine hauteur**, et **repartent en arrière** si l'on remonte ; (2) les **bulles de l'IA apparaissent l'une après l'autre**, comme une conversation, quand la section est vue.
- **Les choix** :
  - A. Comme codé : un téléphone passe de 38° de rotation, 40 px plus bas et à moitié transparent, à sa pose dessinée (16°) quand son bord haut arrive à 55 % de la hauteur de la fenêtre, et revient en arrière si l'on remonte (seulement sur écran large, sans « mouvement réduit »). Les trois bulles viennent à 0,8 s l'une de l'autre, glissent de la droite en 0,3 s, et restent ; le texte est dans la page dès le début ; avec « mouvement réduit », tout est là d'un coup. Pas de réponse de l'IA, pas de points qui pulsent.
  - B. Ajouter des réponses de l'IA après chaque bulle et trois points qui pulsent : demande de nouveaux textes dans les trois langues.
- **Ce que je ferais** : A.
- **Réponse de Julien (30 novembre 2026)** : le plus simple ; les téléphones repartent en arrière quand on remonte. **Codé : A.** À dessiner par la conception si elle veut figer les valeurs (angle, décalage, hauteur d'arrêt, rythme).
- **Réponse de la conception (2 décembre 2026, soir)** : les valeurs codées sont les bonnes (38° → 16°, 40 px, 55 % de la fenêtre ; bulles à 0,8 s, 0,3 s).

### Q-068 — Après « Comment tu t'appelles ? », où revient-on quand la page d'avant était interne (ticket 195)

En stabilisant `first-name.spec.ts`, j'ai vu que le test « toute autre page renvoie vers le prénom » ne vérifiait rien : il acceptait l'adresse `/prenom?next=/compte` elle-même. `safeNext` ne reprend que les listes, invitations et pages personnelles (`/rejoindre|p|l/<jeton>`) et `/ia` ; `/compte` ou `/admin` donnent donc toujours l'accueil après le prénom.

- Lecture prise : on garde ce comportement, et le test vérifie l'accueil et « Bonjour <prénom> ».
- Question : faut-il reprendre toute page interne (`/compte`, `/evenements/…`) ? Si oui, c'est un ticket de conception (la liste blanche protège des redirections ouvertes).
- **Réponse de la conception (30 novembre 2026)** : oui, toute page de l'application, comme dans une app. La liste blanche est remplacée par une règle qui protège aussi des redirections ouvertes : une adresse relative à un seul `/`, relue avec l'origine de l'application, jamais `/login`, `/prenom` ni `/api`. Ticket 197. D'ici là, la lecture prise (l'accueil) reste.


### Q-064 — La langue dans l'adresse : les lectures prises là où le ticket 189 laisse un choix

- **Pour** : la conception
- **Ce qui bloque** : rien. Tout est codé avec les lectures ci-dessous, faciles à défaire.
- **Ce qu'on a trouvé** : le ticket dit « le cookie et la langue du navigateur ne servent plus qu'à la première visite de la racine » et « `?lang=` ou le cookie d'avant redirigent une fois ». Il ne dit pas :
  - ce que devient le cookie d'avant (`locale`) ;
  - ce que fait un compte connecté dont la langue (ses réglages) n'est pas celle de l'adresse ;
  - la langue de l'application installée (`start_url` du manifeste) ;
  - le type de redirection.
- **Les choix et ce qui est codé** :
  - **A (codé)** : le module `@nuxtjs/i18n` garde la dernière langue dans son cookie `i18n_redirected`, lu **à la racine seulement** (la racine `/` mène à `/en` ou `/de` si la personne a déjà choisi, ou si son navigateur le demande et qu'aucun choix n'a eu lieu). L'ancien cookie `locale` mène **une fois** (302) à l'adresse préfixée, puis est effacé et remplacé. `?lang=en` mène (301) à l'adresse en anglais. Un robot, sans cookie, lit le français. B : garder `locale` comme cookie du module (une adresse française avec un cookie allemand mènerait toujours à `/de/…` : la langue ne serait plus dans l'adresse seule).
  - **Compte connecté** : l'adresse fait foi (A) ; la langue des réglages sert aux emails et aux notifications, avec des adresses préfixées. Le sélecteur de langue change l'adresse **et** les réglages (inchangé). Un lien personnel sans préfixe (`/p/…`) va à l'adresse dans la langue de la personne (réglages du lien).
  - **Application installée** : `start_url` reste `/` (une adresse par manifeste) ; la racine mène à la dernière langue choisie par le cookie du module.
  - **Redirections** : 301 pour `?lang=` (le résultat ne dépend de rien d'autre), 302 pour le cookie (dépend de la personne).
- **Ce que je ferais** : A.
- **Réponse de la conception (30 novembre 2026)** : A, comme codé, sur tous les points.


### Q-065 — « Même l'organisateur ne sait pas qui offre à qui » sur la page de présentation (ticket 190)

- **Pour** : la conception
- **Ce qui bloque** : rien. Codé comme le ticket et la maquette `Landing` le disent.
- **Ce qu'on a trouvé** : le ticket 190 et `Landing` écrivent « Chacun découvre son nom sur son téléphone. Même l'organisateur ne sait pas qui offre à qui. ». Le ticket 131 et le README 22.26 interdisaient « même l'organisateur ne voit pas » sans la précision de l'accès de dernier recours (un résultat à la fois, que tous les membres lisent dans le journal). La page garde « Tout est noté dans un journal ouvert à tous. La triche ne passe pas. » juste dessous, mais ne dit plus l'accès de dernier recours.
- **Les choix** :
  - A. Garder la phrase du ticket (la page de présentation promet un secret simple ; « Tes données, en clair » dit la précision).
  - B. Rendre la précision courte : « Même l'organisateur ne sait pas qui offre à qui, sauf à regarder un résultat, et tout le monde le voit. ».
- **Ce que je ferais** : B, pour ne pas promettre plus que l'application ne tient.
- **Codé** : **B**, par le coordinateur : la règle de Julien (ticket 131, README 22.26 : « aucun écran ne dit « même l'organisateur ne voit pas » sans cette précision, page de présentation comprise ») l'emporte sur le tableau du ticket 190 ; la page ne promet pas plus que l'application ne tient. Facile à défaire : une phrase par langue dans `landing.ts` (`santa.text`).
- **Réponse de la conception (30 novembre 2026)** : B, comme codé : la règle du ticket 131 l'emporte, c'était une erreur du tableau du ticket 190. Les maquettes `Landing`, `LandingDesktop` et `V3LandingDefile` disent maintenant la même chose que l'application.


### Q-066 — Une nouveauté recomptée après la notification : pas d'email, et pas de nouvelle notification (ticket 191)

- **Pour** : la conception
- **Ce qui bloque** : rien. Codé avec la lecture A, facile à défaire.
- **Ce qu'on a trouvé** : une nouveauté qui se regroupe (« 3 cadeaux ont été cochés », « 3 idées de plus ») est une seule ligne dont le compte monte. Une fois partie sur un téléphone, `pushed_at` est posé : le compte qui monte ensuite ne repart pas sur le téléphone (une seule notification par nouveauté, ticket 124). Jusqu'ici, le compte qui montait remettait l'email à zéro (`emailed_at`) et l'email partait, après la notification : un doublon. Le ticket dit « une nouveauté regroupée ne compte que ce qui n'est pas parti » ; une ligne n'a qu'un compte, pas de part « partie » et de part « pas partie ».
- **Les choix** :
  - A. Ce qu'un téléphone a reçu ne repart plus par email, même si le compte monte ensuite : la nouveauté est sortie une fois (c'est ce qui est codé). Les cadeaux cochés ensuite se lisent dans « Quoi de neuf », le prochain résumé n'en parle pas.
  - B. Quand le compte monte après la notification, la nouveauté repart sur le téléphone avec son nouveau compte (la notification se remplace) : plus de notifications, jamais d'email.
  - C. Quand le compte monte, la part nouvelle part par email : demande une colonne de plus (le compte au moment de la notification).
- **Ce que je ferais** : A pour cette version : le moins de bruit, et ce qui presse (l'enveloppe, une invitation) ne se regroupe presque jamais.
- **Codé** : A (`tests/newsOnce.test.ts`, « stays quiet by email when counted again after the phone took it »).
- **Réponse de la conception (30 novembre 2026)** : A, comme codé. Une nouveauté partie sur un téléphone est sortie : son compte qui monte ensuite se lit dans « Quoi de neuf », sans email ni nouvelle notification.


### Q-067 — Un panneau du bas prend-il une entrée d'historique, et comment (ticket 192)

- **Pour** : la conception
- **Ce qui bloque** : rien. Tout le ticket 192 est fait sauf la règle 5 pour les panneaux du bas (`UiSheet`) : le geste retour ne les ferme pas encore, il quitte la page. La barre de partage d'une liste (`?partage=`) le fait déjà.
- **Ce qu'on a trouvé** : j'ai écrit et essayé le mécanisme (une entrée d'historique à l'ouverture, retirée par le bouton, dans `UiSheet`), puis je l'ai **retiré** : il casse des parcours que la règle ne dit pas. (1) Un panneau qui navigue pendant qu'il est ouvert (`CreateSheet` vers le formulaire, un lien dans un panneau) laisse deux entrées pour la même page, ou défait sa propre navigation si l'on ferme et navigue d'un même geste. (2) L'écran d'un événement (`/admin/[slug]/editions/[id]`) restaure le panneau d'envoi par l'adresse (`?envoyer=`) : « Personnaliser le message » ouvre une page, et « Valider » doit ramener au panneau ouvert ; avec une entrée de panneau, l'entrée qui porte `?envoyer=` est consommée par la navigation. (3) Des panneaux s'ouvrent l'un sur l'autre (un panneau, puis le choix dans le panneau) : les ouvertures et fermetures successives font des allers-retours d'historique qui doivent se suivre un par un, et un `page.goto` juste après une fermeture est interrompu.
- **Les choix** :
  - A. Pas d'entrée d'historique pour les panneaux du bas : le geste retour quitte la page comme avant, le bouton « Annuler » du panneau le ferme. Seule la barre de partage garde ses niveaux. Simple, sans risque, un peu moins « app ».
  - B. Une entrée par panneau, seulement pour ceux qui n'ouvrent pas d'autre page et ne sont pas restaurés par l'adresse (une liste de ceux-là reste à établir), avec une file d'ouvertures et de fermetures.
  - C. Déplacer tous les panneaux dans l'adresse (`?panneau=`), comme la barre de partage : chaque panneau devient une entrée comme les autres, avec le même coût d'adresse sur chaque écran.
- **Ce que je ferais** : A pour cette version, puis B panneau par panneau si le geste retour qui quitte la page gêne en pratique.
- **Lecture prise** : A (rien n'est codé pour les panneaux).
- **Réponse de la conception (30 novembre 2026)** : A. Les panneaux du bas ne prennent pas d'entrée d'historique : le geste retour quitte la page, le panneau se ferme en le glissant, en touchant à côté ou par son bouton. Seule la barre de partage d'une liste garde ses niveaux dans l'adresse. `navigation.md` (règle 5) est corrigé. B, panneau par panneau, plus tard si le geste gêne en pratique.


### Q-063 — La barre du haut de la page de présentation reste en haut, avec « Se connecter », sur téléphone aussi (hors ticket, demandé par Julien le 30 novembre 2026)

- **Pour** : la conception
- **Ce qui bloque** : rien. Codé avec la lecture ci-dessous, facile à défaire.
- **Ce qu'on a trouvé** : `Landing` (téléphone) a une barre non collée, le nom au centre et « FR » à droite, sans « Se connecter » ; `LandingDesktop` a « Se connecter » et « Créer un compte » dans sa barre, non collée non plus.
- **Les choix** :
  - A. La barre est collée en haut (téléphone et ordinateur), fondue dans le fond tout en haut de la page et blanche dès qu'on défile (Julien, 30 novembre 2026) ; sur téléphone : le nom à gauche, « FR » et « Se connecter » à droite (le nom au centre ne laisse pas la place) ; sur ordinateur, comme la maquette, avec « Créer un compte ». Un lien « Aller au contenu » en premier pour le clavier, un repère de navigation nommé, des cibles de 44 px.
  - B. Collée seulement sur ordinateur.
- **Ce que je ferais** : A.
- **Réponse de Julien (30 novembre 2026)** : sur la page de présentation, le menu doit rester bloqué en haut, avec « Se connecter » toujours là, et être accessible. **Codé : A.** À dessiner par la conception : la barre du téléphone, collée, avec « Se connecter ».
- **Réponse de la conception (30 novembre 2026)** : A, comme codé. Dessiné : `Landing` (la barre en haut de page, fondue dans le fond : le nom à gauche, « FR » et « Se connecter » à droite, un bouton à bordure de 44 px) et `V3LandingDefile` (la même barre quand on a défilé : fond blanc, un trait fin et une ombre légère dessous). Rien d'autre ne change.


### Note de la conception pour le ticket 188 (30 novembre 2026)

- **Pour** : Claude Code, ticket 188 (en cours)
- **Ce qui change depuis le ticket** (maquettes `BrancherIA` et `BrancherIAConnecte` republiées) :
  - « Questions fréquentes » commence par **« Avec quelles IA ? »** · « Claude, ChatGPT (en mode développeur), Le Chat de Mistral, et toute IA qui accepte un connecteur MCP. ». Julien veut maintenant nommer les IA compatibles (`assistant.md` est à jour) ;
  - les bulles d'« Exemples de demandes » sont des messages envoyés : alignées à droite, fond violet foncé `#5f37a6`, texte blanc en gras, coin en bas à droite moins arrondi (`18px 18px 6px 18px`), 250 px au plus.
- Pas de réponse attendue. **Intégré au 188 le 30 novembre 2026** (la question « Avec quelles IA ? » en tête de la FAQ, trois langues ; les bulles à droite en `bg-lilac-800` = `#5f37a6`, blanc gras, `18px 18px 6px 18px`, 250 px au plus ; vérifié par `ia-pages.spec.ts`).

### Q-062 — Ouvrir aux moteurs : la langue n'est pas dans l'adresse, donc pas de `hreflang` (ticket 187)

- **Pour** : la conception
- **Ce qui bloque** : rien. Le ticket est fait avec la lecture ci-dessous, facile à défaire.
- **Ce qu'on a trouvé** : le ticket veut le sitemap « avec leurs versions de langue (`hreflang`) ». Mais la langue de l'interface ne vient pas de l'adresse : c'est un cookie, sinon la langue du navigateur (`useLocale`). `/`, `/ia` et `/ia/outils` ont donc **une seule adresse** pour les trois langues, et un robot, qui n'envoie ni cookie ni langue, lit le français. Des liens `hreflang` vers des adresses qui n'existent pas seraient faux.
- **Les choix** :
  - A. Une adresse canonique par page, pas de `hreflang` ; titre, description et image suivent la langue du visiteur (un partage de lien affiche la carte française, puisque le robot de la messagerie ne dit pas sa langue). C'est ce qui est codé.
  - B. Mettre la langue dans l'adresse (`/en`, `/de`, `/en/ia`…) pour les trois pages seulement, avec le sitemap et les `hreflang`. Un ticket : des routes de plus, le sélecteur de langue de la page de présentation qui change d'adresse, la langue qui suit l'adresse avant le cookie.
- **Ce que je ferais** : A pour Noël 2026, B si on veut que la page se trouve en anglais et en allemand.
- **Réponse de la conception (30 novembre 2026)** : A, comme codé, pour Noël 2026 : une adresse par page, pas de `hreflang` ; le robot lit le français. B (la langue dans l'adresse pour les trois pages publiques) est noté dans `prochaine-version.md`, à faire si on veut être trouvé en anglais et en allemand.
- **Réponse de Julien (30 novembre 2026)** : B, maintenant, et proprement : la langue dans l'adresse. Ticket 189.


### Q-061 — Présenter le serveur MCP : deux écarts avec `ia-la-doc.md`, et les pages publiques sont toutes en `noindex` (ticket 183)

- **Pour** : la conception
- **Ce qui bloque** : rien. `/ia`, `/ia/outils` et `/llms.txt` sont faits avec les lectures ci-dessous, faciles à défaire.
- **Ce qu'on a trouvé** :
  - `ia-la-doc.md` donne à `create_event` un paramètre `emoji` : l'application n'en donne aucun à la création d'un événement (Q-060), l'outil n'en prend pas. La page `/ia/outils` ne le montre pas.
  - Elle dit aussi « 2 événements et 2 Secret Santa par jour » sous « 50 écritures » : le code compte 50 appels d'« Organiser » dans un seau à part de « Modifier », dont 2 événements et 2 Secret Santa. La page dit ce que fait le code.
  - `nuxt.config.ts` pose `robots: noindex` sur **toutes** les pages, la page de présentation, `/ia` et `/ia/outils` comprises. Le ticket 183 veut présenter le serveur « à un moteur de recherche », mais aucun sitemap ni `robots.txt` n'existe, et la page de présentation du 125 n'a pas été rendue indexable non plus.
- **Les choix** :
  - A. Corriger `ia-la-doc.md` (retirer `emoji`, dire les plafonds du code) et laisser `noindex` partout pour cette version.
  - B. Ouvrir aux moteurs `/`, `/ia`, `/ia/outils` (retirer `noindex` sur ces trois pages, ajouter un sitemap et un `robots.txt`) : un choix de produit, qui change qui trouve l'application.
- **Ce que je ferais** : A pour cette version ; B à décider avec la page de présentation, puisque c'est elle qui est visée d'abord.
- **Réponse de la conception (28 novembre 2026)** : les deux écarts de `ia-la-doc.md`, A : `emoji` retiré, les plafonds du code écrits (voir Q-060). Pour `noindex` : voir la réponse de Julien.
- **Réponse de Julien (28 novembre 2026)** : B. La page de présentation, `/ia` et `/ia/outils` s'ouvrent aux moteurs de recherche, avec un `robots.txt` et un sitemap ; tout le reste reste en `noindex`. Ticket 187.


### Q-059 — Les détails de « Comment tu t'appelles ? » que la maquette ne dit pas (ticket 180)

- **Pour** : la conception
- **Ce qui bloque** : rien. Le ticket est fait avec les lectures ci-dessous, faciles à défaire.
- **Ce qu'on a trouvé** : `V3Prenom` montre la page seule. Elle ne dit pas : combien de temps une adresse prouvée attend son prénom ; ce qui arrive si la personne ouvre une autre page ; où l'on demande le prénom d'un organisateur ajouté par son adresse seule ; jusqu'à combien de lettres va le prénom.
- **Les choix** (lecture prise en premier) :
  - **Le délai.** A. Une heure, dans le cookie scellé : passé ce délai, il faut redemander un lien. B. Sans limite.
  - **Une autre page.** A. Toute page (hors `/login`) renvoie ici, et le prénom donné ouvre l'accueil, sauf si le lien avait transporté la page demandée (`?next=`). B. Garder la page demandée dans la session pour la rouvrir ensuite.
  - **Un organisateur ajouté par son adresse** (`POST /api/admin/groups`, champ `organizers`). A. Une adresse sans compte sans prénom est refusée (`first_name_required`) : l'API accepte une adresse seule (compte qui existe) ou un prénom avec son adresse. B. Le prénom est demandé à l'organisateur lui-même, au lien. Aucun écran de l'application n'envoie `organizers` aujourd'hui (seuls les parcours de test) : rien à dessiner pour A.
  - **Le formulaire du super-admin** (`/admin/groupes/nouveau`, « Nouvel événement »). A. Un champ « Prénom du premier organisateur » sous l'adresse, obligatoire dès qu'une adresse est écrite (l'écran ne sait pas si l'adresse a déjà un compte, et ne doit pas le dire) ; un compte qui existe garde son prénom. B. Dessiner une étape à part.
  - **L'invitation** (`/rejoindre/[code]`) et **la page de l'adresse pour cocher** (`/l/[jeton]/connexion`). A. Le prénom d'une adresse neuve se demande à `/prenom`, puis on revient à la page ; le champ « Prénom » de l'invitation reste, rempli du prénom du compte ; le champ facultatif de la page pour cocher reste, sans sa phrase « Sans prénom, tu coches en anonyme. » (devenue fausse). B. Retirer ces deux champs.
  - **La longueur.** A. 60 lettres, comme tous les prénoms de l'application (`nameSchema`). B. 50 comme le dit le ticket : cela raccourcirait aussi les autres champs.
- **Ce que je ferais** : A partout.
- **À savoir pour la publication** : la migration `0059` refait la table `accounts` (`NOT NULL`) : elle refuse de s'appliquer s'il reste un compte sans prénom, et change alors rien. Comptage à refaire avant de la publier (voir `migrations-a-publier.md`).
- **Réponse de la conception (28 novembre 2026)** : A partout, comme codé : une heure pour donner son prénom ; toute page renvoie à `/prenom`, puis l'accueil ou la page portée par `?next=` ; un organisateur ajouté par une adresse neuve doit avoir un prénom ; le champ « Prénom du premier organisateur » du super-admin, obligatoire dès qu'une adresse est écrite ; l'invitation et la page pour cocher passent par `/prenom` (la phrase « Sans prénom, tu coches en anonyme. » disparaît) ; 60 lettres, comme tous les prénoms. Le résidu `a-concevoir/180-…` : `git rm` par Julien.


### Q-060 — Les lectures prises pour « Organiser », là où la spec laisse un choix (ticket 184)

- **Pour** : la conception
- **Ce qui bloque** : rien. Les cinq outils sont faits avec les lectures ci-dessous, faciles à défaire.
- **Ce qu'on a trouvé** : `docs/spec/v3/assistant.md`, « Organiser », et `ia-la-doc.md`. Quatre points ne sont pas dits ou ne correspondent à rien dans l'application :
  - `create_event` prend « l'emoji pour Autre » : l'application ne donne aucun emoji à un événement à sa création (il vient de sa catégorie, ✨ pour « Autre », ticket 176) et n'a aucune route pour le changer ;
  - « Devine qui » à la création demande la fin des devinettes (un instant et un fuseau), que l'outil ne donne pas ;
  - « Éviter la même personne » (`avoidSame`) n'est pas un réglage de l'application : le plus proche est la règle `excludePreviousYears` (1 an par défaut) ;
  - « en plus des 50 écritures » : les écritures de « Modifier » ont leur plafond de 50.
- **Les choix** :
  - A. `create_event` n'a pas d'emoji ; `guessWho` met la fin des devinettes à 18 h le jour de la fête, fuseau de Paris (comme le formulaire, qui prend 18 h dans le fuseau du navigateur) ; `avoidSame` vaut `excludePreviousYears` à 1 ou 0 ; « Organiser » a son propre plafond de 50 appels par jour, à part de « Modifier ».
  - B. Ajouter un champ `emoji` à `create_event` (une route et une règle à dessiner), et un champ `timeZone` à `create_secret_santa`.
- **Ce que je ferais** : A ; B si une IA doit pouvoir choisir l'emoji d'un événement « Autre ».
- **Réponse de la conception (28 novembre 2026)** : A, comme codé. Pas d'emoji à la création (il vient de la catégorie, comme dans l'application) ; la fin des devinettes à 18 h le jour de la fête, heure de Paris ; « Éviter la même personne » = la règle des années passées à 1 an ou à 0 ; « Organiser » a son propre plafond de 50 appels par jour, dont 2 événements et 2 Secret Santa. `assistant.md` et `ia-la-doc.md` sont corrigés en ce sens.


### Q-057 — Une liste vide d'un autre : la cacher sur l'accueil ? Et une ligne « La liste de » sans nom (hors ticket, vu en production le 28 novembre 2026)

- **Pour** : la conception
- **Ce qui bloque** : rien. Le code est fait avec la lecture ci-dessous, facile à défaire.
- **Ce qu'on a trouvé** : sur l'accueil, la carte « Famille Delacoux » montrait une ligne **« La liste de »** (sans prénom) avec « Pas encore d'idées ». `lignes.md` dit « La liste de » + les prénoms de ceux pour qui elle est faite, ou de ceux qui la tiennent. Ici ni personne ni teneur n'a de prénom (le compte qui la tient n'en a pas) : le titre sortait nu. Et `lignes.md` prévoit explicitement la ligne « Pas encore d'idées » pour la liste d'un autre.
- **Les choix** :
  - A. Une liste qui n'est pas à moi, **sans personne désignée dessus et sans teneur dont on connaît le prénom**, n'est pas montrée sur l'accueil (qu'elle ait des idées ou non) ; la mienne l'est toujours. Une liste vide mais qui dit à qui elle est reste montrée (« Pas encore d'idées »). Une liste sans nom à écrire prend son propre titre (« liste 2 »), sinon « Une liste de cadeaux ».
  - B. Garder la spec : toutes les listes sont montrées, seul le titre sans nom est corrigé.
  - C. Cacher aussi la liste vide d'un autre sur la page de l'événement.
- **Ce que je ferais** : A (la règle « aucune idée » écartée par Julien) pour l'accueil seulement : l'accueil doit dire ce qui mérite un regard ; la page de l'événement garde toutes les listes, puisqu'on y cherche aussi celles qui viennent d'être créées.
- **Réponse de Julien (28 novembre 2026)** : pas « sans idée » : une liste sans personne désignée et dont on ne connaît pas le teneur ne s'affiche pas sur l'accueil, en tout cas pour les autres. Une liste sans teneur est **impossible** : quelqu'un la tient ; si on ne peut pas le nommer, c'est que son compte n'a pas de prénom. **Codé : A, avec cette règle.** À reporter dans `lignes.md` (la conception) : quand une liste d'un autre n'est pas montrée, et le titre d'une liste sans nom.
- **Réponse de la conception (28 novembre 2026)** : A, comme codé, sur l'accueil seulement. Reporté dans `lignes.md` (« La ligne d'une liste ») : le titre quand personne n'est à nommer, et la liste d'un autre qui n'est pas montrée. Le ticket 180 fera disparaître le cas ; le ticket 182 retire le morceau d'adresse affiché à la place d'un prénom.


### Q-058 — Montrer qui tient une liste à ceux qui l'ouvrent (hors ticket, demandé par Julien le 28 novembre 2026)

- **Pour** : la conception
- **Ce qui bloque** : rien. Codé avec la lecture ci-dessous, facile à défaire.
- **Ce qu'on a trouvé** : sur la page d'une liste ouverte par son lien (`/l/…`), on ne voit qui la tient que pour une liste sans personne (« La liste de Karim », sous la date). Aucune maquette ne montre une ligne « qui tient la liste » pour les autres. Celui qui la tient a déjà sa ligne (`HoldersLine`, « Tu tiens cette liste avec Hugo »).
- **Les choix** :
  - A. Sous la date, une ligne discrète : les icônes de ceux qui la tiennent et « Tenue par Hugo et Camille », pour qui ne la tient pas. Seuls les prénoms connus : un compte sans prénom n'est pas montré. Pas pour une liste sans personne, qui le dit déjà dans « La liste de Karim ».
  - B. Une page « Ceux qui tiennent la liste » à ouvrir, comme pour celui qui la tient.
- **Ce que je ferais** : A.
- **Réponse de Julien (28 novembre 2026)** : quand on est sur une liste, il faudrait qu'on voie ceux qui la tiennent. **Codé : A.** À dessiner par la conception si la ligne doit changer.
- **Réponse de la conception (28 novembre 2026)** : A, comme codé. La ligne est redessinée dans `V3ListeEntete` (ticket 179) : sa propre ligne sous la date, avec les avatars, même quand celui qui la tient est la seule personne de la liste ; à partir de quatre, « Inès, Hugo et 2 autres ». La spec est dans `listes.md`, « Le haut d'une liste, pour qui ne la tient pas ».


### Q-055 — Les jauges « Requêtes » et « Dépense » : ce qu'elles comptent, sans jeton pour les essayer (ticket 127)

- **Pour** : Julien
- **Ce qui bloque** : rien. Sans le jeton de Cloudflare, ni l'une ni l'autre ne s'affiche.
- **Ce qu'on a trouvé** : la lecture se fait par l'analytique GraphQL de Cloudflare (`workersInvocationsAdaptive`, les requêtes du Worker), au plus une fois par heure, gardée en base. **Je n'ai pas pu l'essayer contre l'API réelle** : seuls le calcul et la lecture d'une réponse sont testés, sur une réponse écrite à la main. Trois choix sont faits seuls : le plafond des requêtes est de 100 000 par jour (la maquette `V3Admin`, la limite du plan gratuit) ; la dépense est `base + requêtes du mois / 1 000 000 × prix du million`, avec ces prix et le plafond dans `NUXT_SPEND_PRICES` (rien n'est deviné : sans les quatre valeurs, pas de jauge) ; la monnaie affichée est le dollar. Cette dépense ne compte que les requêtes : ni le temps de calcul, ni la base de données (D1).
- **Les choix** :
  - A. Garder ce calcul, et le comparer à la facture de Cloudflare dès que le jeton existe.
  - B. Ne pas montrer de dépense : seulement les requêtes, et la ligne vers le tableau de bord de Cloudflare pour le reste.
- **Ce que je ferais** : A, en le disant sur l'écran (« Prix relevés le… », déjà là), et B si l'écart avec la facture est grand.
- **Réponse de Julien (28 novembre 2026)** : B. Pas de jauge « Dépense » : elle ne compterait que les requêtes, ni le calcul ni D1, et serait plus basse que la facture. On garde la jauge « Requêtes » (plafond de 100 000 par jour). `NUXT_SPEND_PRICES` et le calcul de la dépense sont retirés.


### Q-054 — Le plafond à 70 % arrive encore par email, pas dans « Quoi de neuf » (ticket 127)

- **Pour** : la conception
- **Ce qui bloque** : rien. Une case du ticket reste ouverte.
- **Ce qu'on a trouvé** : le ticket dit qu'un plafond à 70 % « arrive dans Quoi de neuf du super-admin, comme une nouveauté qui presse ». Aujourd'hui (ticket 129) le super-admin est prévenu par un email (`warnSuperAdmins`, `server/http/email.ts`). Une nouveauté de « Quoi de neuf » a une cible (un Secret Santa, une liste, un événement…), des lignes écrites pour ces cibles et un classement par événement ; la cible « l'administration » n'existe pas. La pastille de l'onglet « Admin » ne compte, elle, que les signalements, comme le demande la spec.
- **Les choix** :
  - A. Garder l'email, et ajouter plus tard une cible « administration » à « Quoi de neuf » avec un ticket à part.
  - B. Ajouter tout de suite la cible « administration » (une sorte de nouveauté urgente, sa ligne en trois langues, son lien vers `/admin#plafonds`) et retirer l'email.
- **Ce que je ferais** : A pour Noël 2026 : l'email prévient déjà, et B touche au cœur de « Quoi de neuf » (ticket 120).
- **Réponse de la conception (28 novembre 2026)** : A. L'email au super-admin suffit pour le moment ; la case du ticket 127 se ferme avec cette réponse. Une nouveauté « administration » dans « Quoi de neuf » viendra, si le besoin se confirme, par un ticket à part.


### Q-056 — Une chose supprimée dans « Quoi de neuf » : ce qui presse, et le point qui reste (ticket 178)

- **Pour** : la conception
- **Ce qui bloque** : rien. Lecture prise ci-dessous.
- **Ce qu'on a trouvé** : le ticket dit qu'un Secret Santa déjà tiré qui est supprimé presse (email tout de suite, notification). Or un Secret Santa tiré ne se supprime pas seul (`409 secret_santa_drawn`, ticket 108) : il ne part qu'avec son événement, par le super-admin. Et la ligne « supprimé » ne mène nulle part : le point rouge de « Un point s'éteint quand j'ouvre la chose » n'a rien à ouvrir.
- **Les choix** :
  - A. Garder le 409 : seul « L'événement a été supprimé » presse, quand un de ses Secret Santa était tiré (`party_deleted_drawn`) ; la ligne d'un Secret Santa supprimé avant le tirage ne presse pas. Le point de la ligne « supprimé » reste jusqu'à ce qu'on l'efface.
  - B. Laisser supprimer un Secret Santa tiré (avec une confirmation) et faire presser sa ligne ; le point s'éteint à l'ouverture de « Quoi de neuf ».
- **Ce que je ferais** : A, comme codé : rien ne change de la règle de suppression du ticket 108.
- **Réponse de la conception (28 novembre 2026)** : A, comme codé. La règle du ticket 108 ne change pas : un Secret Santa tiré ne se supprime pas seul. Seul « L'événement a été supprimé » presse, quand un de ses Secret Santa était tiré. Le point de la ligne « supprimé » reste jusqu'à ce qu'on l'efface. La spec (`accueil-et-creation.md`, « Quoi de neuf ») est corrigée en ce sens.


### Q-053 — « Pourquoi j'ai fait ça » : la phrase sur le tirage contredit la règle de l'accès de dernier recours (ticket 126)

- **Pour** : la conception, puis Julien
- **Ce qui bloque** : rien. La page est faite avec la lecture ci-dessous.
- **Ce qu'on a trouvé** : la maquette `APropos`, dont Julien a validé les textes le 25 novembre 2026, dit « Il me fallait un tirage que même l'organisateur ne peut pas regarder ». Le ticket 131 et le README 22.26 interdisent « même l'organisateur ne voit pas » sans la précision de l'accès de dernier recours (un résultat à la fois, lu par tous dans le journal). Les deux décisions sont de Julien.
- **Les choix** :
  - A. « Un tirage que la personne qui organise ne regarde pas, sauf en dernier recours, et un journal où tout se voit. » (ce que fait le code)
  - B. Garder la phrase de la maquette telle quelle.
- **Ce que je ferais** : A : la page publique ne promet pas ce que l'application ne tient pas, et la phrase reste courte.
- **Adresses à donner** : LinkedIn, GitHub (le profil) et le café sont dans la configuration (`NUXT_PUBLIC_LINKEDIN_URL`, `NUXT_PUBLIC_GITHUB_URL`, `NUXT_PUBLIC_COFFEE_URL`), vides pour l'instant : les blocs n'apparaissent qu'avec elles.
- **Réponse de la conception (27 novembre 2026)** : A, la page ne promet pas plus que l'application. Une tournure un peu plus parlée, au choix du code : « Il me fallait un tirage que l'organisateur ne regarde pas, sauf en dernier recours, et alors tout le monde le sait. » Les adresses LinkedIn, GitHub et du café : Julien les donnera ; d'ici là, les blocs restent cachés.


### Note — À l'écran, on dit « IA », pas « assistant » (ticket 133)

- **Julien, 27 novembre 2026** : partout où la personne lit le mot, « IA », au féminin : « Brancher ton IA ? », « Mon IA », « Ce qu'elle ne pourra jamais faire », « Ce qu'elle lit part chez son éditeur », « Tu peux la débrancher », « Mes IA » (la ligne de « Mon compte » et sa page), « Ce qu'elle a fait, ces 30 derniers jours », « Brancher une IA », « Dans ton IA, ajoute un connecteur… Elle te ramènera ici ». Les messages d'erreur et les textes de « Tes données, en clair » aussi. Dans le code, les noms de fichiers et les outils MCP, « assistant » reste. Maquettes `AssistantAutoriser`, `CompteAssistants`, `Landing` à jour ; `docs/spec/v3/assistant.md` aussi.


### Q-052 — Une idée n'a pas de « note » : que fait `add_line` du champ note de la spec ? (ticket 133)

- **Pour** : la conception
- **Ce qui bloque** : rien. La spec dit que `add_line` prend, pour une idée, « un lien et une note ». Une idée n'a que son texte, son lien et ses étoiles (`gift_list_ideas`) : la note n'existe que sur une coche (le mot d'un cadeau à plusieurs).
- **Ce qu'on a trouvé** : `docs/spec/v3/assistant.md`, « Modifier » ; `server/database/schema.ts`, `giftListIdeas`.
- **Les choix** :
  - A. `add_line` et `update_line` prennent le texte et le lien, sans note : c'est ce qui est codé.
  - B. Ajouter une note à l'idée : une colonne, un champ sur l'écran, une règle de qui la voit.
- **Ce que je ferais** : A ; et retirer « une note » de la spec.
- **Réponse de la conception (27 novembre 2026)** : A, pas de note : une idée n'en a pas. Mais l'assistant peut poser les **étoiles**, puisque la personne le peut : `add_line` et `update_line` prennent le texte, le lien et les étoiles ; `get_list` les rend. La spec (`assistant.md`) est corrigée.


### Q-051 — Brancher un assistant sans l'espace KV de Cloudflare : par une clé à coller, en attendant l'autorisation OAuth (ticket 133)

- **Pour** : Julien
- **Ce qui bloque** : l'autorisation par redirection (`@cloudflare/workers-oauth-provider`) demande un espace KV que personne n'a créé. En attendant, rien d'autre n'est bloqué : `/mcp` marche, avec une clé.
- **Ce qu'on a trouvé** : le ticket 133 et `docs/spec/v3/assistant.md` décrivent « Autoriser » comme une redirection depuis l'assistant. Sans KV, l'application ne peut pas être un serveur d'autorisation OAuth. Le code fait donc : « Mes assistants » → « Brancher un assistant » (l'écran `AssistantAutoriser`, ses trois permissions, « Autoriser », « Refuser ») → une clé `utt_…` montrée une seule fois, à coller dans l'assistant avec l'adresse `/mcp`. Un jeton par assistant, gardé sous forme d'empreinte, retiré d'un geste. Je n'ai pas vérifié quels assistants acceptent une clé collée à la main plutôt qu'OAuth.
- **Les choix** :
  - A. Garder la clé à coller pour Noël 2026, et créer l'espace KV pour brancher l'OAuth ensuite (les outils, les permissions et les plafonds ne changent pas ; seul le moyen d'obtenir le jeton change).
  - B. Créer le KV tout de suite (`pnpm wrangler kv namespace create OAUTH_KV`), et faire l'OAuth avant d'ouvrir « Brancher un assistant ».
- **Ce que je ferais** : A : la clé suffit pour essayer, et l'OAuth se brancher sans toucher au reste.
- **Réponse de Julien (27 novembre 2026)** : B. L'espace KV existe (`OAUTH_KV`, dans `wrangler.toml`). L'autorisation OAuth se fait **avant** d'ouvrir « Brancher un assistant » aux comptes : on clique dans son assistant, on se connecte, on voit `AssistantAutoriser`, on autorise, sans rien recopier.
  - **La clé à coller reste, pour le super-admin seulement**, pour essayer le serveur (avec Claude Code par exemple). Elle n'est pas proposée dans « Mes assistants » aux autres comptes.
  - Pourquoi : chez Claude, une clé dans un en-tête est en bêta, saisie par le propriétaire d'une organisation et envoyée pour tous ses membres (https://www.claude.com/docs/connectors/building/authentication) ; certaines fenêtres d'ajout n'ont que les champs OAuth. OAuth est ce que les assistants attendent.
  - Rien d'autre ne change : les outils, les permissions, les plafonds.


### Note — Les textes des données et des règles d'usage sont relus (tickets 131, 132)

- **Julien, 27 novembre 2026** : il a relu tous les textes (« Tes données, en clair », les mentions légales, les règles d'usage, l'email de modération) : c'est bon. Le dire dans le compte rendu des tickets 131 et 132 (« relus par Julien »), sans écrire qu'ils sont « conformes ». L'adresse de contact existe et Julien l'a testée : un email envoyé arrive bien (Q-050). Rien n'empêche plus de fermer ces deux tickets.


### Q-050 — Sans adresse de contact, que dit l'email de modération pour contester ? (ticket 132)

- **Pour** : Julien
- **Ce qui bloque** : rien, tant que l'adresse n'existe pas : aucun signalement ne doit être traité avant.
- **Ce qu'on a trouvé** : l'email de modération (`ModerationEmail`) dit « réponds à cet email » et la barre de la liste a « Contester » et « Les règles d'usage ». Sans adresse de contact, l'email n'a aucun endroit où répondre, et la page des règles d'usage (404) n'existe pas.
- **Les choix** :
  - A. Sans adresse : l'email dit la raison, la règle et ce qui change, mais ni « réponds à cet email » ni le lien des règles ; la barre cache « Les règles d'usage » et « Contester ».
  - B. Refuser de prendre une décision tant que l'adresse n'existe pas.
- **Ce que je ferais** : A, et **ne publier la fonction qu'avec l'adresse** : un signalement sans réponse possible n'est pas acceptable. La conception peut vouloir B.
- **Réponse de Julien (27 novembre 2026)** : l'adresse de contact est créée : `contact@under-the-tree.party` (déjà dans `wrangler.toml`, `NUXT_PUBLIC_CONTACT_EMAIL`). La question ne se pose plus : l'email de modération dit « réponds à cet email », la barre a « Les règles d'usage » et « Contester ». Garder A comme filet si l'adresse n'est pas configurée (en local, en test).


### Q-046 — Mentions légales : qui est l'éditeur, par son nom ? (ticket 131)

- **Pour** : Julien
- **Ce qui bloque** : la page `/mentions-legales` (404 tant que l'adresse de contact n'est pas configurée, comme « Tes données, en clair »). Aucune maquette ni règle ne la dessine ; j'ai écrit un brouillon : « édité à titre personnel et sans but lucratif par Julien », contact, Cloudflare (hébergement), Resend (emails).
- **Ce qu'on a trouvé** : README 22.26 : « Mentions légales, publiques, liées en bas de la page de présentation et de chaque email ». Je n'écris pas ton nom de famille ni ton adresse postale sans ton accord.
- **Les choix** :
  - A. Rester anonyme auprès du public : l'identité est donnée à l'hébergeur, la page dit « édité à titre personnel par Julien » (le droit français le permet à un particulier non professionnel, à confirmer par toi).
  - B. Ajouter ton nom complet (et une adresse de contact postale ou un service de domiciliation).
- **Ce que je ferais** : A tant qu'il n'y a ni argent ni activité professionnelle ; à faire relire avec le reste. Le lien « Mentions légales » est déjà en bas de « Tes données, en clair » ; pas encore en bas de la page de présentation (ticket 125).
- **Réponse de Julien (27 novembre 2026)** : A. Il reste anonyme auprès du public ; son identité est connue de l'hébergeur. La page dit « édité à titre personnel par Julien », sans nom de famille ni adresse postale.


### Q-045 — Supprimer son compte quand on organise seul·e, et quand on tient une liste avec d'autres (ticket 131)

- **Pour** : Julien
- **Ce qui bloque** : rien. J'ai pris la lecture la plus prudente (A ci-dessous).
- **Ce qu'on a trouvé** : `CompteDonnees` dit « Mon adresse et mes listes sont effacées. Dans les événements, il reste mon prénom, sans rien d'autre. » ; rien sur un événement dont je suis le seul organisateur, ni sur une liste que je tiens avec quelqu'un d'autre.
- **Les choix** :
  - A. Un événement que j'organise seul·e, avec d'autres dedans, **empêche la suppression** (la page le dit : « Passe l'organisation à quelqu'un d'autre d'abord ») ; un événement où je suis seul·e est laissé, réduit à mon prénom. Mes listes sont effacées, **y compris celles que je tiens avec d'autres** ; celles où je suis seulement co-teneur perdent mon nom.
  - B. Rendre l'événement à son plus ancien membre, et la liste à son co-teneur « Gérer » : plus doux, mais ça donne à quelqu'un ce qu'il n'a pas demandé.
- **Ce que je ferais** : A, simple à expliquer. Si une liste partagée doit survivre, B pour les listes seulement.
- **Réponse de Julien (27 novembre 2026)** : A, comme codé. Un événement que j'organise seul, avec d'autres dedans, empêche la suppression (« Passe l'organisation à quelqu'un d'autre d'abord ») ; mes listes sont effacées, y compris celles que je tiens avec d'autres.


### Q-047 — « Qui verra ce que j'écris » sur les écrans sans maquette retouchée, et un mot sur les enfants avant d'ouvrir une liste (ticket 131)

- **Pour** : la conception
- **Ce qui bloque** : rien. J'ai laissé ces écrans comme leurs maquettes.
- **Ce qu'on a trouvé** : README 22.26 liste les maquettes retouchées (`Connexion`, `ConnexionCreer`, `Rejoindre`, `PersonneNouvelle`, `GroupePersonne`, `EnvoiAjouterEmail`, `ListeTeneurs`, `Pistes*`, `ListePartager`) ; celles de la fiche d'une personne (`ListePersonne`, `ListePersonneCompte`, `ProcheNaissance`…), des goûts de « Moi » et de « Mon compte » (`Compte`) n'ont aucune ligne. Et `V3ListeQuiOuvrir` dit seulement « Toute personne qui a le lien pourra voir ta liste et cocher un cadeau, sans compte. » : rien sur les prénoms, âges et tailles d'enfants.
- **Les choix** :
  - A. Ne rien ajouter : la règle 23.3 s'applique aux champs où l'on écrit la donnée de quelqu'un d'autre (déjà couverts) ; pour la fiche d'un enfant, la phrase vit sur la page publique.
  - B. Dessiner une ligne sous « Date de naissance », « Taille », « Pointure » et les goûts : « Ceux qui voient la liste où il figure. » ; et dans `V3ListeQuiOuvrir` : « Elle montre aussi les prénoms, âges et tailles. » quand la liste a un enfant.
- **Ce que je ferais** : B pour la confirmation d'ouverture seulement (une conséquence avant un geste qu'on ne rattrape pas) ; le reste en A. L'âge plutôt que la date de naissance est déjà fait : un visiteur ne reçoit jamais la date (`server/http/lists.ts`).
- **Réponse de la conception (26 novembre 2026)** : B pour la confirmation d'ouverture seulement, A pour le reste. Dans `V3ListeQuiOuvrir`, quand la liste a une personne qui n'est pas un compte (un enfant, un proche) : « Toute personne qui a le lien pourra voir ta liste et cocher un cadeau, sans compte. Elle y verra aussi les prénoms, âges et tailles. » La maquette est à jour. Sans personne de ce genre, la phrase d'avant seule.


### Q-049 — « Signaler » une page d'événement : quelles décisions ? (ticket 132)

- **Pour** : la conception
- **Ce qui bloque** : rien. Lecture prise : B.
- **Ce qu'on a trouvé** : le ticket nomme trois gestes : classer, arrêter le lien public d'une liste **ou couper l'envoi d'emails de l'événement**, suspendre le compte. Une page de participant ou `/rejoindre/…` est une page d'événement : il n'y a pas de lien public à arrêter.
- **Les choix** :
  - A. Pour une page d'événement, seulement « Classer » et « Suspendre le compte » de son créateur.
  - B. Aussi « Couper les emails de cet événement » (le geste de `AdminSignalement` du ticket 130, déjà là).
- **Ce que je ferais** : B. Pour une invitation à tenir une liste, la cible est la liste de celui qui invite (« Arrêter le lien public »).
- **Réponse de la conception (26 novembre 2026)** : B, comme codé : « Classer », « Couper les emails de cet événement », « Suspendre le compte ». Pour une invitation à tenir une liste, la cible est la liste de celui qui invite.


### Q-048 — « Signaler » : qui le voit, et sur quelles pages ? (ticket 132)

- **Pour** : la conception, puis Julien
- **Ce qui bloque** : rien. J'ai pris la lecture la plus simple (A).
- **Ce qu'on a trouvé** : le ticket dit « en bas de toute page ouverte par un lien **sans être membre** » (une liste publique, une page de participant, une invitation) et laisse hors périmètre « signaler une liste qu'on voit comme membre d'un événement ». La page de la liste par son lien ne sait pas comment on y est arrivé (public, membre d'un événement, tirage) : elle ne distingue que « je la tiens » ou non.
- **Les choix** :
  - A. « Signaler » en bas de la liste par son lien pour toute personne qui ne la tient pas (un membre d'un événement le voit donc aussi), et sur `/p/…`, l'invitation à tenir une liste et `/rejoindre/…`.
  - B. Faire dire à l'API comment on est arrivé, pour ne l'afficher qu'aux inconnus : un champ de plus dans le document d'une liste.
- **Ce que je ferais** : A. Un membre qui signale n'est pas un mal, et B ajoute un champ pour rien.
- **Réponse de la conception (26 novembre 2026)** : A, comme codé. Un membre qui signale n'est pas un mal. Julien n'a rien dit contre.


### Q-044 — « Chez deux prestataires, et nulle part ailleurs » : et les services de notifications des téléphones ? (ticket 131)

- **Pour** : la conception, puis Julien
- **Ce qui bloque** : rien. La page `Confidentialite` n'est pas publiée (l'adresse de contact manque).
- **Ce qu'on a trouvé** : la maquette `Confidentialite` dit « Où sont les données : chez deux prestataires, et nulle part ailleurs : Cloudflare… Resend… ». Depuis le ticket 124, une notification du téléphone passe par le service de notifications de l'appareil (Apple pour un iPhone, Google pour Android et Chrome, Mozilla pour Firefox). Il reçoit l'adresse de l'appareil et un message chiffré pour l'appareil seul, qu'il ne peut pas lire (RFC 8291).
- **Les choix** :
  - A. Le dire sur la page : « Si tu actives les notifications, le service de ton téléphone (Apple, Google) porte un message chiffré qu'il ne peut pas lire. »
  - B. Ne pas le dire : ce n'est pas un prestataire choisi par l'application, mais celui de la personne.
- **Ce que je ferais** : A, puisque la page promet de tout dire. Le brouillon du registre (`docs/donnees-personnelles.md`) le note déjà.
- **Réponse de Julien (25 novembre 2026)** : d'accord, A : la page le dit. À reporter dans la maquette `Confidentialite` (conception) ; le registre le note déjà.

### Q-043 — Changer la clé du serveur : les refus d'adresses que la base ne connaît plus, et les liens « stop » des emails déjà partis (ticket 171)

- **Pour** : Julien
- **Ce qui bloque** : rien pour le reste du ticket. Le script s'arrête, sans rien écrire, s'il trouve un refus d'une adresse que la base ne connaît plus (sauf `--perdre-refus`).
- **Ce qu'on a trouvé** :
  - Une adresse qui a refusé nos emails n'est gardée que par son empreinte, calculée avec la clé. Le script recalcule l'empreinte de chaque adresse que la base connaît encore (personnes, comptes, proches, invitations et donneurs de listes) ; il ne peut pas le faire pour une adresse qui n'y est plus (une personne retirée, quelqu'un qui n'a jamais eu de compte). Après le changement, ce refus ne compterait plus : si quelqu'un ajoute de nouveau cette adresse, elle recevrait nos emails.
  - Les liens « Ne plus recevoir d'emails » et « Signaler cet envoi » des emails déjà partis sont signés avec la clé : après le changement, ils mènent à une page d'erreur.
- **Les choix** :
  - A. L'empreinte prend son propre secret, `NUXT_PRINT_KEY`, qui vaut la clé tant qu'il n'est pas posé. Au changement, on le pose à l'ancienne clé : aucune empreinte ne change, rien n'est perdu. Revers : si la clé a fui, ce secret aussi, et qui l'a peut vérifier si une adresse qu'il devine a refusé nos emails.
  - B. Une variable `NUXT_DATA_KEY_PREVIOUS`, lue seulement pour reconnaître une empreinte ou un lien signé avec l'ancienne clé, pendant quelques mois ; puis on la retire. Les refus inconnus seraient alors réécrits à la première visite… mais on ne connaît toujours pas l'adresse : ils restent sous l'ancienne clé tant que la variable existe.
  - C. On les perd (`--perdre-refus`), et les liens des anciens emails ne marchent plus : la personne refuse de nouveau depuis le prochain email.
- **Ce que je ferais** : A pour les empreintes (un refus ne se perd jamais, et la fuite de la clé ne dit que « cette adresse a refusé »), et B pour les liens signés, le temps que les anciens emails ne servent plus (trois mois). Rien de cela n'est codé : le script recalcule les empreintes connues et s'arrête devant les autres.
- **Réponse de Julien (25 novembre 2026)** : d'accord, A et B. Codé dans le ticket 171 : `NUXT_PRINT_KEY` (posé à l'ancienne clé au changement) et `NUXT_DATA_KEY_PREVIOUS` (trois mois, pour les liens signés) ; README 15 et 16.

### Q-042 — Après le tirage, ceux qui ne reçoivent pas d'emails, et un envoi qui a échoué : que dit le bloc du suivi ? (ticket 169)

- **Pour** : la conception
- **Ce qui bloque** : rien. C'est codé comme A et C.
- **Ce qu'on a trouvé** : la spec (« Au tirage, l'application prévient chacun ») ne dit pas où compter, dans « À faire maintenant », quelqu'un qui a une adresse mais ne reçoit pas d'emails (adresse qui a refusé, compte réglé sur « Aucun email ») : la maquette `Suivi` n'a que « sans adresse email ». Elle ne dessine pas non plus le bloc « Les emails ne sont pas partis ».
- **Les choix** :
  - A. Les compter dans « sans adresse email » : eux aussi reçoivent leur lien à la main ; sous leur prénom, « Ne reçoit pas d'emails ».
  - B. Un chiffre de plus, « ne reçoit pas d'emails ».
  - C. L'envoi échoué : « À faire maintenant », « Les emails ne sont pas partis », les trois chiffres (« à prévenir », « pas encore ouvert », « a découvert »), « Renvoyer les emails » ; quand les emails sont suspendus, l'avis d'`EnvoiSuspendu` à la place du bouton.
- **Ce que je ferais** : A et C, codés ainsi.
- **Réponse de la conception (25 novembre 2026)** : A et C, comme codé. Une précision sur A, pour que le chiffre ne mente pas : la tuile dit « sans adresse email » quand tous ceux qu'elle compte n'ont pas d'adresse, et **« à prévenir à la main »** dès que l'un d'eux a une adresse mais ne reçoit pas d'emails. Sous le prénom : « Pas d'adresse email » ou « Ne reçoit pas d'emails ». Le titre (« Partage son lien à Rose ») et le bouton ne changent pas. La spec est à jour (`secret-santa.md`, « Au tirage, l'application prévient chacun »). Le bloc de l'envoi échoué n'est pas dessiné : tes textes de C font foi.


### Q-041 — Les notifications du téléphone : chaque nouveauté, ou ce qui presse ? (ticket 124)

- **Pour** : Julien
- **Ce qui bloque** : rien. C'est codé comme B, et changer est petit (une condition dans `server/database/push.ts`).
- **Ce qu'on a trouvé** : le README 22.22 et la maquette `NotifReglage` disent de l'interrupteur « Notifications » : « Tout de suite, à chaque nouveauté ». Le ticket 124 dit « une notification du téléphone par nouveauté **qui presse** », et `NotifAutoriser` promet « Seulement ce qui te concerne : ton enveloppe, une invitation, une demande d'idées ».
- **Les choix** :
  - A. Chaque nouveauté (une coche, un cadeau rejoint, quelqu'un qui s'inscrit, de nouvelles idées sur une liste suivie…), comme le README.
  - B. Ce qui presse seulement (l'enveloppe, une invitation à tenir une liste, une demande d'idées, le rappel du jour J pour l'organisateur), comme le ticket et `NotifAutoriser` ; le reste reste dans l'application et le résumé.
- **Ce que je ferais** : B, codé ainsi : c'est ce que promet le panneau qui demande la permission, et le téléphone sonne moins. L'interrupteur dit « Tout de suite, quand quelque chose presse ».
- **Réponse de Julien (25 novembre 2026)** : B, ce qui presse seulement, comme c'est codé. L'interrupteur dit « Tout de suite, quand quelque chose presse ». La conception met la maquette `NotifReglage` au même texte ; le README 22.22 est à corriger par celui qui ferme le ticket 124.


### Q-040 — « Suspendre les inscriptions » dit qu'une adresse n'a pas de compte (ticket 129)

- **Pour** : Julien
- **Ce qui bloque** : rien. C'est codé comme A.
- **Ce qu'on a trouvé** : demander un lien de connexion ne dit jamais si l'adresse a un compte (README 22.5). Avec les inscriptions suspendues, une adresse inconnue reçoit « Les inscriptions sont en pause », et une adresse connue reçoit son lien : la réponse dit alors si l'adresse a un compte, le temps de la pause.
- **Les choix** :
  - A. Garder ainsi : c'est une pause d'urgence, courte, et la personne doit savoir pourquoi rien n'arrive.
  - B. La même réponse pour tous (« lien envoyé »), mais aucun email pour une adresse inconnue : rien ne se dit, et la personne attend un email qui ne vient pas.
- **Ce que je ferais** : A.
- **Réponse de Julien (25 novembre 2026)** : A, garder ce qui est codé. La pause est rare et courte, et la personne doit savoir pourquoi rien n'arrive.


### Q-039 — Les jauges « Requêtes, aujourd'hui » et « Dépense, ce mois » : d'où viennent les chiffres ? (ticket 129)

- **Pour** : Julien
- **Ce qui bloque** : deux jauges des plafonds de `V3Admin` ne sont pas là. Le reste du ticket est fait.
- **Ce qu'on a trouvé** : l'application ne voit ni le nombre de requêtes du jour ni la dépense du mois : ce sont des chiffres de Cloudflare. Les compter nous-mêmes voudrait dire une écriture en base à chaque requête, donc une dépense de plus. Ceux de Cloudflare se lisent par son API d'analyse (GraphQL), avec un jeton en lecture seule gardé en secret.
- **Les choix** :
  - A. Un jeton Cloudflare en lecture seule (`NUXT_CLOUDFLARE_API_TOKEN`), que Julien crée. Le tableau de bord lit les deux chiffres, au plus une fois par heure. À faire avec le ticket 127, le reste du tableau de bord.
  - B. Pas de jauge pour ces deux chiffres : la limite de dépense et l'alerte de budget de Cloudflare (la case de Julien) protègent déjà. Une ligne du tableau de bord mène au tableau de bord de Cloudflare.
  - C. Compter les requêtes en base : non recommandé (une écriture par requête).
- **Ce que je ferais** : B tout de suite, A avec le ticket 127.
- **Réponse de Julien (25 novembre 2026)** : B tout de suite, A avec le ticket 127. Les deux jauges restent de côté et une ligne du tableau de bord mène à celui de Cloudflare : le 129 peut se fermer là-dessus. Le jeton en lecture seule (`NUXT_CLOUDFLARE_API_TOKEN`), que Julien créera, vient avec le ticket 127 ; jamais de compte en base à chaque requête.



### Q-038 — Une date dans un seul champ : quelle piste ? (ticket 160)

- **Pour** : Julien (le choix), puis la conception (maquette et spec)
- **Ce qui bloque** : tout le ticket 160 après son premier temps. Les trois listes restent en place.
- **Ce qu'on a trouvé** : essayé sur une page d'essai, jamais commitée, avec Chrome (ordinateur et téléphone Android simulé) et WebKit, le moteur de Safari (iPhone simulé), en français, anglais et allemand. **Pas sur un vrai téléphone** : je n'en ai pas. La simulation ne montre ni le clavier qui s'ouvre, ni le calendrier ou les roulettes d'iOS et d'Android. Ce point reste à faire à la main : ouvrir les deux champs sur ton iPhone et sur un Android.
  - **`UInputDate`** (captures `captures/160-webkit-iphone-fr.jpg`, `160-chromium-android-en.jpg`, `160-chromium-ordi-de.jpg`) :
    - **l'ordre de la langue** : jour/mois/année en français, mois/jour/année en anglais, jour.mois.année en allemand ;
    - **le clavier** : chaque segment demande des chiffres (`inputmode="numeric"`), donc le pavé numérique sur un téléphone, en principe ;
    - **taper d'une traite** : au clavier seul, « 20122026 » donne le 20 décembre 2026, en passant seul d'un segment au suivant. Ça marche aussi avec des barres, « 20/12/2026 ». Une naissance, « 15071958 », marche aussi. Tab va au champ suivant, et Retour arrière vide les segments un à un ;
    - **un piège** : un mois qui commence par 1 attend un second chiffre (ce peut être 10, 11, 12). Pour janvier, « 5 1 2027 » donne donc le 5 décembre 127 ; il faut taper « 01 », une barre ou la flèche droite ;
    - **une date impossible** : le 31 février devient le 28 février, sans rien dire ;
    - **hors des bornes** : une date au-delà de `max-value` (2035 pour un événement) s'affiche, marquée invalide, et passe quand même dans la valeur. Il faudrait la refuser nous-mêmes ;
    - **pour un lecteur d'écran** : trois champs numériques nommés « jour », « mois », « année », traduits dans les trois langues par Nuxt UI. L'ensemble n'a pas de nom : on lui donnerait le nôtre.
  - **`<input type="date">`** : Chrome sur ordinateur se tape comme les segments (« 20122026 » suffit), avec une icône de calendrier au bout. Mais il suit la langue du navigateur, pas celle de l'application : en allemand, il dit 20/12/2026. Dans WebKit, ma frappe n'a rien rempli. Sur iPhone, d'après la décision du 20 novembre, il ouvre un calendrier.
- **Les choix** :
  - A. `UInputDate` partout, habillé comme nos champs : on tape sur un ordinateur, et au pavé numérique sur un téléphone. Pas de roulettes.
  - B. A sur un ordinateur, plus, sur un téléphone, une ligne « 20 décembre 2026 » qui ouvre notre panneau à trois roulettes. C'est un composant à écrire et à rendre accessible (clavier, lecteur d'écran, `prefers-reduced-motion`), plus deux façons de faire selon l'écran, à tester toutes les deux.
  - C. `<input type="date">` natif : rien à écrire, mais la langue du navigateur, un calendrier sur iPhone, et un comportement qui change d'un navigateur à l'autre.
- **Ce que je ferais** : A. Un seul champ, le même partout, qui suit la langue de l'application. Sur un téléphone, le pavé numérique tape la date aussi vite que trois roulettes. Les deux défauts se règlent chez nous : les bornes, en refusant la date hors limites, et une ligne de date en toutes lettres sous le champ (« 20 décembre 2026 ») pour qu'on voie ce qu'on a tapé. B reste possible plus tard, par-dessus A. À vérifier d'abord sur ton iPhone : le pavé numérique s'ouvre-t-il bien ?
- **Réponse de Julien (24 novembre 2026)** : A. `UInputDate` partout. La conception a mis à jour la spec (`docs/spec/v3/regles-d-ecran.md`, « Les dates »), la décision (`docs/decisions/2026-11-24-une-date-dans-un-seul-champ.md`) et les deux maquettes (`V3FeteNouvelle`, `ProcheNaissance`). À retenir pour coder :
  - le champ est habillé comme les autres champs du formulaire ; dans un formulaire tout en lignes, c'est une ligne qui s'écrit sur place ;
  - **la date en toutes lettres sous le champ**, dès que les trois segments sont remplis (« lundi 14 décembre 2026 » pour un événement, « 14 mars 2020 » pour une naissance) ;
  - une date hors des bornes est refusée par nous ;
  - le groupe porte le nom du champ pour un lecteur d'écran ;
  - pas de roulettes dans ce ticket.
  - **Reste à Julien** : l'essai sur son iPhone (le pavé numérique s'ouvre-t-il ?). Il a choisi A sans l'avoir fait ; si le pavé ne s'ouvre pas, le dire ici avant de fermer le ticket.
  - **Julien, 25 novembre 2026, après la publication** : essayé sur son iPhone, dans l'application installée. C'est bien le pavé numérique qui s'ouvre. Le ticket 160 peut se fermer ; l'essai sur un Android n'a pas été fait.



### Q-037 — Quand « Lier à un Secret Santa » est-il dans le menu ? (ticket 155)

- **Pour** : Julien, ou la conception
- **Ce qui bloque** : rien. Codé comme la spec, en attendant.
- **Ce qu'on a trouvé** : le ticket 155 dit que la condition de l'entrée du menu « ne change pas » (un de mes Secret Santa de l'année n'a **aucune** liste). La spec (`listes.md`, « Lier et délier ») dit : « quand j'ai cette année un Secret Santa tiré qui **n'est pas lié à cette liste** ». Avec la condition du ticket, un Secret Santa déjà lié à « Noël 2026 » ne peut pas être déplacé depuis une autre liste où je figure : il n'y a ni pastille (rien n'est lié ici) ni entrée de menu pour ouvrir le panneau, alors que le ticket demande de pouvoir le cocher là, « Lié à « Noël 2026 » » sous son nom.
- **Les choix** :
  - A. La spec : l'entrée est là dès qu'un de mes Secret Santa tirés de l'année n'est pas lié à cette liste, lié ailleurs ou non.
  - B. Le ticket : seulement quand l'un d'eux n'a aucune liste ; on ne déplace un lien que depuis la liste qui l'a déjà (par sa pastille) ou depuis la page du Secret Santa.
- **Ce que je ferais** : A, codé ainsi.
- **Réponse de la conception (24 novembre 2026)** : A. C'est la spec qui fait foi : le panneau sert à lier **et à déplacer**, donc l'entrée du menu est là dès qu'un de mes Secret Santa tirés de l'année n'est pas lié à cette liste, qu'il soit lié ailleurs ou non. Le ticket 155 disait « ne change pas » à tort : il reprenait la condition d'avant le panneau.


### Q-036 — « Tu es invité » : une tournure neutre ? (ticket 145)

- **Pour** : la conception
- **Ce qui bloque** : rien. Les deux textes restent tels quels.
- **Ce qu'on a trouvé** : en relisant le français pour le ticket 145, deux textes parlent au lecteur au masculin, ce que « cette personne » ne règle pas : `auth.ts`, `invite.intro`, « Tu es invité au Secret Santa » (la page du lien d'un Secret Santa, maquettes `V3FeteRejoindre`, `RejoindreConnecte`) ; `adminEdition.ts`, le message prêt à envoyer, « Salut ! Tu es invité au Secret Santa « {group} » 🎁 ». L'anglais dit « You are invited », l'allemand ne dit pas de genre.
- **Les choix** :
  - A. Les garder (le masculin d'usage, comme « Celui qui m'a tiré »).
  - B. « On t'invite au Secret Santa » et « Salut ! On t'invite au Secret Santa « {group} » 🎁 ».
- **Ce que je ferais** : B, aussi court.
- **Réponse de la conception (23 novembre 2026)** : B, avec une nuance. La page du lien dit « On t'invite au Secret Santa ». Le message prêt à envoyer dit « Salut ! Je t'invite au Secret Santa « {group} » 🎁 » : c'est l'organisateur qui l'envoie lui-même, « je » est plus juste que « on ». La règle est dans `vocabulaire.md` (second tableau de « Cette personne », pas « il »), `secret-santa.md` et les maquettes sont à jour. À coder : ticket 146.

### Q-035 — « Il reçoit un email à ton nom » : une tournure neutre ? (tickets 139, 141)

- **Pour** : la conception
- **Ce qui bloque** : rien. Le texte de la spec est codé tel quel, dans les trois langues (`lists.inviteMembers.hint`).
- **Ce qu'on a trouvé** : `docs/spec/v3/listes.md`, « Quelqu'un d'autre », écrit « Il reçoit un email à ton nom, et devient membre de « Famille Camille ». » ; `CLAUDE.md` dit « L'application ne connaît pas le genre d'une personne : tournures neutres ». L'anglais dit « They get an email », l'allemand « Die Person bekommt ».
- **Les choix** :
  - A. Garder « Il reçoit… » (le masculin d'usage, comme « Celui qui m'a tiré »).
  - B. Une tournure neutre, par exemple « Un email à ton nom lui est envoyé, et cette personne devient membre de « Famille Camille ». »
- **Ce que je ferais** : B, si la conception trouve une phrase aussi courte.
- **Réponse de la conception (23 novembre 2026)** : B. « Cette personne reçoit un email à ton nom, et devient membre de « {name} ». » La règle est écrite dans `vocabulaire.md` (« Cette personne », pas « il ») : elle vaut pour toute personne précise qu'on invite ou qu'on ajoute, et quatre autres textes du français sont à tourner de même (l'invitation à tenir une liste, le nouvel organisateur). « il » reste quand il reprend un mot masculin (« l'organisateur : il peut… ») et dans « celui qui m'a tiré ». À coder : ticket 145. Spec (`listes.md`) et maquettes à jour.

### Q-034 — Le mot de la bascule : à qui, et que dire à ceux qui n'ont pas de compte ? (ticket 113)

- **Pour** : Julien
- **Ce qui bloque** : rien avant la bascule ; le choix de qui reçoit l'email du lendemain, le jour où Julien le lance. En attendant :
  - **le mot en tête de « Quoi de neuf »** va à tous les comptes créés avant la bascule (la règle du ticket 120, « les comptes créés avant une date »), qu'ils aient ou non un Secret Santa en cours ; la phrase sur le lien, à ceux qui tenaient une liste partagée par lien avant la bascule ;
  - **l'email** (`pnpm v3:mot`) part seulement aux **comptes** créés avant la bascule, non désactivés, qui ont un Secret Santa pas clôturé (y participent par leur adresse ou l'organisent) ou une liste dont le jour n'est pas passé.
- **Ce qu'on a trouvé** :
  - Le ticket 113 : « à ceux qui ont un Secret Santa ou une liste en cours » ; la décision du 21 novembre : « Un mot à ceux qui sont au milieu d'un Secret Santa ».
  - Le mot dit « Tes pistes de cadeaux sont devenues ta liste ». C'est vrai pour un participant **avec un compte** (0038). Pour un participant **sans compte**, `migration.md` dit que rien n'est créé à sa place : ses pistes restent en lecture seule, et il devra donner son adresse pour écrire une liste (`V3ListeAdresse`). La phrase serait fausse pour lui.
  - Un participant sans compte n'a pas de langue enregistrée, et l'email ne pourrait que pointer l'accueil (son lien personnel est chiffré).
- **Les choix** :
  - A. Comme en attendant : le mot à tous les comptes d'avant, l'email aux seuls comptes avec un Secret Santa ou une liste en cours ; les participants sans compte ne reçoivent rien (ils retrouvent leur page par leur lien, inchangé).
  - B. L'email aussi aux participants sans compte d'un Secret Santa en cours, avec un autre texte (sans « Tes pistes sont devenues ta liste »), qu'il faudrait écrire, et leur lien personnel, que seul le serveur peut déchiffrer (un envoi depuis l'application, pas un script).
  - C. Le mot de « Quoi de neuf » seulement aux comptes qui ont un Secret Santa ou une liste en cours, comme l'email.
- **Ce que je ferais** : A. Ceux qui n'ont pas de compte n'ont rien perdu, et leur lien marche encore ; leur écrire demanderait un texte et un envoi qui n'existent pas.
- **Réponse de Julien (22 novembre 2026)** : aucun des trois. « Personne n'utilise pour le moment, pas besoin de mot. » La bascule se fait sans mot : ni ligne en tête de « Quoi de neuf », ni email du lendemain. À retirer du ticket 113 et du code : le mot de « Quoi de neuf », `buildSwitchEmail`, `pnpm v3:mot`, leurs textes dans les trois langues et leurs tests ; l'étape « le lendemain » du pas-à-pas disparaît. La décision est notée dans `docs/decisions/2026-11-21-la-v3-se-publie-des-qu-elle-est-prete.md`.

### Q-032 — « Repartir d'une liste » : « une personne en commun » ne joue jamais, le bloc n'étant que dans une liste vide (ticket 119)

- **Pour** : Julien, puis la conception
- **Ce qui bloque** : rien. Le tri est codé en entier (`shared/utils/resumeChoices.ts`, testé), le troisième critère compris. Mais le bloc n'apparaît, et la reprise ne se fait, que dans un brouillon où personne n'est encore (`canResumeInto`, lot 27 : « pour que rien d'écrit ne se mélange à ce qui vient »). Une liste qui a déjà des personnes n'a donc jamais le bloc, et le critère 3 ne sert à rien. Je n'ai rien changé à la reprise.
- **Ce qu'on a trouvé** : `docs/spec/v3/listes.md`, « Repartir d'une liste » : « 3. si la liste a déjà des personnes, celles où figure au moins une de ces personnes » ; la maquette `ListeNouvelleReprendre` montre une liste vide. Le ticket 136 (« j'y suis déjà, en premier ») fera naître des listes avec une personne.
- **Les choix** :
  - A. Garder le bloc aux listes vides : le critère 3 attend.
  - B. Montrer le bloc tant que la liste n'a aucune idée, même avec des personnes, et dire comment la reprise se mêle à elles (les personnes déjà là gardent leur place, celles de l'ancienne liste s'ajoutent après, sans doublon).
- **Ce que je ferais** : A pour la bascule ; B avec le ticket 136, qui en aura besoin.
- **Réponse de Julien (22 novembre 2026)** : B. « Repartir d'une liste » est proposé tant que la liste n'a aucune idée, même avec des personnes. Les personnes déjà là gardent leur place, celles de l'ancienne liste s'ajoutent après, personne n'est mis deux fois ; les idées pas offertes d'une personne déjà là arrivent sous son prénom. La spec le dit : `docs/spec/v3/listes.md`, « Repartir d'une liste ». Maquette : `V3ListeSecretNouvelle`. À coder dans le ticket 136, pas avant.

### Q-033 — Une liste reprise garde, après son premier partage, la liste dont elle vient (ticket 119)

- **Pour** : Julien
- **Ce qui bloque** : rien, c'est fait ainsi en attendant. Pour que le bandeau d'une liste de l'an dernier mène à celle de cette année, il faut savoir, une fois celle-ci partagée, de quelle liste elle a été reprise. Jusqu'ici, `gift_lists.carried_from` s'effaçait au premier partage (lot 27). Il reste maintenant sur la liste ; seules les marques des idées s'effacent au premier partage, et la phrase « Reprise de Noël 2025 » ne se lit que tant que la liste est un brouillon. Pas de migration. La liste qui a servi ne sait rien de plus, et rien n'est montré à personne d'autre que le bouton du bandeau.
- **Ce qu'on a trouvé** : `docs/spec/v3/listes.md`, « Une liste d'une année passée » : « Si une liste de cette année a été reprise de celle-ci […] le bandeau y mène » ; README 22.20 : `carried_from` « effacés à la modification d'une idée et au premier partage ».
- **Les choix** :
  - A. Garder le lien après le partage (ce qui est fait).
  - B. Ne plus chercher la liste reprise : le bandeau mène à la liste de cette année du même événement tenue par la même personne, reprise ou non.
- **Ce que je ferais** : A : il suit la spec à la lettre, et ne montre rien de plus.
- **Réponse de Julien (22 novembre 2026)** : A. La liste reprise garde, après son premier partage, la liste dont elle vient ; seules les marques des idées s'effacent. Rien de plus n'est montré à personne. Rien à changer dans le code.

### Q-031 — « Ajouter un organisateur » fait entrer quelqu'un dans l'événement sans Secret Santa ni liste (ticket 117)

- **Pour** : Julien
- **Ce qui bloque** : la case « Aucune route n'ajoute un membre à un événement sans passer par un Secret Santa ou une liste », prise au pied de la lettre. En attendant, rien ne change : un organisateur ajouté depuis les réglages devient aussi membre de l'événement (« un organisateur participe par défaut », depuis la V2), sans rien sous son prénom dans « Membres ». C'est la seule exception, écrite dans le test qui vérifie la règle (`server/database/members.test.ts`).
- **Ce qu'on a trouvé** : `docs/decisions/2026-11-21-on-entre-par-un-secret-santa-ou-par-une-liste.md` : « Rien d'autre n'y fait entrer » ; `docs/spec/v3/fete.md`, « Les réglages de l'événement » : « Organisateurs : la liste, « Ajouter un organisateur » » ; `server/database/groups.ts`, `addOrganizer`. Un organisateur voit déjà l'événement et ses listes sans être membre (`memberWhereShared`, l'accueil).
- **Les choix** :
  - A. Garder l'exception : l'organisateur est membre, sans « par où ».
  - B. Un organisateur ajouté n'est pas membre : il voit et règle l'événement, et n'en devient membre qu'en entrant dans un Secret Santa ou une liste, comme les autres. Il n'est plus proposé d'office parmi les participants.
- **Ce que je ferais** : B, qui suit la décision sans exception ; mais c'est un changement pour les organisateurs d'aujourd'hui, d'où la question.
- **Réponse de Julien (22 novembre 2026)** : A. Un organisateur ajouté est membre de l'événement, comme aujourd'hui : c'est la seule exception à « on entre par un Secret Santa ou par une liste », et elle est écrite dans la décision. Dans « Membres », sa ligne commence par « Organise » (pas « Organisateur » : pas de genre) : `docs/spec/v3/fete.md`, « Les membres ». À coder : ticket 137.

### Q-029 — « Membres » est-elle ouverte aux membres, ou reste-t-elle aux organisateurs ? (ticket 117)

- **Pour** : la conception
- **Ce qui bloque** : rien. En attendant, « Membres » reste la page des organisateurs, comme avant : un membre ne l'ouvre pas, et la ligne des membres de la page de l'événement ne mène nulle part pour lui. « À ma liste » n'apparaît donc que pour un organisateur qui gère aussi une liste ; un membre qui gère une liste invite depuis la liste elle-même (« Qui verra ta liste ? › Inviter quelqu'un »).
- **Ce qu'on a trouvé** : `docs/spec/v3/fete.md`, « Les membres » : « L'organisateur lit à la suite « ne tire pas Hugo » et « pas d'adresse email » » (ce qui suppose que d'autres lisent la page) et « « À ma liste », une ligne par liste que je gère » ; le ticket : « selon ce que je peux faire ». Mais `docs/ARBORESCENCE.md` et le code (`requireGroupAccess`) la réservent aux organisateurs, et la page montre les exclusions du tirage et l'absence d'adresse, que les membres ne voient nulle part ailleurs.
- **Les choix** :
  - A. La garder aux organisateurs (comme aujourd'hui).
  - B. L'ouvrir aux membres : les prénoms et par où chacun est entré, « À ma liste » ; sans « ne tire pas », sans « pas d'adresse email », sans fiche de personne. Une route de lecture de plus pour les membres.
- **Ce que je ferais** : A tant que personne ne le demande : moins de données montrées, et inviter reste possible depuis la liste.
- **Réponse de la conception (22 novembre 2026)** : A, pour la bascule. « Membres » reste la page des organisateurs : elle montre les exclusions du tirage et l'absence d'adresse, que les membres ne lisent nulle part ailleurs. Pour un membre, la ligne des membres de la page de l'événement dit combien ils sont et ne mène nulle part : pas de chevron, pas un lien mort. « À ma liste » n'y apparaît que pour un organisateur qui gère aussi une liste ; un membre invite depuis sa liste. La spec le dit maintenant : `docs/spec/v3/fete.md`, « Les membres ». À vérifier dans le code : que la ligne ne soit pas un lien pour un membre. Ouvrir la page aux membres (les prénoms seuls) est signalé à Julien comme une idée pour plus tard.

### Q-030 — « Camille t'a ajouté au Secret Santa » s'accorde au masculin (ticket 117)

- **Pour** : la conception
- **Ce qui bloque** : rien. En attendant, la nouveauté dit « Camille t'ajoute au Secret Santa », au présent, comme Q-028 l'a décidé pour « Hugo s'inscrit par le lien ». En anglais « Camille added you to the Secret Santa », en allemand « Camille hat dich zum Wichteln hinzugefügt » (sans accord).
- **Ce qu'on a trouvé** : le ticket 117 (« Les nouveautés ») et Q-026 écrivent « Camille t'a ajouté au Secret Santa » ; `CLAUDE.md` : « L'application ne connaît pas le genre d'une personne : tournures neutres ». « t'a ajouté » devient faux pour Inès (« t'a ajoutée »).
- **Les choix** : A, « Camille t'ajoute au Secret Santa » ; B, « Camille t'a mis dans le Secret Santa » (même problème) ; C, « Tu participes au Secret Santa de Camille ».
- **Ce que je ferais** : A, déjà en place : la règle de Q-028.
- **Réponse de la conception (22 novembre 2026)** : A. « Camille t'ajoute au Secret Santa », au présent : la règle de Q-028, étendue à toute nouveauté (le présent, quand le passé demanderait un accord). Le ticket 117 et la réponse à Q-026 avaient tort d'écrire « t'a ajouté ». La spec le dit : `docs/spec/v3/secret-santa.md`, « Ses réglages ». Rien à changer dans le code.

### Q-028 — « Hugo s'est inscrit par le lien » s'accorde au masculin (ticket 116)

- **Pour** : la conception
- **Ce qui bloque** : rien. En attendant, la nouveauté des organisateurs dit « Hugo s'inscrit par le lien » (« Hugo s'inscrit par le lien (Les adultes) » quand l'événement a plusieurs Secret Santa cette année-là), et l'email « Hugo s'inscrit par le lien » en objet.
- **Ce qu'on a trouvé** : le ticket 116 écrit « Hugo s'est inscrit par le lien » ; `CLAUDE.md` : « L'application ne connaît pas le genre d'une personne : tournures neutres ». « s'est inscrit » devient faux pour Inès. Le réglage, lui, dit « Quelqu'un s'inscrit par le lien » (`V3TirageReglages`).
- **Les choix** : A, « Hugo s'inscrit par le lien » (le présent, comme le réglage) ; B, « Inscription de Hugo par le lien » ; C, « Hugo s'est inscrit » tel quel.
- **Ce que je ferais** : A, déjà en place : neutre, court, et le même verbe que le réglage.
- **Réponse de la conception (22 novembre 2026)** : A. « Hugo s'inscrit par le lien », au présent, en nouveauté comme en objet d'email, avec le nom du Secret Santa entre parenthèses quand l'événement en a plusieurs cette année-là. Le ticket 116 avait tort d'écrire « s'est inscrit » : l'application ne connaît pas le genre. La spec le dit maintenant : `docs/spec/v3/secret-santa.md`, « Ses réglages ». Rien à changer dans le code.

### Q-027 — « L'an prochain ? » dans le palmarès d'un événement qui ne revient pas (ticket 115)

- **Pour** : la conception
- **Ce qui bloque** : rien. Dans un événement qui ne revient pas chaque année, la dernière image dit maintenant « C'est tout » (Q-016) ; mais l'image de mon Père Noël dit encore, si je n'avais pas fait de pronostic, « Tu n'avais pas fait de pronostic. L'an prochain ? ». En attendant, je n'y ai pas touché.
- **Ce qu'on a trouvé** : `participant.game.story.noGuessBody` (`shared/i18n/locales/*/participant.ts`) ; `docs/spec/v3/vocabulaire.md`, « Devine qui hors de Noël », ne parle que de la dernière image.
- **Les choix** : A, « Tu n'avais pas fait de pronostic. » seul, dans un événement qui ne revient pas ; B, « La prochaine fois ? » partout ; C, laisser tel quel.
- **Ce que je ferais** : A, comme « C'est tout » : on ne promet pas une année suivante qui ne viendra pas.
- **Réponse de la conception (22 novembre 2026)** : A. Dans un événement qui ne revient pas chaque année, la phrase est « Tu n'avais pas fait de pronostic. », sans « L'an prochain ? ». Dans un événement qui revient, elle ne change pas. C'est la règle de « C'est tout » (Q-016), étendue à toute phrase du palmarès qui promet une année suivante : `docs/spec/v3/vocabulaire.md`, « Devine qui hors de Noël ». À faire dans le ticket 115, trois langues.

### Q-018 — Le compte créé « à la première chose écrite » depuis un lien personnel : peut-on ouvrir une session sur la foi du lien, et si un compte existe déjà ? (ticket 107)

- **Pour** : Julien
- **Ce qui bloque** : le parcours d'un participant sans compte qui écrit sa liste depuis sa page `/p/…`. En attendant, je code tout le reste du ticket 107 (« Celui qui m'a tiré », la carte du résultat, la migration, la fin des pistes) ; ce parcours-là attend la réponse.
- **Ce qu'on a trouvé** : `docs/spec/v3/listes.md`, « Sans compte » : « Le compte se crée tout seul à la première chose écrite […] On le dit sur le moment (`V3ListeCompteCree`) : « Un compte a été créé avec ton adresse, pour retrouver ta liste. » ». Rien ne dit comment la personne reste connectée ensuite. Or le lien personnel se transfère (« un lien copié dans une messagerie », dit la même section) : il ne prouve pas que celui qui l'ouvre possède l'adresse. Aujourd'hui, se connecter passe toujours par un lien reçu à l'adresse (`server/api/auth/link.post.ts`).
- **Les choix** :
  - A. La première idée écrite crée le compte **et ouvre une session** sur ce compte neuf, sans rien d'autre à faire. Si un compte existe déjà pour l'adresse, pas de session : « Connecte-toi pour écrire ta liste » et un lien envoyé à l'adresse. Simple pour la personne ; quelqu'un à qui on a transféré le lien entre dans un compte neuf qui ne contient que ce que le lien montrait déjà.
  - B. La première idée crée le compte, mais la session ne s'ouvre qu'en confirmant l'adresse par le lien reçu (comme `V3ListeAdresse` le fait pour qui n'a pas d'adresse). Plus sûr, une étape de plus, et l'idée attend la confirmation.
- **Ce que je ferais** : A. Le compte neuf ne donne accès à rien de plus que le lien lui-même, et le message de `V3ListeCompteCree` ne dit pas « confirme ton adresse ». Un compte qui existe déjà n'est jamais ouvert par un lien personnel.
- **Réponse de Julien (21 novembre 2026)** : A. La première idée écrite depuis un lien personnel crée le compte et ouvre sa session, avec le message de `V3ListeCompteCree`. Un compte qui existe déjà pour l'adresse n'est jamais ouvert par le lien : on lui envoie un lien de connexion.

### Q-019 — Les goûts d'un Secret Santa vont dans la fiche « Moi » : ils seront lus plus largement qu'avant (ticket 107)

- **Pour** : Julien
- **Ce qui bloque** : rien dans le code ; la migration `0037_v3_hints_to_lists` est écrite comme la spec le dit, appliquée en local seulement. La réponse compte avant de la publier.
- **Ce qu'on a trouvé** : `docs/spec/v3/migration.md`, « Les pistes de cadeaux » : « `giftPortraits` va dans la fiche « Moi » ». Or les goûts de la fiche « Moi » s'affichent sur chaque liste où la personne figure (« ses goûts », `PersonTastes`), y compris une liste publique. Aujourd'hui, ce portrait n'est lu que par celui qui a tiré la personne. Le critère du ticket (« personne ne voit une idée qu'il ne voyait pas avant ») parle des idées, pas des goûts.
- **Les choix** :
  - A. Comme la spec : le portrait remplit la fiche « Moi » (seulement si elle est vide), et se lit partout où sont lus ses goûts.
  - B. Ne rien migrer des goûts : celui qui a tiré lit encore l'ancien portrait de cette année, en lecture seule ; la fiche « Moi » se remplit à la main.
  - C. Migrer, mais prévenir la personne à sa prochaine visite (« Tes goûts de Secret Santa sont maintenant sur ta fiche »).
- **Ce que je ferais** : B, l'application se veut exemplaire sur les données : on ne publie pas plus largement ce que quelqu'un a écrit pour une seule personne. La migration ne déplacerait alors que les idées, qui restent réservées à celui qui a tiré.
- **Réponse de Julien (21 novembre 2026)** : A. « Les goûts devraient être cross-list » : ils sont ceux de la personne, les mêmes sur toutes les listes où elle figure. Le portrait des pistes va dans la fiche « Moi », comme la migration `0037` le fait.

Les réponses d'avant le 20 novembre 2026 sont dans l'archive `docs/refonte/PLAN.md`, section 6.

### Q-007 — En cas d'abus : une pause, ou le retour des demandes ? Et la limite d'un compte se change-t-elle ? (tickets 105, 109)

- **Pour** : Julien
- **Ce qu'on a trouvé** : la décision du 20 novembre dit « un interrupteur permet de rallumer la demande ». Garder la demande, c'est garder en vie sa file, sa fiche, ses emails et ses réponses toutes faites, pour un cas qui n'arrivera peut-être jamais.
- **Les choix** : A, une pause : « Suspendre les nouveaux Secret Santa », à côté de « Suspendre les emails » et « Suspendre les inscriptions » (`V3Admin`, `V3TiragePause`) ; B, le retour des demandes, comme écrit.
- **Deuxième point** : le super-admin peut-il changer la limite de 3 pour un compte ? Le réglage existait pour les groupes ; `V3AdminCompte` le garde.
- **Ce que la conception ferait** : A, et oui pour le réglage par compte : c'est ce qui permet de dire oui à quelqu'un de la famille sans rouvrir une file de demandes.
- **Réponse de Julien (21 novembre 2026)** : A, une pause (« Suspendre les nouveaux Secret Santa »), pas le retour des demandes : la table et les écrans des demandes peuvent partir pour de bon. Et oui, le super-admin change la limite d'un compte, sur sa fiche. Décision : `docs/decisions/2026-11-21-une-pause-pas-des-demandes.md`. Spec : `docs/spec/v3/administration.md`, `docs/spec/v3/modele.md`.

### Q-006 — Une liste est-elle visible dès sa création ? (tickets 106, 108)

- **Pour** : Julien
- **Ce qui bloque** : la V2 avait un brouillon (« Partage par lien » éteint), puis une liste publiée. La V3 commence par « Qui verra ta liste ? » : rien ne dit quand la liste devient visible.
- **Les choix** : A, tout de suite : la liste est dans sa fête dès sa création, ses membres la voient même vide (« pas encore d'idées ») ; B, un brouillon, et un bouton « Montrer ma liste ».
- **Ce que la conception ferait** : A. Un état de moins, un bouton de moins, et personne n'oublie de publier. Les maquettes sont dessinées comme ça ; les états « Brouillon » et « Partage arrêté » sont rangés dans les périmées.
- **Réponse de Julien (21 novembre 2026)** : ni A ni B tels quels. **Le brouillon est l'état de départ du partage**, pas un bouton à part. Une liste a toujours son lien, qu'on peut copier à tout moment ; **c'est à l'arrivée sur l'adresse que l'accès se décide**, selon le stade du partage : brouillon (ceux qui la tiennent), celui qui m'a tiré, une ou plusieurs fêtes (leurs membres), et en dernier stade publique (quiconque a le lien). La conception réécrit `docs/spec/v3/listes.md` et redessine les maquettes : **le ticket 106 ne se commence pas avant**.

### Q-002 — Peut-on retirer sa liste d'une fête sans la supprimer ? (ticket 106)

- **Pour** : Julien
- **Ce qui bloque** : ce que fait « Qui verra ta liste ? » quand on décoche une fête.
- **Les choix** : A, oui, en décochant la fête (il doit en rester au moins une) ; B, non, il faut supprimer la liste.
- **Ce que la conception ferait** : A. C'est dessiné comme ça (`V3ListeQuiModifier`, `V3ListeQuiRetirer`) : une confirmation dit que les membres de la fête ne verront plus la liste et que les cadeaux qu'ils ont cochés restent prévus.
- **Réponse de Julien (21 novembre 2026)**, donnée avec celle de Q-006 : oui. Le partage est un réglage qu'on change : décocher une fête en retire la liste, et tout décocher la ramène au brouillon. Les cadeaux déjà cochés restent prévus.

### Q-003 — Une liste publique où j'ai coché cesse d'être publique : reste-t-elle dans « Ce que j'offre ailleurs » ? (ticket 106)

- **Pour** : Julien
- **Les choix** : A, elle y reste, fermée, avec ce que j'offre et « Cette liste n'est plus partagée » (c'est ce que montre `V3OffreAilleurs`) ; B, elle disparaît.
- **Ce que la conception ferait** : A : on ne perd pas la trace d'un cadeau qu'on a promis.
- **Réponse de Julien (21 novembre 2026)** : B, elle disparaît, sans trace chez celui qui avait coché. Mais **celui qui tient la liste est prévenu avant de resserrer le partage** : une confirmation lui dit combien de personnes ont coché un cadeau et ne pourront plus ouvrir la liste. Leurs cadeaux restent prévus sur la liste (lecture de la conception, non contredite). Décision : `docs/decisions/2026-11-21-le-partage-d-une-liste-a-des-stades.md`.

### Q-008 — « Préparer Noël 2027 » : que reprend-on quand il y avait plusieurs Secret Santa ? (ticket 108)

- **Pour** : Julien
- **Les choix** : A, un seul Secret Santa est préparé, avec les réglages du premier de l'an dernier, et « Un autre Secret Santa » pour les suivants ; B, autant de Secret Santa que l'an dernier, chacun avec ses participants et ses réglages.
- **Ce que la conception ferait** : B. Celui qui a fait « les adultes » et « les enfants » l'an dernier veut retrouver les deux ; en supprimer un est plus simple que d'en refaire un.
- **Réponse de Julien (21 novembre 2026)** : B, autant de Secret Santa que l'an dernier, chacun avec ses participants et ses réglages. Et on doit pouvoir supprimer celui qui ne sert plus, tant qu'il n'est pas tiré. Spec : `docs/spec/v3/accueil-et-creation.md`, « L'année suivante ».

### Q-009 — Combien de temps une fête reste-t-elle sur l'accueil après sa date ? (tickets 108, 110)

- **Pour** : Julien
- **Ce qui bloque** : le dévoilement et le palmarès arrivent après la fête (`V3AccueilJeu`). Si la fête quitte l'accueil le lendemain, personne ne les voit.
- **Les choix** : A, 14 jours après sa date ; B, jusqu'à ce que son Secret Santa soit clôturé, et 3 jours s'il n'y en a pas ; C, le lendemain.
- **Ce que la conception ferait** : A. Une règle que tout le monde comprend, qui laisse passer les fêtes de fin d'année.
- **Réponse de Julien (21 novembre 2026)** : B, avec un garde-fou : la fête reste sur l'accueil tant que son Secret Santa n'est pas clôturé, **14 jours au plus** après sa date ; 3 jours s'il n'y a pas de Secret Santa. Spec : `docs/spec/v3/accueil-et-creation.md`, « Après la date ».

### Q-001 — « Fête » ou « événement », pour le nom commun ? (tickets 102, 104)

- **Pour** : Julien
- **Ce qui bloque** : le vocabulaire définitif (ticket 102). Les maquettes et la spec disent « fête » ; le ticket 104 écrit « fête » par des clés faciles à changer.
- **Ce qu'on a trouvé** : le mot ne s'écrit presque plus (« Quitter cette fête », « Les fêtes passées », « Réglages de la fête », « Toute la fête »). « Événement » colle à toutes les catégories mais reste froid, s'élide mal (« cet événement », « Nouvel événement ») et « membres de l'événement » sonne faux. Julien penchait pour « événement » avant qu'on décide de ne plus parler de fête à la création.
- **Les choix** : A, « fête » ; B, « événement ».
- **Ce que la conception ferait** : A. Le mot est devenu rare, et il garde le ton de l'application.
- **Réponse de Julien (21 novembre 2026)** : **« événement »**. Décision : `docs/decisions/2026-11-21-evenement-pas-fete.md`, avec ce que la conception en tire (« Tous les membres », le jour lui-même, l'adresse). La table des textes est dans `docs/spec/v3/vocabulaire.md`. Le reste de la spec et les maquettes disent encore « fête » : ticket de conception D15.

### Q-005 — Quand publier la migration de la V3 ? (ticket 101)

- **Pour** : Julien
- **Ce qu'on a trouvé** : la migration transforme tous les groupes en fêtes, et des gens utilisent l'application pour Noël 2026.
- **Ce que la conception ferait** : coder sur une branche dès maintenant, ne rien publier avant janvier 2027.
- **Réponse de Julien (21 novembre 2026)** : B, **dès qu'elle est prête**, sans attendre janvier. Garde-fous ajoutés par la conception, non contredits : tout le lot d'un coup (tickets 105 à 112 et ce que les réponses du 21 novembre changent), une sauvegarde et une répétition de la migration sur une copie du jour, un mot à ceux qui sont au milieu d'un Secret Santa. Décision : `docs/decisions/2026-11-21-la-v3-se-publie-des-qu-elle-est-prete.md`.

### Q-004 — Dans quel ordre, après la V3 ? (tickets 120 à 133)

- **Pour** : Julien
- **Ce qu'on a trouvé** : l'ancien plan disait seulement que la V3 passe avant la page de présentation (125, 126), le changement d'infrastructure (128, 129), le tableau de bord (127) et l'application installée (124). Rien sur l'ordre des autres.
- **Ce que la conception ferait** : d'abord ce qui protège (130, 131, 129), puis ce qui ouvre (128, 125, 126), puis le confort (120 à 124, 127), puis 132 et 133.
- **Réponse de Julien (21 novembre 2026)** : B, **le confort d'abord** : 120 à 124, puis ce qui protège (130, 131, 129, 132), puis ce qui ouvre (128, 125, 126), puis 127, 133, 134. La conception réécrit les souches dans cet ordre.

### Q-010 — Les textes sous les lignes de l'accueil et de la page d'une fête (tickets 103, 104)

- **Réponse de la conception (21 novembre 2026)** : `docs/spec/v3/lignes.md` donne, pour chaque ligne, son titre, ses cas dans l'ordre (le premier qui s'applique est écrit), le texte de chaque cas, ce qui le remplit, et le point rouge. En résumé : la ligne d'un Secret Santa me parle comme participant sur l'accueil et comme organisateur sur la page de la fête ; la ligne d'une liste dit pour qui elle est quand je la tiens, ce que j'y offre et ce qui est nouveau quand elle est à quelqu'un d'autre. « tu l'organises » ne s'écrit plus. À coder : ticket 112.

### Q-011 — « Camille te demande ta liste » (tickets 103, 104)

- **Réponse de la conception (21 novembre 2026)** : il faut enlever le prénom. Il n'y a pas de relance de l'organisateur : c'est la demande d'idées, et elle reste anonyme partout. Le texte est « Quelqu'un te demande des idées » (`docs/spec/v3/lignes.md`, `docs/spec/v3/secret-santa.md`). Les maquettes sont corrigées.

### Q-012 — « chez Mamie » ou « dans Famille Camille » (tickets 103, 104)

- **Réponse de la conception (21 novembre 2026)** : ni l'un ni l'autre, jamais de préposition devant le nom d'une fête (`docs/decisions/2026-11-21-le-nom-d-une-fete-dans-une-phrase.md`). Sous une ligne : « aussi : Chez Mamie » pour une autre fête, « aussi dans 2 autres fêtes » à partir de deux. Dans une phrase : le nom entre guillemets derrière un mot fixe (« Retirer ta liste de « Chez Mamie » ? »), ou pas de nom (« Elle reste dans tes autres fêtes. »). En anglais et en allemand, la même forme : « also: Chez Mamie », « auch: Chez Mamie ». Détail : `docs/spec/v3/lignes.md`, « Le nom d'une fête dans un texte ».

### Q-013 — L'ordre des tickets 103 et 104

- **Reporté par la conception (21 novembre 2026)** : les tickets 103 et 104 sont faits, il n'y a plus de dépendance à inverser. « Bientôt » à 60 jours est dans `docs/spec/v3/accueil-et-creation.md`. « Quoi de neuf » a sa maquette depuis (`V3QuoiDeNeuf`) et reste vide jusqu'aux tickets 110 et 120.

### Q-014 — Une fête qui n'est pas Noël et qui vient avant Noël, sur l'accueil (ticket 103)

- **Réponse de la conception (21 novembre 2026)** : au-dessus de la section de Noël, sans titre. L'accueil suit les dates : la section de Noël est posée à la place de sa première fête, ce qui vient avant est au-dessus, « Bientôt » puis « Plus tard » viennent après (`docs/decisions/2026-11-21-l-accueil-suit-les-dates.md`, maquette `V3AccueilAvantNoel`). Une saison de Noël d'une autre année garde sa propre section, à sa date : ton choix d'attente est le bon sur ce point. À coder : ticket 112.

### Q-015 — Où changer la date, le budget et le petit mot d'un Secret Santa déjà créé ? (ticket 105)

- **Pour** : la conception
- **Ce qui bloque** : `V3TirageReglages` montre quatre sections (le tirage au sort, Devine qui, les messages, les emails) et rien d'autre. Aucune maquette ne dit où se changent ensuite la date, le budget et le petit mot, que le formulaire de création règle.
- **En attendant** : une cinquième section, « La fête », sous les quatre de la maquette, garde ces trois lignes (et « Pistes de cadeaux » jusqu'au ticket 107). C'est noté dans `ECARTS-MAQUETTES.md`.
- **Les choix** : A, cette section en bas des réglages ; B, les trois lignes sur la page du Secret Santa elle-même ; C, une maquette à part.
- **Ce que je ferais** : A, déjà en place : un seul endroit pour tout ce qui se règle.
- **Réponse de la conception (21 novembre 2026)** : A, à deux détails près. La section vient **en premier**, pas en bas, et elle s'appelle **« Le Secret Santa »**, pas « La fête » (le mot ne s'écrit plus). Elle a quatre lignes, celles du formulaire de création et dans son ordre : « Nom », « Date », « Budget », « Petit mot pour les participants ». « Pistes de cadeaux » y reste jusqu'au ticket 107, comme tu l'as fait. La maquette `V3TirageReglages` est à jour ; spec : `docs/spec/v3/secret-santa.md` (« Ses réglages »). Au passage, la ligne du formulaire de création s'appelle « Date », comme sur `V3TirageNouveau` (la spec disait « Date de l'événement »). À coder : ticket 115.

### Q-016 — « Joyeux Noël » à la fin du palmarès, hors de Noël (ticket 105)

- **Pour** : la conception
- **Ce qui bloque** : la dernière image du palmarès de Devine qui dit « Joyeux Noël, Inès » (« Joyeux Noël ! » pour un organisateur). `vocabulaire.md` ne donne de variante que pour « Père Noël » : ce texte reste tel quel dans un week-end d'été.
- **Les choix** : A, « Bonne fête, Inès » ; B, le nom de la fête (« Les cousins, c'est fini ! ») ; C, rien qu'un prénom.
- **Ce que je ferais** : A, avec « Joyeux Noël » gardé pour une fête de Noël.
- **Réponse de la conception (21 novembre 2026)** : ni A, ni B, ni C. Hors de Noël : **« Merci d'avoir joué, Inès »**, et **« Merci à tous ! »** pour un organisateur. « Bonne fête » se lit comme un souhait de fête du prénom, ou d'anniversaire, et ne se traduit pas bien ; « merci d'avoir joué » vaut pour toutes les catégories et les trois langues. « Joyeux Noël » reste dans un événement de catégorie Noël. Sur la même image, « C'est tout pour cette année » devient « C'est tout » dans un événement qui ne revient pas chaque année. Spec : `docs/spec/v3/vocabulaire.md` (« Devine qui hors de Noël »). Julien peut dire non. À coder : ticket 115.

### Q-017 — Avec plusieurs Secret Santa en préparation la même année, lequel rejoint celui qui s'inscrit par le lien ? (ticket 105)

- **Pour** : la conception
- **Ce qui bloque** : `fete.md` dit « Ceux qui s'inscrivent rejoignent aussi le Secret Santa, tant que le tirage n'a pas eu lieu », au singulier. Une fête peut maintenant en avoir plusieurs la même année (« les adultes », « les enfants »).
- **En attendant** : rien ne change dans le code : il rejoint le plus récent qui n'est pas clôturé, s'il est encore en préparation.
- **Les choix** : A, aucun : l'organisateur l'ajoute lui-même là où il faut ; B, tous ceux en préparation ; C, le plus récent, comme aujourd'hui.
- **Ce que je ferais** : A dès qu'il y en a deux, C quand il n'y en a qu'un : on ne met personne chez « les enfants » sans le savoir.
- **Réponse de Julien (21 novembre 2026)**, contre celle de la conception : la question ne se pose plus, parce que **le lien d'invitation est celui d'un Secret Santa, pas celui d'un événement**. On s'inscrit à un Secret Santa, et du coup à son événement ; chaque Secret Santa a son lien. Décision : `docs/decisions/2026-11-21-le-lien-d-invitation-est-celui-d-un-secret-santa.md`. Spec : `docs/spec/v3/secret-santa.md` (« Inviter par lien »), `docs/spec/v3/fete.md` (« Inviter, rejoindre »). Maquettes à jour : `V3FeteInviter`, `V3FeteRejoindre`, `RejoindreConnecte`, `V3FeteMembres`, `V3FeteReglages`, `V3TirageReglages`. À coder : ticket 116. D'ici là, ton choix d'attente tient.

### Q-020 — Une liste n'a pas d'année en base : je la range dans l'année de sa date. Faut-il une colonne ? (ticket 108)

- **Pour** : Julien
- **Ce qui bloque** : rien. L'année d'un événement a bien sa ligne en base depuis le ticket 101 (`party_years`), et ses Secret Santa y sont rattachés (`secret_santas.year_id`). Une liste, elle, n'est rattachée qu'à ses événements (`gift_lists.party_id`, `gift_list_parties`), pas à une année. En attendant, **pas de migration** : une liste appartient à l'année de sa date (`gift_lists.event_date`, sinon sa date de création). Toute liste faite pour un événement prend la date de son année ; je l'ai corrigé pour qu'une liste faite en janvier pour un événement qui revient prenne la date de l'année qui vient, et non celle de l'année finie.
- **Ce qu'on a trouvé** : `docs/spec/v3/modele.md`, « L'année » : « Événement (permanent) → l'année de l'événement → ses Secret Santa et ses listes ». Le compte rendu du ticket 101 : « L'archivage des années passées attend le ticket 108 […] Je n'ajoute pas de colonne pour lui maintenant. » En local, toutes les listes ont une date.
- **Les choix** :
  - A. Garder la date de la liste (rien à migrer). Une liste dont on change la date à la main change d'année.
  - B. Une colonne `gift_lists.year_id` (migration 0039), remplie depuis la date. Plus juste pour une liste partagée dans deux événements aux dates différentes, mais une table de plus à tenir à chaque création et à chaque partage.
- **Ce que je ferais** : A tant qu'aucun cas réel ne la contredit.
- **Réponse de Julien (22 novembre 2026)** : A, la date suffit. Pas de colonne, pas de migration : une liste appartient à l'année de sa date. Spec : `docs/spec/v3/modele.md` (« L'année »). Ton choix d'attente devient la règle.

### Q-021 — Une liste d'une année passée devient-elle en lecture seule partout ? (ticket 108)

- **Pour** : Julien, puis la conception s'il faut une maquette
- **Ce qui bloque** : rien. « Une année passée ne se modifie par aucune route » est fait pour l'année et ses Secret Santa : tout ce qui écrit (côté organisateur et côté participant) répond « Cette année est finie », sauf clôturer et dévoiler, que le ticket laisse inchangés. Les listes de l'année, elles, gardent leurs règles d'aujourd'hui : la page de l'année passée ne montre aucun geste, mais la ligne d'une liste ouvre la liste comme avant, où l'on peut encore écrire et cocher.
- **Ce qu'on a trouvé** : `docs/spec/v3/fete.md`, « Une année passée » : « Les listes de l'année, en lecture seule. » Aucune maquette ne montre une liste en lecture seule pour celui qui la tient, et une liste peut être dans plusieurs événements. Cocher après coup ce qu'on a offert compte dans « Tu as offert 3 cadeaux ».
- **Les choix** :
  - A. La liste d'une année passée ne se modifie plus nulle part : ni idée, ni coche, ni partage (une maquette du document en lecture seule, pour celui qui la tient et pour les autres).
  - B. Comme aujourd'hui : seule la page de l'année passée est en lecture seule.
- **Ce que je ferais** : A, avec sa maquette ; B en attendant, déjà en place.
- **Réponse de Julien (22 novembre 2026)** : ni tout à fait A, ni tout à fait B. La liste d'une année passée **reste ouverte** (on y écrit, on y coche : c'est ce qu'il faut pour un mariage, où l'on offre après la date), mais **un bandeau en haut dit de quelle année elle est** et mène à celle de cette année. La page de l'année passée, elle, reste sans aucun geste, comme tu l'as faite. Décision : `docs/decisions/2026-11-22-une-liste-d-une-annee-passee-reste-ouverte.md`. Spec : `docs/spec/v3/listes.md` (« Une liste d'une année passée »). Maquette : `V3ListeAnneePassee`. À coder : ticket 119.

### Q-022 — « Ses 3 ans » : rien ne dit pour qui un événement est fait (ticket 108)

- **Pour** : la conception
- **Ce qui bloque** : le titre d'une année passée d'un anniversaire. `docs/spec/v3/lignes.md` : « pour un événement fait pour un proche dont on connaît la naissance, « Ses 3 ans » » ; `V3FeteAnniversaire` montre « Ses 3 ans » et « 7 cadeaux offerts à Zoé ». Or un événement ne garde pas pour qui il est fait (la catégorie remplit la date depuis la naissance, puis le lien se perd). En attendant, le titre est le nom de l'année, comme pour Noël : « Anniversaire 2025 ».
- **Les choix** : A, garder le nom de l'année ; B, retenir sur l'événement le proche pour qui il est fait (une colonne, une migration, et le choix du proche à la création).
- **Ce que je ferais** : A pour la V3 ; B se décide avec « Bientôt », qui crée déjà l'anniversaire d'un proche.
- **Réponse de la conception (22 novembre 2026)** : B, et pas plus tard. Trois maquettes en dépendent (« ses 4 ans », « Ses 3 ans », « 7 cadeaux offerts à Zoé »), et « Pour qui ? » existe déjà à la création : il suffit de ne plus jeter la réponse. Un anniversaire retient le proche pour qui il est fait ; les réglages ont une ligne « Pour » qui sert aussi aux anniversaires déjà créés. Décision : `docs/decisions/2026-11-22-un-anniversaire-sait-pour-qui-il-est-fait.md`. Spec : `docs/spec/v3/categories.md` (« Pour un anniversaire »). À coder : ticket 118. D'ici là, « Anniversaire 2025 » reste. Julien peut dire non.

### Q-023 — L'objet de l'invitation à tenir une liste, « au nom de l'occasion » : le nom de l'événement devant, ou le titre de la liste ? (ticket 110)

- **Pour** : la conception
- **Ce qui bloque** : rien. En attendant, l'objet reste celui de la maquette `ListeInvitationEmail` : « Camille t'invite à tenir la liste « Noël 2026 » ». Dans la V3, une liste faite pour un événement porte son nom, donc l'objet nomme déjà l'occasion.
- **Ce qu'on a trouvé** : le ticket 110 : « L'invitation à tenir une liste (`ListeInvitationEmail`) : les mots de la V3, l'objet au nom de l'occasion. » `secret-santa.md` (« Les objets des emails ») ne parle que des emails d'un Secret Santa. Une liste n'a pas toujours d'événement (`gift_lists.party_id` peut être vide), et son titre peut avoir été changé.
- **Les choix** :
  - A. Garder l'objet de la maquette : le titre de la liste, qui est le nom de l'occasion tant qu'on ne l'a pas changé.
  - B. Mettre le nom de l'événement devant, comme les emails d'un Secret Santa : « Famille Camille : Camille t'invite à tenir la liste « Famille Camille » », quitte à le dire deux fois ; sans événement, l'objet d'aujourd'hui.
- **Ce que je ferais** : A, qui ne répète rien.
- **Réponse de la conception (22 novembre 2026)** : A. L'objet reste celui de la maquette, avec le titre de la liste : il nomme déjà l'occasion, et mettre le nom de l'événement devant le dirait deux fois. « L'objet au nom de l'occasion », dans le ticket 110, ne voulait rien dire de plus : c'était mal écrit. Spec : `docs/spec/v3/secret-santa.md` (« Les objets des emails », dernier paragraphe).

### Q-025 — Le README, `habiller.py` et `generateurs/README.md` citent encore des maquettes périmées : les laisser ? (ticket 111)

- **Pour** : la conception
- **Ce qui bloque** : la case « Aucun fichier hors de `docs/spec/v3/maquettes.md` ne cite une maquette périmée », prise au pied de la lettre. En attendant, le code, les tests, `ARBORESCENCE.md` et `ECARTS-MAQUETTES.md` n'en citent plus aucune ; le reste n'a pas été touché.
- **Ce qu'on a trouvé** : `README.md` en cite une trentaine (`AccueilDevoileAvant`, `PistesListe`, `NotifCentre`, `ListeNouvelle`…), dans des paragraphes datés qui racontent ce qui a été décidé et codé en V2. `docs/refonte/sorbet/habiller.py` a des retouches pour `AccueilVide`, `AccueilDemandeAcceptee`, `ListesVide`, `PistesVide`, `Rejoindre` (sans effet : les fichiers n'existent plus). `docs/refonte/generateurs/README.md` cite `GroupeMembres` et `Rejoindre`. Les citations de `PLAN.md`, `docs/decisions/`, `docs/spec/` et des tickets faits ne se touchent pas.
- **Les choix** :
  - A. Les laisser : ce sont des récits datés (le README décrit la V2 jusqu'à la bascule) ou des outils de la conception ; la case vaut pour ce que Claude Code tient.
  - B. Que la conception nettoie `habiller.py` et `generateurs/README.md`, et que le README renvoie à `maquettes.md` pour ce qui remplace chaque nom.
- **Ce que je ferais** : A pour le README ; B pour `habiller.py`, s'il doit encore servir.
- **Réponse de la conception (22 novembre 2026)** : A, partout. Le `README.md` raconte la V2 dans des paragraphes datés, et il perd ces parties à mesure que la V3 les remplace : on ne le réécrit pas pour des noms de maquettes. `habiller.py` et `generateurs/README.md` sont des outils de la conception : leurs quatre retouches pour des fichiers qui n'existent plus ne font rien, je les retirerai quand je retoucherai l'outil. La case « Aucun fichier hors de `maquettes.md` ne cite une maquette périmée » vaut pour ce que tu tiens (le code, les tests, `ARBORESCENCE.md`, `ECARTS-MAQUETTES.md`) : elle est remplie.

### Q-024 — Supprimer les treize maquettes orphelines ? (ticket 111)

- **Pour** : Julien
- **Ce qui bloque** : rien. Le ticket dit « si Julien est d'accord » et ce n'est pas écrit : les fichiers restent en attendant (`maquettes/` et `maquettes-sorbet/` ont toujours le même nombre de fichiers, 349).
- **Ce qu'on a trouvé** : `docs/spec/v3/maquettes.md` (« Neuf fichiers orphelins ») : `AdminAcces`, `AdminAccesMenu`, `AdminPlusieursDemandes`, `AdminSansDemande`, `FeteAjouterListe`, `FetePartagee`, `FetePartageeAjoutee`, `Souhaits`, `SouhaitsVide` ; et les quatre du ticket, hors du canevas et de l'index : `ListeIdeeBulle`, `ListeIdeeBulleGras`, `ListeSansPersonneA`, `ListeSansPersonneB`. Aucun code, aucun test, ni `ARBORESCENCE.md` ni `ECARTS-MAQUETTES.md` ne les cite ; seuls `PLAN.md` (archive) et `maquettes.md` le font.
- **Les choix** :
  - A. Les supprimer des deux dossiers (26 fichiers) ; l'historique Git les garde.
  - B. Les garder.
- **Ce que je ferais** : A. Un mot suffit, et Claude Code le fait dans un petit commit (les maquettes sont à la conception, d'où l'attente).
- **Réponse de Julien (22 novembre 2026)** : A, oui. Supprime les treize maquettes des deux dossiers (26 fichiers), dans un petit commit ; l'historique Git les garde. La conception a retiré leur paragraphe de `docs/spec/v3/maquettes.md`. C'est aussi une ligne du ticket 114, au cas où.

### Q-026 — L'inventaire des nouveautés, pour relecture (ticket 120)

- **Pour** : Julien
- **Ce qui bloque** : rien. Le ticket demande de poser l'inventaire ici avant de coder ; en attendant la relecture, il est codé tel quel (une ligne de « Quoi de neuf » et, quand la spec le marque ●, un point sur la ligne). Changer le niveau ou retirer une nature est un petit changement.
- **Ce qu'on a trouvé** : ce que l'application envoie ou signale aujourd'hui (`server/utils/notifications.ts`, `server/plugins/reminders.ts`, `server/plugins/guesses.ts`, `server/http/hints.ts`, `server/http/guesses.ts`, `server/http/nudges.ts`, `server/http/listInvite.ts`, `server/api/invite/[code]/join.post.ts`, le journal), classé d'après le README 22.22 :
  - **Ce qui presse** :
    - le tirage est fait, « ton enveloppe t'attend » (aujourd'hui : l'email que l'organisateur envoie) → nouveauté `envelope`, pour chaque participant qui a un compte ;
    - quelqu'un te demande des idées (email `PistesEmail`) → `hint_request`, pour celui à qui on demande, sans dire qui ;
    - une invitation à tenir une liste (email `ListeInvitationEmail`) → `list_invite`, si l'adresse a un compte ;
    - pour l'organisateur, le jour J approche et certains n'ont pas découvert (email du matin) → `reminder` ;
    - « une invitation à rejoindre un groupe », « la réponse à une demande de groupe » : n'existent plus en V3 (on entre par un Secret Santa ou une liste), rien.
  - **Le reste** :
    - de nouvelles idées sur une liste que je peux ouvrir sans la tenir (aujourd'hui : rien, ou l'email « des pistes sont arrivées » à celui qui avait demandé) → `new_ideas` pour les membres des événements où elle est partagée avec tous et ceux qui y ont coché ; et `receiver_ideas` (« De nouvelles idées t'attendent ») pour celui qui a tiré quelqu'un qui la tient, sur son propre Secret Santa, à la place de `new_ideas` ;
    - quelqu'un a coché sur une liste que je tiens → `ticked`, regroupé dans la journée (« 2 cadeaux ont été cochés sur ta liste ») ;
    - quelqu'un se joint à mon cadeau à plusieurs → `joined_gift`, pour celui qui le mène ;
    - le tirage est dévoilé → `revealed` ; le palmarès est arrivé (email) → `palmares` ;
    - quelqu'un a rejoint l'événement par le lien (email) → `joined`, pour les organisateurs ;
    - toutes les enveloppes sont ouvertes (email) → `all_viewed`, pour les organisateurs ;
    - **pas de nouveauté pour l'instant** : les alertes du journal (elles ont déjà leur signal sur l'accueil et la page du participant), le point de « Devine qui » et le rappel du jeu (emails aux organisateurs et aux joueurs ; la ligne « Devine qui » dit déjà « À toi de jouer » avec son point), les messages de l'organisateur (emails qu'il écrit lui-même).
  - Pour les organisateurs, les nouveautés `reminder`, `all_viewed` et `joined` s'écrivent même quand leur email est coupé dans les réglages : le réglage reste celui de l'email.
  - Aucun email ne change (ticket 121).
- **Les choix** :
  - A. Garder cet inventaire.
  - B. Changer un niveau, ajouter les alertes du journal ou « Devine qui », ou retirer une nature.
- **Ce que je ferais** : A.
- **Réponse de Julien (22 novembre 2026)** : A, « c'est très bien » : l'inventaire reste tel quel. Deux natures de plus arriveront avec les tickets 116 et 117, où la conception les a écrites : « Camille a partagé sa liste avec toi » et « Camille t'a ajouté au Secret Santa » ; et la nouveauté `joined` dira « s'est inscrit par le lien », puisque le lien est celui d'un Secret Santa.
