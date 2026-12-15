# Glossaire

**Tout le code est en anglais** : tables, colonnes, valeurs, variables, API. C'est l'écart choisi pour ce projet à la règle « le métier en français » du README racine. Le français reste pour ce que les gens lisent : l'interface et ses adresses (`/aujourdhui`, `/chapitre/M05`), les commentaires, la documentation, les commits, et le contenu (`chapitres/`, `cours.md`).

Un terme métier a toujours la même traduction :

| Français | Code |
|---|---|
| compte | `user` |
| élève | `student` |
| adulte qui suit un élève | `follower` |
| compte rattaché (élève sans adresse, porté par un adulte) | `linked_account` |
| niveau d'accès : suivi complet, encouragement | `access` : `full`, `encouragement` |
| accord du parent | `parent_consent` |
| ami, amitié, lien d'ami (son code) | `friend`, `friendship`, `friend_code` |
| team (l'élève et ses amis) | `team` |
| lien de connexion (lien magique) | `login_link` |
| jours de séance | `study_schedule` |
| parcours (programme et année) | `track` |
| classe (« CM1 », « 3ème ») | `programme` |
| cycle (primaire, collège, lycée) | `cycle` : `primaire`, `college`, `lycee` (lycée : US-71) |
| matière | `subject` |
| chapitre | `chapter` |
| chapitre de rattrapage (code `M0a`, `F0a`…) | un `chapter` comme un autre ; son code le distingue (`isRemedialChapter`), et il n'entre au catalogue que remonté par le bilan |
| bilan d'entrée (« Faisons le point »), par matière | `placement` (jamais `bilan`, pris par le récapitulatif de fin de séance) |
| fiche de cours | `lesson` |
| feuille d'exercices | `worksheet` |
| corrigé | `answer_key` |
| encadré de la fiche | `box` |
| question, réponse attendue, indice | `question`, `expected`, `hint` |
| séance | `study_session` (pas `session`, déjà pris par la session de connexion) |
| séance en plus (« Encore une ? »), une fois les séances du jour faites | `extra` (US-69) ; en base, une `study_session` comme une autre |
| essai | `attempt` |
| réponse de l'élève | `answer` |
| note | `score` |
| étoile, progression | `star`, `progress` |
| progression d'un chapitre (étoiles, prochaine étape) | `chapter_progress` |
| mise de côté d'un chapitre qui résiste, et son retour | `set_aside` (`set_aside_at`, `set_aside_after`) |
| « pas compris » (signalé depuis une explication) | `confusion` |
| signalement d'une erreur dans une fiche | `error_report` |
| changement d'adresse e-mail | `email_change` |
| série, jours qu'on peut manquer | `streak`, `misses` |
| séances du jour | `today` (`TodaySession`) |
| semaine (séances faites sur prévues) | `week` |
| récompense des parents | `reward` |
| badge, métal (bronze, argent, or), badge caché | `badge`, `tier` (`bronze`, `silver`, `gold`), `hidden` |
| trajectoire, cible, projection | `trajectory`, `target`, `projection` |
| rappel (encadré « À retenir » avant la feuille) | `reminder` |
| bilan | `summary` |
| appli installée (Nitroz ouvert depuis l'écran d'accueil) | `installed`, `standalone` (le `display-mode` du navigateur) |

La base ne contient que ce qui concerne les personnes. Le contenu (chapitres, fiches, questions, réponses attendues) est lu dans les fiches Markdown : la base désigne un chapitre par son code (`M05`) et une question par son identifiant (`M05-f1-ex2-c`).
