# Plan du site

Version du 24/11/2026. Le site s'appelle **Nitroz** (nitroz.fr). Il ne porte pas que sur le brevet. Un **parcours**, c'est un programme et une année : le premier est la **3ème, 2026-2027** (brevet 2027), pendant la saison pilote, gratuite. D'autres programmes suivront.

**La maquette d'abord.** Chaque page de ce plan existe dans [docs/02-maquettes/index.html](../02-maquettes/index.html), à l'adresse `index.html#/<chemin>` (par exemple `index.html#/aujourdhui`). Elle suit le design system « Passe de saison » ([ds.html](../02-maquettes/ds.html)), choisi par l'élève le 17/11. Le développement ne commence qu'une fois la maquette complète et validée.

## Vocabulaire

- **Matière** : maths, français, histoire…
- **Thème** : un regroupement du programme officiel (« Nombres et calculs », « Thème 1 : Dynamiques territoriales »). Il sert à organiser les listes de cadrage ; le site ne l'affiche pas pour l'instant.
- **Chapitre** : l'unité de travail, avec son code (M05) : un cours, deux feuilles d'exercices, un corrigé, trois étoiles à gagner.
- **Fiche** : un document d'un chapitre (fiche de cours, feuille d'exercices, corrigé), aussi disponible en PDF.
- **Séances du jour** : les deux séances que le site propose chaque jour de séance.
- **Palier** : trois séances terminées. Chaque palier a sa récompense. Les paliers se suivent sans fin : pas de saison, pas de date de fin. Dans le code, une séance terminée s'appelle un cran.
- **Barre de progression** : ce que l'élève voit de ses paliers : les séances faites dans le palier en cours, sur trois, et la récompense qui l'attend au bout.
- **Coffre** : un palier dont la récompense est une vraie récompense, choisie par un parent et cachée jusqu'à ce que l'élève l'atteigne.
- **Nitro** : ce qui sauve la série quand un jour de séance passe sans séance. Deux par semaine.
- **Collection** : ce que l'élève a gagné : une carte par chapitre commencé (bronze, argent, or selon ses étoiles), ses badges, ses cadres d'avatar, ses coffres ouverts.

## Principes de navigation

- **Élève : deux onglets seulement**, « Aujourd'hui » et « Ma collection ». Le reste s'ouvre depuis ces deux pages.
- **Montrer la prochaine marche, pas tout l'escalier.** L'élève voit la barre de son palier en cours, ses séances du jour, sa série. Il ne voit jamais le programme de l'année ni ce qui lui reste à faire : c'est décourageant. **La vue d'ensemble est pour les parents.**
- **Sobre.** Une barre de progression classique, pas de piste ni de cartes de jeu. Le jeu tient en peu de choses : les étoiles, la série, les paliers et les coffres.
- **Une seule action principale par écran** (le bouton violet), voir [ds.html](../02-maquettes/ds.html). L'or est réservé à ce qui est gagné : étoiles, coffres.
- **La séance est un tunnel** : pas d'onglets pendant la séance, seulement les étapes et un bouton « Quitter, je reprendrai plus tard ».
- **Tout se fait à l'écran.** Les PDF restent téléchargeables et imprimables depuis la page d'un chapitre, mais le site ne s'en sert pas : pas de « fais corriger par tes parents », pas de « combien d'erreurs as-tu faites ? ».
- **L'application propose, l'élève peut choisir.** Elle propose les séances du jour, mais l'élève peut prendre une autre matière, puis un autre chapitre de cette matière.
- **Rien n'est verrouillé.** Les chapitres suivent un ordre conseillé, mais on peut ouvrir n'importe lequel, lire le cours et faire la feuille, pour ne pas bloquer un élève qui veut rattraper une matière.
- **On ne perd jamais rien.** Une feuille ratée fait quand même avancer la barre. Un palier atteint reste atteint, une récompense gagnée reste gagnée.
- **Le parent a son propre espace.** L'élève n'y a pas accès.
- Aucun chrono, aucun classement, pas de chat.
- **On tutoie.** Ce que l'élève touche parle avec sa voix, à la 1re personne (« Ma collection », « Lancer la séance », « Valider ma feuille »). Ce que le site lui dit est à la 2e personne (« Ta série », « Tes réglages »).
- **Le code devant le titre.** Partout où un chapitre est nommé, son code le précède, dans la couleur de la matière : « M05 · Calcul littéral ». On sait toujours où on en est.

## Arborescence

```
Public
├── /                         Présentation du site
├── /inscription              L'élève crée son compte : prénom, e-mail, parcours, e-mail d'un parent
├── /connexion                Tout le monde : e-mail, puis lien ou code reçu par e-mail
├── /connexion/lien/:jeton    Arrivée par le lien (valide, expiré ou déjà utilisé)
├── /invitation/:jeton        Un parent ou un proche accepte l'invitation d'un élève, ou invitation expirée
├── /mentions-legales
├── /confidentialite          Données collectées, données d'un mineur, suppression
└── *                         Page introuvable

Élève                         onglets : Aujourd'hui · Ma collection
├── /bienvenue                Première connexion : avatar, jours de séance
├── /aujourdhui               Barre de progression, séance du jour (1 sur 2, puis 2 sur 2), série et nitros, prochain coffre
├── /aujourdhui/matieres      Choisir une autre matière, puis un autre chapitre
├── /seance                   Séance en cours (tunnel), une seule à la fois
│   ├── cours                 Fiche de cours (nouveau chapitre)
│   ├── rappel                Encadrés « À retenir » (refaire, révision)
│   ├── feuille               Feuille à l'écran, saisie des réponses, « Valider ma feuille »
│   ├── resultat              Note en %, questions à revoir, nouvel essai (3 au plus)
│   ├── corrige               Corrigé complet, après réussite ou après le 3e essai
│   └── bilan                 La barre qui avance, le palier franchi et sa récompense, l'étoile
├── /collection               Cartes des chapitres commencés, badges, cadres, coffres ouverts
├── /chapitre/:code           Un chapitre : ses 3 étoiles, historique des essais, PDF
├── /chapitre/:code/cours     Relire la fiche de cours, hors séance, avec « Explique-moi comme si j'avais 5 ans »
├── /reglages                 Prénom, avatar et cadre, jours de séance, sons, animations réduites
└── /reglages/famille         Inviter un parent ou un proche, voir les invitations

Parent
├── /famille                  Tableau de bord : trajectoire, semaine, où ça bloque, « pas compris »
├── /famille/coffres          Poser les coffres sur les paliers à venir, marquer une récompense donnée
├── /famille/eleve/:id        Le programme complet par matière, chaque essai et ses réponses
└── /famille/invites          Inviter un proche en lecture seule

Invité (lecture seule)
└── /suivi/:eleve             Série, palier, étoiles et séances de la semaine, sans les réponses

Tous les comptes
└── /compte                   E-mail, déconnexion, suppression du compte
```

## Les pages

### Public

| Page | Ce qu'on y voit | Action principale |
|---|---|---|
| Présentation | Pour l'élève de 3ème : « Tout le programme de 3ème, une séance à la fois », deux séances par jour, une barre de progression qui avance d'une séance au chargement, le prochain coffre. Puis « Fait pour ceux qui n'aiment pas réviser », un chapitre et ses trois étoiles, les coffres des parents, toutes les matières, la saison pilote, une phrase pour les parents, quelques questions. Pas de durée promise, pas de papier, le brevet n'apparaît que comme un fait | Créer mon compte |
| Inscription | Prénom, e-mail, programme (3ème, 2026-2027), e-mail d'un parent (toujours demandé, pour le prévenir) | Recevoir mon lien |
| Connexion | E-mail. Après envoi : « regarde ta boîte mail », champ pour le code à 6 chiffres, renvoyer le lien | Recevoir mon lien, puis Me connecter |
| Arrivée par le lien | « C'est bon, tu es connecté », ou lien expiré, ou lien déjà utilisé (avec « Recevoir un nouveau lien ») | Continuer |
| Invitation | « Léo t'invite à suivre ses révisions », ce que le rôle permet de voir (parent ou proche) | Accepter l'invitation |

### Élève

| Page | Ce qu'on y voit | Action principale |
|---|---|---|
| Bienvenue | En deux étapes : l'avatar, les jours de séance | C'est parti |
| Aujourd'hui | La barre de progression (palier en cours, séances faites sur 3, récompense au bout), la séance du jour (« Séance 1 sur 2 aujourd'hui » : chapitre, ce qui est au programme, étoiles, étapes, durée « environ »), la série et les nitros, le prochain coffre. Après la 2e séance : « Tes deux séances sont faites », et la possibilité d'en faire une autre. Pas de planning, pas de prochains jours | Lancer la séance |
| Choisir une matière | Les matières. En choisir une : le site propose le prochain chapitre de cette matière ; les autres chapitres de la matière sont repliés sous « Un autre chapitre » | Lancer la séance |
| Séance, cours | La fiche de cours sur papier clair. Sur chaque encadré, un bouton « Explique-moi comme si j'avais 5 ans » : l'explication, écrite à l'avance dans la fiche, s'ouvre sous l'encadré (« Dit autrement », puis « Encore plus simple »), avec « J'ai compris » ou « Toujours pas compris », qui prévient le parent | J'ai lu, à la feuille |
| Séance, feuille | La feuille avec les champs de réponse, le compteur « 7 réponses sur 9 » | Valider ma feuille (actif quand tout est rempli) |
| Séance, résultat | La feuille avec « juste » ou « à revoir » sur chaque question et un indice, la note en %, la jauge avec le seuil de 80 %, l'essai en cours sur 3 | Reprendre les questions à revoir, ou Voir le corrigé |
| Séance, corrigé | Le corrigé complet de la feuille | Terminer la séance |
| Séance, bilan | La barre qui avance d'une séance. Si un palier est franchi, sa récompense ; si c'est un coffre, il s'ouvre et révèle la récompense. L'étoile qui s'allume (ou celle qui attend), la série | Voir ma deuxième séance, ou Retour à l'accueil |
| Ma collection | Une carte par chapitre commencé : bronze (1 étoile), argent (2), or (3), ou « en cours » ; les badges, cadres d'avatar et coffres ouverts. Rien sur les chapitres pas encore commencés | Toucher une carte |
| Chapitre | Les 3 étoiles et leurs dates, les essais, les PDF à imprimer | Travailler ce chapitre |
| Réglages | Prénom, avatar et cadre gagné, jours de séance, sons, animations réduites | Enregistrer |
| Ma famille | Les parents et proches invités, les invitations en attente | Inviter |

### Parent

| Page | Ce qu'on y voit | Action principale |
|---|---|---|
| Famille | La **trajectoire** : chapitres commencés depuis l'inscription, réel et cible jusqu'au brevet, et la projection au rythme actuel. La semaine (séances faites et prévues, série et nitros), le palier en cours et le prochain coffre, les chapitres où ça bloque (3 essais sans réussir), les points « pas compris » signalés, les dernières séances | Voir le détail |
| Coffres | La barre de progression de l'élève, les coffres posés (libellé, palier), ceux atteints et à donner | Poser un coffre, Marquer comme donnée |
| Élève | Le programme complet, matière par matière : chaque chapitre (pas commencé, en cours, 1 à 3 étoiles), chaque essai, les réponses données et la correction (règle ou IA) | aucune |
| Invités | Les proches invités, les invitations en attente | Inviter |

## Le parcours d'une séance

```
Aujourd'hui ── Lancer la séance          (séance du jour, autre matière ou chapitre choisi)
   │
   ├─ nouveau chapitre ─► cours ─┐
   ├─ refaire, révision ► rappel ┤
   └─ feuille 2 ──────────────┤
                              ▼
                           feuille ── Valider ma feuille
                              ▼
                           résultat
                    ≥ 80 % │      │ < 80 %
                           │      └─► reprendre les questions à revoir (essai 2, puis 3)
                           ▼             │ après le 3e essai
                         corrigé ◄───────┘
                           ▼
                         bilan ── la barre avance, palier et récompense éventuels,
                                  étoile allumée si ≥ 80 %, sinon le chapitre revient bientôt
```

- On peut quitter à tout moment : la séance reprend à la même étape. Une seule séance est en cours à la fois : en lancer une autre demande d'abandonner la première.
- Les réponses déjà justes sont gardées d'un essai à l'autre.
- Le corrigé n'est jamais montré avant la réussite ou la fin du 3e essai.

## Deux séances par jour

- **Chaque jour de séance, le site propose deux séances** d'environ 20 minutes : « Séance 1 sur 2 », puis « Séance 2 sur 2 ». C'est le rythme qu'il faut pour couvrir le programme. Après la deuxième, l'élève peut s'arrêter, ou en faire une autre.
- La deuxième séance se lance depuis le bilan de la première (« Voir ma deuxième séance ») ou depuis « Aujourd'hui ».
- Les deux séances portent sur des chapitres différents : ce qui est dû d'abord, sinon un nouveau chapitre.

## Les paliers et les récompenses

- **Chaque séance terminée** (jusqu'au bilan) **fait avancer la barre**, réussie ou non : c'est l'effort qui fait avancer. Les étoiles, elles, mesurent la maîtrise d'un chapitre.
- **Trois séances font un palier.** À deux séances par jour, l'élève franchit un palier tous les un ou deux jours.
- **Une barre de progression, rien de plus** : « Palier 5 : 2 séances sur 3 », et la récompense qui attend au bout. Les paliers ne s'arrêtent pas : pas de saison, pas de date de fin, pas de total.
- **Chaque palier a une récompense.**
  - **Un palier ordinaire** donne une récompense dans le site, à tour de rôle : un badge, un cadre d'avatar, une couleur pour son espace. Elle rejoint sa collection.
  - **Un coffre** porte une vraie récompense, choisie par un parent : un libellé libre (« choisir le film du soir », « 30 min d'écran en plus », « une sortie »). L'élève voit qu'un coffre l'attend à tel palier (« Prochain coffre : palier 6 »), sans savoir ce qu'il contient.
- **Le parent pose les coffres** sur les paliers à venir, au moins deux paliers devant le palier en cours. Il peut changer ou retirer un coffre tant qu'il n'est pas atteint. Sans coffre posé, tous les paliers sont ordinaires : le parent n'est jamais obligé d'en définir.
- **Quand l'élève atteint un coffre**, il s'ouvre au bilan et révèle la récompense. Le parent reçoit un e-mail (« Léo a ouvert un coffre : choisir le film du soir ») et la marque « donnée » dans son espace. L'élève retrouve ses coffres ouverts dans sa collection.

## La série et les nitros

- Un jour compte dans la série dès que **la première séance** est terminée (jusqu'au bilan), réussie ou non. La deuxième fait avancer la barre et la trajectoire, pas la série : on ne punit pas un jour à une seule séance.
- Seuls les **jours de séance** comptent. Un jour de repos ne casse rien. L'élève choisit ses jours à la bienvenue et peut les changer dans ses réglages.
- Un jour de séance manqué consomme un **nitro** automatiquement : « Pas de séance hier ? Un nitro t'a fait rattraper : ta série continue. » **2 nitros par semaine**, toujours : ce n'est pas réglable. Sans nitro, la série repart de zéro.
- Dans les textes du site, on écrit « des nitros ». « Nitroz » est le nom du site.
- L'élève voit sa série et ses nitros dans l'en-tête, sur « Aujourd'hui » et dans le bilan.

## La trajectoire, côté parent

- **Le graphe** va de l'inscription de l'élève au brevet. En abscisse, les semaines ; en ordonnée, les chapitres commencés (cours lu et feuille 1 faite).
- **La cible** répartit les chapitres du parcours sur les jours de séance qui restent jusqu'au brevet. Elle est recalculée quand l'élève change ses jours de séance.
- **Le réel** est le nombre de chapitres commencés à chaque date. **La projection** prolonge le rythme des quatre dernières semaines jusqu'au brevet.
- Le graphe dit les choses sans juger : « En avance de 3 chapitres », « 5 chapitres de retard sur la cible ».

## Comptes

- **C'est l'élève qui s'inscrit**, avec son adresse e-mail et **celle d'un parent**, toujours demandée (on ne demande pas l'âge). Le compte de l'élève s'ouvre tout de suite. Le parent reçoit un e-mail : il confirme son accord et peut suivre, ou demande la suppression du compte. L'élève n'est jamais bloqué en attendant. Avant 15 ans, la loi demande l'accord d'un parent : ce fonctionnement (accès immédiat, parent prévenu) est à faire valider juridiquement. L'élève peut ensuite inviter un autre parent ou un proche depuis ses réglages.
- **Personne n'a de mot de passe.** Sur `/connexion`, on donne son e-mail et on reçoit un lien de connexion (« lien magique »). Le lien ne sert qu'une fois et expire au bout de 15 minutes. Il ouvre une session longue sur l'appareil. Le mail contient aussi un **code à 6 chiffres**, pour le cas où le mail est lu sur le téléphone et la séance faite sur l'ordinateur.
- Pas de QR code : n'importe qui pourrait le scanner et entrer dans le compte de l'élève.
- Un **parent** invité voit tout le suivi (trajectoire, séances, réponses, corrections) et pose les coffres. Il peut suivre plusieurs élèves (chacun l'a invité).
- Un **proche** (grand-parent, tuteur), invité par l'élève ou par un parent, ne voit que `/suivi`.

## Correspondance avec le code

Le projet suit le squelette igo `fullstack` à la racine du dépôt ([api/](../../api/), [front/](../../front/)) : une API JSON sous `/api`, une SPA React. Un domaine métier = un dossier `features/<domaine>/` des deux côtés.

| Domaine | Pages | API |
|---|---|---|
| `comptes` | inscription, connexion, invitation, bienvenue, réglages, compte | `POST /api/inscriptions`, `POST /api/session/lien` (envoyer un lien), `POST /api/session` (jeton ou code), `DELETE /api/session`, `GET /api/moi`, `POST /api/invitations` |
| `contenus` | cours, chapitre | `GET /api/parcours/:id/matieres`, `GET /api/chapitres/:code` |
| `seances` | aujourd'hui, choisir une matière, séance | `GET /api/aujourdhui`, `POST /api/seances` (chapitre facultatif), `PATCH /api/seances/:id` |
| `essais` | feuille, résultat, corrigé | `POST /api/essais` (valider une feuille), `GET /api/essais/:id`, `GET /api/essais/:id/corrige` |
| `progression` | barre de progression, collection, chapitre, série | `GET /api/progression`, `GET /api/collection`, `GET /api/chapitres/:code/progression`, `GET /api/serie` |
| `famille` | espace parent, coffres, invité | `GET /api/famille`, `GET /api/eleves/:id/trajectoire`, `GET /api/eleves/:id/coffres`, `POST /api/eleves/:id/coffres`, `PATCH /api/coffres/:id`, `GET /api/eleves/:id/suivi` |

Les chemins seront traduits en anglais au début du développement, avec le reste du code (voir le [modèle de données](../03-specs/modele-de-donnees.md)).

Les fiches restent écrites en Markdown dans `chapitres/<parcours>/`. Il n'y a pas de contenu en base : le serveur lit les fiches à la demande et garde le résultat en cache. Les réponses attendues ne quittent jamais le serveur.

## À trancher avant de valider la maquette

- **Deux séances par jour ne suffisent pas encore cette année.** 136 chapitres à trois séances chacun font 408 séances. Entre fin novembre et le brevet (30 semaines), deux séances 5 jours par semaine en font environ 300 ; il en faudrait 7 jours sur 7. Dès la rentrée de septembre (42 semaines), 5 jours suffisent. Pour la saison pilote : une cible limitée aux chapitres ★★★, une cible qui ne compte que la 1re étoile, ou des séances le week-end.
- **La taille d'un palier** : à deux séances par jour, trois séances font une centaine de paliers dans l'année, donc une centaine de récompenses à prévoir. Faut-il passer à cinq séances par palier ?
- **Les récompenses du site** : quels badges, quels cadres, quelles couleurs, et combien il en faut avant de tourner en rond.
- **Règle des 3 étoiles** : la maquette reprend feuille 1 juste après le cours, feuille 2 à J+2, révision à J+7. Faut-il un retour à J+21 ?
- **Nombre d'exercices par feuille** : il varie aujourd'hui (feuille 1 : 3 ou 4, feuille 2 : 2 à 5). Faut-il le fixer ?

## Plus tard

- **Rythme réglé par le parent** (jours de séance, nombre de nitros) : retiré de la première version.
- **Contestations** : « Je ne suis pas d'accord » sur une correction, tranché par le parent. Retiré de la première version.
- **Badges « boss »** : un sujet type brevet en fin de matière.
- **Nitro boost** : une série qui remplit une jauge, et une séance qui compte double. Écarté pour l'instant : une mécanique de plus sur « Aujourd'hui ».
- **Squad et salle d'étude** : l'élève les a aimées, mais elles vont contre le principe « pas de social ». À rediscuter une fois le parcours de base en place.
- **Échauffement** (2 ou 3 questions faciles en début de séance) et **homophones express** : aimés, à placer dans la séance ou dans une page « Entraînement ».

## Écarté

- **Le ciel** (style Observatoire) : l'élève ne veut pas que tout tourne autour de l'astronomie, et la vue de toute l'année le décourage.
- **La piste de paliers** (une carte par palier, comme un passe de jeu) : remplacée le 24/11 par une barre de progression, plus sobre et plus classique.
- **Le défi du jour sur la page d'accueil** : mis de côté le 24/11.
- **Les saisons** : les paliers qui se suivent suffisent, et une date de fin ferait compte à rebours.
- **Niveau et XP** : une seule mesure, les séances terminées.
- **Défi flash** : rejeté (chrono).
- **Feuilles sur papier** corrigées par le parent ou auto-déclarées par l'élève : tout se fait à l'écran.
- **QR code de connexion** : trop facile à détourner.
- **Mots de passe** : lien magique pour tout le monde.
