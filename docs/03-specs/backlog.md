# Backlog

Version du 24/11/2026, à relire. Il découle du [plan du site](../01-cadrage/plan-du-site.md), de la [maquette](../02-maquettes/index.html), du [modèle de données](modele-de-donnees.md) et des [consignes de rédaction](../../chapitres/README.md).

Le backlog suit l'histoire d'un élève. Il découvre Nitroz, s'inscrit, fait sa première séance, voit sa barre avancer et gagne sa première étoile : c'est le **scénario nominal** (US-01 à US-11), à livrer en premier, de bout en bout. Puis il revient, deux séances par jour, franchit des paliers, se fait aider (US-12 à US-24). Sa famille le suit, pose des coffres sur ses paliers et voit sa trajectoire (US-25 à US-34). Enfin, ce qui inspire confiance avant l'ouverture (US-35).

Chaque user story a un descriptif, ses critères d'acceptation et ses références (la page de la maquette, les tables du modèle). Ce qui n'est pas une user story est en fin de document : les règles valables pour toutes les US, les tâches techniques et les chantiers de contenu.

## Le scénario nominal : la première séance

### US-01 · Découvrir le site

**En tant qu'**élève de 3ème qui arrive sur le site, **je veux** comprendre en quelques secondes ce que c'est, **afin d'**avoir envie de m'inscrire.

- « Tout le programme de 3ème, une séance à la fois. », puis « Créer mon compte » et « J'ai déjà un compte ».
- « Deux séances par jour, à ton rythme. » À côté, une barre de progression qui avance d'une séance au chargement, une seule fois, et le prochain coffre. Pas de séance du jour sur cette page.
- Ensuite : « Fait pour ceux qui n'aiment pas réviser », « Un chapitre, trois étoiles », « Des coffres, posés par tes parents », « Toutes les matières » (un point par chapitre), la saison pilote, « Et tes parents ? », quelques questions, et « Ton premier palier est à trois séances. ».
- Pas de durée promise, pas de papier, le brevet seulement comme un fait.

Critères :
- Une seule action principale, en violet : « Créer mon compte ».
- Pas de défilement horizontal, même avec une barre de défilement classique.
- Animations coupées si l'appareil le demande.

Références : `#/`.

### US-02 · Créer mon compte

**En tant qu'**élève, **je veux** créer mon compte en quelques secondes et sans mot de passe, **afin de** commencer tout de suite.

- Prénom, e-mail, e-mail d'un parent (toujours demandé), case « J'ai lu ce qu'on fait de mes données ». Le programme est affiché : « 3ème, 2026-2027 ».
- « Ce qu'on fait de mes données » s'ouvre dans une fenêtre, sans quitter le formulaire.
- « Recevoir mon lien » envoie un lien de connexion à l'élève, et un e-mail au parent pour le prévenir (US-25). L'élève n'attend pas l'accord du parent.

Critères :
- Le bouton reste grisé tant qu'un champ manque.
- Ce qui est saisi est gardé quand on ouvre la fenêtre « Tes données ».
- Une adresse qui a déjà un compte d'un autre rôle est refusée, avec un message clair (une personne, un rôle).

Références : `#/inscription` ; `users`, `followers` (`consent`).

### US-03 · Me connecter avec le lien reçu

**En tant qu'**élève qui vient de s'inscrire, **je veux** entrer sur le site en cliquant sur le lien reçu par e-mail, ou en tapant le code, **afin de** ne rien avoir à retenir.

- « Regarde ta boîte mail » : le lien est valable 15 minutes, une seule fois. Le mail contient aussi un code à 6 chiffres, pour le cas où il est lu sur un autre appareil.
- Le lien ou le code ouvre une session longue sur l'appareil : pas besoin de recommencer le lendemain.
- « Renvoyer le lien ».

Critères :
- Au bout de 5 codes faux, le lien ne marche plus.
- Le jeton et le code ne sont jamais stockés en clair.

Références : `#/inscription` (mail envoyé), `#/connexion/lien/:jeton` ; `login_links`.

### US-04 · Personnaliser mon espace

**En tant qu'**élève qui arrive pour la première fois, **je veux** choisir mon avatar et mes jours de séance, **afin de** me sentir chez moi et de réviser à mon rythme.

- Deux étapes : l'avatar, puis les jours de séance (« Les autres jours sont des jours de repos : ta série ne bouge pas. Si tu rates un jour prévu, un nitro te fait rattraper : tu en as 2 par semaine. »).
- « C'est parti » mène à « Aujourd'hui ».

Références : `#/bienvenue` ; `users` (`avatar`, `onboarded_at`), `study_schedules`.

### US-05 · Voir ma séance du jour

**En tant qu'**élève, **je veux** trouver ma séance du jour prête, et voir où j'en suis de mon palier, **afin de** savoir quoi faire sans avoir à chercher.

- **La barre de progression** en haut : « Ta progression : palier 3 », « 2 séances sur 3 », et la récompense qui attend au bout du palier. Jamais le total, jamais de date de fin.
- **La séance du jour**, sur la carte blanche, « Séance 1 sur 2 aujourd'hui » :
  - la matière, le code et le titre du chapitre (« M01 · Calculs de base… »), et le type (nouveau chapitre, feuille 2, révision…) ;
  - le programme du cours (« Au programme : … ») ;
  - les étoiles du chapitre, celle à gagner en pointillé ;
  - les étapes (lire la fiche, puis chaque exercice) ;
  - la durée « environ ».
- À côté : la série et les nitros (US-13), le prochain coffre (« Ce qu'il contient est une surprise »).
- Pour un élève qui débute : le premier chapitre de la matière la plus importante (maths ou français).
- Pas de planning, pas de prochains jours.

Critères :
- Une seule action principale, en violet : « Lancer la séance ».

Références : `#/aujourdhui` ; règles métier (séances du jour, paliers).

### US-06 · Lire la fiche de cours

**En tant qu'**élève qui commence un chapitre, **je veux** lire la fiche de cours, **afin d'**avoir la notion en tête avant les exercices.

- La séance est un tunnel : les étapes en haut (Fiche de cours, Feuille, Résultat, Corrigé, Bilan) et « Quitter, je reprendrai plus tard ». Pas d'onglets.
- La fiche sur papier clair, avec ses encadrés en couleur. « Pas de chrono : prends le temps qu'il te faut. »
- « J'ai lu, à la feuille ».

Références : `#/seance/cours` ; `study_sessions` (`step`, `lesson_read_at`).

### US-07 · Remplir ma feuille à l'écran

**En tant qu'**élève, **je veux** répondre aux exercices directement à l'écran, **afin de** ne pas avoir à imprimer ni à me corriger moi-même.

- La feuille est un formulaire : champ texte, zone de calcul, zone de rédaction, cases à cocher, cellules de tableau.
- Chaque exercice commence par sa consigne et un exemple résolu (sauf l'exercice ⭐).
- Un compteur « 7 réponses sur 9 ». « Valider ma feuille » reste grisé tant qu'une réponse obligatoire manque.
- Les réponses sont enregistrées au fil de la saisie.

Critères :
- La réponse attendue n'est jamais envoyée au navigateur.

Références : `#/seance/feuille` ; `attempts`, `answers`.

### US-08 · Savoir tout de suite ce qui est juste

**En tant qu'**élève, **je veux** voir ma feuille corrigée dès que je la valide, **afin de** savoir où j'en suis sans attendre personne.

- Chaque question est corrigée par une règle (nombre, mot, fraction, case) et marquée « juste » ou « à revoir », jamais avec la bonne réponse.
- Un indice sous chaque question à revoir, avec « Revoir le cours » qui déplie la fiche sans quitter la séance.
- La note en %, la jauge avec le seuil de 80 %.
- À 80 % ou plus : « La 1re étoile s'allume au bilan » et « Voir le corrigé ».

Critères :
- La note compte les réponses justes sur les réponses corrigées ; une case facultative laissée vide ne compte pas.
- Une réponse juste sous une autre forme acceptée par la règle compte juste.

Références : `#/seance/resultat` ; `attempts` (`score`, `passed`), `answers` (`correct`, `graded_by`).

### US-09 · Reprendre les questions à revoir

**En tant qu'**élève qui n'a pas atteint 80 %, **je veux** refaire seulement les questions à revoir, **afin de** réussir sans tout recommencer.

- « Reprendre les N questions » : les réponses justes sont gardées et verrouillées, les autres sont vides et entourées.
- Trois essais au plus. Au 3e essai sans réussite : « Le corrigé va t'aider à comprendre. Le chapitre reviendra bientôt : l'étoile t'attend. »

Critères :
- Une réponse juste à l'essai 1 est recopiée telle quelle à l'essai 2 (`carried_over`).

Références : `#/seance/feuille` (essai 2 ou 3).

### US-10 · Lire le corrigé

**En tant qu'**élève qui a réussi, ou qui a fait ses trois essais, **je veux** lire le corrigé, **afin de** comprendre les bonnes réponses.

- Le corrigé de la feuille, avec un rappel des questions à revoir et un lien pour revoir ma feuille corrigée.
- « Terminer la séance ».

Critères :
- Le corrigé n'est jamais envoyé avant la réussite ou la fin du 3e essai : demander l'URL avant l'heure renvoie une erreur 403.

Références : `#/seance/corrige`.

### US-11 · Voir ma barre avancer et gagner ma première étoile

**En tant qu'**élève qui termine sa séance, **je veux** voir ce qu'elle m'a rapporté, **afin de** sentir que l'effort compte.

- **La barre avance d'une séance**, toujours, même quand la feuille n'est pas réussie : « 1 séance sur 3 », « Encore 2 séances pour franchir le palier 1 ».
- « Nouvelle étoile ! » (l'étoile s'anime), ou « Séance terminée » et « l'étoile t'attend » quand la feuille n'est pas réussie.
- « Ta série : 1 jour de séance d'affilée. »
- La prochaine étape du chapitre : « Feuille 2, dans 2 jours. »
- Après la 1re séance du jour : « Voir ma deuxième séance ». Après la 2e : « Retour à l'accueil », « Tes deux séances sont faites », et la possibilité d'en faire une autre.

Critères :
- Une séance terminée sans réussite compte quand même pour la série et pour la barre.
- Les étoiles, les paliers et la prochaine étape du chapitre suivent les règles métier.

Références : `#/seance/bilan` ; `study_sessions` (`finished_at`, `day`), `chapter_progress`.

## L'élève revient

### US-12 · Quitter et reprendre une séance

**En tant qu'**élève, **je veux** pouvoir m'arrêter au milieu d'une séance et la reprendre plus tard, **afin de** ne rien perdre.

- « Quitter, je reprendrai plus tard » ramène à « Aujourd'hui », qui propose « Reprendre la séance » à l'étape où j'étais, avec mes réponses.
- Une seule séance en cours : en lancer une autre demande de confirmer (« l'autre s'arrête : rien n'est perdu, le chapitre reviendra »).
- Une séance abandonnée ne fait pas avancer la barre.

Références : `study_sessions` (`step`, `abandoned_at`, `ongoing`).

### US-13 · Garder ma série, avec des nitros

**En tant qu'**élève qui revient d'un jour à l'autre, **je veux** voir combien de jours j'ai enchaînés, avec des nitros pour les jours sans, **afin de** garder le rythme sans pression.

- Un jour compte dès que la première séance du jour est terminée ; la deuxième fait avancer la barre, pas la série. Seuls les jours de séance comptent ; les jours de repos ne cassent rien.
- Un jour de séance manqué utilise un nitro, 2 par semaine, toujours. Sans nitro, la série repart de zéro.
- Le lendemain d'un nitro : « Pas de séance hier ? Un nitro t'a fait rattraper : ta série continue. »
- Affichée dans l'en-tête (la flamme et le nombre de jours, l'éclair et les nitros restants), sur « Aujourd'hui » (le chiffre, la semaine jour par jour, les nitros restants) et dans le bilan.

Critères :
- Les exemples chiffrés de la spec des règles métier passent tous.
- Dans les textes du site, « des nitros » ; « Nitroz » n'est que le nom du site.

Références : calculée depuis `study_sessions.day` et `study_schedules`.

### US-14 · Franchir un palier et gagner sa récompense

**En tant qu'**élève qui enchaîne les séances, **je veux** franchir des paliers et gagner quelque chose à chacun, **afin d'**avoir une prochaine marche toujours proche.

- Trois séances font un palier. Le bilan de la séance qui le franchit l'annonce, avec sa récompense, et la barre repart de zéro pour le palier suivant.
- Un palier ordinaire donne, à tour de rôle, un badge, un cadre d'avatar ou une couleur. La récompense rejoint « Ma collection ».
- Les paliers ne s'arrêtent pas : pas de saison, pas de date de fin.

Critères :
- Un palier franchi reste franchi, une récompense gagnée reste gagnée.
- La récompense d'un palier déjà franchi ne change jamais.

Références : `#/seance/bilan`, `#/aujourdhui` ; règles métier (paliers), `users.avatar_frame`.

### US-15 · Refaire une feuille, faire la feuille 2, réviser

**En tant qu'**élève qui revient sur un chapitre, **je veux** que les séances du jour me proposent la bonne étape au bon moment, **afin de** retenir le chapitre jusqu'à l'examen.

- Feuille 1 non réussie : elle revient le lendemain, précédée de l'encadré « À retenir » (avec un lien pour déplier toute la fiche).
- Feuille 1 réussie : la feuille 2 revient deux jours plus tard, sans le cours (2e étoile).
- Feuille 2 réussie : une révision une semaine après, rappel puis feuille 1 (3e étoile, chapitre maîtrisé).
- Les séances du jour proposent d'abord ce qui est dû, deux chapitres différents, sinon un nouveau chapitre dans la matière la plus en retard.

Critères :
- Les exemples chiffrés de la spec des règles métier passent tous.

Références : `#/seance/rappel` ; `chapter_progress` (`next_kind`, `due_on`).

### US-16 · Voir ma collection

**En tant qu'**élève, **je veux** voir ce que j'ai gagné, **afin d'**avoir envie de continuer, sans voir tout ce qui me reste.

- Une carte par chapitre commencé : bronze (1 étoile), argent (2), or (3), ou « en cours ». Le code, le titre, les étoiles.
- Mes récompenses : les badges, cadres, couleurs et coffres ouverts, avec leur palier.
- « Commencer un autre chapitre » mène au choix de la matière.
- Rien sur les chapitres pas encore commencés.

Critères :
- Une collection vide invite à la séance du jour.

Références : `#/collection` ; `chapter_progress`, `chests`.

### US-17 · Ouvrir un chapitre et le travailler quand je veux

**En tant qu'**élève, **je veux** voir où j'en suis sur un chapitre et le lancer moi-même, **afin de** choisir ce que je travaille.

- Les 3 étoiles, avec pour chacune la feuille, la date et le score, et la prochaine étape.
- L'historique de mes essais.
- Les PDF à imprimer : fiche de cours et feuilles (pas le corrigé).
- « Travailler ce chapitre » lance la séance qui correspond à son étape. Un chapitre maîtrisé propose de relire le cours.

Références : `#/chapitre/:code` ; `study_sessions` (`origin = chosen`).

### US-18 · Relire un cours hors séance

**En tant qu'**élève, **je veux** relire une fiche de cours quand je veux, **afin de** réviser sans lancer de séance.

- La fiche complète, avec les explications « 5 ans » (US-20), « Travailler ce chapitre » et le PDF de la fiche.

Références : `#/chapitre/:code/cours`.

### US-19 · Choisir une autre matière, ou un autre chapitre

**En tant qu'**élève qui se sent en retard dans une matière, **je veux** prendre une autre matière que celle proposée, **afin de** rattraper ce retard.

- « Plutôt une autre matière ? » sous la séance du jour.
- La liste des matières, avec le nombre de cartes dans ma collection et l'indication « proposée aujourd'hui ».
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

### US-23 · Me reconnecter

**En tant qu'**élève (ou parent, ou proche) sur un nouvel appareil, **je veux** me reconnecter avec mon adresse e-mail, **afin de** retrouver mon espace.

- « Se connecter » depuis l'accueil : l'e-mail, puis le lien ou le code (comme US-03).
- Lien expiré ou déjà utilisé : une page l'explique et propose d'en recevoir un nouveau.
- J'arrive dans mon espace selon mon rôle : élève, famille ou suivi.
- Une page réservée ouverte sans être connecté mène à la connexion.

Critères :
- Une adresse inconnue reçoit la même réponse qu'une adresse connue : on ne révèle pas qui a un compte.

Références : `#/connexion`, `#/connexion/lien/:jeton`.

### US-24 · Mes réglages et mon compte

**En tant qu'**élève, **je veux** modifier mon prénom, mon avatar et son cadre, mes jours de séance, les sons et les animations, **afin d'**adapter le site à moi.

- Réglages : prénom, avatar, cadre d'avatar (parmi ceux gagnés ; « Tu gagnes ton premier cadre au palier 2 » tant qu'il n'y en a pas), jours de séance (pris en compte à partir du jour même), sons, animations réduites. « Enregistrer ».
- Compte (pour tous les rôles) : changer d'adresse (un lien de confirmation part vers la nouvelle), se déconnecter, supprimer son compte (avec confirmation, et ce qui sera effacé).

Critères :
- Supprimer un compte élève efface toutes ses données, coffres compris.
- Changer ses jours ne modifie pas la série passée.

Références : `#/reglages`, `#/compte` ; `users` (`avatar`, `avatar_frame`), `study_schedules`.

## La famille suit

### US-25 · Être prévenu et donner mon accord

**En tant que** parent dont l'enfant vient de s'inscrire, **je veux** être prévenu et pouvoir donner mon accord, **afin de** savoir ce qu'il utilise.

- L'e-mail « Léo s'est inscrit pour réviser sa 3ème », et une page qui dit ce que je verrai et que je pourrai poser des coffres.
- « Je suis d'accord » enregistre l'accord, crée mon compte parent et me connecte.
- « Je ne suis pas d'accord : supprimer son compte », avec confirmation.
- Sans réponse : relances au bout de 3 et 10 jours. Le compte de l'élève reste ouvert.

Critères :
- Ce fonctionnement (accès immédiat, parent prévenu) est validé juridiquement avant l'ouverture.

Références : `#/invitation/accord` ; `users.parent_consent_at`, `followers.consent`.

### US-26 · Voir où en est mon enfant

**En tant que** parent, **je veux** voir d'un coup d'œil où en est mon enfant, **afin de** l'accompagner sans être sur son dos.

- Par élève suivi :
  - les séances de la semaine (et combien étaient prévues : deux par jour de séance), le palier en cours et ses séances sur 3, les étoiles, la série et les nitros, la semaine jour par jour ;
  - le prochain coffre et son contenu, ou les coffres ouverts à donner ;
  - « Où ça bloque » : les chapitres avec 3 essais sans réussite ;
  - « Pas compris » : les points signalés, avec le chapitre, l'encadré, la date et « Marquer comme vu » ;
  - les dernières séances.

Références : `#/famille` ; `confusions` (`seen_by_parent_at`), `chests`.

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

### US-28 · Poser un coffre sur un palier

**En tant que** parent, **je veux** cacher une vraie récompense sur un palier à venir, **afin de** motiver mon enfant avec quelque chose qui compte pour lui.

- La barre de progression de l'élève, les coffres à venir (« Palier 9, dans 12 séances ») et ceux ouverts.
- « Poser un coffre » : un libellé libre (60 caractères), des idées toutes prêtes (choisir le film du soir, 30 min d'écran en plus, choisir le repas, une sortie au choix) et le palier.
- Un coffre à venir peut être retiré.

Critères :
- Un coffre se pose au moins deux paliers après le palier en cours, un seul par palier.
- Le libellé n'est jamais envoyé au navigateur de l'élève avant l'ouverture du coffre.
- Seul un parent pose des coffres ; un proche ne les voit pas.

Références : `#/famille/coffres` ; `chests`.

### US-29 · Ouvrir un coffre

**En tant qu'**élève, **je veux** voir quand le prochain coffre arrive et découvrir ce qu'ils contiennent quand je les atteins, **afin d'**avoir une vraie surprise au bout de l'effort.

- Sur « Aujourd'hui » : « Prochain coffre : palier 3. Encore 2 séances. Ce qu'il contient est une surprise. » Quand le palier en cours porte un coffre, la barre le dit : « Au palier 3 : un coffre ».
- Au bilan de la séance qui franchit son palier : « Coffre ouvert ! », la récompense révélée, « Tes parents sont prévenus. »
- Le coffre ouvert rejoint ma collection.

Critères :
- Le coffre s'ouvre une seule fois, au premier bilan qui franchit son palier.

Références : `#/seance/bilan`, `#/collection` ; `chests` (`opened_at`).

### US-30 · Donner la récompense d'un coffre ouvert

**En tant que** parent, **je veux** être prévenu quand un coffre s'ouvre et noter que j'ai donné la récompense, **afin de** tenir parole.

- Un e-mail : « Léo a ouvert un coffre : choisir le film du soir. »
- Sur « Famille » et dans l'onglet « Coffres » (avec un compteur), les coffres ouverts à donner. « Marquer comme donnée ».

Références : `#/famille/coffres` ; `chests` (`given_at`).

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

- La série, le palier en cours, les étoiles, les séances de la semaine. Jamais les réponses, jamais les coffres.

Références : `#/suivi/:eleve`.

## Avant l'ouverture

### US-35 · Savoir qui édite le site et ce qu'il fait de mes données

**En tant que** visiteur ou parent, **je veux** savoir qui édite le site et ce qu'il fait des données, **afin de** lui faire confiance.

- Mentions légales.
- « Tes données » : ce qu'on garde, qui le voit, la correction par IA, l'accord du parent, la durée de conservation, les droits.
- Page introuvable, avec un retour à l'accueil.
- À compléter : éditeur, hébergeur, service d'IA, durée de conservation.

Références : `#/mentions-legales`, `#/confidentialite`.

## Règles valables pour toutes les US

Une US n'est terminée que si elle respecte aussi ces règles :

- **Le ton** : on tutoie l'élève, on décrit sans juger (« à revoir », jamais « faux »), aucune pression (pas de chrono, pas de compte à rebours, pas de date de fin).
- **Sobre** : une barre de progression, pas de piste ni de cartes de jeu.
- **Une seule action principale par écran**, en violet. L'or est réservé à ce qui est gagné : étoiles, coffres, cartes en or.
- **La prochaine marche, pas tout l'escalier** : l'élève ne voit jamais le programme de l'année ni ce qui lui reste. La vue d'ensemble est pour le parent.
- **Le code devant le titre** partout où un chapitre est nommé : « M05 · Calcul littéral… ».
- **Mobile** : tout fonctionne à 390 px de large, sans défilement horizontal de la page.
- **Accessibilité** : navigation au clavier, focus visible, cibles de 44 px au moins, animations coupées si l'appareil ou le réglage le demande.
- **Les réponses attendues, les consignes de correction, le corrigé et le contenu des coffres** ne partent jamais vers le navigateur de l'élève avant l'heure.
- **Les e-mails** sont courts, disent ce qui se passe et ce qu'il faut faire.

## Tâches techniques

Elles ne sont pas des US : elles servent les US citées et se planifient avec la première qui en a besoin.

| Tâche | Sert |
|---|---|
| Lire les fiches Markdown à la demande, les transformer et les garder en cache (catalogue, cours, feuilles, corrigés, questions, explications) | US-01, US-05 à US-10 |
| Test qui vérifie toutes les fiches en CI (champ sans réponse attendue, identifiant en double, chapitre hors liste, Markdown invalide) | US-07, US-08 |
| Calcul de la progression d'un chapitre (étoiles, prochaine étape) et des deux séances du jour, selon la spec des règles métier | US-05, US-11, US-15 |
| Calcul des paliers : séances terminées, palier en cours, récompense de chaque palier, ouverture des coffres | US-05, US-11, US-14, US-29 |
| Calcul de la série et des nitros | US-11, US-13, US-26 |
| Calcul de la trajectoire : réel, cible, projection | US-27 |
| Envoi des e-mails (lien de connexion, accord du parent, relances, invitations, coffre ouvert, changement d'adresse) | US-02, US-03, US-23, US-25, US-30, US-32 |
| Appel à l'IA pour corriger les rédactions | US-22 |
| Purges planifiées : liens expirés, comptes inactifs (avec e-mail d'avertissement) | US-03, US-35 |

## Chantiers de contenu

À mener en parallèle du développement, selon les [consignes de rédaction](../../chapitres/README.md).

| Chantier | Nécessaire pour |
|---|---|
| **Spec du format des réponses attendues** : syntaxe dans la feuille, règles de comparaison, rédactions (consigne pour l'IA), indices, identifiants stables des questions et des encadrés | US-07, US-08 |
| **Spec des règles métier**, avec exemples chiffrés : étoiles, séances du jour, paliers et récompenses, série et nitros, trajectoire et sa cible | US-05, US-11, US-13 à US-15, US-27 |
| **Trancher la cible de la saison pilote** : 136 chapitres à trois séances font 408 séances ; à deux séances par jour, 5 jours par semaine, on en fait environ 300 d'ici le brevet | US-27 |
| **Trancher la taille d'un palier** : trois séances, c'est une centaine de paliers et de récompenses dans l'année | US-14 |
| **Les récompenses du site** : les badges, cadres d'avatar et couleurs, leurs noms et leurs visuels, en assez grand nombre pour ne pas tourner en rond | US-14 |
| Écrire les réponses attendues des 28 chapitres existants (56 feuilles) | US-08 |
| Reprendre les feuilles pour l'écran : consignes impossibles à l'écran (12 feuilles), un exemple par exercice (55 feuilles), consignes de forme sur le bon exercice (P02) | US-07 |
| Écrire les explications « 5 ans » des encadrés, en commençant par les maths et le français | US-20 |
| Écrire les 108 chapitres restants : maths 17, français 20, histoire 11, géographie 7, EMC 5, physique-chimie 16, SVT 17, technologie 15 | US-05, US-27 |

## Hors backlog pour l'instant

Classé « plus tard » dans le plan : badges « boss », nitro boost, squad et salle d'étude, échauffement et homophones, contestations, rythme réglé par le parent, déconnexion de tous les appareils.
