# 203 — La même personne deux fois dans une liste

- **Dépend de** : rien
- **Migration** : non (peut-être un script pour relier les doublons existants)
- **Maquettes** : à faire par Claude (le panneau « Anaïs, c'est toi ? ») ; le ticket peut commencer par le serveur

## Le bug

Julien, le 2 décembre 2026 : il a créé une liste avec Anaïs, qui la tient avec lui, et leurs enfants. Il a écrit les idées d'Anaïs. Quand Anaïs ouvre la liste, elle peut encore **s'ajouter** : elle y est alors deux fois.

## Pourquoi (à confirmer dans le code)

Les personnes d'une liste viennent de la famille de **celui qui les ajoute** (`family_members`, par compte). L'« Anaïs » de Julien et le « Moi » d'Anaïs sont deux lignes de deux familles : l'unicité (liste, personne) ne voit pas le doublon (`server/api/lists/[id]/people/index.post.ts`, `addPersonToList`). Le code le sait déjà ailleurs : `ResumablePerson.accountId`, « the same person may be two rows of two families ».

Deux cas :
1. **L'« Anaïs » de Julien est reliée au compte d'Anaïs** (`linkedAccountId`) : c'est la même personne, le serveur doit le savoir.
2. **Elle n'est pas reliée** (pas d'adresse donnée pour elle) : rien ne dit que c'est elle.

**Vérifié le 2 décembre 2026** sur l'export du 25 novembre (lecture seule, base temporaire) : c'est **le cas 1**. Dans la liste « Noël 2026 » de Julien, l'« Anaïs » vient de la famille de Julien, elle est **reliée au compte d'Anaïs**, et ce compte tient la liste. Le doublon n'existait pas encore le 25 novembre. Donc le lien est là, mais « Ajouter quelqu'un » (la pastille « Moi ») et le serveur ne s'en servent pas. Les enfants (Jean, Margaux) ne sont reliés à aucun compte.

## La règle

- **Une personne reliée à un compte, c'est ce compte.** Dans une liste où une personne est reliée à mon compte, je n'ai pas de pastille « Moi » dans « Ajouter quelqu'un » ; je lis cette partie comme la mienne (« Anaïs (moi) », « Une idée pour toi… »). Le serveur refuse le doublon (409 `already_on_list`), même pour une pastille d'une autre personne reliée au même compte.
- **Une personne pas reliée, avec mon prénom** : toucher « Moi » demande, dans un panneau du bas : « Anaïs, c'est toi ? » · « Anaïs est déjà sur la liste. » · **« Oui, c'est moi »** (elle est reliée à mon compte, rien n'est ajouté) · « Non, ajouter » (une seconde Anaïs).
- **Quand on devient co-auteur d'une liste** (invitation acceptée), une personne de la liste dont l'adresse est la mienne est reliée à mon compte.
- **Les enfants**, qui sont aussi dans deux familles : une pastille d'un enfant de ma famille avec le prénom d'une personne déjà sur la liste pose la même question (« Léo est déjà sur la liste. C'est le même ? »).

## À faire

- [x] Vérifier sur la liste de Julien et Anaïs lequel des deux cas c'est : le cas 1 (voir plus haut).
- [x] La règle ci-dessus, serveur et écran ; trois langues, tournures neutres.
- [x] Un script qui liste les doublons existants (même compte relié deux fois dans une liste) ; Julien décide quoi en faire.
- [x] Les tests : co-auteur relié → pas de « Moi », 409 côté serveur ; pas relié avec le même prénom → la question ; invitation acceptée → reliée.

## C'est fini quand

- [x] Anaïs ne peut plus s'ajouter une seconde fois à la liste.
- [x] `/controle` passe.

## Compte rendu

**Fait.**

- **Serveur** : `POST /api/lists/:id/people` refuse (409 `already_on_list`) une pastille dont le compte est déjà sur la liste, quelle que soit la famille d'où elle vient (`alreadyOnList`, `shared/utils/samePerson.ts`). Dans le document de la liste, les pastilles « Ajouter quelqu'un » n'incluent plus une personne dont le compte y est déjà : le co-auteur relié n'a donc plus de « Moi ».
- **« Oui, c'est moi »** : nouvelle route `POST /api/lists/:id/people/:pid/claim`. Elle relie au compte de celui qui la touche une personne de la liste non reliée, au même prénom (sans casse ni accent), et lui donne l'icône du compte ; rien n'est ajouté. Refus : 404 (pas sur la liste), 409 `not_claimable` (autre prénom, déjà un compte), 409 `already_on_list`.
- **Invitation acceptée** : la personne de la liste qui porte l'adresse du compte est reliée à lui (`linkPeopleOfList`), sauf si ce compte est déjà sur la liste.
- **Écran** : toucher une pastille au prénom d'une personne de la liste ouvre un panneau de choix (`doubtAbout`) : « Anaïs, c'est toi ? » pour la mienne, « … c'est la même personne ? » pour l'une de mes personnes ; trois langues. Voir Q-070 (pas de maquette).
- **Script** : `scripts/lists-doublons.sql`, lecture seule, liste les comptes reliés deux fois dans une liste. Julien colle la requête dans `pnpm wrangler d1 execute secret-santa --remote --command "…"` (avec `--file`, wrangler n'affiche pas les lignes) et décide quoi en faire ; rien n'est corrigé.

**Décidé seul.**
- « Le même » du ticket devient « la même personne » (l'application ne connaît pas le genre).
- Pour une de mes personnes au prénom déjà sur la liste, « Oui, c'est la même personne » n'ajoute ni ne relie rien : un enfant n'a pas de compte.
- Ma pastille ne pose la question que pour une personne **non reliée** ; au même prénom qu'un autre compte, elle ajoute directement.
- Une personne ajoutée par « Quelqu'un d'autre » n'est pas interrogée : son prénom est celui qu'on vient d'écrire.

**Tests.** `shared/utils/samePerson.test.ts`, `tests/samePerson.test.ts` (claim, invitation, script SQL), `tests/e2e/lists-same-person.spec.ts` (co-auteur relié : pas de « Moi » et 409 ; « c'est toi ? » oui ; « Non, ajouter »).

**Écarts avec une maquette** : le panneau (ECARTS-MAQUETTES). **Question** : Q-070.
