# 182 — Plus jamais le début d'une adresse affiché comme un nom

- **Dépend de** : aucun. **À faire en premier**, avant 180 : c'est une fuite de données personnelles en production.
- **Migration** : non
- **Maquettes** : aucune

## Objectif

Vu dans le ticket 180, le 28 novembre 2026 : quand un compte n'a pas de prénom, huit endroits écrivent `firstName ?? email.split('@')[0]`. Le début de l'adresse email devient le nom affiché, y compris pour quelqu'un qui n'a que le lien de la liste. Une adresse n'est montrée à personne (`docs/donnees-personnelles.md`) : on la retire tout de suite.

## À faire

- [x] Les huit endroits : `server/http/lists.ts` (`holderView`), `server/database/claims.ts`, `server/http/live.ts`, `server/http/listInvite.ts`, `server/api/lists/[id]/members/index.post.ts`, `server/api/invitations/[token]/index.get.ts`, `server/utils/people.ts`, `app/pages/p/[token]/index.vue`. Sans prénom, le nom affiché est **« Quelqu'un »** (une clé de texte, trois langues), jamais un morceau d'adresse.
- [x] Une seule fonction pour le nom affiché d'un compte, utilisée partout ; une règle de lint ou un test empêche de recommencer (`email.split('@')` hors de l'envoi des emails).
- [x] Un test d'API : pour un compte sans prénom, aucune réponse lisible par un autre ne contient le début de son adresse.
- [x] Rien d'autre ne change.

## C'est fini quand

- [x] Aucun écran ni aucune réponse de l'API n'écrit le début d'une adresse à la place d'un prénom.
- [x] `/controle` passe.

## Compte rendu

**Fait le 28 novembre 2026.** Une seule fonction donne le nom affiché d'un compte : `accountName` (`shared/utils/accountName.ts`, testée) : son prénom, sinon « Quelqu'un » (`common.someone` : « Quelqu'un », « Someone », « Jemand »). Elle remplace `firstName ?? email.split('@')[0]` aux huit endroits : `holderView` (`server/http/lists.ts`), `giverOf` (`server/database/claims.ts`), `server/http/live.ts`, `server/http/listInvite.ts`, `server/api/lists/[id]/members/index.post.ts` et `server/api/invitations/[token]/index.get.ts` (deux fois).

**Décidé seul**
- **Le texte de repli est écrit dans la langue du compte sans prénom**, faute de connaître celle de celui qui lit côté serveur. C'est un filet : depuis le ticket 180, plus aucun compte ne devrait être sans prénom. (`ListHolder` porte donc `language`.)
- **`firstNameFromEmail` (`server/utils/people.ts`) est retiré.** Il devinait le prénom d'un organisateur sans profil depuis son adresse (« marie.dupont@… » donnait « Marie ») pour créer sa personne dans l'événement : un nom montré aux membres, fabriqué avec une adresse. Sans prénom, cette personne s'appelle maintenant « Quelqu'un ».
- **`app/pages/p/[token]/index.vue`**, cité par le ticket, n'écrit plus aucun morceau d'adresse : l'adresse n'y sert qu'à l'accusé de réception de celui qui la donne. Rien à changer.

**La garde** : `server/utils/noAddressName.test.ts` échoue si `app/`, `server/` ou `shared/` coupent une adresse à son « @ » (liste des exceptions : aucune).

**Le test d'API** : `tests/e2e/address-leak.spec.ts`, pour un compte sans prénom (`fuite-teneur@example.com`) : la page de sa liste par son lien, l'invitation qu'il envoie à tenir une liste, son billet de présence en direct et une coche par un autre compte sans prénom ne contiennent jamais le début de l'adresse. Vérifié aussi à l'envers : sans la correction de `holderView`, le test échoue.

**Questions** : aucune. **Migration** : aucune.

**Contrôle** : `pnpm controle --e2e` passé le 28 novembre 2026 (1243 tests unitaires, 290 parcours en trois parties). Deux anciens parcours (`lists-sharing`, `membership`) attendaient le nom deviné depuis l'adresse : ils donnent maintenant un prénom au compte, et `lists-sharing` vérifie que « hugo-partage » n'apparaît plus.
