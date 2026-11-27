# L'assistant : ce qu'il peut faire, outil par outil

Décidé par Julien le 25 novembre 2026 (ticket 133). Quelqu'un branche l'assistant qu'il utilise déjà à son compte, par MCP. Ce fichier dit **tout** ce que l'assistant peut faire. Ce qui n'y est pas n'existe pas : aucun outil ne s'ajoute sans passer par ici.

## Les trois règles

1. **Jamais plus que moi.** Chaque outil passe par les contrôles d'accès de l'application. L'assistant ne lit et ne change que ce que je peux lire et changer moi-même.
2. **Et moins que moi, sur un point : qui offre à qui.** Aucune réponse ne le dit ni ne le trahit, pas même pour mon propre tirage (voir « Ce qu'aucune réponse ne contient »).
3. **Un outil fait une chose.** Pas d'outil général, pas de paramètre qui change la nature d'un outil. Cocher a ses deux outils à lui, que rien d'autre ne peut faire.

## Les trois permissions

Je les choisis en branchant l'assistant (`AssistantAutoriser`). « Lire » est toujours là ; les deux autres sont cochées au départ et je peux les décocher.

| Permission | À l'écran | Ce qu'elle ouvre |
|---|---|---|
| `read` | « Lire » · « Tes listes, celles de tes événements, où en sont tes Secret Santa » | les sept outils de lecture |
| `write` | « Modifier » · « Ajouter et changer des idées sur tes listes » | les quatre outils qui écrivent dans mes listes et mes fiches |
| `claim` | « Cocher pour moi » · « Dire que tu offres un cadeau, ou le décocher » | les deux outils qui cochent |

Un outil appelé sans sa permission répond `not_allowed`, sans rien faire.

## Lire (`read`)

| Outil | Ce qu'il demande | Ce qu'il rend |
|---|---|---|
| `whoami` | rien | mon prénom, ma langue, les permissions données |
| `list_my_lists` | rien | les listes que je tiens, de cette année et d'avant : identifiant, titre, date, où elle est partagée, les personnes (identifiant, prénom) |
| `list_lists_shared_with_me` | rien | les listes des autres que je peux ouvrir **par un événement dont je suis membre** : identifiant, titre, l'événement, le prénom de qui la tient |
| `get_list` | une liste | la liste entière : titre, mot, date ; ses personnes avec leur fiche (prénom, âge, tailles, goûts) ; pour chacune ses lignes dans l'ordre, titres et idées (identifiant, texte, lien, étoiles) ; et **l'état de chaque idée** (ci-dessous) |
| `list_my_people` | rien | mes proches : identifiant, prénom, âge, tailles, « En ce moment », « J'évite, ou j'ai déjà » |
| `list_my_events` | rien | mes événements : identifiant, nom, catégorie, date, les prénoms de leurs membres, si je l'organise ; leurs Secret Santa : nom, année, budget, et s'il est tiré ou non ; **si je l'organise**, combien participent et combien ont ouvert leur enveloppe |
| `list_my_claims` | rien | ce que j'ai coché : la liste, la personne, l'idée |

**L'état d'une idée**, dans `get_list` :

- sur une partie qui n'est pas la mienne : `free` (libre), `taken` (prise), `open_group` (un cadeau à plusieurs, encore ouvert), `mine` (je l'ai cochée, ou j'y participe) ;
- **sur ma propre partie : aucun état.** Je ne vois pas moi-même ce qu'on m'offre ;
- jamais un prénom, jamais un nombre de personnes.

## Modifier (`write`)

| Outil | Ce qu'il demande | Ce qu'il fait | Ce qu'il refuse |
|---|---|---|---|
| `add_line` | une liste que je tiens, une personne, « idée » ou « titre », le texte, et pour une idée un lien et ses étoiles (0 à 3) ; après quelle ligne la poser | ajoute la ligne, à la fin si rien n'est dit | une liste que je ne tiens pas ; les plafonds de la liste |
| `update_line` | une ligne d'une liste que je tiens ; le texte, le lien, les étoiles | change ces champs, rien d'autre | une ligne d'une liste que je ne tiens pas |
| `remove_line` | une ligne d'une liste que je tiens | la retire, **exactement comme l'application le ferait** pour moi, avec les mêmes refus | ce que l'application me refuserait |
| `update_profile` | moi, ou un de mes proches ; « En ce moment », « J'évite, ou j'ai déjà », les tailles | change ces champs | le prénom, la date de naissance, l'adresse email, l'icône |

Ce qu'un assistant écrit est écrit comme moi : la liste ne dit pas « ajouté par un assistant ». C'est « Mes assistants » qui le dit, à moi seul.

## Cocher (`claim`)

| Outil | Ce qu'il demande | Ce qu'il fait | Ce qu'il refuse |
|---|---|---|---|
| `claim_idea` | une idée `free` | la coche **à mon nom** : « j'offre ça » | une idée de ma propre partie ; une idée prise ; un cadeau à plusieurs ; une liste que je ne peux pas ouvrir |
| `unclaim_idea` | une idée `mine` | décoche **ma** coche | la coche de quelqu'un d'autre |

- Cocher ne passe que par ces deux outils. Aucun outil de « Modifier » ne peut changer une coche.
- Pas de coche anonyme, pas de coche pour quelqu'un d'autre, pas de « se joindre » à un cadeau à plusieurs, pas de « J'offre autre chose ».
- **10 coches par jour et par assistant.** Au-delà : `limit`.

## Ce qu'aucun outil ne fait

Envoyer un email ou un rappel. Inviter quelqu'un. Changer qui voit une liste, ou son lien. Créer, renommer ou supprimer une liste, un événement, un Secret Santa ou un compte. Ajouter ou retirer une personne d'une liste, un membre d'un événement, un proche. Lancer, annuler ou dévoiler un tirage. Suivre ou ne plus suivre. Régler « Me prévenir ». Rien de « Devine qui ». Rien de l'administration.

## Ce qu'aucune réponse ne contient

- **Un résultat de tirage**, pas même le mien : l'assistant ne peut pas répondre à « à qui j'offre ? ».
- **Une liste que je ne peux ouvrir que parce que j'ai tiré son auteur.** Elle n'est ni rendue, ni listée, ni comptée, et `get_list` répond pour elle comme pour une liste qui n'existe pas. Ce que j'y ai coché n'est pas dans `list_my_claims`. Sa seule présence dirait le résultat.
- Le prénom de qui a coché un cadeau, y compris sur une liste que je tiens, où moi je le vois.
- Ce qui est coché sur ma propre partie.
- Le journal d'un événement, l'accès de dernier recours de l'organisateur.
- Une adresse email, autre que la mienne.

**Un test parcourt toutes les réponses du serveur**, pour un compte qui a tiré quelqu'un et qui a coché un cadeau sur sa liste, et vérifie qu'aucune ne contient ni ne trahit ce résultat. Il échoue si un outil est ajouté sans y être inscrit.

## Les textes écrits par d'autres

Les idées, les notes, les mots d'une liste, les prénoms et les goûts sont écrits par des gens, pas par l'application. Ils sont rendus dans des champs de données à part, jamais dans la description ni dans les consignes d'un outil, et coupés à leur longueur maximale. Les descriptions des outils sont en anglais et ne changent pas d'un appel à l'autre.

## Les refus

Une seule réponse par cas, la même pour tous les outils :

| Code | Quand |
|---|---|
| `not_found` | l'objet n'existe pas, **ou je n'ai pas le droit de l'ouvrir** : la même réponse, pour ne pas dire qu'il existe |
| `not_allowed` | la permission n'a pas été donnée |
| `refused` | l'application refuserait aussi (une idée déjà prise, un plafond de la liste) ; avec une phrase qui dit pourquoi, sans prénom |
| `limit` | le plafond du jour est atteint |
| `paused` | les assistants sont suspendus par l'administrateur |

## Les garde-fous

- **Un jeton par assistant**, que je retire d'un geste (« Débrancher »). Jamais le cookie de session.
- **Le débit** : par jeton, comme pour une personne.
- **50 écritures et 10 coches par jour et par assistant.** Les plafonds d'objets d'une liste sont ceux d'une personne.
- **« Suspendre les assistants »**, un quatrième interrupteur d'urgence dans « Admin ».
- **« Mes assistants »** (`CompteAssistants`) : chaque appel est noté, avec l'outil, l'objet et l'heure, et montré 30 jours. Ce qui a été écrit ou coché se lit comme une phrase : « A ajouté « Un vélo 16 pouces » à la liste « Noël 2027 » », « A coché « Draisienne » pour toi, sur « Noël 2027 » ». On ne promet pas de défaire : on corrige dans la liste.
- **Les nouveautés** : une idée ajoutée ou une coche posée par mon assistant prévient les autres exactement comme si je l'avais fait.

## Les écrans

- **Autoriser** (`AssistantAutoriser`, « Brancher ton IA ? ») : les trois permissions, « Ce qu'il ne pourra jamais faire », « Ce qu'il lit part chez son éditeur », « Autoriser », « Refuser », « Tes données, en clair ».
- **« Mes IA »**, une ligne de « Mon compte » qui ouvre sa page (`CompteAssistants`) : les assistants branchés avec leurs permissions, « Débrancher », ce qu'il a fait depuis 30 jours, et l'adresse à donner à l'assistant.
- **Le mot, à l'écran : « IA »** (Julien, 27 novembre 2026), au féminin : « Brancher ton IA ? », « Mon IA », « Ce qu'elle ne pourra jamais faire », « Mes IA », « Brancher une IA ». Jamais le nom d'une marque. Dans le code et dans cette spec, « assistant » reste le nom technique.
