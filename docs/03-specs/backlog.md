# Backlog

Version du 24/11/2026, à relire. Il découle du [plan du site](../01-cadrage/plan-du-site.md), de la [maquette](../02-maquettes/index.html), du [modèle de données](modele-de-donnees.md) et des [consignes de rédaction](../../chapitres/README.md).

Le backlog suit l'histoire d'un élève. Il découvre Nitroz, s'inscrit, fait sa première séance et gagne sa première étoile : c'est le **scénario nominal** (US-01 à US-11), à livrer en premier, de bout en bout. Puis il revient, deux séances par jour, garde sa série, se fait aider (US-12 à US-24). Sa famille le suit, chacun selon son niveau d'accès : elle prévoit une récompense, voit sa trajectoire (US-25 à US-34). Enfin, ce qui inspire confiance avant l'ouverture (US-35). Les US ajoutées ensuite (US-36 et suivantes) sont à la fin, dans l'ordre de leurs numéros.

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
- **Les deux séances**, l'une sous l'autre :
  - celle à faire maintenant sur la carte blanche, « Séance 1 » : la matière, le code et le titre du chapitre (« M01 · Calculs de base… »), le type (nouveau chapitre, feuille 2, révision…), le programme du cours (« Au programme : … »), les étoiles du chapitre (celle à gagner en pointillé), les étapes (lire la fiche, puis chaque exercice), la durée « environ » ;
  - l'autre, « Séance 2 · ensuite » : le chapitre, le type, la durée. Une fois faite, une séance montre « faite » et ses étoiles, et mène à son chapitre.
- Dessous, ou à droite sur grand écran : la série (US-13), et la récompense des parents s'il y en a une (US-29).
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

### US-18 · Relire un cours hors séance ✅

Livrée le 27/11/2026.

**En tant qu'**élève, **je veux** relire une fiche de cours quand je veux, **afin de** réviser sans lancer de séance.

- La fiche complète, avec les explications « 5 ans » (US-20), « Travailler ce chapitre » et le PDF de la fiche.

Références : `#/chapitre/:code/cours` ; `GET /api/chapters/:code/lesson`.

### US-19 · Choisir une autre matière, ou un autre chapitre ✅

Livrée le 27/11/2026. Le prochain chapitre d'une matière suit la maquette : celui dont l'étape vient le plus tôt, sinon le premier pas commencé.

**En tant qu'**élève qui se sent en retard dans une matière, **je veux** prendre une autre matière que celle proposée, **afin de** rattraper ce retard.

- « Plutôt une autre matière ? » sous la séance du jour.
- La liste des matières, avec le nombre de chapitres commencés et l'indication « proposée aujourd'hui ».
- En choisir une : le prochain chapitre de cette matière (ce qui est dû d'abord, sinon le suivant dans l'ordre), avec « Lancer la séance ».
- Les autres chapitres de la matière sont repliés sous « Un autre chapitre de… » : rien n'est verrouillé, mais la liste ne s'affiche que si on la demande.

Références : `#/aujourdhui/matieres` ; `study_sessions` (`origin = subject`) ; `GET /api/today/subjects`.

### US-20 · Me faire réexpliquer un encadré ✅

Livrée le 27/11/2026. Les explications s'écrivent dans un bloc `::: explication` après l'encadré, avec `[plus simple]` pour le second niveau (consignes de rédaction, décision du 27/11/2026). Seul M01 en a pour l'instant.

**En tant qu'**élève qui ne comprend pas un encadré du cours, **je veux** qu'on me le réexplique avec des mots simples, **afin de** débloquer la notion.

- Une icône en forme de bulle sur chaque encadré qui a une explication (pas sur « À retenir »).
- L'explication, écrite à l'avance dans la fiche, s'ouvre sous l'encadré : « Dit autrement », puis « Encore plus simple » s'il existe.
- « J'ai compris » la referme.

Critères :
- L'intitulé « Explique-moi comme si j'avais 5 ans » est lu par les lecteurs d'écran et affiché au survol.

Références : fiches de cours, `#/seance/cours`, `#/chapitre/:code/cours`.

### US-21 · Dire que je n'ai toujours pas compris ✅

Livrée le 27/11/2026.

**En tant qu'**élève, **je veux** pouvoir dire qu'un point reste flou même après l'explication, **afin que** mon parent le reprenne avec moi.

- « Toujours pas compris » sous l'explication : « Noté : ton parent verra que ce point est à reprendre ensemble. »
- Le même encadré signalé deux fois avant que le parent l'ait vu : pas de doublon, la date est mise à jour.

Références : `confusions`.

### US-22 · Rédiger une réponse, corrigée par l'IA ✅

Livrée le 27/11/2026. gpt-oss-20b sur OVH AI Endpoints, choisi après comparaison des modèles sur des réponses d’élèves (Mistral trop sévère sur les réponses courtes), configuré par `AI_API_URL`, `AI_API_KEY` et `AI_MODEL` dans `api/.env` ; sans eux, rédactions et calculs restent hors note et le résultat le dit. Seules les feuilles qui ont leurs réponses attendues passent par l'IA (M01 pour l'instant). Les zones de calcul sont corrigées comme les rédactions.

**En tant qu'**élève, **je veux** que mes réponses rédigées soient corrigées aussi, **afin d'**avoir une note complète sans attendre un adulte.

- La réponse est corrigée à partir de la réponse modèle du corrigé et de ce qu'elle doit contenir. L'IA ne reçoit jamais le nom ni l'adresse de l'élève.
- « Juste » ou « à revoir », comme les autres questions. Ce qui manque est gardé pour le parent.
- Si l'IA ne répond pas, la feuille n'est pas bloquée : nouvelle tentative, puis message clair.

Références : `answers` (`graded_by = ai`, `feedback`).

### US-23 · Me reconnecter ✅

Livrée le 24/11/2026.

**En tant qu'**élève (ou adulte qui le suit) sur un nouvel appareil, **je veux** me reconnecter avec mon adresse e-mail, **afin de** retrouver mon espace.

- « Se connecter » depuis l'accueil : l'e-mail, puis le lien ou le code (comme US-03).
- Lien expiré ou déjà utilisé : une page l'explique et propose d'en recevoir un nouveau.
- J'arrive dans mon espace selon mon rôle : élève, famille ou suivi.
- Une page réservée ouverte sans être connecté mène à la connexion.

Critères :
- Une adresse inconnue reçoit la même réponse qu'une adresse connue : on ne révèle pas qui a un compte.

Références : `#/connexion`, `#/connexion/lien/:jeton` ; `POST /api/accounts/login-links`.

### US-24 · Mes réglages et mon compte ✅

Livrée le 27/11/2026. Le changement d'adresse passe par un lien valable 24 heures, qui connecte. La suppression se confirme par un second clic. Le réglage « Sons » est retiré le 27/11 : le site ne joue aucun son. Le réglage « Animations réduites » aussi, le 27/11 : seul celui de l'appareil compte, et le site a peu d'animations. « Ma famille » (inviter) viendra avec US-32.

**En tant qu'**élève, **je veux** modifier mon prénom, mon avatar et mes jours de révision, **afin d'**adapter le site à moi.

- Réglages : prénom, avatar, jours de révision (pris en compte à partir du jour même). « Enregistrer ».
- Compte (pour tous les rôles) : changer d'adresse (un lien de confirmation part vers la nouvelle), se déconnecter, supprimer son compte (avec confirmation, et ce qui sera effacé).

Critères :
- Supprimer un compte élève efface toutes ses données, récompenses comprises.
- Changer ses jours ne modifie pas la série passée.

Références : `#/reglages`, `#/compte` ; `users` (`avatar`), `study_schedules`.

## La famille suit

### US-25 · Être prévenu et donner mon accord ✅

Livrée le 27/11/2026, avec les niveaux d'accès du 27/11 : le compte créé a le rôle `follower`, le parent prévenu est en suivi complet. Chaque relance porte un nouveau lien, qui remplace le précédent. Les relances partent d'une tâche horaire dans le processus de l'API. Le critère juridique reste à valider avant l'ouverture.

**En tant que** parent dont l'enfant vient de s'inscrire, **je veux** être prévenu et pouvoir donner mon accord, **afin de** savoir ce qu'il utilise.

- L'e-mail « Léo s'est inscrit pour réviser sa 3ème », et une page qui dit ce que je verrai et que je pourrai prévoir une récompense.
- « Je suis d'accord » enregistre l'accord, crée mon compte parent et me connecte.
- « Je ne suis pas d'accord : supprimer son compte », avec confirmation.
- Sans réponse : relances au bout de 3 et 10 jours. Le compte de l'élève reste ouvert.

Critères :
- Ce fonctionnement (accès immédiat, parent prévenu) est validé juridiquement avant l'ouverture.

Références : `#/invitation/accord` ; `users.parent_consent_at`, `followers.consent`.

### US-26 · Voir où en est mon enfant ✅

Livrée le 27/11/2026. Un adulte en encouragement ne voit que la semaine, la série, les chapitres commencés et les étoiles. « Marquer comme donnée » (récompenses) viendra avec US-30, « Voir le détail » avec US-31.

**En tant que** parent, **je veux** voir d'un coup d'œil où en est mon enfant, **afin de** l'accompagner sans être sur son dos.

- Par élève suivi :
  - la semaine (« 6 séances sur 10 ») et sa barre, les séances depuis l'inscription, les étoiles, la série et les jours qu'il peut encore manquer, la semaine jour par jour ;
  - la récompense à venir et dans combien de séances, ou celles atteintes, à donner ;
  - « Où ça bloque » : les chapitres avec 3 essais sans réussite ;
  - « Pas compris » : les points signalés, avec le chapitre, l'encadré, la date et « Marquer comme vu » ;
  - les dernières séances.

Références : `#/famille` ; `confusions` (`seen_by_parent_at`), `rewards`.

### US-27 · Suivre la trajectoire jusqu'au brevet ✅

Livrée le 27/11/2026. Cible : tout le programme du parcours, à rythme régulier de l'inscription à la première épreuve (`date-examen` dans `parcours.md`, 24/06/2027). C'est la règle de la maquette, en attendant que « À trancher » du plan du site soit tranché. Un chapitre compte comme commencé au lancement de sa première séance.

**En tant que** parent, **je veux** voir si le rythme actuel suffit pour couvrir le programme d'ici le brevet, **afin d'**en parler à temps, sans le montrer à mon enfant.

- Un graphe, de l'inscription au brevet : les chapitres commencés (le réel), la cible et, au rythme des quatre dernières semaines, la projection jusqu'au brevet.
- Le titre le dit sans juger : « 6 chapitres de retard sur la cible » ou « En avance de 3 chapitres ».
- Au survol, la date et les valeurs du jour. Une vue en tableau, semaine par semaine.

Critères :
- La cible suit la règle retenue dans la spec des règles métier (voir « À trancher » du plan du site).
- Le graphe n'apparaît jamais dans l'espace de l'élève.
- Lisible sans les couleurs : chaque ligne a son étiquette et son trait (plein, pointillé, tirets).

Références : `#/famille` ; calculée depuis `study_sessions`, `study_schedules` et la date de l'examen du parcours.

### US-28 · Prévoir une récompense ✅

Livrée le 27/11/2026. Une récompense atteinte ne peut plus être retirée.

**En tant que** parent, **je veux** prévoir une vraie récompense au bout d'un nombre de séances, **afin de** motiver mon enfant avec quelque chose qui compte pour lui.

- « Les récompenses de Léo » : celles à venir (« Choisir le film du soir, dans 7 séances ») et celles atteintes.
- « Prévoir une récompense » : un libellé libre (60 caractères), des idées toutes prêtes (choisir le film du soir, 30 min d'écran en plus, choisir le repas, une sortie au choix) et « Dans combien de séances ? » (5, 10, 15, 20, 30 ou 40, avec le nombre de jours de révision que ça fait).
- Une récompense à venir peut être retirée.

Critères :
- Seul un adulte en suivi complet prévoit des récompenses ; en encouragement, on ne les voit pas.

Références : `#/famille/recompenses` ; `rewards`.

### US-29 · Voir la récompense arriver et l'atteindre ✅

Livrée le 27/11/2026.

**En tant qu'**élève, **je veux** voir la récompense prévue par mes parents et combien de séances il me reste, **afin d'**avoir un but concret.

- Sur « Aujourd'hui » : « Choisir le film du soir. Une récompense de tes parents, dans 7 séances. » Elle dit ce qu'elle est : pas de surprise cachée.
- Au bilan de la séance qui l'atteint, en or : « Récompense de tes parents : choisir le film du soir. Ils sont prévenus. »
- Sans récompense prévue, rien ne s'affiche.

Critères :
- Une récompense est atteinte une seule fois, au bilan de la séance qui atteint son nombre.

Références : `#/aujourdhui`, `#/seance/bilan` ; `rewards` (`reached_at`).

### US-30 · Donner une récompense atteinte ✅

Livrée le 27/11/2026. L'e-mail ne part qu'aux adultes en suivi complet.

**En tant que** parent, **je veux** être prévenu quand mon enfant atteint une récompense et noter que je l'ai donnée, **afin de** tenir parole.

- Un e-mail : « Léo a atteint sa récompense : choisir le film du soir. »
- Sur « Famille » et dans l'onglet « Récompenses » (avec un compteur), les récompenses atteintes à donner. « Marquer comme donnée ».

Références : `#/famille/recompenses` ; `rewards` (`given_at`).

### US-31 · Voir le détail des essais ✅

Livrée le 27/11/2026.

**En tant que** parent, **je veux** voir le programme complet, chaque chapitre, chaque essai et chaque réponse, **afin de** savoir précisément ce qui coince.

- Par matière, chaque chapitre du programme : pas commencé, en cours ou ses étoiles, et ses séances.
- Pour chaque essai : la note, puis chaque question avec la réponse donnée, juste ou à revoir, corrigée par une règle ou par l'IA (avec son retour).

Références : `#/famille/eleve/:id` ; `answers`.

### US-32 · Inviter un adulte et choisir ce qu'il voit ✅

Livrée le 27/11/2026. Retirer quelqu'un le passe en `removed` : il peut être réinvité.

**En tant qu'**élève, **je veux** inviter un parent, un grand-parent ou un autre adulte, et choisir ce qu'il verra, **afin que** chacun m'aide à sa façon.

- « Ma famille » : l'e-mail et le niveau d'accès, avec ce que chacun permet de voir (US-36) :
  - « Suivi complet » : tout, comme un parent ;
  - « Encouragement » : ma série, ma semaine, mes chapitres et leurs étoiles, les cours, les feuilles et les corrigés.
- La liste des adultes qui me suivent, avec leur niveau : « invitation envoyée », « Renvoyer », « Annuler », « Retirer », « Changer le niveau ».
- Un adulte en suivi complet peut lui aussi inviter quelqu'un et changer un niveau, depuis « Invités ».
- Autant d'adultes qu'on veut.

Critères :
- Le parent donné à l'inscription est toujours en suivi complet : on ne peut ni le retirer ni changer son niveau depuis « Ma famille ».
- Une personne, un rôle : une adresse qui a un compte élève ne peut pas être invitée. Un même adulte peut suivre plusieurs élèves, avec un niveau différent pour chacun.

Références : `#/reglages/famille`, `#/famille/invites` ; `followers` (`access`).

### US-33 · Accepter une invitation ✅

Livrée le 27/11/2026.

**En tant qu'**adulte invité, **je veux** accepter l'invitation en un clic, **afin de** suivre l'élève.

- La page dit qui m'invite, mon niveau d'accès et ce que je verrai. « Accepter l'invitation » crée mon compte et me connecte.
- Invitation expirée (7 jours) : la page l'explique.

Références : `#/invitation/:jeton`.

### US-34 · Suivre un élève en encouragement ✅

Livrée le 27/11/2026.

**En tant qu'**adulte invité en encouragement (un grand-parent, un oncle), **je veux** voir où en est l'élève, **afin de** l'encourager.

- Dans « Famille » : sa semaine (« 6 séances sur 10 »), sa série, ses séances de la semaine, ses chapitres commencés avec leurs étoiles. Chaque chapitre ouvre ses cours, feuilles et corrigés (US-36).
- Jamais les réponses, les notes, les « pas compris », la trajectoire ni les récompenses.

Références : `#/famille`.

## Avant l'ouverture

### US-35 · Savoir qui édite le site et ce qu'il fait de mes données ✅

Livrée le 27/11/2026. Les mentions légales ne nomment que l'hébergeur (décidé le 27/11/2026).

**En tant que** visiteur ou parent, **je veux** savoir qui édite le site et ce qu'il fait des données, **afin de** lui faire confiance.

- Mentions légales.
- « Tes données » : ce qu'on garde, qui le voit, la correction par IA, l'accord du parent, la durée de conservation, les droits.
- Page introuvable, avec un retour à l'accueil.
- Fixés : correction par un modèle open source hébergé chez OVH, suppression après 6 mois sans connexion, contact : contact@nitroz.fr, hébergement chez Hetzner, en Allemagne.
- **Repris le 27/11/2026** : les mentions légales disent que les fiches sont écrites avec une IA et relues, comme « Tes données » le dit déjà de la correction. La section « Contenus » devient :
  > Les fiches de cours et d'exercices sont rédigées avec l'aide d'une intelligence artificielle, puis relues une à une avant d'être publiées. Elles suivent les programmes du cycle 4 de l'Éducation nationale. Une erreur, une question ? Écrivez-nous à contact@nitroz.fr.

  La relecture est une étape des [consignes de rédaction](../../chapitres/README.md) (« Avant de dire qu'un chapitre est fini ») : la phrase n'est vraie que si aucun chapitre n'est publié sans elle.

Références : `#/mentions-legales`, `#/confidentialite`.

### US-36 · Lire les cours, les feuilles et les corrigés de l'élève que je suis ✅

Livrée le 27/11/2026. Le corrigé en PDF est découpé par feuille (`8-corrige-1.pdf`, `9-corrige-2.pdf`) : chacun est proposé dès que sa feuille est faite.

**En tant qu'**adulte qui suit un élève, quel que soit mon niveau, **je veux** lire ses cours, imprimer ses feuilles et voir les corrigés, **afin de** l'aider à réviser.

- Pour chaque chapitre que l'élève a commencé : la fiche de cours à l'écran et en PDF, les feuilles d'exercices vierges en PDF.
- Le corrigé d'une feuille, à l'écran et en PDF, une fois que l'élève a terminé une séance sur cette feuille. Avant : « Le corrigé de la feuille 2 s'affichera quand Léo l'aura faite. »
- Rien sur les chapitres que l'élève n'a pas commencés.
- **Ce que chaque niveau voit en plus :**

| | Encouragement | Suivi complet |
|---|---|---|
| Semaine, série, séances de la semaine | oui | oui |
| Chapitres commencés et leurs étoiles | oui | oui |
| Cours, feuilles, corrigés des feuilles faites | oui | oui |
| Notes et réponses (US-31) | non | oui |
| « Pas compris », « Où ça bloque » (US-26) | non | oui |
| Trajectoire (US-27) | non | oui |
| Récompenses (US-28 à US-30) | non | oui |
| Inviter, changer un niveau (US-32) | non | oui |
| Accord à l'inscription (US-25) | non | le parent donné à l'inscription seulement |

Critères :
- Le corrigé d'une feuille que l'élève n'a pas terminée n'est jamais envoyé au navigateur d'un adulte, ni en PDF.
- Changer le niveau d'un adulte change ce qu'il voit dès sa page suivante.

Références : `#/famille/eleve/:id/chapitre/:code` ; `followers` (`access`), `study_sessions`.

### US-37 · Ne garder que les comptes et les données qui servent ✅

Livrée le 27/11/2026 (`api/app/features/accounts/retention.service.ts`). La date de suppression annoncée recule si la tâche a pris du retard : jamais moins de 30 jours après le premier e-mail, ni de 7 jours après le rappel. Les adultes reçoivent l'avertissement sans lien, puisque c'est l'élève qui doit revenir. L'accord du parent prévenu n'est pas purgé : il reste attaché à l'élève. Un adulte qui ne suit plus aucun élève est supprimé, que l'élève ait été supprimé ou l'ait retiré.

**En tant que** famille qui a confié des données à Nitroz, **je veux** que les comptes abandonnés et les liens périmés soient effacés tout seuls, après un avertissement, **afin que** la promesse de « Tes données » soit tenue sans que personne n'ait à y penser.

Une tâche tourne toutes les heures dans le processus de l'API, comme les relances du parent (`api/app/jobs.ts`). Règles validées le 27/11/2026.

**Ce qui compte comme activité**
- La dernière **visite**, pas la dernière connexion par lien : une session dure des mois, et un élève qui révise tous les jours sans se reconnecter serait sinon supprimé. Chaque requête authentifiée met à jour `users.last_seen_at`, au plus une fois par jour.
- « Tes données » dit alors « sans venir sur le site pendant 6 mois », au lieu de « sans connexion ».

**Un compte élève inactif**
- 6 mois sans visite : le compte est supprimé, avec tout ce qui le concerne (voir « Suppression et conservation » dans le modèle de données).
- Avertissement : un e-mail 30 jours avant, puis un rappel 7 jours avant, à l'élève et en copie aux adultes en suivi complet. « Le compte de Léo sera supprimé le 12 juin, faute de visite depuis 5 mois. Pour le garder, il suffit de revenir sur Nitroz. » Avec un lien de connexion.
- Une visite après l'avertissement annule tout. Un nouvel avertissement repart de zéro.

**Un compte élève jamais activé**
- Un élève qui ne s'est jamais connecté après l'inscription (lien jamais cliqué) : le compte est supprimé au bout de 30 jours, sans autre e-mail. L'accord du parent en attente disparaît avec lui.

**Un compte adulte**
- Un adulte n'est pas supprimé pour inactivité tant qu'il suit au moins un élève : un parent qui ne vient pas mais reçoit les e-mails, c'est normal.
- Quand le dernier élève qu'il suit est supprimé, son compte l'est aussi, sans e-mail de plus.

**Ce qu'on purge aussi**
- Les liens de connexion (`login_links`) expirés depuis plus de 24 heures.
- Les changements d'adresse (`email_changes`) expirés depuis plus de 24 heures.
- Les invitations expirées et jamais acceptées, 30 jours après leur expiration. Le lien d'une invitation purgée mène à la même page que celui d'une invitation expirée.

**Hors de cette US**
- La suppression demandée par l'élève depuis « Mon compte » (US-24). Si elle devient différée pour qu'il puisse se raviser (question en cours), c'est la même tâche qui l'exécutera à l'échéance.
- Les sauvegardes du serveur gardent les données supprimées jusqu'à leur rotation. Leur durée est à annoncer dans « Tes données ».

Critères :
- Un élève qui vient tous les jours sans jamais se reconnecter n'est jamais averti ni supprimé.
- Aucune suppression sans les deux e-mails d'avertissement, sauf pour un compte jamais activé.
- La tâche peut tourner deux fois de suite sans effet de plus : ni double e-mail, ni erreur.

Références : `#/confidentialite` ; `users` (`last_seen_at`, `deletion_warned_at`), `login_links`, `email_changes`, `followers`.

### US-38 · Signaler une erreur dans une fiche ✅

Livrée le 27/11/2026. Le plafond de 10 signalements par jour est compté dans le cache (Valkey), pas en base ; l'adresse qui les reçoit se règle par `CONTACT_EMAIL` (contact@nitroz.fr par défaut). Côté adulte, le lien est sous la fiche de cours et sous chaque corrigé : la page ne montre pas les feuilles.

Ajoutée le 27/11/2026.

**En tant qu'**élève ou adulte qui le suit, **je veux** signaler une erreur dans une fiche là où je la vois, **afin qu'**elle soit corrigée sans que j'aie à chercher à qui écrire.

Les fiches sont écrites avec une IA puis relues (US-35) : une erreur peut passer, et c'est l'élève qui la verra en premier. Le signalement doit lui coûter moins qu'abandonner la question.

**Où**
- Un lien discret « Signaler une erreur » au pied de chaque fiche lue à l'écran : la fiche de cours, la feuille, le résultat, le corrigé, en séance comme hors séance (US-17, US-18) et côté adulte (US-36). Jamais un bouton principal.
- Sur le résultat, chaque question « à revoir » a aussi son lien : « Je pense que ma réponse est juste ». C'est le cas le plus fréquent, une réponse juste écrite autrement que prévu (une expression, une unité).

**Comment**
- Une petite fenêtre sur la page, pas un e-mail à écrire : un lien `mailto:` ne mène nulle part sur un ordinateur sans logiciel de messagerie, ce qui est le cas d'une bonne partie des familles. Une zone de texte, facultative (« Qu'est-ce qui ne va pas ? »), et « Envoyer ». On ne quitte pas la feuille.
- Confirmation : « Merci, c'est envoyé. On corrige la fiche si besoin. » (vouvoiement côté adulte).
- Le serveur envoie un e-mail à contact@nitroz.fr avec tout ce qu'il faut pour corriger sans demander : le chapitre et la fiche (« M05 · Feuille 2 »), la question si le lien est celui d'une question, la réponse donnée et la réponse attendue (le serveur les a), le message, et l'adresse de la personne pour lui répondre.
- Rien n'est gardé en base : le signalement vit dans la boîte contact@nitroz.fr. Pas de nouvelle table.

**Ce que ça ne fait pas**
- Ça ne change pas la note : une question signalée reste « à revoir ». Si l'erreur est confirmée, la fiche est corrigée pour la suite ; recalculer les essais passés n'est pas prévu.
- Pas de suivi du signalement dans le site. Si on répond, c'est par e-mail.

Critères :
- Réservé aux personnes connectées. Au plus 10 signalements par personne et par jour ; au-delà, un message calme : « Tu as déjà envoyé beaucoup de signalements aujourd'hui, on les lit d'abord. »
- La réponse attendue n'apparaît que dans l'e-mail, jamais dans le navigateur.
- Le lien et la fenêtre sont accessibles au clavier, la fenêtre se ferme par Échap et rend le focus au lien.

Références : `#/seance/cours`, `#/seance/feuille`, `#/seance/resultat`, `#/seance/corrige`, `#/chapitre/:code`, `#/famille/eleve/:id/chapitre/:code` ; envoi d'e-mail existant ; `POST /api/error-reports` (chapitre, fiche, question facultative, message).

### US-39 · Savoir où j'en suis dans la séance, et revenir à la fiche ✅

Livrée le 27/11/2026. La fiche est envoyée pendant toute la séance qui en a une (nouveau chapitre, refaire, révision) ; en séance de feuille 2, seulement avec des questions à revoir. Le résultat se relit depuis le corrigé ; pendant l'essai 2 ou 3, la feuille montre déjà ce qui est à revoir, et l'adresse du résultat ramène à la feuille. La maquette garde `#/seance/:etape`.

Ajoutée le 27/11/2026. Reprend la navigation de la séance livrée avec US-06 à US-10 : une seule URL, `/seance`, pour toutes les étapes, et aucun moyen de revenir à la fiche, alors que l'indice d'une question à revoir dit « Relis l'encadré « Méthode » de la fiche ».

**En tant qu'**élève en pleine séance, **je veux** que chaque étape ait son adresse et pouvoir rouvrir la fiche quand j'en ai besoin, **afin de** ne pas me perdre ni rester bloqué sur une question.

**Une URL par étape, sous le chapitre**

```
/chapitre/M05/seance/cours         la fiche de cours (nouveau chapitre)
/chapitre/M05/seance/rappel        les « À retenir » (refaire, révision)
/chapitre/M05/seance/feuille-1     la feuille, avec son numéro (feuille-1 ou feuille-2)
/chapitre/M05/seance/resultat      le résultat du dernier essai validé
/chapitre/M05/seance/corrige
/chapitre/M05/seance/bilan         le bilan de la dernière séance terminée sur ce chapitre
```

- L'URL dit le chapitre, l'étape et la feuille. `/chapitre/M05/cours` (relire hors séance, US-18) et `/chapitre/M05/seance/cours` (dans la séance) restent deux pages distinctes.
- Le serveur reste maître de l'étape (`study_sessions.step`) : l'URL la montre, elle ne la décide pas.
- Le titre de l'onglet dit l'étape et le chapitre : « Feuille 1 · M05 · Nitroz ».

**Ce qui est accessible pendant la séance**
- L'étape en cours.
- La fiche de cours, ou le rappel, quand la séance en a un (nouveau chapitre, refaire, révision) : à tout moment, avant comme après la validation.
- La fiche de cours, dans **toute** séance, dès qu'un résultat a des questions à revoir : un lien « Relire la fiche » sur le résultat et sur la feuille des essais 2 et 3. C'est ce que demande l'indice. La feuille 2 compte : elle se fait de mémoire au premier essai, c'est voulu, mais après un résultat à revoir on apprend de ses erreurs, fiche en main.
- Le résultat du dernier essai validé, en lecture seule (le corrigé y renvoie déjà, US-10).
- Le corrigé, une fois débloqué (réussite ou 3e essai), comme aujourd'hui.
- Jamais la feuille d'un essai déjà validé : on ne change plus des réponses notées.

**Revenir à la feuille**
- La fiche ouverte depuis la feuille ou le résultat a une seule action principale : « Retour à ma feuille » (ou « Retour à mon résultat »), à la place de « J'ai lu, à la feuille ». Les réponses sont déjà enregistrées au fil de la saisie (US-07) : rien n'est perdu.

**Les étapes en haut de l'écran**
- Elles restent un fil de progression, pas des onglets. Une étape passée et accessible devient un lien (« ✓ Fiche de cours ») ; les autres restent du texte. L'étape en cours porte `aria-current="step"`.

**Le bouton Retour du navigateur**
- Chaque étape est une entrée de l'historique : Retour depuis la feuille ramène à la fiche, avant comme après la validation.
- Une URL vers une étape non accessible de la séance en cours (une feuille déjà validée, le corrigé avant l'heure, une feuille-2 dans une séance de feuille 1) redirige vers l'étape en cours, en remplaçant l'entrée d'historique : pas de boucle sur Retour. Une URL sur un autre chapitre affiche un message (voir les critères).

Critères :
- Recharger la page à n'importe quelle étape réaffiche la même étape, avec les mêmes réponses.
- Changer le code dans l'URL ne change pas de séance : l'URL montre la séance, elle ne la lance pas. Elle ne redirige pas non plus en silence vers un autre chapitre, l'élève ne comprendrait pas ce qui s'est passé. Elle affiche **« Pas de séance sur ce chapitre »**, sous le titre du chapitre demandé (« M23 · … ») :
  - une séance en cours sur un autre chapitre : « Ta séance en cours porte sur M05 · Calcul littéral. » Action principale « Reprendre ma séance » ; à côté, « Travailler M23 à la place », qui passe par la confirmation de US-12 (« la séance sur M05 s'arrête : rien n'est perdu, le chapitre reviendra ») ;
  - aucune séance en cours : « Tu n'as pas de séance en cours. » Action principale « Travailler ce chapitre » (US-17), et un lien vers Aujourd'hui ;
  - une séance arrêtée ailleurs (un autre onglet, un autre appareil en a lancé une autre) : « Cette séance a été arrêtée : tu en as lancé une autre, sur M23. » Action principale « Aller à ma séance ». Ce message s'affiche dès la prochaine page ou le prochain enregistrement de réponse, et aucune réponse n'est enregistrée sur une séance arrêtée.
- Un code qui n'est pas dans le parcours de l'élève mène à la page introuvable. Le bilan reste accessible après la fin de la séance.
- La redirection silencieuse est réservée au même chapitre : une étape non accessible de la séance en cours (une feuille déjà validée, le corrigé avant l'heure) mène à l'étape en cours.
- Le corrigé n'est toujours pas envoyé avant l'heure (US-10) : l'URL du corrigé avant l'heure redirige, sans appel qui le renverrait.
- Les anciennes URL `/seance` et `/seance/bilan/:id` redirigent vers les nouvelles (favoris, onglets restés ouverts).
- « Reprendre ma séance » (Aujourd'hui, Mes chapitres, Chapitre) mène directement à l'URL de l'étape en cours.
- Le parcours E2E d'une séance passe par ces URL, Retour compris.

Références : `#/chapitre/:code/seance/:etape` (la maquette utilise encore `#/seance/:etape`, à aligner) ; `study_sessions` (`step`) ; l'API ne change pas, sauf pour retrouver le bilan de la dernière séance terminée sur un chapitre.

### US-40 · Corriger mes réponses à revoir, même quand la feuille est réussie ✅

Livrée le 27/11/2026. Un essai suivant moins bon garde la feuille réussie : le résultat le dit, et le corrigé reste ouvert. Le résultat d'un essai 2 ou 3 dit aussi quand rien n'a changé : « Pas de question de plus juste cette fois. »

Ajoutée le 27/11/2026. Aujourd'hui, une feuille réussie (80 % ou plus) avec des questions à revoir ne propose que « Voir le corrigé » : l'élève ne peut plus corriger ce qu'il a raté. Il apprend mieux en retrouvant lui-même la bonne réponse qu'en la lisant, et une erreur de correction (de la règle ou de l'IA) ne doit pas le laisser bloqué.

**En tant qu'**élève qui a réussi sa feuille mais a encore des questions à revoir, **je veux** pouvoir les corriger si j'en ai envie, **afin d'**aller jusqu'au bout sans être obligé de le faire.

- Sur le résultat d'une feuille réussie avec des questions à revoir : l'action principale reste « Voir le corrigé » ; à côté, « Corriger les 2 questions à revoir ». C'est un choix, jamais une obligation : l'étoile est déjà gagnée.
- Corriger ouvre un nouvel essai, comme US-09 : les réponses justes sont gardées et verrouillées, les autres reviennent vides (l'ancienne réponse reste visible dessous, en gris, pour qu'il la reprenne), avec leur indice et « Relire la fiche » (US-39).
- Le nouvel essai est noté normalement. Le résultat dit ce qui a changé : « 2 questions de plus sont justes. »
- On garde la règle des 3 essais, réussis ou non : au-delà, on corrigerait au hasard (les cases à cocher surtout). Au 3e essai, « Voir le corrigé » seul, comme aujourd'hui.
- Une fois le corrigé ouvert, plus d'essai sur cette feuille dans cette séance : l'élève connaît les réponses.

**Si l'élève pense que sa réponse était juste**
- Réécrire la même réponse ne sert à rien face à la règle, et pas toujours face à l'IA. Le résultat garde, sur chaque question à revoir, « Je pense que ma réponse est juste » (US-38) : c'est le chemin pour une erreur de correction, et la fiche est corrigée pour la suite.

**Ce qui ne change pas**
- L'étoile est gagnée au premier essai réussi ; un essai de plus ne peut pas la retirer, même s'il est moins bon.
- La séance compte une seule fois dans la semaine, quel que soit le nombre d'essais.
- Le parent voit tous les essais dans le détail (US-31), comme aujourd'hui.

Critères :
- Une feuille réussie au 1er essai avec 2 questions à revoir propose « Corriger les 2 questions à revoir » ; corrigées, l'essai 2 affiche le nouveau score et le bilan montre l'étoile gagnée à l'essai 1.
- Une feuille réussie sans question à revoir (100 %) ne propose que « Voir le corrigé ».
- Après le 3e essai, ou une fois le corrigé ouvert, plus de nouvel essai, et l'API le refuse aussi (`POST /api/study-sessions/:id/retry`).
- Les questions hors note (rédactions non corrigées) ne comptent pas comme « à revoir ».

Références : `#/chapitre/:code/seance/resultat` ; `attempts` (`number`, `score`, `passed`), `answers` (`carried_over`) ; `POST /api/study-sessions/:id/retry`, qui accepte aujourd'hui seulement un essai raté (`passed = false`).

## Règles valables pour toutes les US

Une US n'est terminée que si elle respecte aussi ces règles :

- **Le ton** : on tutoie l'élève et on vouvoie les adultes qui le suivent (décidé le 27/11/2026), on décrit sans juger (« à revoir », jamais « faux »), aucune pression (pas de chrono, pas de compte à rebours, pas de date de fin).
- **Sobre, sans habillage de jeu** : on compte en séances et en étoiles. Pas de palier, de badge, de cadre, de coffre ni de niveau.
- **Une seule action principale par écran**, en violet. L'or est réservé à ce qui est gagné : les étoiles, la récompense des parents atteinte.
- **La prochaine marche, pas tout l'escalier** : l'élève ne voit jamais le programme de l'année ni ce qui lui reste. La vue d'ensemble est pour le parent.
- **Le code devant le titre** partout où un chapitre est nommé : « M05 · Calcul littéral… ».
- **Mobile** : tout fonctionne à 390 px de large, sans défilement horizontal de la page.
- **Accessibilité** : navigation au clavier, focus visible, cibles de 44 px au moins, animations coupées si l'appareil le demande.
- **Les réponses attendues, les consignes de correction et le corrigé** ne partent jamais vers le navigateur de l'élève avant l'heure.
- **Les e-mails** sont courts, disent ce qui se passe et ce qu'il faut faire.

## Tâches techniques

Elles ne sont pas des US : elles servent les US citées et se planifient avec la première qui en a besoin.

| Tâche | Sert |
|---|---|
| Lire les fiches Markdown à la demande, les transformer et les garder en cache (catalogue, cours, feuilles, corrigés, questions, explications) | US-01, US-05 à US-10 |
| Test qui vérifie toutes les fiches en CI (champ sans réponse attendue, identifiant en double, chapitre hors liste, Markdown invalide) ✅ `api/test/features/tracks/ContentTest.ts`, le 27/11/2026 ; il vérifie aussi les cases sans ☑, les expressions illisibles, les marques non reconnues et la partie du corrigé de chaque feuille | US-07, US-08 |
| Calcul de la progression d'un chapitre (étoiles, prochaine étape) et des deux séances du jour, selon la spec des règles métier | US-05, US-11, US-15 |
| Calcul de la semaine (séances faites et prévues) et des récompenses atteintes | US-05, US-11, US-14, US-29 |
| Calcul de la série et des jours qu'on peut manquer | US-11, US-13, US-26 |
| Calcul de la trajectoire : réel, cible, projection | US-27 |
| Envoi des e-mails (lien de connexion, accord du parent, relances, invitations, récompense atteinte, changement d'adresse) | US-02, US-03, US-23, US-25, US-30, US-32 |
| Appel à l'IA pour corriger les rédactions | US-22 |
| Purges planifiées : liens expirés, comptes inactifs (avec e-mail d'avertissement) | US-03, US-35, US-37 |

## Chantiers de contenu

À mener en parallèle du développement, selon les [consignes de rédaction](../../chapitres/README.md).

| Chantier | Nécessaire pour |
|---|---|
| **Spec du format des réponses attendues** : la syntaxe dans la feuille et les règles de comparaison sont fixées (consignes de rédaction, 26/11/2026). Reste : rédactions (consigne pour l'IA), indices propres à une question, identifiants stables des questions et des encadrés. Les **expressions en maths** sont fixées le 27/11/2026 (consignes de rédaction, « Les expressions ») : `[...=$x^2+7x+12$]`, même écriture à l'ordre près ; `[...~$…$]`, toute écriture égale. La maquette essaie le clavier de maths sur M05 | US-07, US-08, US-22 |
| **Spec des règles métier**, avec exemples chiffrés : étoiles, séances du jour, semaine, récompenses, série, trajectoire et sa cible | US-05, US-11, US-13 à US-15, US-27 |
| **Trancher la cible de la saison pilote** : 136 chapitres à trois séances font 408 séances ; à deux séances par jour, 5 jours par semaine, on en fait environ 300 d'ici le brevet | US-27 |
| Écrire les réponses attendues des chapitres écrits, au format des [consignes de rédaction](../../chapitres/README.md) (`[...=17]`, `☑`) : M01 est fait, il reste 44 chapitres (88 feuilles) | US-08 |
| Reprendre les feuilles pour l'écran : consignes impossibles à l'écran (12 feuilles), un exemple par exercice (55 feuilles), consignes de forme sur le bon exercice (P02) | US-07 |
| Écrire les explications « 5 ans » des encadrés (`::: explication`, voir les consignes de rédaction), en commençant par les maths et le français : M01 est fait | US-20 |
| **Relire les chapitres déjà cochés** : la relecture par l'éditeur est devenue une étape le 27/11/2026 (consignes de rédaction, « Avant de dire qu'un chapitre est fini ») ; les chapitres cochés avant cette date l'ont-ils eue ? Sinon, à faire avant l'ouverture | US-35 |
| Écrire les 108 chapitres restants : maths 17, français 20, histoire 11, géographie 7, EMC 5, physique-chimie 16, SVT 17, technologie 15 | US-05, US-27 |

## Plus tard

Trois chantiers validés par l'utilisateur le 27/11/2026 pour une prochaine version. Ce sont des pistes à reprendre, pas des US : on ne les développe pas maintenant.

### Plus tard · Une mascotte, compagnon de l'élève

**Ce qu'elle fait** : elle apparaît à quelques moments clés, pas sur chaque écran.
- Sur « Aujourd'hui », elle annonce la séance du jour.
- Au bilan, elle félicite l'effort, même quand la feuille est à revoir.
- Elle dit les phrases de la série (« Pas de séance hier : ta série continue »).
- Elle porte « Explique-moi comme si j'avais 5 ans » : c'est elle qui réexplique l'encadré.

**Règles** :
- Elle ne culpabilise jamais : pas de mascotte triste ou malade quand l'élève ne révise pas. Elle rassure toujours, comme le veut le principe « on ne perd jamais rien ».
- Elle peut incarner l'élan de Nitroz (turbo, flamme).

**Pistes** :
- Des accessoires gagnés au fil des séances : une façon douce de remettre un peu de jeu.
- L'élève la nomme ou la dessine.

**Fabrication** : un illustrateur dessine le personnage et 6 à 10 expressions. Les animations sont en SVG ou en Lottie et sont coupées si l'appareil demande moins d'animations. Côté front, un composant avec plusieurs états et une bulle de texte.

**Première piste (27/11/2026)** : un renard violet en sweat à capuche marqué d'un éclair, dont la queue est une flamme, en 8 expressions ([image](../01-cadrage/mascotte/piste-renard-2026-11-27.png)). Elle a été générée par une IA d'images : c'est une piste, pas le dessin final.
- **À garder** : les couleurs du site, l'éclair et l'élan, un personnage identique d'une expression à l'autre, aucune expression triste. L'expression « à revoir » encourage, poing levé.
- **À reprendre avec l'illustrateur** :
  - l'éloigner du logo de Firefox (un renard à queue de flamme) et de Sonic (bleu, baskets, vitesse) : une traînée de vitesse plutôt qu'une queue en flamme, ou pas de baskets ;
  - vérifier qu'il ne fait pas trop jeune pour des 14-15 ans (grosse tête, grands yeux) : l'élève tranche ;
  - réserver l'or à ce qui est gagné, comme le veut le DS : une queue violette, avec seulement le bout doré ;
  - prévoir une version tête seule pour les petites tailles (48 px), où les cordons, les lacets et les contours se perdent ;
  - le redessiner en vectoriel : l'image générée a des halos autour des contours.
- **À régler dans le site** : le renard est aussi l'avatar par défaut de l'élève (🦊). Si la mascotte reste un renard, l'avatar change.
- **À faire** : le montrer à l'élève et lui faire choisir le nom.

### Plus tard · Badges et succès

Retirés de la première version le 24/11/2026, à réintégrer.

**Principes** :
- Récompenser l'effort et la régularité, pas la note.
- Quelques badges cachés, pour la surprise.
- Ne jamais rien retirer.
- Renouveler les badges régulièrement. À trancher : le plan a écarté les saisons, parce qu'une date de fin fait compte à rebours. Un renouvellement sans date affichée reste possible.
- Réintégrer les badges « boss » : un sujet type brevet réussi en fin de matière.

**Ce qui est déjà prêt** : les badges pourront être calculés après coup, y compris pour ce qui a été fait avant leur arrivée, sans rien enregistrer de plus. Le modèle garde déjà tous les événements utiles :
- chaque séance terminée (`study_sessions.finished_at`, `day`) ;
- chaque feuille réussie, donc chaque étoile (`attempts.passed`) ;
- les jours de série, qui se déduisent des séances et des jours de révision (`study_schedules`).

### Plus tard · Squad : voir l'avancement de ses amis

Elle correspond aux écrans « squad » et « salle d'étude » que l'élève a aimés dans les maquettes.

- On rejoint une squad d'amis par un code d'invitation, avec l'accord du parent : beaucoup d'élèves ont moins de 15 ans (RGPD).
- On voit l'effort, jamais les notes : séances de la semaine, série, étoiles. Ni réponses, ni pourcentages.
- Des encouragements prédéfinis (un emoji, « Bien joué ! »), pas de texte libre : ni modération ni harcèlement possibles. Ça reste cohérent avec « pas de chat ».
- Un objectif commun plutôt qu'une compétition : « La squad a fait 38 séances cette semaine, objectif 50 ».
- Aucun classement.

## Hors backlog pour l'instant

Classé « plus tard » dans le plan : sujet de fin de matière, échauffement et homophones, contestations, rythme réglé par le parent, déconnexion de tous les appareils.
