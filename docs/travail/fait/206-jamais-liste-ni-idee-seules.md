# 206 — Jamais « liste » ni « idée » seules

- **Dépend de** : rien (201 et 204 suivent déjà la règle dans leurs maquettes)
- **Migration** : non
- **Maquettes** : aucune

## Objectif

Julien, le 2 décembre 2026 : « Quand on est dans le Secret Santa, liste, c'est pas clair. Liste, ça peut être une liste de n'importe quoi. Donc faut jamais dire que liste. Liste ou même idée de cadeau. »

## La règle

`docs/spec/v3/vocabulaire.md`, « « Liste de cadeaux », en toutes lettres » : jamais « liste » seul, jamais « idée » seule, à l'écran, dans les emails et les notifications, en trois langues (Wunschliste / Geschenkidee, gift list / gift idea).

- « La liste de cadeaux de Camille », « Écrire ma liste de cadeaux », « Une idée de cadeau », « 3 idées de cadeaux de plus ».
- Trop long : éviter le mot plutôt que le laisser seul (« Qui la voit ? »).

## À faire

- [x] Passer `shared/i18n/locales/{fr,en,de}` et les gabarits d'emails ; corriger ce qui dit « liste » ou « idée » seuls.
- [x] Les cas où la tournure longue ne tient pas (une ligne qu'on écrit, « Une idée pour Léo… », un bouton étroit) : les lister dans `questions.md` avec une proposition, sans les changer.
- [x] Les tests qui lisent ces textes.

## C'est fini quand

- [x] Aucun texte visible ne dit « liste » ou « idée » seuls, hors des cas listés dans `questions.md`.
- [ ] `/controle` passe.

## Compte rendu

- **Fait** : tous les textes de `shared/i18n/locales/{fr,en,de}` (« liste de cadeaux », « idée de cadeau » ; gift list, gift idea ; Wunschliste, Geschenkidee, y compris « Geschenkliste » ramené à « Wunschliste »), donc aussi les emails, nouveautés et notifications qui les lisent ; les refus lisibles de l'assistant (`server/utils/assistant.ts`) ; la doc de l'assistant et `llms.txt` (`assistantDoc.ts`, `llmsTxt.ts`). Tests Vitest et specs Playwright mis à jour.
- **Décidé seul** : les listes de personnes (participants, paires du tirage) gardent « liste » ; les titres par défaut deviennent « Liste de cadeaux de Noël {year} » ; en allemand les mots composés (Hochzeitsliste, Geburtsliste…) restent.
- **Questions posées** : Q-076 (lignes qu'on écrit, pastille « liste », « Une idée, un souci ? », listes de personnes, descriptions d'outils MCP).
