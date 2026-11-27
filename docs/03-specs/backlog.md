# Backlog

Version du 24/11/2026, à relire. Il découle du [plan du site](../01-cadrage/plan-du-site.md), de la [maquette](../02-maquettes/index.html), du [modèle de données](modele-de-donnees.md) et des [consignes de rédaction](../../chapitres/README.md).

Le backlog suit l'histoire d'un élève. Il découvre Nitroz, s'inscrit, fait sa première séance et gagne sa première étoile : c'est le **scénario nominal** (US-01 à US-11), à livrer en premier, de bout en bout. Puis il revient, deux séances par jour, garde sa série, se fait aider (US-12 à US-24). Sa famille le suit, prévoit une récompense et voit sa trajectoire (US-25 à US-34). Enfin, ce qui inspire confiance avant l'ouverture (US-35).

Chaque user story a un descriptif, ses critères d'acceptation et ses références (la page de la maquette, les tables du modèle). Ce qui n'est pas une user story est en fin de document : les règles valables pour toutes les US, les tâches techniques et les chantiers de contenu.

**Avancement** : une US livrée porte ✅ dans son titre, avec sa date de livraison. Une US commencée dit ce qui reste.

## Le scénario nominal : la première séance

### US-01 · Découvrir le site ✅

Livrée le 24/11/2026.

**En tant qu'**élève de 3ème qui arrive sur le site, **je veux** comprendre en quelques secondes ce que c'est, **afin d'**avoir envie de m'inscrire.

- « Tout le programme de 3ème, par petites séances. », puis « Créer mon compte » et « J'ai déjà un compte ».
- « Chaque jour, deux courtes séances : le site te dit quoi réviser, et chaque chapitre se gagne en trois étoiles. » Pas de barre, pas de séance du jour : le visiteur n'a encore rien commencé.
- Ensuite : « Fait pour ceux qui n'aiment pas réviser », « Un chapitre, trois étoiles », « Une récompense de tes parents », « Toutes les matières » (un point par chapitre), la saison pilote, « Et tes parents ? », quelques questions, et « Ta première séance t'attend. ».
- Pas de durée promise, pas de papier, le brevet seulement comme un fait.

Critères :
- Une seule action principale, en violet : « Créer mon compte ».
- Pas de défilement horizontal, même avec une barre de défilement classique.
- Animations coupées si l'appareil le demande.

Références : `#/` ; `GET /api/tracks` (les matières et leurs chapitres, lus dans `chapitres/`).

### US-02 · Créer mon compte ✅

Livrée le 24/11/2026.

**En tant qu'**élève, **je veux** créer mon compte en quelques secondes et sans mot de passe, **afin de** commencer tout de suite.

- Prénom, e-mail, e-mail d'un parent (toujours demandé), case « J'ai lu ce qu'on fait de mes données ». Le programme est affiché : « 3ème, 2026-2027 ».
- « Ce qu'on fait de mes données » s'ouvre dans une fenêtre, sans quitter le formulaire.
- « Recevoir mon lien » envoie un lien de connexion à l'élève, et un e-mail au parent pour le prévenir (US-25). L'élève n'attend pas l'accord du parent.

Critères :
- Le bouton reste grisé tant qu'un champ manque.
- Ce qui est saisi est gardé quand on ouvre la fenêtre « Tes données ».
- Une adresse qui a déjà un compte d'un autre rôle est refusée, avec un message clair (une personne, un rôle).

Références : `#/inscription` ; `users`, `followers` (`consent`) ; `POST /api/accounts/signup`, mails `parent-notice` et `login-link`.

### US-03 · Me connecter avec le lien reçu ✅

Livrée le 24/11/2026.

**En tant qu'**élève qui vient de s'inscrire, **je veux** entrer sur le site en cliquant sur le lien reçu par e-mail, ou en tapant le code, **afin de** ne rien avoir à retenir.

- « Regarde ta boîte mail » : le lien est valable 15 minutes, une seule fois. Le mail contient aussi un code à 6 chiffres, pour le cas où il est lu sur un autre appareil.
- Le lien ou le code ouvre une session longue sur l'appareil : pas besoin de recommencer le lendemain.
- « Renvoyer le lien ».

Critères :
- Au bout de 5 codes faux, le lien ne marche plus.
- Le jeton et le code ne sont jamais stockés en clair.

Références : `#/inscription` (mail envoyé), `#/connexion/lien/:jeton` ; `login_links` ; `POST /api/accounts/login/token`, `POST /api/accounts/login/code`, `POST /api/accounts/login-links`, `GET /api/accounts/me`.

### US-04 · Personnaliser mon espace ✅

Livrée le 24/11/2026.

**En tant qu'**élève qui arrive pour la première fois, **je veux** choisir mon avatar et mes jours de séance, **afin de** me sentir chez moi et de réviser à mon rythme.

- Deux étapes : l'avatar, puis les jours de séance (« Les autres jours sont des jours de repos : ta série ne bouge pas. Tu peux manquer 2 jours prévus par semaine sans casser ta série. »).
- « C'est parti » mène à « Aujourd'hui ».

Références : `#/bienvenue` ; `users` (`avatar`, `onboarded_at`), `study_schedules` ; `POST /api/accounts/onboarding`.

### US-05 · Voir mes séances du jour ✅

Livrée le 24/11/2026. Les règles (séances proposées, semaine, série) reprennent celles de la maquette, dans `api/app/features/today/today.rules.ts`, en attendant la spec des règles métier.

**En tant qu'**élève, **je veux** trouver mes deux séances du jour prêtes, **afin de** savoir quoi faire sans avoir à chercher.

- **La semaine** en haut : « Cette semaine : 1 séance sur 10 », et une barre avec une case par séance prévue (deux par jour de révision).
- **Les deux séances**, côte à côte :
  - celle à faire maintenant sur la carte blanche, « Séance 1 » : la matière, le code et le titre du chapitre (« M01 · Calculs de base… »), le type (nouveau chapitre, feuille 2, révision…), le programme du cours (« Au programme : … »), les étoiles du chapitre (celle à gagner en pointillé), les étapes (lire la fiche, puis chaque exercice), la durée « environ » ;
  - l'autre, « Séance 2 · ensuite » : le chapitre, le type, la durée. Une fois faite, une séance montre « faite » et ses étoiles.
- Dessous : la série (US-13), et la récompense des parents s'il y en a une (US-29).
- Pour un élève qui débute : le premier chapitre de la matière la plus importante (maths ou français).
- Pas de planning, pas de prochains jours.

Critères :
- Une seule action principale, en violet : « Lancer la séance ».
- Les deux séances portent sur deux chapitres différents.

Références : `#/aujourdhui` ; règles métier (séances du jour, semaine) ; `GET /api/today`.

### US-06 · Lire la fiche de cours ✅

Livrée le 24/11/2026. Le rappel « À retenir » (avant de refaire une feuille ou de réviser) montre pour l'instant toute la fiche : le filtrage sur les encadrés `retenir` viendra avec US-15.

**En tant qu'**élève qui commence un chapitre, **je veux** lire la fiche de cours, **afin d'**avoir la notion en tête avant les exercices.

- La séance est un tunnel : les étapes en haut (Fiche de cours, Feuille, Résultat, Corrigé, Bilan) et « Quitter, je reprendrai plus tard ». Pas d'onglets.
- La fiche sur papier clair, avec ses encadrés en couleur.
- « J'ai lu, à la feuille ».

Références : `#/seance/cours` ; `study_sessions` (`step`, `lesson_read_at`) ; `POST /api/study-sessions`, `GET /api/study-sessions/current`, `POST /api/study-sessions/:id/lesson-read`.

### US-07 · Remplir ma feuille à l'écran ✅

Livrée le 24/11/2026. Les questions sont repérées par exercice et par rang du champ dans l'exercice (`M01-f1-ex2-c`), comme dans la maquette, en attendant la spec du format des réponses attendues. « Valider ma feuille » enregistre l'essai et passe au résultat ; la correction viendra avec US-08.

**En tant qu'**élève, **je veux** répondre aux exercices directement à l'écran, **afin de** ne pas avoir à imprimer ni à me corriger moi-même.

- La feuille est un formulaire : champ texte, zone de calcul, zone de rédaction, cases à cocher, cellules de tableau.
- Chaque exercice commence par sa consigne et un exemple résolu (sauf l'exercice ⭐).
- Un compteur « 7 réponses sur 9 ». « Valider ma feuille » reste grisé tant qu'une réponse obligatoire manque.
- Les réponses sont enregistrées au fil de la saisie.

Critères :
- La réponse attendue n'est jamais envoyée au navigateur.

Références : `#/seance/feuille` ; `attempts`, `answers` ; `PUT /api/study-sessions/:id/answers/:ref`, `POST /api/study-sessions/:id/submit`.

### US-08 · Savoir tout de suite ce qui est juste ✅

Livrée le 26/11/2026. Les réponses attendues s'écrivent dans la marque du champ (`[...=17]`, `☑`, voir les consignes de rédaction) ; seul M01 les a pour l'instant : une feuille sans réponses attendues n'est pas notée et renvoie au corrigé. Les zones de calcul et de rédaction sont hors note jusqu'à la correction par l'IA (US-22). Les indices sont génériques, par type de question.

**En tant qu'**élève, **je veux** voir ma feuille corrigée dès que je la valide, **afin de** savoir où j'en suis sans attendre personne.

- Chaque question est corrigée par une règle (nombre, mot, fraction, case) et marquée « juste » ou « à revoir », jamais avec la bonne réponse.
- Un indice sous chaque question à revoir, avec « Revoir le cours » qui déplie la fiche sans quitter la séance.
- La note en %, la jauge avec le seuil de 80 %.
- À 80 % ou plus : « La 1re étoile s'allume au bilan » et « Voir le corrigé ».

Critères :
- La note compte les réponses justes sur les réponses corrigées ; une case facultative laissée vide ne compte pas.
- Une réponse juste sous une autre forme acceptée par la règle compte juste.

Références : `#/seance/resultat` ; `attempts` (`score`, `passed`), `answers` (`correct`, `graded_by`).

### US-09 · Reprendre les questions à revoir ✅

Livrée le 26/11/2026.

**En tant qu'**élève qui n'a pas atteint 80 %, **je veux** refaire seulement les questions à revoir, **afin de** réussir sans tout recommencer.

- « Reprendre les N questions » : les réponses justes sont gardées et verrouillées, les autres sont vides et entourées.
- Trois essais au plus. Au 3e essai sans réussite : « Le corrigé va t'aider à comprendre. Le chapitre reviendra bientôt : l'étoile t'attend. »

Critères :
- Une réponse juste à l'essai 1 est recopiée telle quelle à l'essai 2 (`carried_over`).

Références : `#/seance/feuille` (essai 2 ou 3).

### US-10 · Lire le corrigé ✅

Livrée le 26/11/2026.

**En tant qu'**élève qui a réussi, ou qui a fait ses trois essais, **je veux** lire le corrigé, **afin de** comprendre les bonnes réponses.

- Le corrigé de la feuille, avec un rappel des questions à revoir et un lien pour revoir ma feuille corrigée.
- « Terminer la séance ».

Critères :
- Le corrigé n'est jamais envoyé avant la réussite ou la fin du 3e essai : demander l'URL avant l'heure renvoie une erreur 403.

Références : `#/seance/corrige` ; `GET /api/study-sessions/:id/answer-key` (403 avant l'heure).

### US-11 · Gagner ma première étoile ✅

Livrée le 26/11/2026. Une feuille non notée, faute de réponses attendues, compte comme réussie (décision du 26/11/2026). Faire une autre séance après les deux du jour viendra avec US-19 ; la récompense des parents atteinte au bilan, avec US-29.

**En tant qu'**élève qui termine sa séance, **je veux** voir ce qu'elle m'a rapporté, **afin de** sentir que l'effort compte.

- « Feuille réussie : 1re étoile » (l'étoile s'anime), ou « Séance terminée » et « l'étoile t'attend » quand la feuille n'est pas réussie.
- La semaine : « Cette semaine : 1 séance sur 10 ». La séance compte, réussie ou non.
- « Ta série : 1 jour de révision d'affilée. »
- La prochaine étape du chapitre : « Feuille 2, dans 2 jours. »
- Après la 1re séance du jour : « Voir ma deuxième séance ». Après la 2e : « Retour à l'accueil », « Tu peux t'arrêter là », et la possibilité d'en faire une autre.

Critères :
- Une séance terminée sans réussite compte quand même pour la semaine et pour la série.
- Les étoiles et la prochaine étape du chapitre suivent les règles métier.

Références : `#/seance/bilan` ; `study_sessions` (`finished_at`, `day`), `chapter_progress` ; `POST /api/study-sessions/:id/finish`, `GET /api/study-sessions/:id`.

## L'élève revient

### US-12 · Quitter et reprendre une séance ✅

Livrée le 27/11/2026. La confirmation s'affiche quand on lance une séance alors qu'une autre est en cours (ailleurs, ou depuis les écrans de US-17 et US-19) ; confirmer arrête l'autre (`abandoned_at`).

**En tant qu'**élève, **je veux** pouvoir m'arrêter au milieu d'une séance et la reprendre plus tard, **afin de** ne rien perdre.

- « Quitter, je reprendrai plus tard » ramène à « Aujourd'hui », qui propose « Reprendre la séance » à l'étape où j'étais, avec mes réponses.
- Une seule séance en cours : en lancer une autre demande de confirmer (« l'autre s'arrête : rien n'est perdu, le chapitre reviendra »).
- Une séance abandonnée ne compte pas dans la semaine.

Références : `study_sessions` (`step`, `abandoned_at`, `ongoing`) ; `POST /api/study-sessions` (`replace`).

### US-13 · Garder ma série ✅

Livrée le 27/11/2026. Les règles reprennent celles de la maquette (`api/app/features/today/today.rules.ts`, avec leurs exemples en tests) en attendant la spec des règles métier.

**En tant qu'**élève qui revient d'un jour à l'autre, **je veux** voir combien de jours j'ai enchaînés, sans tout perdre pour un jour sans, **afin de** garder le rythme sans pression.

- Un jour compte dès que la première séance du jour est terminée ; la deuxième compte dans la semaine, pas dans la série. Seuls les jours de révision comptent ; les jours de repos ne cassent rien.
- On peut manquer 2 jours prévus par semaine sans casser la série, toujours. Au troisième, elle repart de zéro.
- La phrase le dit, sans nom ni icône : « Tu peux encore manquer un jour cette semaine sans la casser. » Le lendemain d'un jour manqué : « Pas de séance hier : ta série continue. »
- Affichée dans l'en-tête (une coche et le nombre de jours), sur « Aujourd'hui » (le chiffre, la semaine jour par jour) et dans le bilan.

Critères :
- Les exemples chiffrés de la spec des règles métier passent tous.

Références : calculée depuis `study_sessions.day` et `study_schedules`.

### US-14 · Voir ma semaine ✅

Livrée le 27/11/2026.

**En tant qu'**élève, **je veux** voir combien de séances j'ai faites cette semaine, **afin de** savoir si je tiens le rythme, sans voir toute l'année.

- « Cette semaine : 6 séances sur 10 », et une barre avec une case par séance prévue : deux par jour de révision. Elle repart de zéro le lundi.
- Sur « Aujourd'hui » et dans le bilan.
- Une séance de plus que prévu remplit la barre et le compte le dit (« 11 séances sur 10 »).

Critères :
- Le nombre de séances prévues suit les jours de révision de la semaine en cours.
- Pas de palier, de badge ni de niveau : on compte en séances.

Références : `#/aujourdhui`, `#/seance/bilan` ; calculée depuis `study_sessions` et `study_schedules`.

### US-15 · Refaire une feuille, faire la feuille 2, réviser ✅

Livrée le 27/11/2026. Les règles reprennent celles de la maquette (`api/app/features/study-sessions/progress.rules.ts`, `api/app/features/today/today.rules.ts`), en attendant la spec des règles métier.

**En tant qu'**élève qui revient sur un chapitre, **je veux** que les séances du jour me proposent la bonne étape au bon moment, **afin de** retenir le chapitre jusqu'à l'examen.

- Feuille 1 non réussie : elle revient le lendemain, précédée de l'encadré « À retenir » (avec un lien pour déplier toute la fiche).
- Feuille 1 réussie : la feuille 2 revient deux jours plus tard, sans le cours (2e étoile).
- Feuille 2 réussie : une révision une semaine après, rappel puis feuille 1 (3e étoile, chapitre maîtrisé).
- Les séances du jour proposent d'abord ce qui est dû, deux chapitres différents, sinon un nouveau chapitre dans la matière la plus en retard.

Critères :
- Les exemples chiffrés de la spec des règles métier passent tous.

Références : `#/seance/rappel` ; `chapter_progress` (`next_kind`, `due_on`) ; `reminderHtml` dans `GET /api/study-sessions/current`.

### US-16 · Voir mes chapitres ✅

Livrée le 27/11/2026. « Commencer un autre chapitre » mène au choix de la matière, qui vient avec US-19.

**En tant qu'**élève, **je veux** retrouver les chapitres que j'ai commencés, **afin de** voir mes étoiles et ce qui revient bientôt, sans voir tout ce qui me reste.

- Les chapitres commencés : le code, le titre, les étoiles, la prochaine étape (« Feuille 2, dans 2 jours », « Maîtrisé »).
- « Commencer un autre chapitre » mène au choix de la matière.
- Rien sur les chapitres pas encore commencés.

Critères :
- Une liste vide invite aux séances du jour.

Références : `#/chapitres` ; `chapter_progress` ; `GET /api/chapters`.

### US-17 · Ouvrir un chapitre et le travailler quand je veux ✅

Livrée le 27/11/2026.

**En tant qu'**élève, **je veux** voir où j'en suis sur un chapitre et le lancer moi-même, **afin de** choisir ce que je travaille.

- Les 3 étoiles, avec pour chacune la feuille, la date et le score, et la prochaine étape.
- L'historique de mes essais.
- Les PDF à imprimer : fiche de cours et feuilles (pas le corrigé).
- « Travailler ce chapitre » lance la séance qui correspond à son étape. Un chapitre maîtrisé propose de relire le cours.

Références : `#/chapitre/:code` ; `study_sessions` (`origin = chosen`) ; `GET /api/chapters/:code`, `GET /api/tracks/:track/chapters/:code/pdf/:name`.

### US-18 · Relire un cours hors séance

En cours le 27/11/2026 : la fiche, « Travailler ce chapitre » et le PDF sont faits (`#/chapitre/:code/cours`). Restent les explications « 5 ans », avec US-20.

**En tant qu'**élève, **je veux** relire une fiche de cours quand je veux, **afin de** réviser sans lancer de séance.

- La fiche complète, avec les explications « 5 ans » (US-20), « Travailler ce chapitre » et le PDF de la fiche.

Références : `#/chapitre/:code/cours`.

### US-19 · Choisir une autre matière, ou un autre chapitre

**En tant qu'**élève qui se sent en retard dans une matière, **je veux** prendre une autre matière que celle proposée, **afin de** rattraper ce retard.

- « Plutôt une autre matière ? » sous la séance du jour.
- La liste des matières, avec le nombre de chapitres commencés et l'indication « proposée aujourd'hui ».
- En choisir une : le prochain chapitre de cette matière (ce qui est dû d'abord, sinon le suivant dans l'ordre), avec « Lancer la séance ».
- Les autres chapitres de la matière sont repliés sous « Un autre chapitre de… » : rien n'est verrouillé, mais la liste ne s'affiche que si on la demande.

Références : `#/aujourdhui/matieres` ; `study_sessions` (`origin = subject`).

### US-20 · Me faire réexpliquer un encadré

**En tant qu'**élève qui ne comprend pas un encadré du cours, **je veux** qu'on me le réexplique avec des mots simples, **afin de** débloquer la notion.

- Une icône en forme de bulle sur chaque encadré qui a une explication (pas sur « À retenir »).
- L'explication, écrite à l'avance dans la fiche, s'ouvre sous l'encadré : « Dit autrement », puis « Encore plus simple » s'il existe.
- « J'ai compris » la referme.

Critères :
- L'intitulé « Explique-moi comme si j'avais 5 ans » est lu par les lecteurs d'écran et affiché au survol.

Références : fiches de cours, `#/seance/cours`, `#/chapitre/:code/cours`.

### US-21 · Dire que je n'ai toujours pas compris

**En tant qu'**élève, **je veux** pouvoir dire qu'un point reste flou même après l'explication, **afin que** mon parent le reprenne avec moi.

- « Toujours pas compris » sous l'explication : « Noté : ton parent verra que ce point est à reprendre ensemble. »
- Le même encadré signalé deux fois avant que le parent l'ait vu : pas de doublon, la date est mise à jour.

Références : `confusions`.

### US-22 · Rédiger une réponse, corrigée par l'IA

**En tant qu'**élève, **je veux** que mes réponses rédigées soient corrigées aussi, **afin d'**avoir une note complète sans attendre un adulte.

- La réponse est corrigée à partir de la réponse modèle du corrigé et de ce qu'elle doit contenir. L'IA ne reçoit jamais le nom ni l'adresse de l'élève.
- « Juste » ou « à revoir », comme les autres questions. Ce qui manque est gardé pour le parent.
- Si l'IA ne répond pas, la feuille n'est pas bloquée : nouvelle tentative, puis message clair.

Références : `answers` (`graded_by = ai`, `ai_feedback`).

### US-23 · Me reconnecter ✅

Livrée le 24/11/2026.

**En tant qu'**élève (ou parent, ou proche) sur un nouvel appareil, **je veux** me reconnecter avec mon adresse e-mail, **afin de** retrouver mon espace.

- « Se connecter » depuis l'accueil : l'e-mail, puis le lien ou le code (comme US-03).
- Lien expiré ou déjà utilisé : une page l'explique et propose d'en recevoir un nouveau.
- J'arrive dans mon espace selon mon rôle : élève, famille ou suivi.
- Une page réservée ouverte sans être connecté mène à la connexion.

Critères :
- Une adresse inconnue reçoit la même réponse qu'une adresse connue : on ne révèle pas qui a un compte.

Références : `#/connexion`, `#/connexion/lien/:jeton` ; `POST /api/accounts/login-links`.

### US-24 · Mes réglages et mon compte

**En tant qu'**élève, **je veux** modifier mon prénom, mon avatar, mes jours de révision, les sons et les animations, **afin d'**adapter le site à moi.

- Réglages : prénom, avatar, jours de révision (pris en compte à partir du jour même), sons, animations réduites. « Enregistrer ».
- Compte (pour tous les rôles) : changer d'adresse (un lien de confirmation part vers la nouvelle), se déconnecter, supprimer son compte (avec confirmation, et ce qui sera effacé).

Critères :
- Supprimer un compte élève efface toutes ses données, récompenses comprises.
- Changer ses jours ne modifie pas la série passée.

Références : `#/reglages`, `#/compte` ; `users` (`avatar`), `study_schedules`.

## La famille suit

### US-25 · Être prévenu et donner mon accord

**En tant que** parent dont l'enfant vient de s'inscrire, **je veux** être prévenu et pouvoir donner mon accord, **afin de** savoir ce qu'il utilise.

- L'e-mail « Léo s'est inscrit pour réviser sa 3ème », et une page qui dit ce que je verrai et que je pourrai prévoir une récompense.
- « Je suis d'accord » enregistre l'accord, crée mon compte parent et me connecte.
- « Je ne suis pas d'accord : supprimer son compte », avec confirmation.
- Sans réponse : relances au bout de 3 et 10 jours. Le compte de l'élève reste ouvert.

Critères :
- Ce fonctionnement (accès immédiat, parent prévenu) est validé juridiquement avant l'ouverture.

Références : `#/invitation/accord` ; `users.parent_consent_at`, `followers.consent`.

### US-26 · Voir où en est mon enfant

**En tant que** parent, **je veux** voir d'un coup d'œil où en est mon enfant, **afin de** l'accompagner sans être sur son dos.

- Par élève suivi :
  - la semaine (« 6 séances sur 10 ») et sa barre, les séances depuis l'inscription, les étoiles, la série et les jours qu'il peut encore manquer, la semaine jour par jour ;
  - la récompense à venir et dans combien de séances, ou celles atteintes, à donner ;
  - « Où ça bloque » : les chapitres avec 3 essais sans réussite ;
  - « Pas compris » : les points signalés, avec le chapitre, l'encadré, la date et « Marquer comme vu » ;
  - les dernières séances.

Références : `#/famille` ; `confusions` (`seen_by_parent_at`), `rewards`.

### US-27 · Suivre la trajectoire jusqu'au brevet

**En tant que** parent, **je veux** voir si le rythme actuel suffit pour couvrir le programme d'ici le brevet, **afin d'**en parler à temps, sans le montrer à mon enfant.

- Un graphe, de l'inscription au brevet : les chapitres commencés (le réel), la cible et, au rythme des quatre dernières semaines, la projection jusqu'au brevet.
- Le titre le dit sans juger : « 6 chapitres de retard sur la cible » ou « En avance de 3 chapitres ».
- Au survol, la date et les valeurs du jour. Une vue en tableau, semaine par semaine.

Critères :
- La cible suit la règle retenue dans la spec des règles métier (voir « À trancher » du plan du site).
- Le graphe n'apparaît jamais dans l'espace de l'élève.
- Lisible sans les couleurs : chaque ligne a son étiquette et son trait (plein, pointillé, tirets).

Références : `#/famille` ; calculée depuis `study_sessions`, `study_schedules` et la date de l'examen du parcours.

### US-28 · Prévoir une récompense

**En tant que** parent, **je veux** prévoir une vraie récompense au bout d'un nombre de séances, **afin de** motiver mon enfant avec quelque chose qui compte pour lui.

- « Les récompenses de Léo » : celles à venir (« Choisir le film du soir, dans 7 séances ») et celles atteintes.
- « Prévoir une récompense » : un libellé libre (60 caractères), des idées toutes prêtes (choisir le film du soir, 30 min d'écran en plus, choisir le repas, une sortie au choix) et « Dans combien de séances ? » (5, 10, 15, 20, 30 ou 40, avec le nombre de jours de révision que ça fait).
- Une récompense à venir peut être retirée.

Critères :
- Seul un parent prévoit des récompenses ; un proche ne les voit pas.

Références : `#/famille/recompenses` ; `rewards`.

### US-29 · Voir la récompense arriver et l'atteindre

**En tant qu'**élève, **je veux** voir la récompense prévue par mes parents et combien de séances il me reste, **afin d'**avoir un but concret.

- Sur « Aujourd'hui » : « Choisir le film du soir. Une récompense de tes parents, dans 7 séances. » Elle dit ce qu'elle est : pas de surprise cachée.
- Au bilan de la séance qui l'atteint, en or : « Récompense de tes parents : choisir le film du soir. Ils sont prévenus. »
- Sans récompense prévue, rien ne s'affiche.

Critères :
- Une récompense est atteinte une seule fois, au bilan de la séance qui atteint son nombre.

Références : `#/aujourdhui`, `#/seance/bilan` ; `rewards` (`reached_at`).

### US-30 · Donner une récompense atteinte

**En tant que** parent, **je veux** être prévenu quand mon enfant atteint une récompense et noter que je l'ai donnée, **afin de** tenir parole.

- Un e-mail : « Léo a atteint sa récompense : choisir le film du soir. »
- Sur « Famille » et dans l'onglet « Récompenses » (avec un compteur), les récompenses atteintes à donner. « Marquer comme donnée ».

Références : `#/famille/recompenses` ; `rewards` (`given_at`).

### US-31 · Voir le détail des essais

**En tant que** parent, **je veux** voir le programme complet, chaque chapitre, chaque essai et chaque réponse, **afin de** savoir précisément ce qui coince.

- Par matière, chaque chapitre du programme : pas commencé, en cours ou ses étoiles, et ses séances.
- Pour chaque essai : la note, puis chaque question avec la réponse donnée, juste ou à revoir, corrigée par une règle ou par l'IA (avec son retour).

Références : `#/famille/eleve/:id` ; `answers`.

### US-32 · Inviter un parent ou un proche

**En tant qu'**élève, **je veux** inviter un autre parent ou un proche, **afin qu'**ils suivent mes progrès.

- « Ma famille » : l'e-mail et le rôle (parent ou proche), avec ce que chacun verra.
- La liste des personnes qui me suivent : « invitation envoyée », « Renvoyer », « Annuler », « Retirer ».
- Un parent peut lui aussi inviter un proche, depuis « Invités ».

Critères :
- Une personne, un rôle : inviter comme proche une adresse qui a un compte parent est refusé, avec un message.

Références : `#/reglages/famille`, `#/famille/invites` ; `followers`.

### US-33 · Accepter une invitation

**En tant que** parent ou proche invité, **je veux** accepter l'invitation en un clic, **afin de** suivre l'élève.

- La page dit qui m'invite et ce que je verrai. « Accepter l'invitation » crée mon compte et me connecte.
- Invitation expirée (7 jours) : la page l'explique.

Références : `#/invitation/:jeton`.

### US-34 · Suivre un élève en tant que proche

**En tant que** proche (grand-parent, tuteur), **je veux** voir la série et les progrès de l'élève, **afin de** l'encourager.

- La série, les étoiles, les séances de la semaine. Jamais les réponses, jamais les récompenses.

Références : `#/suivi/:eleve`.

## Avant l'ouverture

### US-35 · Savoir qui édite le site et ce qu'il fait de mes données

**En tant que** visiteur ou parent, **je veux** savoir qui édite le site et ce qu'il fait des données, **afin de** lui faire confiance.

- Mentions légales.
- « Tes données » : ce qu'on garde, qui le voit, la correction par IA, l'accord du parent, la durée de conservation, les droits.
- Page introuvable, avec un retour à l'accueil.
- Fixés : correction par un modèle Mistral hébergé chez OVH, suppression après 6 mois sans connexion, contact : contact@nitroz.fr, hébergement chez Hetzner, en Allemagne. À compléter : éditeur, directeur de la publication.

Références : `#/mentions-legales`, `#/confidentialite`.

## Règles valables pour toutes les US

Une US n'est terminée que si elle respecte aussi ces règles :

- **Le ton** : on tutoie l'élève, on décrit sans juger (« à revoir », jamais « faux »), aucune pression (pas de chrono, pas de compte à rebours, pas de date de fin).
- **Sobre, sans habillage de jeu** : on compte en séances et en étoiles. Pas de palier, de badge, de cadre, de coffre ni de niveau.
- **Une seule action principale par écran**, en violet. L'or est réservé à ce qui est gagné : les étoiles, la récompense des parents atteinte.
- **La prochaine marche, pas tout l'escalier** : l'élève ne voit jamais le programme de l'année ni ce qui lui reste. La vue d'ensemble est pour le parent.
- **Le code devant le titre** partout où un chapitre est nommé : « M05 · Calcul littéral… ».
- **Mobile** : tout fonctionne à 390 px de large, sans défilement horizontal de la page.
- **Accessibilité** : navigation au clavier, focus visible, cibles de 44 px au moins, animations coupées si l'appareil ou le réglage le demande.
- **Les réponses attendues, les consignes de correction et le corrigé** ne partent jamais vers le navigateur de l'élève avant l'heure.
- **Les e-mails** sont courts, disent ce qui se passe et ce qu'il faut faire.

## Tâches techniques

Elles ne sont pas des US : elles servent les US citées et se planifient avec la première qui en a besoin.

| Tâche | Sert |
|---|---|
| Lire les fiches Markdown à la demande, les transformer et les garder en cache (catalogue, cours, feuilles, corrigés, questions, explications) | US-01, US-05 à US-10 |
| Test qui vérifie toutes les fiches en CI (champ sans réponse attendue, identifiant en double, chapitre hors liste, Markdown invalide) | US-07, US-08 |
| Calcul de la progression d'un chapitre (étoiles, prochaine étape) et des deux séances du jour, selon la spec des règles métier | US-05, US-11, US-15 |
| Calcul de la semaine (séances faites et prévues) et des récompenses atteintes | US-05, US-11, US-14, US-29 |
| Calcul de la série et des jours qu'on peut manquer | US-11, US-13, US-26 |
| Calcul de la trajectoire : réel, cible, projection | US-27 |
| Envoi des e-mails (lien de connexion, accord du parent, relances, invitations, récompense atteinte, changement d'adresse) | US-02, US-03, US-23, US-25, US-30, US-32 |
| Appel à l'IA pour corriger les rédactions | US-22 |
| Purges planifiées : liens expirés, comptes inactifs (avec e-mail d'avertissement) | US-03, US-35 |

## Chantiers de contenu

À mener en parallèle du développement, selon les [consignes de rédaction](../../chapitres/README.md).

| Chantier | Nécessaire pour |
|---|---|
| **Spec du format des réponses attendues** : la syntaxe dans la feuille et les règles de comparaison sont fixées (consignes de rédaction, 26/11/2026). Reste : rédactions (consigne pour l'IA), indices propres à une question, identifiants stables des questions et des encadrés, Les **expressions en maths** sont fixées le 27/11/2026 (consignes de rédaction, « Les expressions ») : `[...=$x^2+7x+12$]`, même écriture à l'ordre près ; `[...~$…$]`, toute écriture égale. La maquette essaie le clavier de maths sur M05 | US-07, US-08, US-22 |
| **Spec des règles métier**, avec exemples chiffrés : étoiles, séances du jour, semaine, récompenses, série, trajectoire et sa cible | US-05, US-11, US-13 à US-15, US-27 |
| **Trancher la cible de la saison pilote** : 136 chapitres à trois séances font 408 séances ; à deux séances par jour, 5 jours par semaine, on en fait environ 300 d'ici le brevet | US-27 |
| Écrire les réponses attendues des chapitres écrits, au format des [consignes de rédaction](../../chapitres/README.md) (`[...=17]`, `☑`) : M01 est fait, il reste 44 chapitres (88 feuilles) | US-08 |
| Reprendre les feuilles pour l'écran : consignes impossibles à l'écran (12 feuilles), un exemple par exercice (55 feuilles), consignes de forme sur le bon exercice (P02) | US-07 |
| Écrire les explications « 5 ans » des encadrés, en commençant par les maths et le français | US-20 |
| Écrire les 108 chapitres restants : maths 17, français 20, histoire 11, géographie 7, EMC 5, physique-chimie 16, SVT 17, technologie 15 | US-05, US-27 |

## Hors backlog pour l'instant

Classé « plus tard » dans le plan : sujet de fin de matière, squad et salle d'étude, échauffement et homophones, contestations, rythme réglé par le parent, déconnexion de tous les appareils.
