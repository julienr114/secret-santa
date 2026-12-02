# 204 — Reprendre une liste de cadeaux d'une autre occasion ; le lien qui invite

- **Dépend de** : 201 (en cours)
- **Décision** : `docs/decisions/2026-12-02-une-liste-vit-dans-son-evenement.md`
- **Migration** : non
- **Maquettes** : `V3TirageReprendre` (remplace `V3TirageQuelleListe`), `V3ListeReprendre`, `V3ListeRepriseFaite`, `V3PartageLienCopie`

## Objectif

Ce que le partage simple (201) laisse : choisir sa liste de cadeaux depuis son tirage (surtout) ou depuis une occasion, en reprenant une liste qu'on tient ailleurs ; et inviter quelqu'un, maintenant que la barre ne se déroule plus.

## La règle

`docs/spec/v3/listes.md`, « Depuis mon Secret Santa, ou une autre occasion » et « Inviter quelqu'un » ; `docs/spec/v3/secret-santa.md` (la ligne « Ma liste de cadeaux »). En bref :

- « Ma liste de cadeaux » (page de mon Secret Santa) ou « Créer une liste de cadeaux » (page de l'occasion), sans liste dans l'occasion : si je tiens une liste dans une autre occasion en cours, panneau « Quelle liste de cadeaux ? » ; sinon la liste se crée avec moi dedans.
- Le panneau : intitulé « Reprendre une liste de cadeaux », une ligne par liste (les icônes de ses personnes, 3 au plus, au-delà 2 et « +2 »), puis « Créer une nouvelle liste de cadeaux ». Toucher suffit, pas de « Continuer ».
- Reprendre met la liste aussi dans cette occasion, sans changer son état. Pas de message.
- Une liste où figure quelqu'un qui a déjà une liste dans l'occasion n'est pas proposée (201 : une seule liste par personne et par occasion).
- « Copier le lien » (liste publiée pour les membres) : « Lien copié. Qui l'ouvre rejoint Famille Camille. » Une liste dans deux occasions : son lien fait rejoindre celle où elle a été créée.
- Disparaissent : « Quelle liste pour ton Secret Santa ? » (ronds et « Continuer »), le niveau « Quelqu'un d'autre » de la barre.

## C'est fini quand

- [x] Les quatre maquettes sont à l'écran, en trois langues (règle du ticket 206 : jamais « liste » ni « idée » seules).
- [x] Les tests : reprendre une liste depuis le tirage puis depuis l'occasion (elle apparaît dans les deux) ; une liste avec une personne déjà listée dans l'occasion n'est pas proposée ; sans autre liste, pas de panneau ; le message du lien copié.
- [ ] `/controle` passe.

## Compte rendu

- **Fait** : le panneau « Quelle liste de cadeaux ? » (`ListsReuseSheet`) : « Reprendre une liste de cadeaux », une ligne par liste (3 icônes au plus, ou 2 et « +N »), « Créer une nouvelle liste de cadeaux », toucher suffit. Depuis la page de mon Secret Santa : la tuile « Ma liste de cadeaux » l'ouvre quand je n'ai pas de liste dans l'occasion et qu'une liste publiée où je figure existe ailleurs ; venu par `/p/[jeton]/liste`, on revient sur la page du tirage (`?liste=choisir`) panneau ouvert. Depuis la page d'une occasion : « Créer une liste de cadeaux » (ligne ou bouton) l'ouvre quand une liste est à reprendre ; sinon rien ne change (pas de panneau). Reprendre met la liste aussi dans l'occasion (`gift_list_parties`), sans rien changer d'autre ; une liste dont une personne a déjà une liste dans l'occasion n'est pas proposée et la route répond 409 `already_in_occasion`. « Copier le lien » d'une liste partagée avec les membres dit « Lien copié. Qui l'ouvre rejoint {occasion}. » (celle pour laquelle elle a été faite). Serveur : `server/database/listReuse.ts` (+ règle pure `server/utils/listReuse.ts`), `GET/POST /api/p/[token]/list` (`reusable`, `from`), `GET /api/parties/[slug]/reusable-lists`, `POST /api/parties/[slug]/reused-list`. Pas de migration. Ce que le ticket dit disparaître (« Quelle liste pour ton Secret Santa ? » avec ses ronds et « Continuer », le niveau « Quelqu'un d'autre » de la barre) avait déjà été retiré avec le 201 : rien de plus à enlever, aucune clé de texte restante.
- **Décidé seul** (Q-077) : seules les listes **publiées** sont proposées (un brouillon n'a qu'une occasion, un deuxième emplacement demande une migration) ; depuis mon Secret Santa, seulement celles où je figure ; le panneau dit « Créer une nouvelle liste de cadeaux » sans intitulé et la reprise ne dit rien (la spec, contre les maquettes qui ont « Ou en créer une » et un message) ; le message du lien ne vient que pour une liste partagée avec les membres ; la ligne d'une liste dans plusieurs occasions les nomme toutes ; après une reprise depuis mon tirage, la liste s'ouvre ; seuls ceux qui gèrent la liste (niveau « Gère ») peuvent la reprendre.
- **Écarts avec les maquettes** : notés dans `docs/refonte/ECARTS-MAQUETTES.md`, section « Reprendre une liste de cadeaux (ticket 204) ». `docs/ARBORESCENCE.md` à jour.
- **Tests** : Vitest `shared/utils/lists.test.ts` (`panelIcons`), `server/utils/listReuse.test.ts`, `server/database/listReuse.test.ts` ; Playwright `tests/e2e/lists-reuse.spec.ts` (6 parcours : depuis le tirage, nouvelle liste depuis le tirage, depuis l'occasion avec les icônes, personne déjà listée, sans autre liste, lien copié), `lists-draw.spec.ts` ajusté. Adresse `super-reuse@example.com` ajoutée à `scripts/e2e-server.sh`.
- **Questions posées** : Q-077 (règle également Q-073).
- **Commits** : à faire par le coordinateur.
