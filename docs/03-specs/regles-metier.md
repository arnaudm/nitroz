# Règles métier

Version du 30/11/2026. Les règles des étoiles, des essais, des séances du jour, de la semaine, de la série, des récompenses et de la trajectoire, **telles que le code les applique**, avec des exemples chiffrés. Elles ont été reprises de la [maquette](../02-maquettes/index.html) par US-05, US-11, US-13 à US-15 et US-27 ; cette spec les fixe. Les critères de US-13 et US-15 (« les exemples chiffrés de la spec des règles métier passent tous ») renvoient ici.

Chaque section dit la règle, puis un exemple. Les écarts entre la maquette, le code et ce qui serait souhaitable sont listés à la fin, avec les décisions qui attendent l'utilisateur.

Le code de référence :

| Règles | Fichier |
|---|---|
| séances du jour, semaine, série, jours de révision | [`today.rules.ts`](../../api/app/features/today/today.rules.ts) |
| étoile et prochaine étape d'un chapitre | [`progress.rules.ts`](../../api/app/features/study-sessions/progress.rules.ts) |
| note, essais, indices | [`grading.ts`](../../api/app/features/study-sessions/grading.ts), [`study-sessions.service.ts`](../../api/app/features/study-sessions/study-sessions.service.ts) |
| autre matière | [`subjects.service.ts`](../../api/app/features/today/subjects.service.ts) |
| récompenses | [`rewards.service.ts`](../../api/app/features/rewards/rewards.service.ts) |
| trajectoire, « où ça bloque » | [`trajectory.rules.ts`](../../api/app/features/family/trajectory.rules.ts), [`family.service.ts`](../../api/app/features/family/family.service.ts) |

Leurs tests (`api/test/features/today/TodayRulesTest.ts`, `study-sessions/ProgressRulesTest.ts`, `family/TrajectoryRulesTest.ts`) reprennent une partie des exemples ci-dessous. Les autres sont à y ajouter.

## Les constantes

| Constante | Valeur | Où |
|---|---|---|
| Séances proposées par jour de révision | 2 | `SESSIONS_PER_DAY` |
| Jours de révision qu'on peut manquer par semaine | 2, non réglable | `MISSES_PER_WEEK` |
| Seuil de réussite d'une feuille | 80 % | `PASS_SCORE` |
| Essais par séance | 3 au plus | `MAX_ATTEMPTS` |
| Poids des matières pour un nouveau chapitre | maths 4, français 4, les autres 1 | `WEIGHTS` |
| Durée affichée d'une séance | durée de la feuille (`duree`, 15 min par défaut) + 10 min pour la fiche de cours, + 5 min pour le rappel, + 0 pour la feuille 2 | `sessionMinutes` |
| Le jour | le jour calendaire à Paris, quelle que soit l'heure du serveur | `parisToday` |
| La semaine | du lundi au dimanche | `mondayOf` |

## 1. Les étoiles et la prochaine étape d'un chapitre

Un chapitre a trois étoiles, une par étape. L'étape d'une séance vient de la progression du chapitre (`chapter_progress.next_kind`), jamais du navigateur.

| Séance | Feuille | Avant la feuille | Réussie (≥ 80 %) | Pas réussie |
|---|---|---|---|---|
| nouveau chapitre (`new`) | 1 | la fiche de cours | 1re étoile ; feuille 2 dans 2 jours | feuille 1 à refaire le lendemain |
| refaire la feuille 1 (`retry`) | 1 | le rappel « À retenir » | 1re étoile ; feuille 2 dans 2 jours | feuille 1 à refaire le lendemain |
| feuille 2 (`worksheet2`) | 2 | rien : de mémoire | 2e étoile ; révision dans 7 jours | feuille 2 le lendemain |
| révision (`review`) | 1 | le rappel « À retenir » | 3e étoile ; chapitre maîtrisé | révision dans 2 jours |

- Les jours se comptent **à partir du jour où la séance se termine** (le bilan), pas du jour où l'étape était due.
- **L'étoile est gagnée au premier essai réussi** de la séance. Un essai suivant moins bon ne la retire pas (US-40). Une étoile gagnée reste gagnée : le chapitre garde le plus grand nombre d'étoiles atteint, même quand une révision n'est pas réussie.
- **Une feuille dont rien n'est noté** (toutes ses questions hors note) compte comme réussie (décision du 26/11/2026). Depuis que toutes les feuilles portent leurs réponses attendues, cela n'arrive plus que lorsque l'IA ne répond pas sur une feuille corrigée seulement par l'IA : 7 feuilles sur 132 sont dans ce cas (F16, H01, H02, H03, G01, G03 et S02, feuille 2). Voir la décision D5.
- **Un chapitre maîtrisé** ne propose plus de séance : sa page offre « Relire le cours ». Il n'y a pas de retour à J+21 (décision D4).
- Une séance abandonnée (US-12) ne change rien au chapitre.

**Exemple : F01, trois étoiles en trois séances.** Léo révise du lundi au vendredi.

| Jour | Séance | Résultat | Étoiles | Prochaine étape |
|---|---|---|---|---|
| lun. 30/11 | nouveau chapitre | 85 % | ★ | feuille 2, due le mer. 02/12 |
| mer. 02/12 | feuille 2 | 90 % | ★★ | révision, due le mer. 09/12 |
| mer. 09/12 | révision | 100 % | ★★★ | maîtrisé |

**Exemple : G01, avec des feuilles à revoir et un jour manqué.**

| Jour | Séance | Résultat | Étoiles | Prochaine étape |
|---|---|---|---|---|
| mar. 01/12 | nouveau chapitre | 60 % au 3e essai | — | refaire la feuille 1, due le 02/12 |
| mer. 02/12 | refaire la feuille 1 | 80 % | ★ | feuille 2, due le ven. 04/12 |
| ven. 04/12 | jour manqué | | ★ | la feuille 2 attend |
| lun. 07/12 | feuille 2 | 85 % | ★★ | révision, due le lun. 14/12 |
| lun. 14/12 | révision | 70 % au 3e essai | ★★ (gardées) | révision, due le mer. 16/12 |
| mer. 16/12 | révision | 90 % | ★★★ | maîtrisé |

## 2. La note et les essais

- **La note** est le nombre de réponses justes sur le nombre de réponses corrigées, en pourcentage arrondi. Une réponse hors note (une case facultative de tableau laissée vide, une rédaction que l'IA n'a pas pu corriger) ne compte ni au numérateur ni au dénominateur.
- **Réussie** : 80 % ou plus.
- **Une réponse en mots à une faute d'orthographe près** (accents, ou une lettre dans un mot d'au moins 5 lettres, hors français) reste à revoir et compte comme telle dans la note ; seul son indice change : « Presque ! Vérifie les accents. » ou « Presque ! Vérifie l'orthographe. » (US-51, à faire ; décidé le 01/12/2026).
- **Trois essais au plus** par séance. À l'essai suivant, les réponses justes sont recopiées et verrouillées (`carried_over`), les réponses à revoir reviennent vides, les réponses hors note sont recopiées sans être verrouillées et sont corrigées de nouveau.
- On peut reprendre les questions à revoir même quand la feuille est réussie, tant qu'il reste un essai et que le corrigé n'est pas ouvert (US-40).
- **Le corrigé** s'ouvre quand la feuille est réussie (à un essai quelconque de la séance), au 3e essai, ou quand rien n'est noté.
- **La séance compte** (semaine, série, récompenses) quand elle arrive au bilan, réussie ou non, une seule fois quel que soit le nombre d'essais.

**Exemple : une feuille de 15 questions, dont 2 rédactions.** L'IA ne répond pas : les 2 rédactions sont hors note. 11 réponses justes sur 13 corrigées : 85 %, la feuille est réussie, et le résultat dit que 2 réponses n'ont pas pu être corrigées. À l'essai 2, les 2 questions à revoir reviennent vides, les 11 justes sont verrouillées, les 2 rédactions sont recorrigées.

**Exemple : trois essais.** Essai 1 : 9 justes sur 15, 60 %. Essai 2 : 3 des 6 questions à revoir deviennent justes, 12 sur 15, 80 % : réussie, 1re étoile. « Corriger les 3 questions à revoir » reste proposé (US-40) ; essai 3 : 14 sur 15, 93 %. Plus d'essai après le 3e.

## 3. Les séances du jour

Chaque jour, « Aujourd'hui » montre deux séances, sur deux chapitres différents, dans cet ordre :

1. les séances **terminées aujourd'hui**, dans l'ordre où elles ont été faites ;
2. la séance **en cours**, s'il y en a une ;
3. puis, jusqu'à en avoir deux, la **prochaine séance proposée** : la plus ancienne étape due (`due_on` passé ou aujourd'hui) parmi les chapitres pas encore pris ce jour-là ; s'il n'y en a pas, un **nouveau chapitre**.

**Le nouveau chapitre** vient de la matière la plus en retard sur sa part. Chaque matière qui a encore un chapitre écrit et pas commencé a un poids (maths 4, français 4, les autres 1) ; sa part est son poids sur la somme des poids. Son retard vaut `part × (chapitres commencés + 1) − chapitres commencés dans la matière`. À égalité, la première dans l'ordre des matières (maths, français, histoire, géographie, EMC, physique-chimie, SVT, technologie). Dans la matière, le premier chapitre écrit et pas commencé, dans l'ordre de la liste (`maths.md`…).

Avec les 8 matières ouvertes, la somme des poids est 14 : les maths et le français visent chacun 4/14 (29 %) des chapitres commencés, chaque autre matière 1/14 (7 %). Sur les 14 premiers chapitres : 4 de maths, 4 de français, 1 de chaque autre matière. Une matière dont tous les chapitres écrits sont commencés sort du calcul, et les autres se partagent sa part.

Un chapitre compte ici comme commencé dès qu'il a une progression, c'est-à-dire **une séance terminée**.

À l'heure de 2 séances par jour et de 5 jours par semaine, les 66 chapitres écrits au 30/11/2026 suffisent à un élève inscrit ce jour-là, qui réussirait tout, jusqu'au 09/04/2027. L'histoire n'a plus de chapitre à proposer dès le 28/01/2027, la géographie le 04/02, l'EMC le 12/02, la physique-chimie le 26/02, la SVT le 12/03, la technologie le 09/04.

**Exemple : la première semaine de Léo.** Inscrit le lundi 30/11/2026, jours de révision du lundi au vendredi. Résultats de la simulation des fonctions du code, avec les 66 chapitres écrits.

| Jour | Proposées au matin | Ce que Léo fait | Semaine le soir | Série le soir |
|---|---|---|---|---|
| lun. 30/11 | M01 nouveau, M02 nouveau | M01 réussi ; la 2e carte devient alors F01 (voir l'écart R1) ; F01 réussi | 2 sur 10 | 1 |
| mar. 01/12 | H01 nouveau, H02 nouveau | H01 réussi ; la 2e carte devient G01 ; G01 pas réussi après 3 essais | 4 sur 10 | 2 |
| mer. 02/12 | F01 feuille 2, G01 refaire | les deux réussies. M01 feuille 2 était due aussi : elle attend (écart R2) | 6 sur 10 | 3 |
| jeu. 03/12 | M01 feuille 2, H01 feuille 2 | une seule séance : M01 feuille 2 réussie | 7 sur 10 | 4 |
| ven. 04/12 | H01 feuille 2, G01 feuille 2 | rien : 1er jour manqué de la semaine | 7 sur 10 | 4 |
| sam. 05/12 | H01 feuille 2, G01 feuille 2 | jour de repos, il fait quand même H01 feuille 2 | 8 sur 10 | 5 |
| dim. 06/12 | | repos | 8 sur 10 | 5 |
| lun. 07/12 | G01 feuille 2, M02 nouveau | les deux réussies | 2 sur 10 | 6 |

Le samedi matin, « Aujourd'hui » dit : « Pas de séance hier : ta série continue. » et « Tu peux encore manquer un jour cette semaine sans la casser. »

## 4. Choisir une autre matière, ou un chapitre

- **« Plutôt une autre matière ? »** (US-19) : pour chaque matière qui a un chapitre écrit, le chapitre proposé est celui dont l'étape vient le plus tôt, **qu'elle soit due ou non** ; sinon le premier chapitre pas commencé. Les autres chapitres de la matière sont repliés.
- **« Travailler ce chapitre »** (US-17) lance l'étape du chapitre, **même avant sa date** : la feuille 2 peut se faire le jour même du cours, et la révision le lendemain de la feuille 2 (écart R5, décision D3). Un chapitre maîtrisé ne se relance pas.
- Une seule séance en cours ; en lancer une autre arrête la première (US-12).

## 5. La semaine

- **Faites** : les séances terminées du lundi à aujourd'hui, réussies ou non, y compris un jour de repos.
- **Prévues** : 2 par jour de révision de la semaine en cours, à partir du premier jour choisi à la bienvenue. Les jours de révision d'un jour donné sont ceux du dernier choix fait avant ce jour : changer ses jours un mercredi change la suite de la semaine, pas ses premiers jours.
- On peut dépasser : « 11 séances sur 10 ».

**Exemples**

- Inscrit le mercredi 25/11, du lundi au vendredi : la semaine compte mercredi, jeudi et vendredi, soit 6 séances prévues. Deux séances mercredi et une jeudi : « 3 séances sur 6 ».
- Le lundi, la semaine repart de zéro : « 0 séance sur 10 », quoi qu'il se soit passé le vendredi.
- Du lundi au vendredi, puis le mercredi 02/12 Léo passe à lundi, mercredi et vendredi : lundi et mardi gardent l'ancien choix, la suite prend le nouveau. Prévues : lundi, mardi, mercredi, vendredi, soit 8.

## 6. La série

- Un jour **compte** dès qu'une séance y est terminée, réussie ou non. La deuxième séance du jour n'ajoute rien à la série.
- Un **jour de révision sans séance** terminée est un jour manqué. Les deux premiers jours manqués d'une semaine (du lundi au dimanche) ne cassent rien : la série ne bouge pas. Le troisième la remet à zéro.
- **Un jour de repos** ne compte jamais comme manqué. Un jour de repos où l'élève fait une séance compte dans la série, comme un jour de révision (le code et la maquette le font ; le plan du site est aligné le 30/11/2026).
- **Aujourd'hui** n'est jamais manqué tant qu'il n'est pas fini.
- **Les jours qu'on peut encore manquer** : 2 moins les jours manqués de la semaine en cours.
- « Pas de séance hier : ta série continue. » s'affiche quand la veille est un jour manqué qui n'a pas cassé la série.

**Exemples** (du lundi au vendredi)

| Cas | Jours | Série | On peut encore manquer |
|---|---|---|---|
| Trois jours faits | lun., mar., mer. faits ; on est jeudi | 3 | 2 |
| Deux jours manqués | lun. fait, mar. et mer. manqués, jeu. fait ; on est vendredi | 2 | 0 |
| **Série cassée** | lun. fait, mar., mer. et jeu. manqués ; on est vendredi | 0 (cassée jeudi) | 0 |
| Le jour d'après | même semaine, ven. fait ; on est samedi | 1 | 0 |
| Le week-end | ven. fait, sam. et dim. de repos, lun. fait | 2 | 2 |
| À cheval sur deux semaines | lun. 30/11, mar. 01/12, mer. 02/12 faits ; jeu. 03, ven. 04, lun. 07 et mar. 08 manqués ; mer. 09 fait | 4 | 0 |
| Un jour de repos travaillé | ven. fait, sam. (repos) fait, lun. fait | 3 | 2 |

Deux conséquences de la règle, gardées telles quelles :

- les jours manqués se comptent **par semaine du calendrier** : quatre jours de révision manqués d'affilée, à cheval sur deux semaines, ne cassent pas la série (ligne « à cheval ») ;
- un élève qui choisit **un ou deux jours de révision** par semaine ne peut jamais casser sa série : il ne peut pas manquer plus de deux jours dans une semaine.

## 7. Les récompenses des parents

- Une récompense est atteinte au bilan de la séance qui porte le **nombre total de séances terminées** depuis l'inscription à son seuil. Le parent choisit « dans N séances » (5, 10, 15, 20, 30 ou 40) ; le seuil est le total déjà fait plus N.
- Plusieurs récompenses atteintes par la même séance le sont toutes, une seule fois chacune. Une séance faite un jour de repos compte.

**Exemple.** Léo a terminé 6 séances. Sa mère prévoit « Choisir le film du soir » dans 10 séances : seuil 16. « Aujourd'hui » affiche « dans 10 séances », puis « dans 9 » après la 7e. Au bilan de la 16e, réussie ou non : « Récompense de tes parents : choisir le film du soir. Ils sont prévenus. »

## 8. « Où ça bloque », côté parent

- Un chapitre bloque quand **sa dernière séance terminée** a eu 3 essais et que le dernier n'est pas réussi.
- Le code teste la réussite du **dernier essai**, pas l'étoile de la séance : une feuille réussie à l'essai 1, puis reprise deux fois (US-40) avec un essai 3 moins bon, apparaîtrait à tort (écart R6).

## 9. La trajectoire, côté parent

- **L'axe** : de l'inscription de l'élève (`users.created_at`) à la première épreuve (`date-examen` de `parcours.md`, 24/06/2027), en jours du calendrier.
- **Le total** : tous les chapitres listés dans le parcours, écrits ou non. **137** au 30/11/2026 (maths 23, français 25, histoire 14, géographie 10, EMC 8, physique-chimie 19, SVT 20, technologie 18) ; le plan du site disait 136 avant l'ajout d'un chapitre de maths.
- **Le réel** : le nombre de chapitres dont la première séance a été **lancée** à cette date, même abandonnée (écart R7).
- **La cible** : `total × jours écoulés ÷ jours de l'inscription à l'examen`, en ligne droite, **en jours du calendrier** : elle ne dépend pas des jours de révision choisis (écart R8).
- **La projection** : le réel, plus le rythme des 28 derniers jours (chapitres commencés ÷ 28) prolongé jusqu'à l'examen, plafonné au total.
- **Le titre** : l'écart arrondi entre le réel et la cible, « En avance de 3 chapitres sur la cible » ou « 6 chapitres de retard sur la cible ».

**Exemple : Léo fait tout ce qui lui est proposé.** Inscrit le lundi 30/11/2026 (206 jours jusqu'au 24/06/2027), 2 séances par jour du lundi au vendredi, toutes réussies au premier essai, en supposant les 137 chapitres écrits.

| Date | Séances faites | Chapitres commencés | Cible | Titre vu par le parent | Projection |
|---|---|---|---|---|---|
| lun. 28/12/2026 | 42 | 16 | 19 | 3 chapitres de retard | 105 |
| lun. 25/01/2027 | 82 | 30 | 37 | 7 chapitres de retard | 105 |
| lun. 01/03/2027 | 132 | 46 | 61 | 15 chapitres de retard | 95 |
| mer. 23/06/2027 | 296 | 100 | 136 | 36 chapitres de retard | 101 |

Un élève qui fait exactement ce que le site lui propose est donc montré « en retard » dès le premier mois, et de plus en plus. C'est la question de la cible.

## 10. La cible de la saison pilote

**Le constat.** 137 chapitres à 3 séances chacun font **411 séances**, sans aucune feuille à refaire. Du lundi 30/11/2026 au mercredi 23/06/2027, il y a 148 jours du lundi au vendredi : **296 séances** à 2 par jour (le code ne connaît pas les vacances scolaires : un élève qui s'arrête pendant les vacances en fait moins). Un élève qui réussit tout commence 100 chapitres et en maîtrise 96. À 80 % de feuilles réussies du premier coup, il en commence 79. Dès une rentrée de septembre (212 jours de semaine du 01/09 au 23/06), 424 séances suffisent.

**Les options**, chiffrées pour un élève inscrit le 30/11/2026, qui fait 2 séances par jour du lundi au vendredi et réussit tout, avec les 137 chapitres écrits :

| | Option | Chapitres visés au brevet | Séances nécessaires | Séances possibles | Le parent voit le 28/12 | Le parent voit au brevet | Ce que ça demande |
|---|---|---|---|---|---|---|---|
| A | **Statu quo** : tout le programme, en ligne droite sur le calendrier | 137 | 411 | 296 | 3 de retard | 36 de retard | rien |
| B | **Le rythme choisi** : la cible suit les séances prévues par les jours de révision de l'élève (séances prévues ÷ 3), recalculée quand il change ses jours ; le programme reste affiché à part (« À ce rythme, 100 chapitres sur 137 au brevet ») | 99 | 296 | 296 | en avance de 2 (16 pour une cible de 14) | en avance de 1 (100 pour 99) | le calcul de la cible ; ce que le plan du site et le modèle de données décrivent déjà |
| C | **Les chapitres prioritaires** : les ★★★ (69 hors français) et tout le français (25, sans priorité dans sa liste) | 94 | 282 | 296 | en avance de 3 environ (cible 13) | à l'heure, avec 14 séances de marge | que les nouveaux chapitres proposés soient d'abord les prioritaires ; que l'écriture des chapitres suive la priorité. Les autres restent ouverts au choix |
| D | **La 1re étoile seulement** : tout le programme commencé | 137 | 137 nouveaux chapitres, plus les feuilles 2 et révisions | 296 | 3 de retard avec les règles actuelles | 36 de retard avec les règles actuelles | proposer un nouveau chapitre avant les étapes dues : les feuilles 2 et les révisions reculent, ce qui défait les 3 étoiles |
| E | **Le week-end** : 2 séances 7 jours sur 7 | 137 | 411 | 412 | 0 | 0, sans marge : une feuille à refaire ou un jour manqué fait passer en retard | imposer le week-end, contre les jours choisis par l'élève |
| F | **Trois séances par jour**, du lundi au vendredi | 137 | 411 | 444 | en avance | à l'heure, avec 33 séances de marge | de 1 h à 1 h 15 par jour au lieu de 40 à 50 min |

Avec 6 jours sur 7, il commence 120 chapitres.

**Recommandation** (à trancher par l'utilisateur, décision D1) : **B**, complétée plus tard par l'ordre de C. B ne montre pas « en retard » un élève qui fait tout ce qu'on lui propose, ce qui contredit « sans juger » ; elle suit ce que le plan du site et le modèle de données disaient déjà (« répartie sur les jours de séance, recalculée quand l'élève change ses jours ») ; et le parent voit toujours, à part, ce que le rythme couvre du programme. C rend ces 100 chapitres les plus utiles, mais demande de revoir l'ordre des propositions et l'écriture des chapitres : elle peut venir ensuite. E et F demandent à l'élève plus que ce qu'il a choisi, ce que le projet évite pour un élève qui n'aime pas réviser.

## Les écarts

Entre la maquette, le code et ce qui serait souhaitable. « Tranché » : décidé dans cette spec, sans changer ce que l'élève ou le parent comprend ; à faire par dev. « Décision » : renvoie à la liste suivante.

| | Sujet | Maquette | Code | Souhaitable | Suite |
|---|---|---|---|---|---|
| R1 | La 2e séance du jour change en cours de journée | même calcul | le nouveau chapitre choisi pour la 1re carte ne compte pas comme commencé quand on choisit la 2e : le matin, M01 puis M02 ; après M01, la 2e carte devient F01 | la 2e carte annoncée le matin ne change pas : le chapitre de la 1re carte compte comme commencé dans le calcul. Le premier jour : M01 et F01 | tranché, conforme à la règle « la matière la plus en retard » |
| R2 | Deux étapes dues le même jour | dans l'ordre des chapitres en mémoire | l'ordre n'est pas fixé : celui de lecture en base, en pratique celui des codes (F01 avant G01 avant M01) | à date égale, l'ordre des matières (maths, français…), puis l'ordre des chapitres | tranché |
| R3 | Un jour de repos travaillé compte dans la série | oui | oui | oui : on récompense l'effort | tranché ; le plan du site disait « seuls les jours de révision comptent », il est aligné |
| R4 | Série avec 1 ou 2 jours de révision par semaine | ne casse jamais | ne casse jamais | gardé : la règle des 2 jours est fixe, et un rythme si léger n'a pas besoin de pression | gardé, documenté |
| R5 | Travailler une étape avant sa date | possible | possible : 3 étoiles le même jour | la feuille 2 vérifie ce qui reste deux jours plus tard (consignes de rédaction) | décision D3 |
| R6 | « Où ça bloque » après une feuille réussie puis reprise | sans objet (US-40 est postérieure) | regarde le dernier essai | regarde l'étoile de la séance : bloque = dernière séance terminée sans étoile après 3 essais | tranché |
| R7 | Ce qu'est un chapitre commencé | la première séance **terminée** | trois définitions : la trajectoire compte le **lancement** de la première séance, même abandonnée ; le compteur « chapitres commencés » de la famille compte les chapitres avec une séance **terminée** ; la liste des chapitres de la famille ajoute la séance **en cours**. Le plan du site disait « cours lu et feuille 1 faite » | une seule définition partout | décision D2 |
| R8 | La cible de la trajectoire | ligne droite sur le calendrier | ligne droite sur le calendrier | le plan du site et le modèle de données la disent répartie sur les jours de séance, recalculée quand l'élève change ses jours | décision D1 |
| R9 | Retour à J+21 | non | non | le cadrage (projet.md) prévoyait J+2, J+7, J+21 ; le plan du site pose la question | décision D4 |
| R10 | Feuille dont rien n'est noté | comptée réussie | comptée réussie | décidé le 26/11 quand des feuilles n'avaient pas de réponses ; ne concerne plus que 7 feuilles entièrement corrigées par l'IA, quand elle ne répond pas | décision D5 |
| R11 | Fin des chapitres écrits | | plus rien à proposer quand tout est commencé : « Aujourd'hui » n'a plus de carte | sans objet si les chapitres sont écrits à temps : l'histoire doit avoir H04 avant fin janvier 2027 pour un élève inscrit fin novembre | chantier de contenu |

## Les décisions à prendre

**D1 · La cible de la saison pilote.** Options A à F ci-dessus. Recommandation : B, puis l'ordre de C.

**D2 · Ce qu'est un chapitre commencé.** Trois définitions dans le code (R7).
- Option 1 : la première séance **terminée** (le bilan), comme la maquette. Une séance abandonnée ne commence rien.
- Option 2 : le lancement de la première séance, comme la trajectoire aujourd'hui.
- Recommandation : **option 1**. C'est déjà ce que compte le compteur de la famille et ce que dit « une séance compte au bilan » ; un élève qui ouvre un cours et quitte n'a pas commencé le chapitre.

**D3 · Travailler une étape avant sa date.** Aujourd'hui, « Travailler ce chapitre » lance la feuille 2 le jour même du cours, et la révision le lendemain de la feuille 2.
- Option 1 : garder tel quel (« rien n'est verrouillé »).
- Option 2 : avant la date, la page du chapitre propose en action principale « Relire le cours », dit « Feuille 2, dans 2 jours : elle marche mieux en attendant », et garde un lien « Faire la feuille 2 maintenant ». L'étoile compte de la même façon.
- Option 3 : bloquer l'étape jusqu'à sa date.
- Recommandation : **option 2**. Elle garde le principe « rien n'est verrouillé » et l'effet de la révision espacée, sans règle cachée.

**D4 · Un retour à J+21.** Une 4e séance par chapitre ferait 548 séances pour 137 chapitres, quand 296 sont possibles. Recommandation : **pas de J+21 pendant la saison pilote** ; y revenir avec le sujet de fin de matière, qui fait réviser avant le brevet.

**D5 · Une feuille dont rien n'est noté.** Elle compte comme réussie (26/11/2026). Elle ne peut plus l'être que si l'IA ne répond pas, sur 7 feuilles corrigées seulement par l'IA. Recommandation : **garder** : la cause est technique, l'élève a fait le travail (« on ne perd jamais rien »), et le parent voit dans le détail (US-31) que ses réponses n'ont pas été corrigées.

## Ce qui reste à faire

- **dev** : R1, R2 et R6, tranchés ici, ne demandent pas de décision ; les exemples de cette spec qui ne sont pas encore dans les tests des règles y entrent (la semaine type, G01, la série à cheval sur deux semaines, le jour de repos travaillé, la trajectoire de Léo).
- **dev, après décision** : D1 (le calcul de la cible), D2 (une seule définition), D3 (la page du chapitre).
