# Les migrations à publier

**État du 7 décembre 2026 : plus rien n'attend.** La production est à `0070_v3_suggestion_sees` (0069 et 0070 appliquées, code déployé : version `d9edfe5a`, main = `b3920306`). Les sections ci-dessous sont l'historique.

*Ancien état (6 décembre, nuit) : une migration attendait, `0069_v3_suggestions` (ticket 249).* La production est à `0068_v3_participation_joined_by` (code déployé : version `3a727448`, main = `75ea3582`). La 0069 est faite et essayée en local seulement. **Elle n'est pas sûre pour le code d'avant** (elle supprime `gift_off_list`, que l'ancien code lit) : `pnpm db:migrate` puis **tout de suite** `pnpm deploy:prod`. Les sections ci-dessous sont l'historique de ce qui a été publié.

## `0069_v3_suggestions` (ticket 249, une idée pour quelqu'un d'autre)

- **Ce qu'elle change** : quatre colonnes : `gift_claims.what_they_see` et `gift_giver_claims.what_they_see` (`surprise` par défaut : ce que la personne voit d'une suggestion offerte), `gift_list_ideas.suggested_by` (le compte qui a écrit l'idée sur la liste d'un autre ; vide pour une idée de la liste ; sans clé étrangère, `gone` quand son compte est supprimé) et `gift_list_ideas.suggestion_anonymous`. **Puis chaque « J'offre autre chose » (`gift_off_list`) devient une idée écrite par son auteur, cochée par lui, à sa place (`position`, à la fin dans l'ordre d'écriture quand il n'en avait pas), anonyme s'il l'était, « ce que la personne voit » = `surprise`.** Puis `DROP TABLE gift_off_list`.
- **Pas sûre pour le code d'avant** : la table est supprimée. Entre la migration et le déploiement, l'ancien code qui lit les cadeaux hors liste échoue. Les enchaîner sans attendre ; pas de retour en arrière du code sans restaurer la table (les données sont dans `gift_list_ideas` et `gift_claims`, rien de perdu).
- **Essayée** : en local (`pnpm db:migrate:local` sur la base d'essai) et par trois tests de `server/database/migrations.test.ts` (cadeaux placés et non placés, anonyme, rien de perdu : autant d'idées et de coches que de cadeaux avant, contrôle des clés étrangères propre). **Pas sur une copie de la production** : refaire l'essai sur un export du jour avant de publier (`pnpm wrangler d1 export secret-santa --remote --output=…`).
- **À regarder après** : le cadeau d'un « J'offre autre chose » est maintenant une ligne des idées de la personne, que celui qui tient la liste voit « Ajoutée par … ». La personne, elle, lit « Une surprise ». Ceux qui tiennent la liste et qui n'ont pas coché voient la ligne et son texte.

**État du 6 décembre 2026 : plus rien n'attend.** La production est à `0068_v3_participation_joined_by` (0063 à 0068 appliquées, code déployé : version `2bedb1bd`, main = `126aa083`). Les sections ci-dessous sont l'historique de ce qui a été publié.

La production est à `0062_v3_news_grouped_email` (`0059` à `0061` appliquées le 30 novembre 2026, `0062` le 2 décembre 2026, code déployé chaque fois). **Trois migrations attendent : `0063_v3_list_sharing_simple`** (ticket 201), **`0064_v3_list_default_name`** (ticket 221) **et `0065_v3_draw_keeps_account`** (ticket 219). Les suivantes s'ajoutent ici, dans l'ordre, et Julien les publie avec `pnpm db:migrate`, **puis** le code (`pnpm deploy:prod`).

## `0063_v3_list_sharing_simple` (ticket 201, partage d'une liste en trois états)

- **Ce qu'elle change** : une seule instruction, `UPDATE gift_list_parties SET visibility = 'party', giver = 0 WHERE visibility = 'giver' OR giver = 1`. « Celui qui m'a tiré » n'est plus un stade : une liste que seul celui qui avait tiré son auteur voyait (les pistes devenues listes, les listes liées à un Secret Santa) est vue par **tous les membres de son événement** (Julien, 2 décembre 2026 : « tout ouvrir »). Une liste publique par lien reste publique (`shared_at` ne bouge pas), un brouillon reste un brouillon (aucune ligne), une personne dans plusieurs listes d'un même événement les garde toutes. **Aucune liste, aucune idée, aucune coche n'est touchée.**
- **Sûre pour le code d'avant** : elle ne supprime ni ne renomme rien. Entre la migration et le déploiement, l'ancienne version lit les mêmes colonnes (qui disent maintenant « membres »). Retour en arrière du code possible sans toucher à la base. Les colonnes `visibility` et `giver` ne sont plus lues ; une migration ultérieure les supprimera, une fois le code d'avant sorti.
- **Avant de publier** : le ticket **215** (le droit du tirage) doit être fait et déployé avec elle. Sans lui, le code du ticket 201 retire la liste de qui ils ont tiré aux participants sans compte (lien `?p=`) et à ceux que l'occasion ne compte plus comme actifs (Julien, 2 décembre 2026).
- **Ordre** : `pnpm db:migrate`, puis `pnpm deploy:prod`. Rien d'autre.
- **Essayée** : sur une copie de l'export du 25 novembre 2026 (`sauvegardes/secret-santa-2026-11-25.sql`, à `0047`, plus les migrations `0048` à `0062`) : 8 listes, 49 idées, 3 coches avant et après ; 14 couples « ce compte voit cette liste » avant, 44 après, **aucun perdu** ; 5 lignes « celui qui m'a tiré » ouvertes aux membres de leur événement (4 listes) ; la liste publique est restée publique ; contrôle des clés étrangères propre. Ce n'est **pas** la base d'aujourd'hui : refaire l'essai sur un export du jour avant de publier (`pnpm wrangler d1 export secret-santa --remote --output=…`, puis rejouer `0063` sur une copie du fichier). Sont ignorés par cet essai : les participants sans compte qui lisaient la liste de qui ils avaient tiré par leur lien personnel (`?p=`) ; sans compte, ils ne voient plus rien (« sans compte, il ne voit rien », `listes.md`).
- **À regarder après** : un participant dont la personne n'est plus « active » dans l'événement (parti, sans adresse) ne voit plus la liste de qui il a tiré, alors qu'avant le tirage suffisait.

## `0064_v3_list_default_name` (ticket 221, le nom d'une liste suit ses personnes)

- **Ce qu'elle change** : une colonne, `gift_lists.title_edited` (0 par défaut), puis un `UPDATE` qui la met à 1 pour toute liste dont le nom n'est **pas** celui de son occasion (un nom écrit à la main, ou celui d'une liste faite depuis un Secret Santa), ou qui est son propre événement. Les listes encore nommées comme leur occasion (ou sans nom) restent à 0 : elles prennent le nom de leurs personnes (« Camille et Léo ») **la première fois que leur tenant en ajoute, en retire ou en renomme une** (le nom d'une liste sans personne, ou « sans personne », ne bouge pas). Aucune liste, idée, coche ou personne n'est touchée.
- **Sûre pour le code d'avant** : colonne ajoutée avec une valeur par défaut, rien de supprimé. Retour en arrière du code possible.
- **À savoir** : les listes existantes ne changent pas de nom toutes seules à la migration (le nom dépend de la langue du tenant et des prénoms : le SQL ne les compose pas). Si on veut qu'elles passent toutes d'un coup, c'est un petit script à part : à demander.
- **Ordre** : `pnpm db:migrate`, puis `pnpm deploy:prod`. Essayée en local (`pnpm db:migrate:local`) sur la base d'essai, pas sur une copie de la production.

## `0065_v3_draw_keeps_account` (ticket 219, le tirage garde le lien au compte, sans l'adresse)

- **Ce qu'elle change** : une colonne, `persons.draw_account_id` (texte, vide par défaut, sans clé étrangère). Quitter une occasion (`leaveParty`) y écrit le compte de la personne en même temps qu'il efface son adresse ; la suppression d'un compte l'efface ; la tâche du matin (`purge`, `forgetDrawLinks`) l'efface quand tous les Secret Santa de la personne sont finis (ou qu'aucun n'a été tiré). Le droit du tirage (`drawnOnList`) retrouve la personne tirée par ce lien quand elle n'a plus d'adresse.
- **Pas de remplissage** : celui qui a déjà quitté n'a plus d'adresse d'où tirer le compte (rien à retrouver), et ceux qui en ont encore une sont liés le jour où ils quittent. Pour eux le droit passe toujours par l'adresse.
- **Sûre pour le code d'avant** : colonne ajoutée, rien de supprimé ; l'ancien code l'ignore. Retour en arrière du code possible.
- **Ordre** : `pnpm db:migrate`, puis `pnpm deploy:prod`, avec 215 et 201 (déjà dans 0063). Essayée en local (`pnpm db:migrate:local`) sur la base d'essai.
- **À savoir** : une liste qui quitte l'occasion avec la personne n'est plus publiée là : le droit ne la rouvre que si elle l'est ailleurs (par son lien, ou dans une autre occasion). Rien de changé à cette règle.

Fait par Julien (27 novembre 2026) : le webhook de Resend vers `https://under-the-tree.party/api/email/events` pour `email.bounced` et `email.complained`, et son secret dans `NUXT_RESEND_WEBHOOK_SECRET`.

À faire quand Julien crée le jeton Cloudflare (ticket 127, Q-039) : deux réglages, vides tant qu'ils n'existent pas : le tableau de bord ne montre alors pas la jauge « Requêtes, aujourd'hui » (plus de jauge « Dépense », ticket 181) :

- le secret `NUXT_CLOUDFLARE_API_TOKEN`, un jeton en lecture seule de l'analytique (`pnpm wrangler secret put NUXT_CLOUDFLARE_API_TOKEN`) ;
- `NUXT_CLOUDFLARE_ACCOUNT_ID`, l'identifiant du compte, dans `[vars]` de `wrangler.toml` ;

## `0066_v3_draw_notes` (ticket 232, la note « J'offre autre chose »)

- **Ce qu'elle change** : une table, `draw_notes` (participation de celui qui offre, texte, dates). Rien de supprimé ; l'ancien code l'ignore.
- **Ordre** : `pnpm db:migrate`, puis `pnpm deploy:prod`. Essayée en local.

## `0067_v3_invite_link_always` (ticket 244, le lien d'invitation existe dès la création)

- **Ce qu'elle change** : une seule instruction : tout Secret Santa encore en préparation et sans lien reçoit un code (16 caractères hexadécimaux, `randomblob(8)`). Rien de supprimé. Les colonnes `invite_until`, `invite_places` et `invite_message` restent, plus lues : une migration ultérieure les supprimera, une fois le code d'avant sorti.
- **Sûre pour le code d'avant** : rien de supprimé ni de renommé ; retour en arrière du code possible. Les liens déjà partagés ne changent pas (seuls les Secret Santa sans lien en reçoivent un).
- **À savoir** : à l'inscription, la date limite et les places d'un lien ne s'appliquent plus ; seul compte le plafond de 30 membres par événement.
- **Ordre** : `pnpm db:migrate`, puis `pnpm deploy:prod`. Essayée en local (`pnpm db:migrate:local`).

## `0068_v3_participation_joined_by` (ticket 246, comment une personne a rejoint un Secret Santa)

- **Ce qu'elle change** : une colonne, `participations.joined_by` (texte, vide par défaut) : `link` (inscrit par le lien d'invitation), `organiser` (ajouté par un organisateur), vide pour l'existant. **Pas de remplissage** : on ne sait pas d'où venaient les participations d'avant.
- **Sûre pour le code d'avant** : colonne ajoutée, rien de supprimé ; l'ancien code l'ignore. Retour en arrière possible.
- **Ordre** : `pnpm db:migrate`, puis `pnpm deploy:prod`. Essayée en local.

## `0070_v3_suggestion_sees` (ticket 252, une suggestion n'est jamais complètement cachée)

- **Ce qu'elle change** : une colonne, `gift_list_ideas.suggestion_sees` (`surprise` par défaut, `gift`, `gift_and_name`) : ce que l'auteur d'une suggestion laisse lire à ceux qui tiennent la liste. Remplissage : pour une suggestion existante, ce que son auteur avait choisi sur sa propre case (`what_they_see`), sinon `surprise`.
- **Pas sûre pour le code d'avant** : l'ancien code cache la suggestion tant que personne ne l'offre ; avec la colonne, le nouveau code la montre. À publier avec la 0069, migration puis déploiement ensemble.
- **Ordre** : `pnpm db:migrate`, puis `pnpm deploy:prod`. Essayée en local.
