# 184 — L'IA peut préparer un Secret Santa : la permission « Organiser »

- **Dépend de** : 133 (fait). À faire avant 183, qui documente les 18 outils.
- **Migration** : peut-être (la permission `organize` dans le jeton, si les permissions y sont listées en base)
- **Maquettes** : `AssistantAutoriser` (la quatrième case), `BrancherIA`, `BrancherIAOutils`

## Objectif

Julien, le 28 novembre 2026 (piste A) : pouvoir créer un Secret Santa de zéro depuis son IA. **L'IA prépare, je lance** : elle crée l'événement, le Secret Santa et ses participants, mais n'envoie rien. Les invitations, le lien d'invitation et le tirage restent à moi, dans l'application.

## À lire d'abord

- `docs/spec/v3/assistant.md` : « Les quatre permissions », « Organiser (`organize`) », « Ce qu'aucun outil ne fait », « Les garde-fous »
- `docs/spec/v3/secret-santa.md` : « Le créer » (les valeurs de départ), « Choisir les participants », « Au tirage, l'application prévient chacun »

## À faire

- [x] **La permission `organize`** : « Organiser » · « Préparer un événement et son Secret Santa, sans rien envoyer », **décochée au départ** sur `AssistantAutoriser`. Visible dans « Mes IA » comme les autres.
- [x] **Cinq outils**, qui passent par les mêmes fonctions et les mêmes contrôles que l'application : `create_event`, `create_secret_santa`, `update_secret_santa`, `add_participants`, `remove_participant`. Leurs paramètres sont dans la spec ; les noms de `ia-la-doc.md` sont une proposition, à aligner sur le code s'il nomme déjà ces champs.
- [x] **Rien ne part** : aucun de ces outils n'envoie d'email, ne crée de lien d'invitation, ne lance de tirage. Un test le vérifie (aucun appel à l'envoi pendant un parcours complet).
- [x] **Seulement sur ce que j'organise**, et seulement avant le tirage : sinon `not_found` (pas le mien) ou `refused` (déjà tiré).
- [x] **Les garde-fous** : 2 événements et 2 Secret Santa par jour et par IA (`limit`), en plus des 50 écritures ; 30 membres au plus, comme dans l'application ; un prénom vide ou qui ressemble à une adresse est refusé.
- [x] **Une adresse donnée par l'IA ne lui revient jamais** : `list_my_events` ne rend que des prénoms (test).
- [x] **« Mes IA »** le dit en une phrase : « A préparé le Secret Santa « Noël 2027 » de « Famille Camille », 6 participants ». Les nouveautés partent comme si je l'avais fait (« Camille t'ajoute au Secret Santa »).
- [x] Descriptions des outils en anglais, fixes, qui disent quand s'en servir et rappellent que rien n'est envoyé (ticket 183 pour le reste).
- [x] Trois langues, tournures neutres ; tests et parcours à jour.

## Hors périmètre

- Inviter, partager le lien, lancer ou annuler un tirage, envoyer un rappel : jamais par l'IA.
- Supprimer un événement ou un Secret Santa.
- Créer une liste de cadeaux.

## C'est fini quand

- [x] Une IA avec « Organiser » prépare un événement et son Secret Santa avec six participants, et je les retrouve en préparation dans l'application.
- [x] Aucun email n'est parti, et le tirage attend mon geste.
- [x] `/controle` passe.

## Compte rendu

**Fait le 28 novembre 2026.** La quatrième permission, **`organize`** (« Organiser » · « Préparer un événement et son Secret Santa, sans rien envoyer »), est **décochée au départ** sur `AssistantAutoriser`, sur la clé du super-admin et dans « Mes IA », qui la dit avec les autres. Elle est gardée en base (`assistants.can_organize`, migration `0060`). Cinq outils, qui passent par les mêmes fonctions que l'application : `create_event`, `create_secret_santa`, `update_secret_santa`, `add_participants`, `remove_participant`.

**Les mêmes fonctions** : les routes de l'organiser (`POST /api/admin/[slug]/editions`, `PATCH …/editions/[id]`, `POST …/participants`, `DELETE …/participants/[id]`) ont leur travail déplacé dans `server/http/santaOps.ts` (`createSantaFor`, `patchSantaFor`, `takePartFor`, `dropParticipationFor`), que les outils appellent aussi ; les routes sont inchangées pour qui les utilise. « Créer une personne » passe par `addToSanta`, comme avant. Un événement se crée par `createParty`, avec les mêmes refus (inscriptions suspendues, jamais dans le passé).

**Rien ne part** : aucun outil ne reçoit de requête ni n'appelle l'envoi d'emails ; un test espionne `sendEmails` pendant un parcours complet, et vérifie qu'aucun tirage n'a eu lieu (`drawn_at` vide, aucune paire). Les nouveautés partent comme si la personne l'avait fait (« Camille t'ajoute au Secret Santa », par `addToSanta`) ; elles ne sortent qu'au résumé du matin, jamais pendant l'appel.

**Seulement sur ce que j'organise, avant le tirage** : `not_found` pour un événement ou un Secret Santa qui n'est pas à la personne (même réponse que s'il n'existait pas) ; `refused` « This Secret Santa is already drawn. » une fois tiré.

**Garde-fous** : 2 événements et 2 Secret Santa par jour et par IA (`limit`, `DAILY_TOOL`), et 50 appels d'« Organiser » par jour en tout (`DAILY.organize`) ; 30 participants au plus (`too_many_participants`) et 30 membres (`too_many_members`), par les contrôles de l'application ; un prénom vide, qui ressemble à une adresse web, **ou qui contient « @ »** est refusé (pour l'IA seulement : le formulaire de l'application n'écarte que l'adresse web).

**Une adresse donnée ne revient jamais** : `add_participants` et `list_my_events` ne rendent que des prénoms et des identifiants ; un test le vérifie. `list_my_events` rend maintenant, pour un événement que j'organise, `people` (identifiant et prénom des membres) et, pour chacun de ses Secret Santa, `takingPart` (identifiant et prénom des participants) : ce sont les identifiants que `add_participants` et `remove_participant` demandent.

**« Mes IA »** dit : « A créé l'événement « Chez Mamie »… », « A préparé le Secret Santa « Noël 2027 » de « Famille Camille », 6 participants » (accord au pluriel), « A changé les réglages du Secret Santa… », « A retiré un participant du Secret Santa… » (trois langues).

**Décidé seul** (Q-060) : pas d'emoji à `create_event` (l'application n'en donne aucun à un événement à sa création : il vient de la catégorie) ; « Devine qui » : `who_gives_me` est le mode `santa` et `all_pairs` le mode `all`, avec la fin des devinettes à 18 h le jour de la fête, dans le fuseau de Paris ; « Éviter la même personne » (`avoidSame`) est la règle `excludePreviousYears` à 1 (vrai) ou 0 (faux) ; avant le tirage seulement, `update_secret_santa` règle « Devine qui » sans toucher aux devinettes (il n'y en a pas encore) ; le plafond de 50 d'« Organiser » est un seau à part de celui de « Modifier ».

**Tests** : `tests/assistant.test.ts` (douze nouveaux, sur une vraie base), `server/utils/assistant.test.ts` (les cinq outils comparés à la spec, les plafonds), `tests/e2e/assistant.spec.ts` (la quatrième case décochée au départ, un parcours OAuth jusqu'à un Secret Santa préparé de trois participants, vérifié dans l'application, et la phrase de « Mes IA »). `tests/year-over.test.ts` lit aussi `santaOps` pour les garde-fous de l'année.

**Migration** : `0060_v3_assistant_organize` (une colonne `can_organize`, faux par défaut), à publier avant le code.

**Question** : Q-060.
