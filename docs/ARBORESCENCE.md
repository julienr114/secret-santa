# Arborescence des écrans

Ce fichier décrit l'arbre des pages de l'application : qui est le parent par défaut de qui, et donc où mène « Retour » quand il n'y a pas d'écran d'avant. **À tenir à jour à chaque nouvel écran** : une ligne dans le bon tableau, avec son parent, et le `back` de la page qui le dit dans le code.

## Vue d'ensemble

Chaque flèche va d'un écran vers ses enfants ; elle dit le parent par défaut : « Retour » y mène quand il n'y a pas d'écran d'avant dans l'application (sinon il revient à l'écran d'avant). Les écrans en pointillés n'ont pas de « Retour » : on y arrive par un lien. Le schéma s'affiche sur GitHub et dans l'aperçu Markdown de VS Code ; les tableaux plus bas donnent les adresses et les panneaux.

```mermaid
flowchart LR
  accueil["Accueil<br/><small>/</small>"]

  subgraph entrees ["Liens directs, sans « Retour »"]
    login["Connexion<br/><small>/login</small>"]:::sans
    lien["Lien de connexion<br/><small>/login/[jeton]</small>"]:::sans
    prenom["Comment tu t’appelles ?<br/><small>/prenom</small>"]:::sans
    rejoindre["S’inscrire à un Secret Santa<br/><small>/rejoindre/[code]</small>"]:::sans
  end

  accueil --> compte["Mon compte"]
  accueil --> passes["Les événements passés<br/><small>/evenements-passes</small>"]
  passes --> anneePassee["Une année passée<br/><small>/e/[fête]/annees/[année]</small>"]
  accueil --> limite["La limite de Secret Santa<br/><small>/secret-santa/limite</small>"]
  accueil --> pause["Les nouveaux Secret Santa en pause<br/><small>/secret-santa/pause</small>"]
  accueil --> nouveautes["Quoi de neuf<br/><small>/quoi-de-neuf</small>"]
  accueil --> ailleurs["Ce que j'offre ailleurs<br/><small>/offert-ailleurs</small>"]

  subgraph admin ["Administration (super-admin)"]
    administration["Administration<br/><small>/admin</small>"]
    administration --> groupes["Toutes les fêtes"]
    groupes --> nouveauGroupe["Nouveau groupe"]
    administration --> comptes["Comptes"]
    comptes --> unCompte["Un compte"]
    unCompte --> uneListeAdmin["Une liste de cadeaux<br/><small>/admin/listes/[id]</small>"]
    administration --> guide["Guide de style"]
  end
  accueil --> administration

  subgraph groupe ["Une occasion (« Organiser », pour son organisateur seul)"]
    leGroupe["Organiser<br/><small>/e/[fête]</small>"]
    leGroupe --> membres["Membres<br/><small>organisateur</small>"]
    membres --> personne["Une personne"]
    leGroupe --> exclusionsGroupe["Exclusions"]
    leGroupe --> journalGroupe["Journal"]
    leGroupe --> dateGroupe["Date<br/><small>/e/[fête]/reglages/date</small>"]
    leGroupe --> organisateurGroupe["Nouvel organisateur<br/><small>/e/[fête]/reglages/organisateur</small>"]
    leGroupe --> nouvelleEdition["Nouveau Secret Santa<br/><small>/secret-santa/nouveau?evenement=[fête]</small>"]
  end
  subgraph creer ["Créer · Inviter (ticket 243)"]
    nouvelleEdition --> ligneNouvelle["Une ligne<br/><small>/secret-santa/nouveau/[champ] : date, budget, mot</small>"]
    nouvelleEdition --> inviter["Inviter<br/><small>…/editions/[id]/inviter</small>"]
    inviter --> lEdition
  end
  accueil --> nouvelleEdition
  accueil --> nouvelleFete["Pour quelle occasion ?<br/><small>/e/nouvelle</small>"]
  accueil -->|"organisateur seul : la boîte jaune"| leGroupe
  leGroupe -.->|"un membre retourne à l'accueil"| accueil

  subgraph edition ["Une édition (organisateur)"]
    lEdition["L'édition<br/><small>…/editions/[id]</small>"]
    lEdition --> ajouter["Choisir les participants"]
    lEdition --> invitation["Inviter par lien"]
    ajouter --> invitation
    ajouter --> nouvellePersonne["Nouvelle personne"]
    ajouter --> reprendre["Qui reprendre ?"]
    reprendre --> invitation
    membres --> ajouter
    invitation --> motInvitation["Ton mot sur la page"]
    lEdition --> emails["Envoyer par email"]
    emails --> messagePlusieurs["Personnaliser le message<br/><small>pour plusieurs</small>"]
    lEdition --> messageUne["Personnaliser le message<br/><small>pour une personne</small>"]
    lEdition --> rappel["Rappeler le jeu"]
    rappel --> messageRappel["Personnaliser le message<br/><small>rappel, ou groupe</small>"]
    lEdition --> reglagesEdition["Réglages du Secret Santa"]
    reglagesEdition --> motEdition["Petit mot"]
    reglagesEdition --> motMessages["Mot ajouté aux messages"]
    leGroupe --> reglagesEdition
    lEdition --> exclusionsEdition["Exclusions de l'édition"]
    lEdition --> annuler["Annuler le tirage"]
    lEdition --> voir["Voir un seul résultat"]
    lEdition --> palmaresOrga["Palmarès Devine qui<br/><small>images</small>"]
  end
  leGroupe --> lEdition

  subgraph tirage ["Un tirage (participant, lien personnel)"]
    page["La page du tirage<br/><small>/p/[jeton]</small>"]
    page --> maListe["Ma liste de cadeaux<br/><small>/p/[jeton]/liste</small>"]
    page --> devine["Devine qui"]
    devine --> palmares["Palmarès Devine qui<br/><small>images</small>"]
    page --> tout["Qui offre à qui<br/><small>une fois dévoilé</small>"]
    page --> journal["Journal du groupe"]
  end
  accueil --> page

  subgraph listesCadeaux ["Listes de cadeaux (celui qui tient la liste)"]
    uneListe["La liste<br/><small>/listes/[id]</small>"]
    nouvelleListe["Créer une liste de cadeaux"]
    uneListe --> reglages["Réglages de la liste<br/><small>/listes/[id]/reglages</small>"]
    reglages --> teneurs["Ceux qui tiennent la liste"]
    uneListe --> proches["Mes proches<br/><small>/famille</small>"]
    proches --> membre
    uneListe --> membre["Un de mes proches<br/><small>/famille/[id]</small>"]
    membre --> membreSupprimer["Supprimer de mes proches"]
    membre --> membreTexte["Un texte de ses goûts"]
    membre --> membreQuestion["Les questions, pour elle"]
  end

  accueil --> uneListe
  accueil --> nouvelleListe
  membres --> uneListe
  nouveautes --> uneListe
  nouveautes --> leGroupe

  classDef sans stroke-dasharray: 5 5
```

## La langue est dans l'adresse (ticket 189)

Le français est à la racine, les autres langues ont leur préfixe : `/`, `/en`, `/de` ; `/ia`, `/en/ia`, `/de/ia` ; et ainsi de suite, pour **toutes** les pages (publiques, de l'application, à jeton). Les mots des adresses ne changent pas (`/en/confidentialite`). Ce fichier écrit les adresses **sans** préfixe : « `/listes/[id]` » veut dire aussi `/en/listes/[id]` et `/de/listes/[id]`.

- **Une seule source pour la langue d'une page : l'adresse.** Le module `@nuxtjs/i18n` lit le préfixe ; les textes restent dans `shared/i18n` (`useT`).
- **Les liens** : un lien écrit `/ia` sur une page en allemand mène à `/de/ia` et s'affiche ainsi (`app/components/NuxtLink.ts`, `app/plugins/00.locale-links.ts`). « Retour », les onglets et les comparaisons de chemin lisent l'adresse sans son préfixe (`stripLocale`).
- **Le sélecteur de langue** mène à la même page dans l'autre langue et retient le choix (cookie `i18n_redirected`). Ce cookie, comme la langue du navigateur, ne sert qu'à la première visite de `/`.
- **Les anciennes adresses** restent valides : `?lang=en` mène, pour de bon (301), à l'adresse en anglais ; l'ancien cookie `locale` mène une fois (302) à l'adresse dans sa langue, puis s'efface ; un lien personnel sans préfixe (`/p/…`) va à l'adresse dans la langue de la personne.
- **Ce qui sort de l'application** (emails, notifications du téléphone, liens à copier, `llms.txt`, plan du site) porte l'adresse dans la langue de celui qui la lit (`localizedPath`, `localizedUrl`).
- **Les moteurs** : `/`, `/ia` et `/ia/outils` existent dans les trois langues, avec leur adresse canonique et leurs liens `hreflang` (le français est la version par défaut) ; tout le reste reste en `noindex`.

## La règle du bouton « Retour »

Décidée par Julien le 30 novembre 2026 (`docs/decisions/2026-11-30-retour-comme-une-app.md`, `docs/spec/v3/navigation.md`, ticket 192). Elle remplace la règle du 18 novembre 2026 et celle du 21 novembre 2026.

- **« Retour » ramène à l'écran d'avant dans l'application**, comme le geste du téléphone : `useGoBack` (`app/composables/useGoBack.ts`) fait `router.back()` dès que cette visite a un écran d'avant. Le savoir de façon sûre vient de la piste de la visite (`shared/utils/visit.ts`, `app/composables/useVisit.ts`, `app/plugins/01.visit.client.ts`) : chaque écran montré y est noté avec sa place dans l'historique ; un rechargement la recommence, et l'historique d'avant la visite (ou d'un autre site) n'y compte pas.
- **Sans écran d'avant** (un email, un lien, une adresse tapée, la page rechargée), « Retour » ouvre le **parent par défaut** (la colonne « Parent » des tableaux plus bas ; `useParent` le donne à la page) **en remplaçant** la page : le geste du téléphone ne revient pas dessus.
- **Un écran terminé ne reste pas dans l'historique** : après une création, `replace` vers ce qui vient d'être créé ; « Valider » d'une page de saisie revient à l'écran d'avant ; la connexion, `/prenom`, les redirections et les anciennes adresses remplacent la page.
- **Les onglets ne s'empilent pas** (`replace`) ; toucher l'onglet où l'on est remonte en haut de sa page.
- **Après un geste qui ferme la page** (supprimer une liste, cesser de la tenir) : `useLeavePage` revient à l'écran d'avant la page, sinon ouvre son parent par défaut en remplaçant.
- Les panneaux du bas (`UiSheet`) ne sont pas des écrans : ils se ferment, ils ne remontent pas. Il n'y a plus de niveaux dans la barre de partage d'une liste (ticket 201 : `?partage=` n'existe plus). **Un panneau du bas ne prend pas encore d'entrée d'historique** : voir Q-067.
- Sans session, ma page d'un Secret Santa et une liste par son lien n'ont pas de « Retour ».

## Accueil et compte

| Écran | Adresse | Parent par défaut | Panneaux |
|---|---|---|---|
La barre du bas (« Accueil », « Créer », « Quoi de neuf », et « Admin » pour le super-admin) est sur chaque écran de qui est connecté : « Quoi de neuf » et « Admin » s'allument sur leurs pages, toute autre page est sous « Accueil » (`tabOf`). « Créer » ouvre son panneau. « Une liste » change le panneau en son « Pour quelle occasion ? » (ticket 106) : un de mes événements crée la liste pour lui et l'ouvre (`/listes/[id]`) ; « Une autre occasion », ou aucun événement à moi, mène à `/e/nouvelle?pour=liste`, qui crée l'événement puis la liste. « Un Secret Santa » change le panneau en son « Pour quelle occasion ? » (ticket 105) : une fête que j'organise **et qui n'a pas encore de Secret Santa cette année** mène à l'étape 1 préremplie (`/secret-santa/nouveau?evenement=[fête]`), « Une autre occasion » à l'étape 1 sans événement (`/secret-santa/nouveau`, qui crée l'événement avec le Secret Santa, ticket 243). Sans fête à moi, il mène droit à `/secret-santa/nouveau` ; à ma limite, à `/secret-santa/limite` ; quand le super-admin a suspendu les nouveaux Secret Santa, à `/secret-santa/pause` (ticket 109). Le menu du compte s'ouvre sur mon icône, en haut à droite de chaque écran : « Mon compte », « Langue » (panneau du bas), « Se déconnecter ».

| Accueil, ou page de présentation sans session (ticket 125) | `/` | — (barre du bas) | Sans session : la page de présentation (`Landing`, `LandingDesktop`), avec « Créer un compte » et « Se connecter » (→ `/login`), et en pied « Qui a fait ça » (`/a-propos`) et, avec l'adresse de contact, « Tes données, en clair », « Les règles d'usage », « Mentions légales ». Une personne connectée ne la voit jamais |

L'accueil (tickets 103 et 205, `V3AccueilOccasions` et ses cinq sœurs) : un panneau teinté par occasion, dans l'ordre des dates, Noël en un seul panneau ; **plus de carte d'événement ni de lien vers `/e/[fête]`, sauf pour son organisateur** (la boîte jaune « Tu organises … » ouvre `/e/[fête]`, que le ticket 207 réécrira en « Organiser »). Dans la carte d'un Secret Santa : la tuile « À qui j'offre ? » ouvre ma page par mon lien (`/p/[jeton]`), « Devine qui » ouvre `/p/[jeton]/devine`, ou `/p/[jeton]/devine/palmares` une fois le palmarès sorti, « J'organise » et « Lancer le tirage » (avant le tirage) ouvrent le suivi (`/admin/[fête]/editions/[id]`) ; sous les tuiles, « Qui veut quoi ? » (ticket 217, carrousel) : « Ma liste » en premier ouvre `/listes/[id]` (publiée ou brouillon) ; « Ma liste · À écrire » ouvre le panneau « Quelle liste de cadeaux ? » par-dessus l'accueil (l'adresse ne change pas) ou crée la liste (`/listes/[id]?visite=creer`), et « Reprendre ma liste de cadeaux de l'an dernier » ouvre `/listes/nouvelle?pour=[événement]&reprendre=[liste]` ; la tuile « Personne ne voit ta liste · Publier ma liste de cadeaux » (brouillon avec au moins un cadeau) ouvre `/listes/[id]?publier=1`. Sans Secret Santa, le carrousel est en haut de la section, sur le fond, ma liste en premier ; une occasion où il n'y a que ma liste garde sa boîte violette (`/listes/[id]`). Une tête du carrousel et la carte d'une liste seule ouvrent la liste de l'autre (`/l/[jeton]?depuis=[fête]`). « Préparer Noël 2027 » (boîte jaune, organisateur) ouvre l'étape 1 préremplie (`/secret-santa/nouveau?evenement=[fête]`). Après la date (Q-009) : les palmarès en tuiles dorées (`/p/[jeton]/devine/palmares`) et « Revoir Noël 2026 » (`/evenements-passes`). « Préparer », dans « Bientôt », ouvre `/e/nouvelle?categorie=birthday&proche=[id]`. En bas, « Les événements passés », montrée dès qu'il y en a un, ouvre `/evenements-passes`, et « Ce que j'offre ailleurs », montrée seulement quand j'offre quelque chose sur une liste publique (même sans aucun événement), ouvre `/offert-ailleurs`. Sans aucune fête, les deux cartes ouvrent « Pour quelle occasion ? ».
| Quoi de neuf | `/quoi-de-neuf` | — (barre du bas) | |

« Quoi de neuf » (ticket 120) : chaque ligne ouvre la chose qu'elle signale : ma page d'un Secret Santa (`/p/[jeton]`), le palmarès (`/p/[jeton]/devine/palmares`), le suivi de l'organisateur (`/admin/[fête]/editions/[id]`), les membres d'un événement (`/e/[fête]/membres`), une liste (`/listes/[id]` si je la tiens ou si l'on m'invite à la tenir, sinon `/l/[jeton]`). En bas, « Choisir ce qui me prévient » ouvre `/compte/me-prevenir` (ticket 121). Depuis le ticket 178, une seule liste dans l'ordre d'arrivée, chaque ligne avec la tuile et le nom de son événement ; « Tout effacer » et une ligne glissée vers la gauche (ou son bouton « Effacer ») effacent, avec « Annuler » ; une chose supprimée laisse une seule ligne, sans flèche.
| La limite de Secret Santa | `/secret-santa/limite` | Accueil | |
| Les nouveaux Secret Santa en pause | `/secret-santa/pause` | Accueil | |
| Connexion | `/login` | La page de présentation (`/`), par la flèche en haut à gauche | Mêmes pages publiques en pied. Dans l'application installée (ticket 123), l'adresse mène à « Tape ton code » sur la même page, sans lien |
| Le lien de connexion | `/login/[jeton]` | — | |
| Comment tu t'appelles ? (ticket 180, `V3Prenom`) | `/prenom` (`?next=`) | — (ni retour, ni onglets) | Une adresse **sans compte** y arrive après son lien ou son code, avant toute autre page (un garde envoie ici toute session « adresse prouvée »), et y revient tant qu'elle n'a pas répondu ; le compte naît à « Continuer », avec son prénom, puis s'ouvre la page demandée au départ (`?next=`) ou l'accueil. « Créer un compte » donne son prénom avec l'adresse : le compte naît au lien, sans passer ici. Mêmes pages publiques en pied |
| Mon compte | `/compte` | Accueil | Prénom, nom, langue des emails, icône |
| Me prévenir (ticket 121) | `/compte/me-prevenir` | Mon compte | « Par email » : un résumé le matin, tout de suite, aucun ; aussi ouverte par le rond de réglages à côté du titre de « Quoi de neuf » (ticket 178). « Ce que je suis » (`#suivis`, ticket 122), où mènent les emails d'une liste suivie |
| Mes données (ticket 131) | `/compte/donnees` | Mon compte | Télécharger mes données (un fichier), les emails (→ Me prévenir), « Supprimer mon compte » ; « Ce que l'application sait de moi » et « Écris à Julien » seulement avec l'adresse de contact configurée |
| Mes IA (ticket 133) | `/compte/assistants` | Mon compte | Les IA branchées avec leurs permissions et « Débrancher », ce qu'elles ont fait depuis 30 jours, l'adresse `/mcp` à donner à son IA. Au super-admin seul, « Essayer avec une clé » |
| Brancher ton IA ? (ticket 133) | `/compte/assistants/autoriser?demande=` | Mes IA | Où l'IA envoie la personne (`/authorize`) : connexion comme d'habitude, ce que l'IA demande et où l'on revient, les quatre permissions (« Organiser » décochée au départ), ce qu'elle ne pourra jamais faire, « Autoriser » ou « Refuser » (la personne retourne dans son IA, sans rien copier) ; « Tes données, en clair » |
| Essayer avec une clé (ticket 133) | `/compte/assistants/brancher` | Mes IA | Super-admin seulement (les autres sont renvoyés à « Mes IA ») : les mêmes permissions, « Autoriser » montre la clé, une fois |
| Où une IA se branche (ticket 133) | `/.well-known/oauth-authorization-server`, `/.well-known/oauth-protected-resource`, `/register`, `/authorize`, `/token` | — | Pas des pages : la découverte, l'enregistrement (RFC 7591), l'autorisation par redirection avec PKCE et l'échange du code contre le jeton de l'IA |
| L'IA (ticket 133) | `/mcp` | — | Pas une page : le point d'entrée MCP, par un jeton `Bearer` (celui de l'autorisation, ou la clé du super-admin), jamais le cookie de session. Les outils de `docs/spec/v3/assistant.md`, aucun autre, dont les cinq d'« Organiser » (ticket 184) |
| Supprimer mon compte (ticket 131) | `/compte/donnees/supprimer` | Mes données | Ce qui est effacé, le mot à écrire ; après : la connexion |
| Qui a fait ça, et pourquoi ? (ticket 126) | `/a-propos` | Le menu de l'avatar ; publique | Sans compte. Chaque bloc dont l'adresse manque dans la configuration n'est pas montré : « Mon métier » (LinkedIn, GitHub), « Un café ? », « Écris-moi » |
| Les règles d'usage (ticket 132) | `/regles-d-usage` | Signaler ; la création de compte ; publique | **404 tant que l'adresse de contact n'est pas configurée** (`/.well-known/security.txt` aussi) |
| Brancher ton IA (tickets 183 et 188) | `/ia` | Le pied de la page de présentation (section IA) ; « Mes IA » ; publique | Deux versions d'une même page, en trois langues. Sans compte (celle que lisent les moteurs de recherche) : « Il te faut un compte », « Créer un compte » et « Se connecter » (qui reviennent sur `/ia` une fois connecté, `?next=/ia`). Connecté : « IA branchées » avec leurs permissions et leur date, et « Gérer dans « Mes IA » » ; le haut de page montre le compte. Dans les deux : l'adresse du serveur `/mcp` à copier, « Exemples de demandes », « Questions fréquentes », « Documentation technique » vers `/ia/outils`, le contact et le pied des pages publiques. |
| Le serveur MCP, documentation technique (tickets 183 et 188) | `/ia/outils` | `/ia` ; publique | Sans compte, en trois langues. Les 18 outils par permission (nom technique, ce qu'il fait, ce qu'il demande, un exemple), les limites, les refus. Même liste que celle du serveur (`TOOL_DOC`) |
| `robots.txt`, `sitemap.xml` (ticket 187) | `/robots.txt`, `/sitemap.xml` | Aucun lien : lus par les moteurs de recherche | Publics, en texte brut. `robots.txt` ouvre `/`, `/ia` et `/ia/outils` et ferme le reste ; le sitemap n'a que ces trois pages, jamais une adresse à jeton. Seules ces trois pages sont indexables (`index, follow`) ; toutes les autres gardent `noindex`. |
| `llms.txt` (ticket 183) | `/llms.txt` | Les IA qui lisent le web | Texte brut en anglais, gardé une heure : le serveur MCP, les pages publiques, le contact (avec l'adresse configurée) |
| Tes données, en clair (ticket 131) | `/confidentialite` | Mes données ; publique | **404 tant que l'adresse de contact n'est pas configurée.** Ce que l'application sait et qui le voit ; mène à Mes données et à Mentions légales |
| Mentions légales (ticket 131) | `/mentions-legales` | Tes données, en clair ; publique | **404 tant que l'adresse de contact n'est pas configurée** |
| Les événements passés | `/evenements-passes` | Accueil | |
| (ancienne adresse) | `/tirages-passes` | mène aux Événements passés (`pastPathOf`) | |
| (ancienne adresse) | `/listes` | mène à l'accueil (`listsPathOf`, ticket 114) | |
| (ancienne adresse) | `/demande` (demander à organiser, V2) | mène à l'accueil (`gonePathOf`, ticket 113) | |
| S'inscrire à un Secret Santa (son lien d'invitation, ticket 116) | `/rejoindre/[code]` | — | |

## Administration (super-admin)

| Écran | Adresse | Parent par défaut | Panneaux |
|---|---|---|---|
| Administration (ticket 127) | `/admin` | Accueil | Les quatre interrupteurs d'urgence. Les tuiles : « comptes » mène à `/admin/comptes`, « événements » à `/admin/groupes`, « emails envoyés » descend aux plafonds, « listes » ne mène nulle part ; la période (7 jours, 30 jours, 12 mois) change la ligne sous les tuiles |
| Toutes les fêtes | `/admin/groupes` | Administration | |
| Nouveau groupe | `/admin/groupes/nouveau` | Tous les groupes (super-admin), sinon Accueil | |
| Envois signalés (ticket 130) | `/admin/envois-signales` | Administration | Par événement, avec « Couper ses emails » |
| Signalements (ticket 132) | `/admin/signalements` | Administration (la ligne « Signalements », avec son nombre) | Les signalements à traiter et traités |
| Un signalement (ticket 132) | `/admin/signalements/[id]` | Signalements | Aucun : ce qui est signalé, la page, la décision (classer, arrêter le lien public, couper les emails, suspendre le compte, et pour une liste de cadeaux « Supprimer la liste de cadeaux », ticket 202, `V3AdminSignalementSupprimer`), ou « Revenir sur la décision » (pas après une suppression) |
| Comptes | `/admin/comptes` | Administration ; les comptes désactivés : Comptes | |
| Un compte | `/admin/comptes/[id]` | Comptes | Limite de Secret Santa, désactivation ; ses « Listes de cadeaux » (ticket 202, `V3AdminCompteListes`) mènent à la page d'une liste |
| Une liste de cadeaux, pour l'administration (ticket 202, `V3AdminListe`) | `/admin/listes/[id]` | La fiche du compte qui la tient (le premier teneur), sinon Comptes | « Supprimer la liste de cadeaux » : la raison obligatoire, panneau du bas (`V3AdminListeSupprimer`) ; après la suppression, retour à l'écran d'avant la liste. « Voir la liste de cadeaux telle que ses membres la voient » ouvre `/l/[jeton]` |
| Guide de style | `/admin/guide-de-style` | Administration | |
| (ancienne adresse) | `/admin/demandes` et `/admin/demandes/[id]` (les demandes, retirées au ticket 105) | mènent à l'Administration (`gonePathOf`, ticket 113) | |

## Une occasion (« Organiser » pour son organisateur ; rien pour un membre)

Les anciennes adresses du groupe (`/admin/[groupe]`, `…/personnes`, `…/reglages`, `…/organisateurs`, `…/exclusions`, `…/journal`) mènent à celles de l’événement ; `…/invitation` mène à ses Membres, un événement n'ayant plus de lien d'invitation (ticket 116), comme `/e/[fête]/membres/nouvelle`, personne ne s'ajoutant plus à un événement lui-même (ticket 117), et `/f/…` (l’adresse d’avant le ticket 102) à `/e/…` (`partyPathOf`, `app/middleware/redirects.global.ts`). Chaque adresse de la V2 mène à une page, redirections enchaînées (`tests/routes.test.ts`, ticket 113). Les Secret Santa restent sous `/admin/[fête]/editions`.

| Écran | Adresse | Parent par défaut | Panneaux |
|---|---|---|---|
| Pour quelle occasion ? (« Continuer » crée l'événement, puis mène au Secret Santa ou à la liste ; plus d'étape « membres », ticket 117) | `/e/nouvelle` | Accueil | |
| Organiser (ticket 207, `V3Organiser`, `V3OrganiserSansSecret` ; **l'organisateur seul** : un membre retourne à l'accueil) | `/e/[fête]` | Accueil ; « Quoi de neuf » quand on en vient | Le Secret Santa de l'année (le suivi, Devine qui, ses réglages), les membres, Inviter quelqu'un, l'occasion (catégorie, « Pour », date, « Revient chaque année », les années passées), les organisateurs, Supprimer (super-admin) |
| Une année passée (lecture seule ; ses lignes ouvrent ma page du Secret Santa ou l'édition, le palmarès, les listes ; pour l'organisateur d'un événement archivé, « Organiser » ouvre `/e/[fête]`) | `/e/[fête]/annees/[année]` | D'où l'on vient : Les événements passés ou la fête ; sinon la fête si l'adresse le dit (`?depuis=evenement`, ses « Années passées »), sinon Les événements passés | |
| Membres (« Ajouter quelqu'un », tickets 117 et 158 : avec un seul endroit, il ouvre Choisir les participants du Secret Santa en préparation, ou Inviter quelqu'un de ma liste ; avec plusieurs, un panneau du bas demande où ; sans aucun, « Créer un Secret Santa » ouvre `/secret-santa/nouveau?evenement=[fête]` et « Créer une liste de cadeaux » `/listes/nouvelle?pour=[fête]` ; complet, l'état prend sa place) | `/e/[fête]/membres` | La fête | |
| Une personne | `/e/[fête]/membres/[id]` | Membres | Mon icône, exclusion |
| (ancienne adresse) | `/e/[fête]/membres/nouvelle` | mène à Membres (`invitationPathOf`, ticket 117) | |
| (ancienne adresse) | `/e/[fête]/invitation` et `/e/[fête]/invitation/mot` (le lien était à l'événement) | mènent à Membres (`invitationPathOf`, ticket 116) | |
| Exclusions | `/e/[fête]/exclusions` | Membres | Ajouter une exclusion |
| Journal | `/e/[fête]/journal` | Organiser | À quoi sert-il ?, une alerte |
| (ancienne adresse) | `/e/[fête]/reglages` | mène à Organiser (`gonePathOf`, ticket 207) : les réglages de l'événement y sont fondus | |
| Nouvel organisateur (le prénom et l'adresse, ticket 161 ; « Ajouter » ramène à Organiser, ou à Organisateurs quand l'événement a un Secret Santa) | `/e/[fête]/reglages/organisateur` | Organiser, ou Organisateurs | |
| La date de l'événement (un seul champ, ticket 160) | `/e/[fête]/reglages/date` | Organiser | |
| Organisateurs (ticket 243 : pour un événement qui a un Secret Santa, les réglages de l'événement y mènent ; « Ajouter » ramène ici) | `/e/[fête]/organisateurs` | Réglages du Secret Santa (bloc « L'événement ») | Nouvel organisateur |
| (ancienne adresse) | `/admin/[groupe]/reglages/mot`, puis `/e/[fête]/reglages/mot` | mène à Organiser (`gonePathOf`, tickets 113 et 207) | |

## Une édition (organisateur)

| Écran | Adresse | Parent par défaut | Panneaux |
|---|---|---|---|
| Nouveau Secret Santa, étape 1 « Créer » (ticket 243 ; sans `?evenement=`, « Continuer » crée l'événement avec le Secret Santa) | `/secret-santa/nouveau` (`?evenement=[fête]`) | Accueil, Créer, Organiser, Membres | |
| Une ligne du nouveau Secret Santa (gardée dans le formulaire, `useNewEditionDraft`) | `/secret-santa/nouveau/[date, budget, mot]` (le nom s'écrit sur sa ligne, ticket 162) | Le nouveau Secret Santa | |
| Inviter, étape 2 (le message à envoyer, Ajouter des participants, Reprendre ceux d'un autre événement ; « Continuer » mène au suivi ; « Retour » aussi, ticket 243) | `…/editions/[id]/inviter` | Le nouveau Secret Santa (« Continuer ») | Choisir les participants, Qui reprendre ?, Inviter par lien, Réglages du Secret Santa |
| L'édition (Préparer, Réponses, Tirage fait, Fêter, Clôturée) | `/admin/[groupe]/editions/[id]` | Organiser ; l'accueil ou « Quoi de neuf » quand on en vient | Lancer le tirage, Le tirage a déjà été fait ?, Valider le tirage, Un souci ?, Envoi à une personne, Dévoiler, Date de la fête, Devine qui |
| Choisir les participants | `…/editions/[id]/ajouter` | L'édition | |
| Nouvelle personne (elle rejoint l'événement et ce Secret Santa, ticket 117) | `…/editions/[id]/nouvelle-personne` | Choisir les participants | |
| Qui reprendre ? (ceux d'un autre événement que j'organise, ticket 117) | `…/editions/[id]/reprendre` | Choisir les participants | |
| Inviter par lien (le lien de ce Secret Santa, ticket 116 ; ouvert depuis « Préparer » sans participant et depuis « Choisir les participants ») | `…/editions/[id]/invitation` | L'édition | Places restantes, date limite |
| Ton mot sur la page | `…/editions/[id]/invitation/mot` | Inviter par lien | |
| Date limite du lien (un seul champ, ticket 160 ; « Pas de date limite ») | `…/editions/[id]/invitation/date` | Inviter par lien | |
| Envoyer par email | `…/editions/[id]/emails` | L'édition | |
| Rappeler le jeu (À chacun, par email ; Au groupe) | `…/editions/[id]/rappel` (`?vers=groupe`) | L'édition | |
| Personnaliser le message | `…/editions/[id]/message?pour=` | L'édition, panneau d'envoi rouvert (`?envoyer=`) pour une personne ; Envoyer par email pour plusieurs ; Rappeler le jeu pour `rappel` et `groupe` | Langue du message |
| Réglages du Secret Santa (ouverts depuis son suivi seulement, ticket 159) | `…/editions/[id]/reglages` | L'édition | Éviter la même personne, Devine qui, date, budget, Supprimer ce Secret Santa (pas encore tiré ; ensuite : la fête) |
| Budget (la page de propositions, la même qu'à la création, ticket 164) | `…/editions/[id]/budget` | Réglages du Secret Santa | |
| Date de la fête (un seul champ, ticket 160 ; ouverte depuis le suivi, ou depuis les réglages avec `?depuis=reglages`) | `…/editions/[id]/date` | Le suivi, ou ses réglages | |
| Petit mot | `…/editions/[id]/mot` | Réglages du Secret Santa | |
| Mot ajouté aux messages | `…/editions/[id]/mot-messages` | Réglages du Secret Santa | |
| Exclusions de l'édition | `…/editions/[id]/exclusions` | L'édition | |
| Annuler le tirage | `…/editions/[id]/annuler` | L'édition | |
| Voir un seul résultat | `…/editions/[id]/voir-le-tirage` | L'édition | Le résultat de qui ? |
| Le palmarès de Devine qui (images) | `…/editions/[id]/palmares` | L'édition (la croix et « Voir tous les résultats ») | |
| (ancienne adresse) | `…/editions/[id]/participants/[pid]` | mène à l'édition, panneau d'envoi ouvert | |

## Un tirage (participant, par son lien personnel)

| Écran | Adresse | Parent par défaut | Panneaux |
|---|---|---|---|
| La page du tirage | `/p/[jeton]` | Connecté : d'où l'on vient (l'accueil, « Quoi de neuf », une année passée), sinon l'accueil ; sans session, pas de « Retour », « Se connecter » en haut à la place de l'icône du compte, la langue au pied de la page, ni « Qui m'offre ? », ni journal, ni « Quitter », et pas de barre du bas (tickets 212 et 215) | L'enveloppe (ticket 212 : on la touche, la carte en sort ; se referme en quittant la page), À qui offres-tu un cadeau ? (tirage fait ailleurs), « Ce qui lui ferait plaisir » (sa liste, `/l/[jeton]?anonyme=1&p=…`, ou un panneau sans liste), Quitter l'occasion (ticket 207, panneau) |
| Ma liste de cadeaux (connecté avec mon adresse : ouvre ma liste pour l'événement, `/listes/[id]`, celle que je tiens et où je figure, ou une nouvelle, un brouillon où je suis déjà, ticket 201 ; sans liste, quand je tiens ailleurs une liste publiée où je figure, la tuile de la page du tirage ouvre le panneau « Quelle liste de cadeaux ? » (ticket 204) : toucher une ligne la reprend (la liste est aussi dans l'événement, son état ne change pas, et elle s'ouvre), « Créer une nouvelle liste de cadeaux » en fait une neuve. Venu par l'adresse `/p/[jeton]/liste` avec une liste à reprendre, on revient sur la page du tirage (`?liste=choisir`), panneau ouvert ; sinon « Ton adresse email, pour écrire ta liste ») | `/p/[jeton]/liste` | La page du tirage | le panneau « Quelle liste de cadeaux ? » |
| Devine qui (pronostics, puis les réponses) | `/p/[jeton]/devine` | La page du tirage | Choisir un pronostic |
| Le palmarès de Devine qui (images) | `/p/[jeton]/devine/palmares` | Devine qui (la croix et « Voir tous les résultats ») | |
| Qui offre à qui (une fois le tirage dévoilé) | `/p/[jeton]/tirage` | La page du tirage | |
| Journal du groupe | `/p/[jeton]/journal` | La page du tirage | À quoi sert-il ?, une alerte |
| (anciennes adresses) | `/p/[jeton]/souhaits`, `/p/[jeton]/pistes` et ses pages | mènent à Ma liste de cadeaux (`hintsPathOf`) | |

## Listes de cadeaux (README 22.19)

L'onglet « Listes » a disparu de la barre du bas (ticket 103), sa page aussi (ticket 114) : `/listes` mène à l'accueil. Une liste s'ouvre depuis l'accueil, la page d'un événement, « Quoi de neuf », « Ce que j'offre ailleurs » ou une année passée.

| Écran | Adresse | Parent par défaut | Panneaux |
|---|---|---|---|
| Créer une liste de cadeaux (crée le brouillon, puis ouvre la liste sur sa visite, `?visite=creer`) ; depuis la page d'un événement, quand je tiens ailleurs une liste publiée que je peux y mettre (personne dessus qui ait déjà une liste de cet événement), « Créer une liste de cadeaux » ouvre d'abord le panneau « Quelle liste de cadeaux ? » (ticket 204) : toucher une ligne met la liste aussi dans cet événement (la page reste, sa ligne apparaît), « Créer une nouvelle liste de cadeaux » mène ici | `/listes/nouvelle` (`?pour=[événement]` : pour cet événement) | Accueil | |
| La liste (le document ; sa barre du haut dit qui la voit, ticket 201 : « Brouillon » et « Publier », ou « {occasion} la voit » et « Copier le lien », ou « Quiconque a le lien » ; « Publier », ou le texte de la barre une fois publiée, ouvre un panneau du bas, `UiChoiceSheet`, où toucher une ligne suffit, et la confirmation d'un resserrement est un second panneau ; la roue en face de l'icône mène aux réglages) | `/listes/[id]` (`?nouvelle=1` à sa création ; `?visite=` pour la visite d'une liste neuve) | D'où l'on vient (l'accueil, un de ses événements, « Quoi de neuf », « Ce que j'offre ailleurs », une année passée), sinon l'accueil | l'icône de la liste, la date, « Publier », « Qui voit la liste ? », la confirmation, le lien d'une idée, supprimer une idée cochée, « Qui l'offre ? » et son « Quelqu'un d'autre » (ticket 098) |
| Ce que j'offre ailleurs | `/offert-ailleurs` | Accueil | |
| Réglages de la liste (ticket 201, `V3ListeReglages` ; pour ceux qui gèrent la liste) | `/listes/[id]/reglages` | La liste | « Retirer » d'une occasion (confirmation), « Quitter … » (ticket 207, pour une occasion dont je suis membre sans l'organiser ; panneau), « Changer de lien » (confirmation) |
| Ceux qui tiennent la liste (cesser de la tenir : là où « Retour » menait depuis la liste) | `/listes/[id]/teneurs` | Les réglages de la liste (la roue), sinon la liste | |
| La date d'une liste (un seul champ, ticket 160 ; « Pas de date ») | `/listes/[id]/date` | La liste | |
| Supprimer la liste (supprimée : là où « Retour » menait depuis la liste) | `/listes/[id]/supprimer` | Les réglages de la liste | |
| (anciennes adresses) | `/listes/[id]/inviter` et ses pages, `/listes/[id]/message` | mènent à la liste (`gonePathOf`, ticket 139) | |
| L'invitation à tenir une liste | `/invitation/[jeton]` | Le lien de l'email | Sans session ; accepter connecte et ouvre la liste |
| Mes proches | `/famille` | La liste d'où l'on vient, sinon l'accueil | |
| Un de mes proches | `/famille/[id]` (`?liste=&place=` depuis une liste) | D'où l'on vient (la liste, ma page d'un Secret Santa, Mes proches) ; sinon la liste de l'adresse, sinon Mes proches | Son icône |
| Sa date de naissance, sa taille, sa ou ses pointures, son adresse email | `/famille/[id]/naissance`, `/taille`, `/pointure`, `/adresse` | Un de mes proches | |
| Supprimer de mes proches | `/famille/[id]/supprimer` (`?liste=` depuis une liste) | La liste, sinon sa fiche | |
| Un texte de ses goûts | `/famille/[id]/texte?texte=` | Une personne de ma famille | |
| Les questions de ses goûts | `/famille/[id]/question?n=` | Une personne de ma famille | |

### Une liste par son lien (lot 22), avec ou sans compte

| Écran | Adresse | Parent par défaut | Panneaux |
|---|---|---|---|
| La liste, par son lien | `/l/[jeton]` (`?cocher=` au retour du lien magique ; `?depuis=[événement]` depuis un événement, avec la pastille qui y ramène ; depuis la carte du résultat, `?anonyme=1&p=…&personne=[proche]`, la liste filtrée sur la personne tirée, et `&tout=1` pour « Toute la liste », ticket 136) | Connecté : comme la liste, d'où l'on vient, sinon l'accueil ; sans session, pas de « Retour » | Changer (seul, à plusieurs, au complet), Se joindre. Fermée : « Se connecter » (`/login?next=`) sans session, sinon « pas partagée avec toi ». **Le droit du tirage (ticket 215)** : celui qui a tiré une personne de la liste (par son compte, ou par `?p=` sans compte) l'ouvre filtrée sur elle seule, sans « Toute la liste de cadeaux » ni cloche, membre de l'occasion ou non ; sans compte, « Se connecter » en haut (retour : l'écran d'avant, sinon `/`), pas de barre du bas ; une fois son Secret Santa fini (Jour J + 14 jours), le même lien ouvre « Ce Secret Santa est fini » (`list-over`) avec « Se connecter » ; un brouillon reste fermé. Connecté, son lien fait entrer dans son événement quand elle est partagée avec tous ses membres (ticket 117) : la liste s'ouvre |
| Ton adresse, pour cocher | `/l/[jeton]/connexion?cocher=` (garde `anonyme` et `p` de la carte du tirage, et les rend au lien reçu : ticket 215) | La liste, par son lien | |
| Ne plus recevoir d'emails (ticket 130) | `/arreter/[jeton]` | — (le lien en bas d'un email, sans session) | La question, puis « C'est noté » et « Annuler » |
| Signaler cet envoi (ticket 130) | `/signaler/[jeton]` | — (le lien en bas d'un email d'organisateur) | |
| Signaler cette page (ticket 132) | `/signaler?via=[list\|invitation\|personal\|join]&token=` | La page d'où l'on vient (le « Signaler » en bas d'une liste par son lien, d'une page de participant, d'une invitation, de `/rejoindre/…`) ; sans compte | Aucun : une page, puis « Signalement reçu » |
| Ton adresse, pour suivre (ticket 122) | `/l/[jeton]/connexion?suivre=` | La liste, par son lien | Le lien reçu ramène à la liste, et le panneau « Me prévenir des nouvelles idées » s'ouvre (ou la liste est suivie, si elle n'a qu'une personne) |

Une liste d'une année passée (ticket 119), par son document comme par son lien, a un bandeau en haut : « Liste de Noël 2025 » · « Une année passée ». Son bouton « Noël 2026 », quand une liste de cette année en a été reprise et que j'ai le droit de l'ouvrir, mène à celle-ci : son document (`/listes/[id]`) si je la tiens, sinon son lien (`/l/[jeton]`).
