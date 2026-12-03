# Modèle de données

Version du 24/11/2026, à relire. Il découle du [plan du site](../01-cadrage/plan-du-site.md) et de la [maquette](../02-maquettes/index.html). C'est le modèle physique (tables, colonnes, types). Il est écrit dans les migrations de [`api/sql/`](../../api/sql/), à partir de [`20261124-init.sql`](../../api/sql/20261124-init.sql), et les modèles de [`api/app/models/`](../../api/app/models/).

Base MySQL 8. Les identifiants sont des `INT AUTO_INCREMENT`, comme dans le squelette.

**La base ne contient que ce qui concerne les personnes** : comptes, famille, séances, réponses, progression, récompenses des parents. Le contenu (chapitres, fiches, questions, réponses attendues) n'y est pas : le serveur le lit dans les fiches Markdown, à la demande (voir « Contenu »). La base désigne un chapitre par son code (`M05`) et une question par son identifiant (`M05-f1-ex2-c`).

## Langue des noms

**Tout le code est en anglais** : tables, colonnes, valeurs, variables, API. Le français reste pour ce que les gens lisent : l'interface et ses adresses (`/aujourdhui`, `/chapitre/M05`), les commentaires, la documentation, les commits, et le contenu (`chapitres/`, `cours.md`). La règle « le métier en français » du README racine sera mise à jour en ce sens quand le développement commencera.

Un terme métier a toujours la même traduction :

| Français | Code |
|---|---|
| compte | `user` |
| élève | `student` |
| adulte qui suit un élève | `follower` |
| niveau d'accès : suivi complet, encouragement | `access` : `full`, `encouragement` |
| accord du parent | `parent_consent` |
| ami, amitié, lien d'ami (son code) | `friend`, `friendship`, `friend_code` |
| team (l'élève et ses amis) | `team` |
| lien de connexion (lien magique) | `login_link` |
| jours de séance | `study_schedule` |
| parcours (programme et année) | `track` |
| matière | `subject` |
| chapitre | `chapter` |
| fiche de cours | `lesson` |
| feuille d'exercices | `worksheet` |
| corrigé | `answer_key` |
| encadré de la fiche | `box` |
| question, réponse attendue, indice | `question`, `expected`, `hint` |
| séance | `study_session` (pas `session`, déjà pris par la session de connexion) |
| essai | `attempt` |
| réponse de l'élève | `answer` |
| note | `score` |
| étoile, progression | `star`, `progress` |
| série, jour qu'on peut manquer | `streak`, `allowed_miss` |
| séances du jour | `daily_sessions` |
| semaine (séances faites sur prévues) | `week_progress` |
| récompense des parents | `reward` |
| collection | `collection` |
| trajectoire, cible, projection | `trajectory`, `target`, `projection` |
| rappel (encadré « À retenir » avant la feuille) | `reminder` |
| bilan | `summary` |

## Vue d'ensemble

```mermaid
erDiagram
  users ||--o{ login_links : "reçoit"
  users ||--o{ followers : "élève suivi par"
  users ||--o{ followers : "adulte qui suit"
  users ||--o{ friendships : "élève : est ami"
  users ||--o{ study_schedules : "élève : a choisi"
  users ||--o{ study_sessions : "élève : fait"
  study_sessions ||--o{ attempts : "jusqu'à 3"
  attempts ||--o{ answers : contient
  users ||--o{ confusions : "élève : n'a pas compris"
  users ||--o{ chapter_progress : "élève : a, par chapitre"
  users ||--o{ rewards : "élève : peut atteindre"
  users ||--o{ rewards : "parent : a prévu"
```

Les domaines correspondent aux dossiers `features/` prévus :

| Domaine | Où |
|---|---|
| `accounts` | tables `users`, `study_schedules`, `login_links` |
| `family` | table `followers` |
| `friends` | table `friendships` (US-53) |
| `content` | pas de table : les fiches Markdown de `chapitres/<parcours>/` |
| `study-sessions` | tables `study_sessions`, `attempts`, `answers` |
| `progress` | tables `chapter_progress` (recalculable, voir plus bas) et `confusions` |
| `rewards` | table `rewards` : les récompenses prévues par les parents |

## Comptes

### `users`

Une personne : un élève ou un adulte qui suit des élèves, selon `role`. Les colonnes propres à l'élève restent vides (NULL) pour un adulte.

| Colonne | Type | Note |
|---|---|---|
| `id` | INT | |
| `role` | ENUM(`student`, `follower`) | décide de l'espace ouvert à la connexion (élève ou famille). Une personne a un seul rôle. Ce qu'un adulte voit dépend de son niveau d'accès pour chaque élève (`followers.access`), pas de son rôle |
| `email` | VARCHAR(255) | unique, en minuscules. C'est l'identifiant de connexion |
| `first_name` | VARCHAR(80) | obligatoire pour un élève, facultatif sinon |
| `created_at` | DATETIME | |
| `last_login_at` | DATETIME | dernière connexion par lien ou par code |
| `last_seen_at` | DATETIME | dernière visite, mise à jour au plus une fois par jour par une requête authentifiée. Sert à la suppression des comptes inactifs (US-37) : une session dure des mois, `last_login_at` ne suffit pas |
| `deletion_warned_at` | DATETIME | premier e-mail d'avertissement avant suppression pour inactivité ; remis à NULL par une visite |
| `deletion_reminded_at` | DATETIME | rappel, 7 jours avant la suppression ; remis à NULL par une visite. La date annoncée ne vient jamais moins de 30 jours après le premier e-mail ni 7 jours après le rappel |
| **Élève seulement** | | |
| `track` | VARCHAR(40) | code du parcours, choisi à l'inscription et fixé ensuite : `3eme-2026-2027`, `4eme-2026-2027` (US-42) |
| `avatar` | VARCHAR(20) | `fox`, `cat`… |
| `parent_consent_at` | DATETIME | NULL tant que le parent prévenu à l'inscription n'a pas confirmé. Le compte fonctionne quand même : l'élève n'est jamais bloqué |
| `onboarded_at` | DATETIME | NULL tant que la bienvenue n'est pas faite |
| `friend_code` | CHAR(6) | unique. Le code du lien d'ami (US-53) : 6 caractères parmi 32, sans 0, O, 1 ni I, en majuscules. Créé à l'inscription ; « Changer mon lien » le remplace |

Les colonnes `student_id` des autres tables désignent un compte de rôle `student`.

### `study_schedules`

Les jours de séance choisis par l'élève, avec leur historique. Pour la série, il faut savoir si un jour sans séance était un jour de repos ou un jour de séance manqué : l'activité ne le dit pas, c'est un choix de l'élève. Si l'élève passe de « lundi à vendredi » à « lundi, mercredi, vendredi », la série passée reste calculée avec les anciens jours.

| Colonne | Type | Note |
|---|---|---|
| `id` | INT | |
| `student_id` | INT | |
| `days` | SET(`mon`, `tue`, `wed`, `thu`, `fri`, `sat`, `sun`) | au moins un jour |
| `since` | DATE | les jours en vigueur une date donnée sont ceux dont `since` est le plus récent |

Les jours qu'on peut manquer sans casser la série ne sont pas stockés : c'est une constante, 2 par semaine.

### `login_links`

Les liens magiques et leur code à 6 chiffres. Ils servent à la connexion et à l'inscription.

| Colonne | Type | Note |
|---|---|---|
| `id` | INT | |
| `user_id` | INT | |
| `token_hash` | CHAR(64) | SHA-256 du jeton envoyé dans le lien : le jeton lui-même n'est jamais stocké |
| `code_hash` | CHAR(64) | SHA-256 du code à 6 chiffres |
| `code_attempts` | TINYINT | au bout de 5 codes faux, le lien est invalidé (un code à 6 chiffres se devine sinon en quelques milliers d'essais) |
| `expires_at` | DATETIME | création + 15 minutes |
| `used_at` | DATETIME | NULL tant qu'il n'a pas servi ; un lien ne sert qu'une fois |
| `created_at` | DATETIME | |

### `email_changes`

Les changements d'adresse en attente. La nouvelle adresse ne remplace l'ancienne qu'une fois confirmée par le lien envoyé dessus ; ce lien connecte aussi.

| Colonne | Type | Note |
|---|---|---|
| `id` | INT | |
| `user_id` | INT | |
| `new_email` | VARCHAR(255) | revérifiée à la confirmation : elle a pu devenir celle d'un autre compte entre-temps |
| `token_hash` | CHAR(64) | SHA-256 du jeton envoyé dans le lien |
| `expires_at` | DATETIME | création + 24 heures |
| `used_at` | DATETIME | un lien ne sert qu'une fois |
| `created_at` | DATETIME | |

### Sessions

Les sessions sont des cookies de session, gérés par igo : rien n'est stocké en base. Le lien magique ouvre une session longue sur l'appareil. On se déconnecte de l'appareil où l'on est ; il n'y a pas de liste des appareils connectés.

## Famille

### `followers`

Le lien entre un élève et un adulte qui le suit, avec son niveau d'accès. Une ligne naît avec l'invitation et vit jusqu'au retrait. Un élève peut avoir autant de lignes qu'il veut.

| Colonne | Type | Note |
|---|---|---|
| `id` | INT | |
| `student_id` | INT | |
| `user_id` | INT | l'adulte ; NULL tant que l'invitation n'est pas acceptée. Le compte est créé à l'acceptation, avec le rôle `follower` |
| `email` | VARCHAR(255) | l'adresse invitée |
| `access` | ENUM(`full`, `encouragement`) | le niveau d'accès, choisi à l'invitation et modifiable par l'élève ou un adulte en `full`. `full` voit tout et prévoit les récompenses ; `encouragement` voit la semaine, la série, les chapitres commencés et leurs étoiles. Les deux lisent les cours et les feuilles des chapitres commencés, et le corrigé des feuilles terminées. Toujours `full` quand `consent = 1` |
| `consent` | BOOL | vrai pour le parent donné à l'inscription : accepter vaut accord (`users.parent_consent_at`), refuser supprime le compte de l'élève |
| `reminders` | TINYINT | relances déjà parties vers le parent prévenu à l'inscription (au bout de 3 puis 10 jours). Chacune porte un nouveau lien, valable 7 jours, qui remplace le précédent |
| `status` | ENUM(`invited`, `accepted`, `removed`) | |
| `invited_by` | INT | compte qui a invité : l'élève, ou un adulte en `full` |
| `token_hash` | CHAR(64) | jeton du lien d'invitation, comme pour `login_links` |
| `expires_at` | DATETIME | 7 jours, renouvelé quand on renvoie l'invitation |
| `accepted_at` | DATETIME | |
| `created_at` | DATETIME | |

Unique : (`student_id`, `email`). Le parent donné à l'inscription n'est pas un cas à part : c'est une ligne `followers` avec `consent = 1`.

**Une personne, un rôle.** Inviter l'adresse d'un compte élève est refusé, avec un message qui dit pourquoi. Un adulte peut en revanche suivre plusieurs élèves, avec un niveau d'accès différent pour chacun.

**Le corrigé, côté adulte.** Le corrigé d'une feuille n'est envoyé à un adulte qu'une fois que l'élève a terminé une séance sur cette feuille (`study_sessions.finished_at` renseigné, même `chapter` et même `worksheet`). Rien à stocker.

## Amis

### `friendships`

Le lien entre deux élèves amis (US-53). Une ligne par paire, créée quand l'un ajoute l'autre par son lien ou son code, effacée quand l'un des deux retire l'autre.

| Colonne | Type | Note |
|---|---|---|
| `id` | INT | |
| `student_id` | INT | le plus petit des deux identifiants |
| `friend_id` | INT | le plus grand : une paire n'a qu'un ordre, que Léo ajoute Zoé ou l'inverse |
| `created_at` | DATETIME | |

Unique : (`student_id`, `friend_id`). Les deux sont des comptes `student`, différents.

**En attente** : calculé, pas stocké. Une amitié ne s'affiche avec prénom et avatar qu'une fois les deux `users.parent_consent_at` renseignés ; avant, elle compte dans la limite de 30 amis.

## Contenu

Pas de table. Le contenu est écrit en Markdown, versionné dans git, et le serveur le lit directement, **à la demande**. Les consignes de rédaction sont dans [chapitres/README.md](../../chapitres/README.md).

### Où il est

```
chapitres/3eme-2026-2027/
  parcours.md            nom, programme, examen, ouvert ou non
  maths.md               liste des chapitres prévus en maths : code, nom, ordre, thème
  maths/M01-calculs-de-base/
    cours.md  feuille-1.md  feuille-2.md  corrige.md
    figures/  1-cours.pdf  2-feuille-1.pdf  …
chapitres/3eme-2027-2028/  …   la saison suivante, le moment venu
```

Un **parcours** (`track`), c'est un programme et une année (`3eme-2026-2027`). Le programme de 3ème n'est pas le même d'une année à l'autre : les nouveaux programmes de français et de maths arrivent en 3ème en 2028. Chaque parcours a donc son dossier complet. Le suivant démarre comme une copie, modifiée là où le programme change. Le dossier d'une saison terminée ne bouge plus : les réponses de ses élèves continuent de pointer vers les bonnes questions.

Les parcours ouverts à l'inscription sont ceux dont `parcours.md` dit `ouvert: oui`.

### Ce que le serveur en tire

Rien n'est lu au démarrage. Le serveur lit un fichier la première fois qu'on en a besoin, le transforme, puis garde le résultat dans un cache en mémoire, de taille bornée (les fiches les moins demandées en sortent).

| Besoin | Lu à la demande | Résultat |
|---|---|---|
| Les séances du jour, la liste des matières, la collection, la trajectoire | la liste des chapitres d'une matière, la présence de leurs dossiers, et `parcours.md` (date de l'examen) | le catalogue : code, nom, ordre, priorité, disponible ou « à venir » |
| Une fiche de cours, une feuille, un corrigé | le `.md` de la fiche | le HTML à afficher. Pour une feuille, les champs du formulaire, chacun avec l'identifiant de sa question |
| Les explications « Explique-moi comme si j'avais 5 ans » | le `.md` du cours | pour chaque encadré, ses explications aux deux niveaux, écrites à l'avance |
| La correction d'une feuille | le `.md` de la feuille et le corrigé | de la feuille, pour chaque question : son format, son identifiant, son indice ; du corrigé : sa réponse attendue et ses règles, ou ses critères pour l'IA ([US-52](us/US-52.md), décidé le 02/12/2026) |

Rendre une fiche prend environ 5 ms. Pour 10 classes (environ 1 400 chapitres), le Markdown pèse une dizaine de Mo : seul ce qui est demandé passe en mémoire. Une fiche ne change qu'entre deux déploiements : le navigateur peut la garder en cache.

### Les questions

Une feuille d'exercices est un formulaire web : chaque champ est une question. Chaque champ doit connaître sa réponse attendue, pour corriger sans intervention. Le format est décrit par [le format des exercices](format-exercices.md) (ce que l'élève voit et saisit, sans aucune réponse) et [le format du corrigé](format-corrige.md) (comment vérifier chaque réponse), décidés le 02/12/2026 avec [US-52](us/US-52.md) ; les [consignes de rédaction](../../chapitres/README.md) disent comment bien les écrire.

- **Identifiant** : `M05-f1-ex2-c` (chapitre, feuille, puis l'identifiant écrit dans la marque de la question, `ex2-c`), unique dans le parcours. La séance de l'essai donne le parcours. Il est écrit dans la fiche et ne dépend pas du rang : insérer ou réordonner une question ne décale rien (US-52, 02/12/2026 ; les identifiants d'avant, tirés du rang du champ dans l'exercice, ont été gardés tels quels, et aucune réponse n'a été reprise en base). Comme une question peut changer sans changer d'identifiant, le serveur compare `answers.question_label` au libellé actuel avant de reprendre une réponse d'un essai en cours ou de la recopier dans l'essai suivant : s'ils diffèrent, la réponse n'est pas reprise (décidé le 30/11/2026).
- **Ne quittent jamais le serveur** : la réponse attendue et la consigne pour l'IA. L'API envoie la feuille sans elles, et le corrigé seulement après la réussite ou le 3e essai, sans ses blocs de correction.

### Les explications « Explique-moi comme si j'avais 5 ans »

Elles sont écrites à l'avance dans le Markdown du cours, juste après l'encadré qu'elles expliquent, à deux niveaux (« Dit autrement », « Encore plus simple »). Elles se relisent et se versionnent avec la fiche : pas de table, pas d'écran de relecture. La syntaxe sera fixée dans les consignes de rédaction.

### Les vérifications

Puisque rien n'est lu au démarrage, une fiche mal écrite ne se verrait qu'au moment où un élève l'ouvre. Un test parcourt donc toutes les fiches et échoue s'il trouve un champ sans réponse attendue, un identifiant en double, un chapitre absent de la liste de la matière, une explication qui ne suit pas un encadré, ou un Markdown qui ne se transforme pas. Il tourne en CI, avant chaque mise en ligne.

## Séances

### `study_sessions`

Une séance porte sur un chapitre et sur une feuille. Elle va du lancement jusqu'au bilan.

| Colonne | Type | Note |
|---|---|---|
| `id` | INT | |
| `student_id` | INT | |
| `track` | VARCHAR(40) | code du parcours (`3eme-2026-2027`) |
| `chapter` | CHAR(3) | code du chapitre (`M05`) dans ce parcours |
| `worksheet` | TINYINT | la feuille travaillée : 1 pour un nouveau chapitre, quand on la refait et pour la révision ; 2 sinon |
| `kind` | ENUM(`new`, `retry`, `worksheet2`, `review`) | nouveau chapitre, feuille 1 à refaire, feuille 2, révision. Décide des étapes : cours ou rappel, puis feuille |
| `origin` | ENUM(`suggested`, `subject`, `chosen`) | une séance du jour, une autre matière, ou un chapitre ouvert par l'élève (collection, liste d'une matière). Sert à mesurer si les propositions sont suivies |
| `step` | ENUM(`lesson`, `reminder`, `worksheet`, `result`, `answer_key`, `summary`) | on reprend une séance à cette étape |
| `started_at` | DATETIME | |
| `lesson_read_at` | DATETIME | fin de la lecture du cours ou du rappel |
| `finished_at` | DATETIME | arrivée au bilan. Chaque séance terminée fait avancer la barre de progression |
| `day` | DATE | jour de la séance terminée, à l'heure de Paris. C'est ce qui compte pour la série |
| `abandoned_at` | DATETIME | quand l'élève en lance une autre |
| `ongoing` | TINYINT | colonne générée : 1 tant que la séance n'est ni terminée ni abandonnée, NULL sinon. Un index unique sur (`student_id`, `ongoing`) garantit une seule séance en cours par élève (MySQL refuse qu'une colonne générée dérive de `student_id`, qui porte un `ON DELETE CASCADE`) |

### `attempts`

Un passage de la feuille, trois au plus par séance.

| Colonne | Type | Note |
|---|---|---|
| `id` | INT | |
| `study_session_id` | INT | |
| `number` | TINYINT | 1, 2 ou 3 ; unique dans la séance |
| `submitted_at` | DATETIME | NULL tant que l'élève remplit la feuille, ou corrige sur le résultat (US-41) : un essai n'est compté qu'une fois validé, et celui qui n'est pas validé est supprimé à l'ouverture du corrigé |
| `score` | TINYINT | pourcentage de réponses justes, calculé à la validation |
| `passed` | BOOL | score ≥ 80 |

L'essai est créé quand la feuille s'ouvre. Les réponses sont enregistrées au fil de la saisie : si l'élève quitte, il retrouve sa feuille telle qu'il l'a laissée, même sur un autre appareil.

### `answers`

| Colonne | Type | Note |
|---|---|---|
| `id` | INT | |
| `attempt_id` | INT | |
| `question_ref` | VARCHAR(40) | identifiant de la question (`M05-f1-ex2-c`), unique dans l'essai |
| `question_label` | VARCHAR(255) | copie du libellé de la question au moment de la réponse : l'historique reste lisible même si la fiche change |
| `value` | TEXT | le texte saisi, ou la liste des cases cochées, en JSON. TEXT plutôt que JSON : le driver décode déjà une colonne JSON, et l’ORM igo la décoderait une seconde fois |
| `correct` | BOOL | NULL avant la validation, et pour une case facultative laissée vide |
| `graded_by` | ENUM(`rule`, `ai`, `carried_over`) | `carried_over` : juste à l'essai précédent, recopiée telle quelle dans le nouvel essai |
| `feedback` | TEXT | pour une réponse à revoir, corrigée par l’IA ou par la règle (zone de calcul ; réponse en mots à une faute d’orthographe près, US-51) : ce qui manque. À l’élève, sauf un retour de l’IA qui donnerait la réponse, caché à l’affichage ; au parent, toujours tel quel dans le détail des essais, puisqu’il voit le corrigé (décidé le 01/12/2026, [format du corrigé](format-corrige.md#ce-que-lia-doit-taire)) |
| `updated_at` | DATETIME | |

Les questions à revoir d'un essai sont celles dont la réponse a `correct = 0`. À l'essai suivant, seules celles-là sont à refaire ; les autres sont recopiées avec `graded_by = carried_over`.

Les réponses servent au parent (le détail d'un élève montre chaque essai, les réponses et la correction) et, plus tard, à repérer les questions mal posées dans les fiches.

## Progression

### `chapter_progress`

Où en est un élève sur un chapitre : ses étoiles et sa prochaine étape. Ce n'est pas la source de vérité : tout se recalcule depuis `study_sessions` et `attempts`. La table est mise à jour au bilan de chaque séance. Elle évite de rejouer tout l'historique pour afficher la collection ou choisir les séances du jour.

| Colonne | Type | Note |
|---|---|---|
| `student_id` | INT | clé primaire avec `track` et `chapter` |
| `track` | VARCHAR(40) | code du parcours |
| `chapter` | CHAR(3) | code du chapitre dans ce parcours |
| `stars` | TINYINT | 0 à 3 |
| `next_kind` | ENUM(`new`, `retry`, `worksheet2`, `review`) | NULL quand le chapitre est maîtrisé |
| `due_on` | DATE | jour où la prochaine étape devient due |
| `started_at` | DATETIME | |
| `updated_at` | DATETIME | |

Un chapitre sans ligne n'est pas commencé.

### `confusions`

Les « Toujours pas compris » : sous l'explication d'un encadré du cours, l'élève signale qu'il ne comprend toujours pas. Le parent le voit dans son espace, pour reprendre ce point avec lui.

| Colonne | Type | Note |
|---|---|---|
| `id` | INT | |
| `student_id` | INT | |
| `track` | VARCHAR(40) | code du parcours |
| `chapter` | CHAR(3) | code du chapitre |
| `box_ref` | VARCHAR(40) | identifiant de l'encadré dans la fiche de cours (`M05-c3`). C'est le rang de l'encadré dans la fiche ; la copie du titre (`box_label`) suffit si la fiche change (30/11/2026) |
| `box_label` | VARCHAR(255) | copie du titre de l'encadré (« Méthode : dans quel ordre calculer ? »), lisible même si la fiche change |
| `level` | TINYINT | niveau d'explication atteint avant de signaler : 1 « Dit autrement », 2 « Encore plus simple » |
| `created_at` | DATETIME | |
| `seen_by_parent_at` | DATETIME | NULL tant qu'aucun parent ne l'a vu |

Un même encadré signalé deux fois par le même élève ne crée pas de doublon tant que le premier signalement n'a pas été vu : on met à jour la date.

## Récompenses des parents

### `rewards`

Une vraie récompense prévue par un parent (« Choisir le film du soir »), atteinte au bout d'un nombre de séances terminées. L'élève la voit, avec le nombre de séances qui restent : rien n'est caché.

| Colonne | Type | Note |
|---|---|---|
| `id` | INT | |
| `student_id` | INT | |
| `label` | VARCHAR(60) | la récompense, en texte libre |
| `at_session` | INT | le nombre de séances terminées de l'élève auquel elle est atteinte. Le parent choisit « dans N séances » ; on stocke le total déjà fait + N |
| `created_by` | INT | le parent qui l'a prévue |
| `created_at` | DATETIME | |
| `reached_at` | DATETIME | NULL tant qu'elle n'est pas atteinte. Renseigné au bilan de la séance qui atteint `at_session` ; l'e-mail au parent part à ce moment |
| `reached_session_id` | INT | la séance qui l'a atteinte : son bilan l'annonce |
| `given_at` | DATETIME | quand un parent l'a marquée « donnée » |

Une récompense peut être retirée tant que `reached_at` est NULL. Il n'y a ni palier, ni badge, ni cadre : la semaine et la série se calculent depuis les séances.

## Signalements

### `error_reports`

Une erreur signalée dans une fiche (US-38), par un élève ou un adulte qui le suit. Elle part par e-mail à l'équipe, et se garde pour l'administration (US-45), qui la marque traitée.

| Colonne | Type | Note |
|---|---|---|
| `id` | INT | |
| `user_id` | INT | qui a signalé ; supprimé avec son compte |
| `track`, `chapter` | | la fiche |
| `sheet` | VARCHAR | `cours`, `feuille-1`, `feuille-2`, `corrige-1`, `corrige-2` |
| `question_ref`, `question_label` | | la question, pour « Je pense que ma réponse est juste » |
| `given_answer`, `expected_answer` | VARCHAR | copiées au moment du signalement : la fiche peut être corrigée depuis |
| `message` | VARCHAR(2000) | facultatif |
| `created_at` | DATETIME | au plus 10 par personne et par jour, comptés ici |
| `handled_at` | DATETIME | traité par l'éditeur ; NULL : à traiter |

## Stocké ou calculé

| Information | Choix | Pourquoi |
|---|---|---|
| Étoiles d'un chapitre, prochaine étape | stockées dans `chapter_progress`, recalculables | la collection et les séances du jour en ont besoin à chaque page |
| Séances du jour (deux par jour de séance) | calculées | elles dépendent du jour, des séances déjà faites ce jour-là et des chapitres dus ; c'est une règle, pas une donnée |
| Série et jours qu'on peut manquer | calculés | à partir de `study_sessions.day`, de `study_schedules` et de la constante de 2 jours par semaine. Un an de séances, c'est 365 lignes au plus |
| Semaine (séances faites et prévues) | calculée | les séances terminées depuis lundi, et deux séances par jour de révision de la semaine (`study_schedules`) |
| Récompenses des parents | stockées dans `rewards` | choisies par un parent, elles ne se déduisent de rien |
| Trajectoire (réel, cible, projection) | calculée | le réel : la date de la première séance de chaque chapitre (lancée, aujourd'hui ; terminée, si la décision D2 du [backlog](backlog.md#à-trancher) est retenue). La cible : le nombre de chapitres du parcours en ligne droite sur le calendrier jusqu'à l'examen (`parcours.md`). La projection : le rythme des quatre dernières semaines |
| Score d'un essai | stocké dans `attempts` | figé à la validation |
| Chapitres « où ça bloque » (parent) | calculés | dernière séance terminée du chapitre, avec 3 essais et sans étoile (précisé le 30/11/2026, [règles métier](regles-metier.md), R6) |
| Activité de l'élève (cours lu, feuille validée, séance finie) | déjà dans `study_sessions` et `attempts` | chaque étape est datée : pas de journal à part |

Les règles elles-mêmes (étoiles, séances du jour, semaine, récompenses, série, trajectoire, essais) sont dans [les règles métier](regles-metier.md), avec des exemples qui deviennent des tests.

## Suppression et conservation

- **Supprimer un compte élève** efface tout ce qui le concerne : `study_schedules`, `followers`, `friendships` (des deux côtés), `study_sessions`, `attempts`, `answers`, `chapter_progress`, `confusions`, `rewards`, `login_links`, `error_reports`, puis sa ligne `users`. Les clés étrangères sont en `ON DELETE CASCADE` depuis `users`.
- **Supprimer un compte adulte** efface ses `followers` et ses `error_reports` : l'élève garde tout, récompenses comprises (`rewards.created_by` passe à NULL).
- **Parent qui ne répond pas** : le compte de l'élève reste ouvert. Le parent est relancé par e-mail au bout de 3 et 10 jours (`followers.reminders`), par une tâche qui tourne toutes les heures dans le processus de l'API ; `parent_consent_at` reste vide, ce qui se voit dans les statistiques.
- **Comptes inactifs** (US-37) : un élève est supprimé après 6 mois sans visite (`users.last_seen_at`), averti 30 jours puis 7 jours avant. Un élève jamais activé l'est au bout de 30 jours. Un adulte l'est quand le dernier élève qu'il suit est supprimé. La durée est annoncée dans la page « Tes données ».
- La même tâche purge les `login_links` et `email_changes` expirés depuis plus de 24 heures, et les invitations expirées depuis plus de 30 jours. L'accord du parent prévenu (`consent = 1`) reste attaché à l'élève, même expiré.

## Hors du modèle pour l'instant

Ces fonctions sont classées « plus tard » dans le plan, et ce modèle ne les prévoit pas : contestations, rythme réglé par le parent, échauffement, sujet de fin de matière.
