# Plan du site

Version du 24/11/2026. Le site s'appelle **Nitroz** (nitroz.fr). Il ne porte pas que sur le brevet. Un **parcours**, c'est un programme et une année : le premier est la **3ème, 2026-2027** (brevet 2027). Le site est gratuit, sans date de fin annoncée (30/11/2026). D'autres programmes suivront.

**La maquette d'abord.** Chaque page de ce plan existe dans [docs/02-maquettes/index.html](../02-maquettes/index.html), à l'adresse `index.html#/<chemin>` (par exemple `index.html#/aujourdhui`). Elle suit le design system (la page `/ds` du front, en développement) : le style « Passe de saison » choisi par l'élève le 17/11, en version sobre depuis le 24/11. Le développement ne commence qu'une fois la maquette complète et validée. Depuis le 30/11/2026, la maquette sert à préparer les US : un écran nouveau ou modifié s'y dessine avant d'être développé. Une fois l'écran livré, c'est le site qui fait référence : la maquette n'est pas mise à jour après coup et peut en différer.

## Vocabulaire

- **Matière** : maths, français, histoire…
- **Thème** : un regroupement du programme officiel (« Nombres et calculs », « Thème 1 : Dynamiques territoriales »). Il sert à organiser les listes de cadrage ; le site ne l'affiche pas pour l'instant.
- **Chapitre** : l'unité de travail, avec son code (M05) : un cours, deux feuilles d'exercices, un corrigé, trois étoiles à gagner.
- **Fiche** : un document d'un chapitre (fiche de cours, feuille d'exercices, corrigé), aussi disponible en PDF.
- **Séances du jour** : les deux séances que le site propose chaque jour de révision.
- **Semaine** : les séances faites depuis lundi, sur les séances prévues (deux par jour de révision). C'est la seule barre de progression de l'élève.
- **Série** : les jours de révision d'affilée. Deux jours prévus manqués par semaine ne la cassent pas.
- **Récompense** : une vraie récompense prévue par un parent (« choisir le film du soir »), atteinte au bout d'un nombre de séances.

## Principes de navigation

- **Élève : deux onglets seulement**, « Aujourd'hui » et « Mes chapitres ». Le reste s'ouvre depuis ces deux pages.
- **Montrer la prochaine marche, pas tout l'escalier.** L'élève voit sa semaine, ses deux séances du jour, sa série. Il ne voit jamais le programme de l'année ni ce qui lui reste à faire : c'est décourageant. **La vue d'ensemble est pour les parents.**
- **Sobre, sans habillage de jeu.** On compte en séances et en étoiles, ce que tout le monde comprend. Pas de palier, de badge, de cadre, de coffre ni de niveau. Une barre classique pour la semaine, une série, et la récompense des parents s'il y en a une.
- **Une seule action principale par écran** (le bouton violet), voir le design system (`/ds`). L'or est réservé à ce qui est gagné : les étoiles, la récompense des parents quand elle est atteinte.
- **La séance est un tunnel** : pas d'onglets pendant la séance, seulement les étapes et un bouton « Quitter, je reprendrai plus tard ».
- **Sombre par défaut, clair au choix.** Une icône en haut à droite de l'en-tête bascule l'affichage, partout sauf dans la séance ; l'appareil s'en souvient (US-55).
- **Tout se fait à l'écran.** Les PDF restent téléchargeables et imprimables depuis la page d'un chapitre, mais le site ne s'en sert pas : pas de « fais corriger par tes parents », pas de « combien d'erreurs as-tu faites ? ».
- **L'application propose, l'élève peut choisir.** Elle propose les séances du jour, mais l'élève peut prendre une autre matière, puis un autre chapitre de cette matière.
- **Rien n'est verrouillé.** Les chapitres suivent un ordre conseillé, mais on peut ouvrir n'importe lequel, lire le cours et faire la feuille, pour ne pas bloquer un élève qui veut rattraper une matière.
- **On ne perd jamais rien.** Une feuille ratée compte quand même comme une séance de la semaine. Une étoile gagnée reste gagnée.
- **Le parent a son propre espace.** L'élève n'y a pas accès.
- Aucun chrono, aucun classement, pas de chat.
- **On tutoie.** Ce que l'élève touche parle avec sa voix, à la 1re personne (« Mes chapitres », « Lancer la séance », « Valider ma feuille »). Ce que le site lui dit est à la 2e personne (« Ta série », « Tes réglages »). Les adultes qui suivent un élève, eux, sont vouvoyés : espace famille, invitations, e-mails (27/11/2026).
- **Le code devant le titre.** Partout où un chapitre est nommé, son code le précède, dans la couleur de la matière : « M05 · Calcul littéral ». On sait toujours où on en est.

## Arborescence

```
Public                        connecté : /, /inscription, /connexion mènent à son espace ; ailleurs, « Mon espace » (US-50)
├── /                         Présentation du site
├── /inscription              « Je suis élève » ou « Je suis un parent », puis le formulaire choisi (US-58)
│   élève                    prénom, e-mail, parcours, e-mail d'un parent ; direct depuis un lien d'ami
│   parent                   prénom et e-mail, rien de plus — la classe appartient à l'enfant (US-58)
├── /connexion                Tout le monde : e-mail, puis lien ou code reçu par e-mail
├── /connexion/lien/:jeton    Arrivée par le lien (valide, expiré ou déjà utilisé)
├── /invitation/:jeton        Un adulte accepte l'invitation d'un élève (suivi complet ou encouragement), ou invitation expirée
├── /ami/:code                Le lien d'ami d'un élève : créer son compte, ou ajouter l'élève à ses amis (US-53)
├── /mentions-legales
├── /confidentialite          Données collectées, données d'un mineur, suppression
└── *                         Page introuvable

Élève                         onglets : Aujourd'hui · Mes chapitres · Ma team (US-54)
├── /bienvenue                Première connexion : avatar, jours de séance
├── /aujourdhui               La semaine, les deux séances du jour, la série, la récompense des parents
├── /le-point                 Le bilan d'entrée d'une matière : « Faisons le point », avant sa première séance (US-59)
├── /aujourdhui/matieres      Choisir une autre matière, puis un autre chapitre
├── /chapitres                Les chapitres en cours par prochaine séance, puis les terminés, repliés (US-43)
├── /chapitre/:code           Un chapitre : ses 3 étoiles, historique des essais, PDF
├── /chapitre/:code/cours     Relire la fiche de cours, hors séance, avec « Explique-moi comme si j'avais 5 ans »
├── /chapitre/:code/seance    Séance en cours sur ce chapitre (tunnel), une seule à la fois ; une URL par étape (US-39)
│   ├── /cours                Fiche de cours (nouveau chapitre)
│   ├── /rappel               Encadrés « À retenir » (refaire, révision)
│   ├── /feuille-1, /feuille-2  Feuille à l'écran, saisie des réponses, « Valider ma feuille »
│   ├── /resultat-1, /resultat-2  Note en %, questions à revoir corrigées sur place (3 essais au plus, US-41)
│   ├── /corrige-1, /corrige-2  La feuille corrigée, après réussite ou après le 3e essai (US-48)
│   └── /bilan                L'étoile, la semaine, la récompense des parents si elle est atteinte
├── /badges                   Mes badges : une carte par famille et sa marche suivante, les badges cachés gagnés (US-56, à faire)
├── /team                     Ma semaine et celle de mes amis : séances faites, jours remplis, série (US-54)
├── /team/amis                Mon lien d'ami à partager, ajouter un ami par son code, mes amis (US-53 ; `/reglages/amis` y mène)
├── /reglages                 Prénom, avatar, jours de séance
└── /reglages/famille         Inviter un adulte et choisir son niveau d'accès, voir les invitations

Adulte qui suit un élève      un seul espace famille ; il montre, pour chaque élève, ce que le niveau d'accès permet
├── /famille                  Les deux niveaux : semaine, série, séances de la semaine, chapitres commencés et leurs étoiles
│                             Suivi complet en plus : trajectoire, où ça bloque, « pas compris », récompense, dernières séances, ses amis (US-53)
├── /famille/enfant/nouveau   Ajouter un enfant : son prénom, sa classe, son avatar — sans adresse ni mot de passe (US-58)
├── /famille/eleve/:id/chapitre/:code   Les deux niveaux : cours, feuilles et corrigés d'un chapitre commencé
├── /famille/eleve/:id        Suivi complet : le programme complet par matière, chaque essai et ses réponses
├── /famille/recompenses      Suivi complet : prévoir une récompense, marquer une récompense donnée
└── /famille/invites          Suivi complet : inviter un adulte, changer un niveau d'accès

Tous les comptes
└── /compte                   E-mail, déconnexion, suppression du compte

Administration                réservée aux adresses de ADMIN_EMAILS ; « Page introuvable » pour tout autre visiteur
├── /admin                    Tableau de bord : inscriptions, activité, réussite, contenu à vérifier (US-45)
├── /admin/signalements      Les erreurs signalées dans les fiches, à traiter ou traitées (US-38, US-45)
├── /admin/comptes            Retrouver un compte par adresse ou prénom (US-46)
└── /admin/comptes/:id        La fiche d'un compte et le dépannage : adresse, lien de connexion, parent, classe, suppression
```

## Les pages

### Public

| Page | Ce qu'on y voit | Action principale |
|---|---|---|
| Présentation | Pour l'élève, du primaire au collège : « Ton programme, une petite séance à la fois », qui ne nomme aucune classe, puis la ligne des classes ouvertes de la plus jeune à la plus âgée (« Du CM1 à la 3ème », US-66), puis « deux courtes séances par jour de révision », sans nombre de chapitres. Pas de barre ni de séance : le visiteur n'a encore rien commencé. Puis « Fait pour ceux qui n'aiment pas réviser », un chapitre et ses trois étoiles (à réussir, avec « ta séance compte quand même »), une récompense des parents, toutes les matières (qui arrivent au fil de l'année, en commençant par les maths), ce que le parent voit, quelques questions, construites à partir des classes ouvertes : le brevet n'est nommé qu'aux classes de collège qui y mènent, et une classe de primaire ouverte ajoute la sienne (US-66). Le site est gratuit, sans date de fin annoncée : ni ligne sous le bouton, ni « saison pilote » dans les questions (« C'est gratuit ? » : « Oui. »). Pas de durée promise, pas de papier, pas de fonction promise avant d'exister, le brevet n'apparaît que comme un fait | Créer mon compte |
| Inscription | Prénom, e-mail, classe (les parcours ouverts, de la plus jeune à la plus âgée — « CM1 », « 4ème », « 3ème » — US-42 et US-66 ; une seule classe ouverte, pas de choix), e-mail d'un parent (toujours demandé, pour le prévenir) | Recevoir mon lien |
| Connexion | E-mail. Après envoi : « regarde ta boîte mail », champ pour le code à 6 chiffres, renvoyer le lien | Recevoir mon lien, puis Me connecter |
| Arrivée par le lien | « C'est bon, tu es connecté », ou lien expiré, ou lien déjà utilisé (avec « Recevoir un nouveau lien ») | Continuer |
| Invitation | « Léo t'invite à suivre ses révisions », le niveau d'accès et ce qu'il permet de voir | Accepter l'invitation |
| Lien d'ami | « Léo t'invite à réviser sur Nitroz », son avatar. Au visiteur, « Tu as déjà un compte ? » et le code à taper dans Mes amis (US-53) | Créer mon compte, ou Ajouter Léo à mes amis |

### Élève

| Page | Ce qu'on y voit | Action principale |
|---|---|---|
| Bienvenue | En deux étapes : l'avatar, les jours de séance | C'est parti |
| Aujourd'hui | « Cette semaine : 6 séances sur 10 » et sa barre, une case par séance. Les deux séances du jour l'une sous l'autre : celle à faire sur la carte blanche (chapitre, ce qui est au programme, étoiles, étapes, durée « environ »), l'autre « ensuite », ou « faite » avec ses étoiles et « Voir mon avancement », qui mène au chapitre. Sur grand écran, à droite : la série (« Tu peux encore manquer un jour cette semaine sans la casser »). La récompense des parents s'il y en a une (« Choisir le film du soir, dans 7 séances »). Après les deux séances : « Tu peux t'arrêter là », ou en faire une autre. Pas de planning, pas de prochains jours | Lancer la séance |
| Choisir une matière | Les matières. En choisir une : le site propose le prochain chapitre de cette matière ; les autres chapitres de la matière sont repliés sous « Un autre chapitre » | Lancer la séance |
| Séance, cours | La fiche de cours sur papier clair. Sur chaque encadré, un bouton « Explique-moi comme si j'avais 5 ans » : l'explication, écrite à l'avance dans la fiche, s'ouvre sous l'encadré (« Dit autrement », puis « Encore plus simple »), avec « J'ai compris » ou « Toujours pas compris », qui prévient le parent | J'ai lu, à la feuille |
| Séance, feuille | La feuille avec les champs de réponse, le compteur « 7 réponses sur 9 ». En maths, les champs qui attendent une expression s'ouvrent avec un clavier de maths à l'écran (x², √, fractions), et une zone de calcul a une ligne par étape : essai sur M05 | Valider ma feuille (actif quand tout est rempli) |
| Séance, résultat | La feuille avec « juste » ou « à revoir » sur chaque question et un indice (et « Je pense que ma réponse est juste », qui signale la question), la note en %, la jauge avec le seuil de 80 %, l'essai en cours sur 3. Tant qu'il reste un essai, les questions à revoir se corrigent sur place (US-41) | Valider mes corrections, ou Voir le corrigé |
| Séance, corrigé | La feuille corrigée (US-48), avec la mise en page de la saisie. Chaque question montre la réponse de l'élève, juste ou à revoir, et, à revoir ou hors note, la réponse attendue (« Réponse : 8 », la bonne option marquée « bonne réponse ») ; le corrigé de chaque exercice suit l'exercice ; « Erreurs fréquentes à surveiller » en fin de feuille. La carte « Compare avec tes réponses » mène à chaque question à revoir | Terminer la séance |
| Séance, bilan | L'étoile qui s'allume (« Feuille réussie : 2e étoile ») ou celle qui attend (« Séance terminée »), la récompense des parents si cette séance l'atteint, la semaine, la série, la prochaine étape du chapitre. Après trois essais sans réussite : « Ce chapitre résiste », et le choix de le reprendre demain ou d'y revenir plus tard (US-62) | Voir ma deuxième séance, ou Retour à l'accueil |
| Mes chapitres | Les chapitres en cours, triés par prochaine séance : code, titre, étoiles, prochaine étape (« Feuille 2, dans 2 jours »). Dessous, « Terminés (N) », replié : les chapitres à 3 étoiles, par matière (US-43). Rien sur les chapitres pas encore commencés | Ouvrir un chapitre |
| Chapitre | Les 3 étoiles et leurs dates, les essais, les PDF à imprimer | Travailler ce chapitre ; avant la date de l'étape, Relire le cours |
| Réglages | Prénom, avatar, jours de séance. La classe s'affiche sans se changer (US-42). Pas de réglage des animations : seul celui de l'appareil les coupe | Enregistrer |
| Ma famille | Les adultes qui me suivent et leur niveau d'accès, les invitations en attente | Inviter, Changer le niveau |
| Ma team | « Cette semaine », ma carte (« Toi ») puis celle de chaque ami par ordre alphabétique : avatar, prénom, « 6 séances cette semaine », les 7 jours (rempli si au moins une séance), « Série : 12 jours » à partir de 2. Jamais « sur 10 », ni jour manqué, ni étoile, ni note (US-54) | Inviter un ami (sans ami) |
| Mes amis | Mon lien d'ami et son code, « Un ami t'a donné son code ? », mes amis (prénom, avatar), « Changer mon lien » (US-53) | Partager mon lien |

### Parent

| Page | Ce qu'on y voit | Action principale |
|---|---|---|
| Famille | La **trajectoire** : chapitres commencés depuis l'inscription, réel et cible jusqu'au brevet, et la projection au rythme actuel. La semaine (séances faites et prévues), les séances depuis l'inscription, les étoiles, la série, la récompense à venir ou à donner, les chapitres où ça bloque (3 essais sans réussir), les points « pas compris » signalés, les dernières séances, « Ses amis sur Nitroz » (prénoms, US-53) | Voir le détail |
| Récompenses | Les récompenses à venir (libellé, dans combien de séances) et celles atteintes, à donner | Prévoir une récompense, Marquer comme donnée |
| Élève | Le programme complet, matière par matière : chaque chapitre (pas commencé, en cours, 1 à 3 étoiles), chaque essai, les réponses données et la correction (règle ou IA) | aucune |
| Invités | Les adultes qui suivent l'élève et leur niveau, les invitations en attente (suivi complet seulement) | Inviter, Changer le niveau |
| Chapitre, côté adulte | Pour un chapitre commencé par l'élève : la fiche de cours à l'écran et en PDF, les feuilles vierges en PDF, le corrigé des feuilles qu'il a faites (« s'affichera quand Léo l'aura faite » sinon) : la feuille corrigée (US-48), les réponses attendues dans les champs, sans celles de l'élève, et « Pour le parent » en fin de feuille ; son PDF imprime la même (US-49). Pour les deux niveaux | Imprimer |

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
                           │      └─► corriger sur place les questions à revoir (essai 2, puis 3)
                           ▼             │ après le 3e essai
                         corrigé ◄───────┘
                           ▼
                         bilan ── une séance de plus dans la semaine, récompense éventuelle,
                                  étoile allumée si ≥ 80 %, sinon le chapitre revient bientôt
```

- On peut quitter à tout moment : la séance reprend à la même étape. Une seule séance est en cours à la fois : en lancer une autre demande d'abandonner la première.
- Les réponses déjà justes sont gardées d'un essai à l'autre.
- Le corrigé n'est jamais montré avant la réussite ou la fin du 3e essai.

## Deux séances par jour

- **Chaque jour de révision, le site propose deux séances** d'environ 20 minutes, affichées l'une sous l'autre : « Séance 1 », « Séance 2 · ensuite ». C'est le rythme qu'il faut pour couvrir le programme. Après la deuxième, l'élève peut s'arrêter, ou en faire une autre.
- La deuxième séance se lance depuis le bilan de la première (« Voir ma deuxième séance ») ou depuis « Aujourd'hui ».
- Les deux séances portent sur des chapitres différents : ce qui est dû d'abord, sinon un nouveau chapitre.

## La semaine

- **« Cette semaine : 6 séances sur 10 »**, et une barre avec une case par séance prévue : deux par jour de révision. Elle repart de zéro le lundi.
- **Chaque séance terminée** (jusqu'au bilan) compte, réussie ou non : c'est l'effort qui compte. Les étoiles, elles, mesurent la maîtrise d'un chapitre.
- Une séance de plus que prévu remplit la barre et le compte le dit (« 11 séances sur 10 »), sans autre récompense.

## La récompense des parents

- **Un parent peut prévoir une vraie récompense** : un libellé libre (« choisir le film du soir », « 30 min d'écran en plus », « une sortie ») et dans combien de séances elle arrive (5, 10, 15, 20, 30 ou 40).
- **L'élève la voit** sur « Aujourd'hui » : « Choisir le film du soir. Une récompense de tes parents, dans 7 séances. » Pas de surprise cachée, pas de coffre : elle dit ce qu'elle est.
- **Quand la séance qui l'atteint se termine**, le bilan l'annonce en or : « Récompense de tes parents : choisir le film du soir. Ils sont prévenus. » Le parent reçoit un e-mail et la marque « donnée » dans son espace.
- Le parent peut retirer une récompense pas encore atteinte. Il n'est jamais obligé d'en prévoir : sans récompense, la carte n'apparaît pas.

## La série

- Un jour compte dans la série dès que **la première séance** est terminée (jusqu'au bilan), réussie ou non. La deuxième compte dans la semaine et la trajectoire, pas dans la série : on ne punit pas un jour à une seule séance.
- Seuls les **jours de révision** peuvent être manqués : un jour de repos ne casse rien, et un jour de repos où l'élève fait quand même une séance compte dans la série (précisé le 30/11/2026, comme le font la maquette et le code). L'élève choisit ses jours à la bienvenue et peut les changer dans ses réglages.
- **Deux jours prévus manqués par semaine ne cassent pas la série**, toujours : ce n'est pas réglable. Au troisième, elle repart de zéro. La phrase le dit, sans nom ni icône : « Tu peux encore manquer un jour cette semaine sans la casser. » Le lendemain d'un jour manqué : « Pas de séance hier : ta série continue. »
- L'élève voit sa série dans l'en-tête (une coche et un nombre), sur « Aujourd'hui » et dans le bilan.

## La trajectoire, côté parent

- **Le graphe** va de l'inscription de l'élève au brevet, ou à la fin de l'année scolaire pour une classe sans examen (4ème, US-42 ; CM1, US-57). En abscisse, les semaines ; en ordonnée, les chapitres commencés : une séance lancée, même abandonnée (décision du 03/12/2026).
- **La cible** répartit les chapitres du parcours en ligne droite sur le calendrier, de l'inscription au brevet.
- **Le réel** est le nombre de chapitres commencés à chaque date. **La projection** prolonge le rythme des quatre dernières semaines jusqu'au brevet.
- Le graphe dit les choses sans juger : « En avance de 3 chapitres », « 5 chapitres de retard sur la cible ».

## La mascotte

C'est un renard violet en sweat gris marqué d'un éclair, la queue en flamme, validé par l'élève le 30/11/2026. Où elle apparaît, avec quelle pose, à quelle taille et avec quelle bulle : [US-44](../03-specs/us/US-44.md).

- **Aux moments clés seulement** : la présentation, la bienvenue, « Aujourd'hui », les explications du cours, le résultat, le bilan, Mes chapitres vide, la page introuvable. Une seule par écran.
- **Jamais pendant qu'on lit ou qu'on répond**, ni dans l'espace famille, les e-mails ou les PDF : elle parle à l'élève.
- **Elle encourage toujours** : aucune pose triste. Une feuille à revoir, c'est le poing levé.
- **Elle n'ajoute rien à lire** : sa bulle reprend une phrase du site. Elle est décorative pour les lecteurs d'écran, et immobile si l'appareil demande moins d'animations.

## Comptes

- **C'est l'élève qui s'inscrit**, avec son adresse e-mail et **celle d'un parent**, toujours demandée (on ne demande pas l'âge). Le compte de l'élève s'ouvre tout de suite. Le parent reçoit un e-mail : il confirme son accord et peut suivre, ou demande la suppression du compte. L'élève n'est jamais bloqué en attendant. Avant 15 ans, la loi demande l'accord d'un parent : ce fonctionnement (accès immédiat, parent prévenu) est à faire valider juridiquement. L'élève peut ensuite inviter d'autres adultes depuis ses réglages.
- **Personne n'a de mot de passe.** Sur `/connexion`, on donne son e-mail et on reçoit un lien de connexion (« lien magique »). Le lien ne sert qu'une fois et expire au bout de 15 minutes. Il ouvre une session longue sur l'appareil. Le mail contient aussi un **code à 6 chiffres**, pour le cas où le mail est lu sur le téléphone et la séance faite sur l'ordinateur.
- **Un compte connecté ne revoit pas les pages du visiteur** (30/11/2026, US-50). L'accueil, `/connexion` et `/inscription` le mènent à son espace : `/aujourdhui` (ou `/bienvenue` tant qu'elle n'est pas faite) pour l'élève, `/famille` pour l'adulte. Sur les autres pages publiques (mentions légales, confidentialité, page introuvable, lien de connexion, invitation), l'en-tête remplace « Se connecter » et « Créer mon compte » par « Mon espace ».
- Pas de QR code : n'importe qui pourrait le scanner et entrer dans le compte de l'élève.
- **Un adulte qui suit un élève a un niveau d'accès**, choisi à l'invitation, et non un lien de parenté. Un élève peut en inviter autant qu'il veut.
  - **Suivi complet** : tout, comme un parent : réponses, notes, « pas compris », trajectoire, récompenses. Il peut inviter d'autres adultes et changer leur niveau.
  - **Encouragement** : la semaine, la série, les séances de la semaine, les chapitres commencés et leurs étoiles.
  - **Les deux niveaux** lisent les cours, impriment les feuilles et voient le corrigé d'une feuille une fois que l'élève l'a faite. Une grand-mère impliquée peut aussi recevoir le suivi complet.
- **Le parent donné à l'inscription** est le seul à donner l'accord légal. Il est toujours en suivi complet, et l'élève ne peut ni le retirer ni changer son niveau.
- **Qui invite** : l'élève, ou un adulte en suivi complet. Les mêmes peuvent changer un niveau.
- Un même adulte peut suivre plusieurs élèves, avec un niveau différent pour chacun.
- **Les amis** (03/12/2026, US-53) : un élève ajoute un autre élève par son lien d'ami ou son code, qu'il envoie lui-même ; Nitroz ne garde l'adresse d'aucun ami. Un ami voit le prénom, l'avatar et, dans « Ma team » (US-54), ce que l'élève a fait de sa semaine et sa série, sans attendre l'accord d'un parent (décision du 03/12/2026). Le parent en suivi complet voit la liste. 30 amis au plus.

## Correspondance avec le code

Le projet suit le squelette igo `fullstack` à la racine du dépôt ([api/](../../api/), [front/](../../front/)) : une API JSON sous `/api`, une SPA React. Un domaine métier = un dossier `features/<domaine>/` des deux côtés.

| Domaine | Pages | API |
|---|---|---|
| `comptes` | inscription, connexion, invitation, bienvenue, réglages, compte | `POST /api/inscriptions`, `POST /api/session/lien` (envoyer un lien), `POST /api/session` (jeton ou code), `DELETE /api/session`, `GET /api/moi`, `POST /api/invitations` |
| `contenus` | cours, chapitre | `GET /api/parcours/:id/matieres`, `GET /api/chapitres/:code` |
| `seances` | aujourd'hui, choisir une matière, séance | `GET /api/aujourdhui`, `POST /api/seances` (chapitre facultatif), `PATCH /api/seances/:id` |
| `essais` | feuille, résultat, corrigé | `POST /api/essais` (valider une feuille), `GET /api/essais/:id`, `GET /api/essais/:id/corrige` |
| `progression` | semaine, mes chapitres, chapitre, série | `GET /api/semaine`, `GET /api/chapitres`, `GET /api/chapitres/:code/progression`, `GET /api/serie` |
| `signalements` | lien « Signaler une erreur » au pied des fiches (US-38) | `POST /api/signalements` (chapitre, fiche, question facultative, message) : un e-mail à contact@nitroz.fr, gardé dans `error_reports` pour l'administration (30/11/2026) |
| `amis` | ma team, mes amis, lien d'ami (US-53, US-54) | `GET /api/team`, `GET /api/friends`, `POST /api/friends` (un code), `DELETE /api/friends/:id`, `POST /api/friends/code` (changer mon lien), `GET /api/friend-links/:code` (public) |
| `badges` | mes badges, badges du bilan (US-56, à faire) | `GET /api/badges` ; les badges gagnés par une séance arrivent avec son bilan |
| `placement` | le bilan d'entrée (US-59) | `GET /api/placement/current`, `PUT /api/placement/current/exercises/:number`, `POST /api/placement/current/finish` |
| `famille` | espace famille, récompenses, chapitres côté adulte | `GET /api/famille`, `GET /api/eleves/:id/trajectoire`, `GET /api/eleves/:id/recompenses`, `POST /api/eleves/:id/recompenses`, `PATCH /api/recompenses/:id`, `DELETE /api/recompenses/:id`, `GET /api/eleves/:id/chapitres/:code`, `PATCH /api/suivis/:id` (changer un niveau) |

Les chemins seront traduits en anglais au début du développement, avec le reste du code (voir le [glossaire](../03-specs/glossaire.md)).

Les fiches restent écrites en Markdown dans `chapitres/<parcours>/`. Il n'y a pas de contenu en base : le serveur lit les fiches à la demande et garde le résultat en cache. Les réponses attendues ne quittent jamais le serveur.

## À trancher avant de valider la maquette

- **Règle des 3 étoiles** : la maquette reprend feuille 1 juste après le cours, feuille 2 à J+2, révision à J+7. Pas de retour à J+21 pour l'instant (décision du 03/12/2026) : y revenir avec le sujet de fin de matière.
- **Nombre d'exercices par feuille** : il varie aujourd'hui (feuille 1 : 3 ou 4, feuille 2 : 2 à 5). Faut-il le fixer ?

## Plus tard

- **Rythme réglé par le parent** (jours de révision, jours qu'on peut manquer) : retiré de la première version.
- **Contestations** : « Je ne suis pas d'accord » sur une correction, tranché par le parent. Retiré de la première version.
- **Sujet de fin de matière** : un sujet type brevet quand une matière est maîtrisée.
- **Badges et succès, team** (d'abord appelée « squad ») : validés le 27/11 pour une prochaine version, décrits dans [Plus tard](../03-specs/plus-tard.md). Les badges deviennent US-56 le 04/12 : chacun nomme un fait réel, jamais une note. La team montre l'effort des amis sans notes, sans texte libre ni classement ; sa première marche, le lien entre amis, est US-53. La mascotte, validée le même jour, entre dans le site avec US-44 (voir « La mascotte » plus haut) ; ses accessoires et son nom restent pour plus tard.
- **Échauffement** (2 ou 3 questions faciles en début de séance) et **homophones express** : aimés, à placer dans la séance ou dans une page « Entraînement ».

## Écarté

- **Le ciel** (style Observatoire) : l'élève ne veut pas que tout tourne autour de l'astronomie, et la vue de toute l'année le décourage.
- **Les paliers, badges, cadres d'avatar, couleurs à gagner, médailles et la collection** : retirés le 24/11. Ces récompenses ne voulaient rien dire (« Prochaine récompense : Cadre flamme »). La seule barre est celle de la semaine, la seule récompense celle des parents.
- **Les coffres** (récompense cachée jusqu'au palier) et **les nitros** (le nom des jours qu'on peut manquer) : retirés le 24/11, avec la couche de jeu.
- **La piste de paliers** (une carte par palier, comme un passe de jeu) : remplacée le 24/11 par une barre, elle-même remplacée par la barre de la semaine.
- **Le défi du jour sur la page d'accueil** : mis de côté le 24/11.
- **Les saisons** : une date de fin ferait compte à rebours.
- **Niveau et XP** : une seule mesure, les séances terminées.
- **Défi flash** : rejeté (chrono).
- **Feuilles sur papier** corrigées par le parent ou auto-déclarées par l'élève : tout se fait à l'écran.
- **QR code de connexion** : trop facile à détourner.
- **Mots de passe** : lien magique pour tout le monde.
