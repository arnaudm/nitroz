# Les réponses attendues

Version du 01/12/2026. Comment une feuille d'exercices porte ce qu'il faut pour corriger chaque question sans personne : la réponse attendue, la consigne pour l'IA, l'indice, l'identifiant. Elle sert US-07, US-08, US-09, US-22, US-38, US-40, US-51 et US-52. Le format des feuilles et de leur corrigé est décrit, depuis le 02/12/2026, par [le format des exercices](format-exercices.md) et [le format du corrigé](format-corrige.md) : la feuille déclare le format et l'identifiant de chaque question, sans aucune réponse ; le corrigé dit comment vérifier chacune. Les décisions, la migration et la reprise à la main des fiches (lot 9) sont dans [US-52](us/US-52.md) ; la régénération des PDF, dans le [chantier de contenu](chantiers-de-contenu.md#mettre-les-feuilles-au-format-de-us-52) qui la suit.

La syntaxe des fiches appartient aux [consignes de rédaction](../../chapitres/README.md), tenues par **content** : ce qui touche au format des fiches est proposé ici, et content l'écrit là-bas. Le code de référence : [`worksheet.ts`](../../api/app/features/tracks/worksheet.ts) (la feuille devient un formulaire), [`grading.ts`](../../api/app/features/study-sessions/grading.ts) et [`math.ts`](../../api/app/features/study-sessions/math.ts) (la correction par règle), [`ai-grading.ts`](../../api/app/features/study-sessions/ai-grading.ts) (la correction par l'IA), le test des fiches [`ContentTest.ts`](../../api/test/features/tracks/ContentTest.ts).

## Où on en est au 30/11/2026

- **66 chapitres ouverts** (cours et feuille 1 écrits) : les 23 de maths, les 25 de français, et 3 dans chacune des six autres matières. Tous ont leurs deux feuilles.
- **132 feuilles, 2 070 questions, 432 exercices**, environ 16 questions par feuille.
- **Toutes portent leurs réponses attendues** : aucun champ sans réponse, aucun groupe de cases sans `☑`. Le test des fiches passe (68 tests sur 68).
- **235 questions sont corrigées par l'IA** : 167 zones de rédaction (dans 86 feuilles) et 68 zones de calcul (dans 40 feuilles, dont 58 en maths). 7 feuilles ne sont corrigées que par l'IA : la feuille 2 de F16, H01, H02, H03, G01, G03 et S02.
- **48 fiches de cours ont leurs explications** `::: explication` : tout le français et toutes les maths.

## Ce qui est fixé

Depuis [US-52](us/US-52.md) (02/12/2026), [le format des exercices](format-exercices.md) et [le format du corrigé](format-corrige.md) fixent, et le code applique :

- **la marque** de chaque question, dans la feuille : son format et son identifiant, sans aucune réponse (`[nombre ex1-a court]`, `[expression ex3-a moyen]`, `[choix ex2-a] ○ Vrai ○ Faux`, `[rédaction ex3-d 3 lignes]`). **La réponse** est dans le bloc `::: correction` de l'exercice, au corrigé, sous le même identifiant : `ex1-a = 17`, `ex2-a = Faux`, `ex3-a = $x^2+7x+12$` (même écriture, à l'ordre près), `ex3-b = $x^2+6x+9$ {toute écriture}` (toute écriture égale) ;
- **la comparaison par règle**, selon le format déclaré et les options écrites dans l'entrée, jamais selon la matière : un nombre en valeur, une fraction telle qu'écrite, un texte sans casse ni espaces en trop mais avec ses accents, une expression selon sa forme, une liste élément par élément, `{dans l'ordre}` ou `{sans ordre}`. L'unité imprimée juste après le champ peut se recopier si l'entrée le dit, `{unité U}` ([US-47](us/US-47.md)) ;
- **une réponse texte à une faute près** reste à revoir, mais son indice le dit ([US-51](us/US-51.md)) : « Presque ! Vérifie les accents. » quand seuls les accents diffèrent, d'office et dans toutes les matières, sauf avec `{accents}` (l'accent est l'objet de la question : où/ou, mangé/mange) ou pour une forme d'un seul caractère ; « Presque ! Vérifie l'orthographe. » à une lettre près dans un mot d'au moins 5 lettres, seulement avec `{presque}`. Jamais sur un chiffre, un nombre, une expression, un choix ou une zone corrigée par l'IA. La règle, pas l'IA : la note ne bouge pas ;
- **les choix** : la bonne option d'un `[choix]`, nommée dans l'entrée par son texte ou par l'en-tête de sa colonne ; toutes les bonnes options d'un `[choix-multiple]`, et seulement elles ;
- **la réponse attendue ne quitte jamais le serveur** : la feuille envoyée au navigateur est faite de la fiche seule, qui n'en contient aucune, et la largeur d'un champ vient de la taille déclarée dans sa marque, `court`, `moyen` ou `long` ([format des exercices](format-exercices.md#la-taille-dun-champ)), jamais du corrigé ;
- **une expression que la règle ne sait pas lire** est comparée par l'IA à l'expression attendue, selon la même règle (même écriture, ou toute écriture avec `{toute écriture}`) ; si l'IA ne répond pas, elle est hors note.

Les trois manques cités par le backlog sont levés par US-52 : les critères de chaque zone pour l'IA, dans son entrée du corrigé (section 1) ; l'indice d'un exercice ou d'une question, `::: indice`, que les fiches n'ont pas encore (section 2) ; l'identifiant écrit dans la marque (section 3). Reste la décision D7.

## 1. La consigne pour l'IA : rédactions et zones de calcul

### Ce qui existe

**Dans le code.** Une zone de calcul passe d'abord par une règle (`gradeCalc`) : si la question porte un calcul numérique (« e) 30−2×(4+6)÷5 : »), chaque membre de chaque ligne doit le valoir ; une ligne fausse est à revoir, avec « La ligne « … » est fausse : vérifie-la. » ; le résultat seul ou l'énoncé recopié est à revoir aussi. Quand la règle ne sait pas trancher (une expression avec une lettre, des calculs posés à part), la zone va à l'IA, comme toute zone de rédaction.

L'IA reçoit :
- une consigne générale, la même pour toutes les feuilles : juger seulement cette question ; une rédaction est juste si elle donne la bonne idée, même plus courte, avec d'autres mots, des fautes d'orthographe ou une autre présentation ; une zone de calcul est juste si chaque étape écrite est exacte et va vers le résultat, le résultat lui-même étant corrigé dans son champ à part. Depuis le 01/12/2026, elle décrit aussi les lignes « Attendu », « Accepté » et « À revoir » du corrigé, et fait juger « sur le fond ce que la ligne « Attendu » exige », sans exiger un élément qu'elle ne cite pas ni une phrase recopiée en entier ;
- l'énoncé de l'exercice, sans les réponses attendues des champs ;
- la partie du corrigé qui porte sur l'exercice (`# Feuille N`, puis `## Exercice N`) ;
- le type de la question (rédaction ou zone de calcul) et son libellé : le texte qui précède la zone ;
- la réponse de l'élève. Jamais son nom ni son adresse.

Elle répond juste ou à revoir et, pour une réponse à revoir, une **piste** en une phrase adressée à l'élève : elle dit où chercher (ce qui manque sans le nommer, ou la partie du cours à relire), sans citer un élément attendu qu'il n'a pas écrit, sans dire quelle affirmation est vraie ou fausse ni quelle case changer, sans désigner une phrase ou une case par sa lettre, et sans juger (01/12/2026). Le serveur cache ce retour à l'élève (l'indice s'affiche à sa place) s'il contient une réponse attendue d'un champ de l'exercice, s'il cite un terme en gras de la ligne « Attendu » de sa zone que l'élève n'a ni écrit ni lu dans l'énoncé (tous les « Attendu » de l'exercice quand leur nombre ne suit pas celui des zones), ou s'il désigne une phrase ou une case par sa lettre (« la phrase d) », « la case B ») ; il reste enregistré tel quel (`feedbackFor`, depuis le 01/12/2026). **Le parent lit le retour brut**, sans ce filtre, dans le détail des essais (`family.service.ts`) : il voit de toute façon le corrigé, et le retour complet l'aide à comprendre ce qui manque (décidé par l'utilisateur le 01/12/2026). Température 0, 20 secondes au plus, une nouvelle tentative ; sans réponse, la question est hors note et le résultat le dit (US-22). Le modèle est DeepSeek-V4.1-Flash-1017 depuis le 01/12/2026, choisi au jeu d'essai (point 5 ci-dessous ; [US-22](us/US-22.md)).

**Dans les consignes de rédaction.** « Pour une rédaction : une réponse modèle, puis ce qu'elle doit contenir (les mots clés, les idées attendues). C'est à partir de ces éléments que l'IA corrige. » Une zone de calcul est toujours suivie d'un champ de résultat qui porte la réponse attendue.

**Dans les fiches.** Le corrigé suit cette consigne de façon inégale : « Réponse modèle » apparaît 25 fois et une ligne « Attendu : » dans 31 corrigés, pour 167 zones de rédaction. Ailleurs, la réponse est écrite dans le fil du corrigé, sans dire ce qui est indispensable. Exemple, M03 feuille 1, exercice 2 (« Compare les résultats de d) et e). Que remarques-tu ? ») : le corrigé donne l'explication, sans ligne « Attendu ». À l'inverse, F24 feuille 1, exercice 4, donne une réponse modèle et cinq éléments attendus, dont un marqué « un plus ».

### Ce qui manque

1. **Ce qui rend une rédaction juste quand le corrigé attend plusieurs éléments.** La consigne générale dit « la bonne idée » ; elle ne disait pas s'il faut tous les éléments attendus, la plupart, ou l'essentiel. Depuis le 01/12/2026, elle fait juger « sur le fond ce que la ligne « Attendu » exige » : c'est D6, décidée le 01/12/2026 : tous les éléments « Attendu » doivent y être. Reste à écrire la ligne « Attendu » là où elle manque (point 4).
2. **Un format du corrigé que l'IA lit sans ambiguïté**, le même pour toutes les zones. **Aligné le 01/12/2026** sur le format que content a écrit dans les consignes de rédaction (« Le corrigé »), qui remplace « Attendu / Un plus » proposé ici le 30/11 :

   ```markdown
   1. C'est une **photographie** prise en **juillet 1916**, dans une tranchée, pendant la **bataille de la Somme**.
      Attendu : la nature (photographie), le lieu (la Somme, en France) et la date.
      Accepté : « 1916 » sans le mois ; « photo ».
      À revoir : un autre type de document, un lieu ou une date absents.
   ```

   - **Sous le numéro ou la lettre imprimés de la question** (`1.`, `e)`), pas sous un identifiant : l'auteur voit les numéros, pas les rangs des champs. Un bloc qui ne suit pas sa question la nomme (« Attendu (e) : … ») ; un bloc sans numéro vaut pour les zones de l'exercice qui n'en ont pas. **Remplacé le 02/12/2026** ([US-52](us/US-52.md)) : les critères vont dans l'entrée de la zone, sous son identifiant, dans le bloc `::: correction` de l'exercice ; la réponse modèle reste dans l'explication, sous le numéro imprimé ([format du corrigé](format-corrige.md#les-critères-pour-lia)).
   - **« Attendu : »**, obligatoire : ce sans quoi la réponse est à revoir, vérifiable dans la réponse (une idée, un mot du cours, un élément du document, une étape). Le résultat d'un calcul n'y est jamais exigé : il est noté dans son champ.
   - **« Accepté : »** : ce qui est juste sans être dans le modèle (une autre formulation, une date moins précise, des étapes regroupées). Toujours pour une zone de calcul.
   - **« À revoir : »** : les erreurs qui rendent la réponse fausse (la notion voisine confondue, la priorité, le signe). Obligatoire pour une zone de calcul.
   - **« Un plus » n'est pas retenu** : l'IA ne s'en servait pas pour corriger, et ce qui améliore une réponse se dit dans le fil du corrigé.
3. **L'orthographe et la longueur.** La consigne générale ignore les fautes et accepte une réponse plus courte que le modèle. C'est juste pour une question de compréhension ou d'histoire ; c'est discutable pour une rédaction de français où la consigne fixe une longueur (« 4 à 6 lignes ») (décision D7).
4. **Une vérification avant le déploiement.** Une zone dont l'exercice n'a pas sa partie dans le corrigé n'est jamais corrigée : l'IA n'est pas appelée et la question reste hors note, sans que personne le voie. Le test des fiches doit le signaler, et signaler une zone sans « Attendu : » (45 exercices au 01/12/2026 ; vérification 3 de [US-52](us/US-52.md)).
5. **Un jeu d'essai pour l'IA** ✅ le 01/12/2026 : 77 réponses d'élève (29 rédactions courtes, 18 longues, 30 zones de calcul, dont quatre tentatives de manipulation), chacune avec son verdict et, pour une réponse fausse, ce que la piste ne doit pas citer. Elles sont dans `api/eval/ai-grading.cases.ts`, et `pnpm eval:ai [modèle,…]` les rejoue par le chemin de la correction d'une séance (`gradeWithAi`), avec l'énoncé et le corrigé lus dans les fiches. Il se lance à la main, pas en CI : il appelle un service payant, hors du réseau des tests.
6. **Les consignes de rédaction sont en retard sur le code** : elles disent encore que les zones de calcul et de rédaction « ne comptent pas dans la note » en attendant l'IA. C'est faux depuis US-22.

### Ce qui se vérifie

- Une zone de rédaction dont la réponse contient tous les éléments « Attendu », avec d'autres mots, est juste ; il en manque un : à revoir, et le retour dit où le chercher, sans le nommer.
- Une réponse qui suit une forme « Accepté » est juste ; une erreur citée dans « À revoir » la rend à revoir.
- Une zone de calcul juste en une ligne, ou avec des calculs posés à part, est juste ; le résultat seul est à revoir.
- Le test des fiches échoue sur une zone dont l'exercice n'a pas sa partie dans le corrigé.
- Le jeu d'essai donne la correction attendue pour au moins 9 réponses sur 10 avant qu'un changement de consigne ou de modèle soit déployé.

## 2. Les indices

### Ce qui existe

- **Un indice par type de question**, le même dans toutes les fiches (`HINTS`) : « Relis la partie de la fiche de cours qui en parle, puis réessaie. » pour un champ ou une cellule, « Relis les définitions de la fiche de cours. » pour des cases, « Écris chaque étape sur une ligne : l'erreur se voit mieux. » pour une zone de calcul, « Relis l'encadré « À retenir » : ta réponse doit reprendre ses mots clés. » pour une rédaction.
- **Le retour de la correction**, quand il y en a un : celui de la règle (une ligne de calcul fausse ; une réponse en mots à une faute d'orthographe près, avec US-51) ou celui de l'IA (ce qui manque). Le résultat montre l'indice et le retour ; la feuille de l'essai suivant montre le retour, sinon l'indice.
- **Plus d'encadré absent** depuis le 01/12/2026 (livré avec [US-51](us/US-51.md)) : l'indice d'un champ disait « Relis l'encadré « Méthode » de la fiche, puis refais pas à pas. », alors que 14 fiches de cours sur 66 n'en ont pas (E02, E03, F01, F05, F13, F17, F19, F20, G01, H01, H02, P03, S01, S03). Il renvoie maintenant à la fiche de cours ; le seul encadré encore nommé, « À retenir », est dans toutes.
- **Reste une limite** : en feuille 2, qui se fait sans le cours, les indices y renvoient quand même ([US-52](us/US-52.md) la lève).

### Ce qui manque

Un indice écrit pour la question, qui dit par où reprendre. Proposé :

- **Un indice par exercice, facultatif**, écrit dans la feuille. Il vaut pour toutes les questions à revoir de l'exercice. Un exercice porte une seule notion et une seule méthode : c'est à ce niveau que l'indice aide (« Commence par la parenthèse, puis la multiplication »). Il en faut environ 430, contre plus de 2 000 par question (décision D8).
- **Syntaxe** proposée à content : un bloc juste après la consigne de l'exercice, que le formulaire n'affiche pas et que le PDF n'imprime pas, comme `::: explication` dans le cours :

  ```markdown
  ## Exercice 2 : Calculer avec des parenthèses

  Calcule. Écris seulement le résultat.
  *Exemple :* $2 \times (3 + 1) = 8$

  ::: indice
  Commence par ce qui est entre parenthèses, puis les × et les ÷, et les + et les − à la fin.
  :::
  ```

- **Ce qu'il dit** : une ou deux phrases, tutoiement, une action (« Commence par… », « Cherche dans le texte le mot qui… »). Il peut nommer un encadré du cours par son titre (« Relis l'encadré « Dans quel ordre calculer ? » »). Jamais la réponse ni une partie de la réponse. En feuille 2, qui se fait sans le cours, il n'y renvoie pas.
- **Deux niveaux, facultatifs** (ajouté le 01/12/2026 avec [US-52](us/US-52.md)) : après `[plus simple]`, comme une explication ; le premier niveau s'affiche après le 1er essai, le second après le 2e.
- **Ce qui s'affiche**, sur le résultat et sur la feuille de l'essai suivant, sous chaque question à revoir : le retour de la correction s'il y en a un, puis l'indice de l'exercice ; sans indice d'exercice, l'indice du type de question.
- **L'indice du type de question** reste celui d'aujourd'hui en feuille 1, qui ne nomme que ce que toute fiche de cours a (livré le 01/12/2026, voir plus haut : un seul libellé pour toutes les fiches, plutôt qu'un indice qui change selon que la fiche a un encadré « Méthode »). En feuille 2, il ne parle pas du cours (libellés dans [US-52](us/US-52.md)).
- **Il ne quitte le serveur qu'avec le résultat**, comme aujourd'hui l'indice générique : jamais avec la feuille du premier essai.

Les feuilles à reprendre en premier : celles des 14 chapitres sans « Méthode », puis les exercices les plus souvent à revoir, que les réponses en base permettront de repérer.

### Ce qui se vérifie

- Une question à revoir dans un exercice qui a un indice affiche cet indice ; dans un exercice sans indice, l'indice de son type.
- Dans un chapitre sans encadré « Méthode », aucun indice ne parle d'un encadré « Méthode ».
- Le test des fiches échoue si un indice contient une réponse attendue d'un champ de son exercice (la même vérification que pour le retour de l'IA).
- L'indice n'apparaît ni dans la feuille du premier essai envoyée au navigateur, ni dans le PDF.

## 3. Les identifiants des questions et des encadrés

### Ce qui existe

- **Une question** se nommait `M01-f1-ex3-c` : le chapitre, la feuille, le rang de l'exercice, le **rang du champ** dans l'exercice. La règle de rédaction : après le déploiement, on ajoutait un champ à la fin de l'exercice, jamais au milieu. Depuis US-52, l'identifiant est écrit dans la marque (« Ce qui est décidé », plus bas).
- **Une réponse** garde l'identifiant et une copie du libellé de la question (`answers.question_label`) : l'historique du parent reste lisible même si la fiche change.
- **Un encadré** se nomme `M05-c3` (rang dans la fiche de cours) ; un « pas compris » garde une copie de son titre (`confusions.box_label`).
- **Le test des fiches** vérifie qu'un identifiant n'est pas en double, pas qu'il est resté le même.

### Ce qui peut se passer

Les fiches sont écrites avec une IA, sans relecture systématique (US-35), et les signalements (US-38) vont les faire corriger. Un champ ajouté au milieu d'un exercice décale les identifiants de ceux qui suivent. Pour une feuille déjà travaillée :

- l'historique ne bouge pas : chaque réponse garde le libellé de sa question ;
- **un essai en cours** retrouve ses réponses sous le mauvais champ (enregistrées au fil de la saisie, US-07) ;
- **un essai suivant** recopie et verrouille une réponse juste sur une question que l'élève n'a pas faite (US-09) ;
- plus tard, compter les questions les plus souvent à revoir mélangerait deux questions.

Un encadré ajouté au milieu d'un cours ne gêne que le regroupement des « pas compris » : le parent lit le titre copié.

### Ce qui est décidé

**Remplacé le 02/12/2026** par l'utilisateur ([US-52](us/US-52.md)) : chaque question porte un identifiant explicite, écrit dans sa marque et repris par le corrigé (`[nombre ex3-c]`, `ex3-c = 17`). Il ne dépend plus du rang : insérer ou réordonner une question ne décale rien. Les identifiants actuels sont gardés tels quels. La vérification du libellé reste, comme filet ; une lecture n'efface plus la réponse masquée (lot 5). Ce qui suit est la décision du 30/11/2026.

Décidé par specs le 30/11/2026, sans changement pour l'élève ni pour le parent hors du cas rare d'une fiche corrigée pendant qu'il la fait :

- **On garde les identifiants par rang.** Ils sont lisibles, ce sont les références des PDF et des consignes de rédaction, et un identifiant écrit dans chaque marque alourdirait 2 000 champs pour un cas rare.
- **Le serveur vérifie le libellé.** Quand il reprend une réponse d'un essai en cours, ou qu'il recopie une réponse juste dans l'essai suivant, il compare le libellé copié au libellé actuel de la question. S'ils diffèrent, la fiche a changé : la réponse n'est pas reprise, le champ revient vide et n'est pas verrouillé. L'élève la retape ; rien d'autre ne change.
- **La règle de rédaction reste** : un champ s'ajoute à la fin de l'exercice, un exercice à la fin de la feuille.
- **Les encadrés** gardent leur rang : la copie du titre suffit.

### Ce qui se vérifie

- Une feuille modifiée (un champ inséré dans l'exercice 2) pendant qu'un élève la remplit : à son retour, les champs de l'exercice 2 dont le libellé a changé sont vides ; les autres réponses sont là.
- Une feuille modifiée entre l'essai 1 et l'essai 2 : une réponse juste dont le libellé a changé n'est ni recopiée ni verrouillée.
- Le détail des essais (US-31) montre toujours le libellé tel qu'il était quand l'élève a répondu.

## Les décisions à prendre

**D6 · Ce qui rend une rédaction juste.** ✅ **Décidée le 01/12/2026** par l'utilisateur, telle que la consigne de l'IA l'applique : **juste si la réponse contient tous les éléments « Attendu »**, avec ses mots ; une forme « Accepté » est juste, une erreur « À revoir » ne l'est pas. C'est prévisible pour l'élève, et le retour peut dire précisément où chercher ce qui manque. L'autre option, « la bonne idée générale », plus indulgente mais variable d'une correction à l'autre, est écartée.

**D7 · L'orthographe et la longueur dans une zone de rédaction.** Recommandation : **ne pas les compter**, sauf si « Attendu » les cite. L'orthographe se travaille et se corrige par règle dans les champs courts (F08 accords, F09 homophones, F22 réécriture, F23 dictée) ; la compter dans chaque rédaction ferait échouer un élève avec un TDAH sur ce qu'on ne lui demande pas. Une longueur exigée (« 4 à 6 lignes », pour s'entraîner à la rédaction du brevet) s'écrit dans « Attendu ».

**D8 · Un indice par exercice ou par question.** Recommandation : **par exercice**, comme proposé ci-dessus ; un indice par question pourra s'ajouter plus tard aux questions qui en ont besoin, repérées par les réponses en base.

## Ce qui reste à faire

- **content** : les consignes de rédaction sont au format de US-52 (le bloc `::: correction`, les critères « Attendu / Accepté / À revoir » de chaque zone, `::: indice`), sans la phrase sur les zones « hors note en attendant l'IA » ; chaque zone a son « Attendu » depuis le lot 9 de [US-52](us/US-52.md). Restent les indices, en commençant par les 14 chapitres sans « Méthode » (point 14 du [chantier de contenu](chantiers-de-contenu.md#mettre-les-feuilles-au-format-de-us-52)).
- **dev** : [US-52](us/US-52.md), livrée le 02/12/2026, a apporté [le format des exercices](format-exercices.md) et [le format du corrigé](format-corrige.md), la vérification du libellé, le test des fiches (dont la zone sans partie dans le corrigé ou sans « Attendu »), les critères de chaque zone pour l'IA et l'indice d'exercice ou de question (D8). Reste, après la décision D7, la consigne de l'IA (D6 y est déjà). Faits le 01/12/2026 : l'indice générique qui ne nomme que ce qui existe (avec US-51), le jeu d'essai de l'IA et `pnpm eval:ai`.
