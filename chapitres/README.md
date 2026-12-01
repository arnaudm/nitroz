# Écrire un chapitre

Les consignes de rédaction des fiches : à suivre pour tout nouveau chapitre et à relire avant de modifier une fiche existante. Elles valent pour le site (où tout se fait à l'écran) et pour les PDF imprimables.

## Ce qu'est un chapitre

Un chapitre est l'unité de travail : un code (`M05`), un cours, deux feuilles d'exercices, un corrigé, et trois étoiles à gagner.

| Fiche | Fichier | Quand l'élève s'en sert |
|---|---|---|
| Fiche de cours | `cours.md` | au début de la première séance du chapitre ; l'encadré « À retenir » sert de rappel avant de refaire une feuille ou de réviser |
| Feuille 1 | `exercices-1.md` | juste après le cours (1re étoile), puis une semaine plus tard pour la révision (3e étoile) |
| Feuille 2 | `exercices-2.md` | deux jours après, **sans regarder le cours** (2e étoile) |
| Corrigé | `corrige.md` | montré à l'élève après la réussite d'une feuille (80 %) ou après son 3e essai, et consultable par le parent |

**Les mots** : la *fiche de cours*, la *feuille* (d'exercices), l'*exercice* (une partie numérotée d'une feuille), la *question* (un champ à remplir), le *corrigé*. On dit « M01, feuille 2, exercice 3 », jamais « exercices 2 ».

**Les références** : une seule écriture, la même dans le pied de page des PDF, sur le site et en base. Minuscules, tirets, sans accent.

| Ce qu'elle désigne | Référence |
|---|---|
| la fiche de cours | `M01-cours` |
| une feuille | `M01-f1`, `M01-f2` |
| un exercice | `M01-f1-ex3` |
| une question | `M01-f1-ex3-c` |
| le corrigé d'une feuille | `M01-f1-corrige`, `M01-f2-corrige` |

La lettre d'une question est le **rang de son champ** dans l'exercice, pas la lettre imprimée : une question à deux champs en prend deux (`a)` → `-a` et `-b`). Ajouter un champ au milieu d'un exercice décale donc les suivants : après le déploiement, on ajoute à la fin.

## Où ranger les fichiers

```
chapitres/3eme-2026-2027/                le parcours : un programme et une année
  maths.md                               la liste des chapitres prévus en maths
  maths/M05-calcul-litteral/             un dossier par chapitre : <CODE>-<nom-court>
    cours.md  exercices-1.md  exercices-2.md  corrige.md
    figures/                             SVG et images du chapitre
    1-cours.pdf  2-exercices-1.pdf  …    générés par `pnpm pdf`, ne pas modifier à la main ;
                                         le corrigé donne un PDF par feuille : 8-corrige-1.pdf, 9-corrige-2.pdf
```

- **Le code** vient de la liste de la matière (`maths.md`) : M pour maths, F français, H histoire, G géographie, E EMC, P physique-chimie, S SVT, T technologie. On ne renumérote jamais un chapitre existant, car les réponses des élèves y sont rattachées.
- **Le nom du dossier** : le code, puis quelques mots en minuscules, sans accents, reliés par des tirets.
- **La liste de la matière** donne l'ordre conseillé et la priorité. Quand un chapitre est écrit, on coche sa colonne « État ».
- **Le programme de référence** de chaque matière et les épreuves sont dans [`brevet-2027.md`](3eme-2026-2027/brevet-2027.md). Le programme change d'une année à l'autre : on écrit pour le parcours du dossier.

## Le ton

On écrit pour un élève de 3ème qui a du mal à se concentrer, parfois avec un TDAH. Chaque mot doit l'aider à commencer et à continuer.

- **On tutoie.** Phrases courtes, verbes simples, une idée par phrase.
- **On décrit, on ne juge pas.** « À revoir », jamais « faux » ou « erreur ». « La feuille reviendra », jamais « tu dois refaire ».
- **Pas de pression.** Pas de « vite », pas de « attention ! », pas de compte à rebours. La durée d'une feuille est indicative (« environ 15 min »).
- **Du concret.** Un exemple tiré de la vie de tous les jours (argent, pizza, ascenseur, température) vaut mieux qu'une définition abstraite.
- **Le vocabulaire du brevet** est donné et expliqué, pas évité : l'élève doit le reconnaître le jour de l'examen.
- **Des personnages variés** dans les énoncés : prénoms divers, filles et garçons. Un rôle négatif (jugé, puni, qui se trompe, qui triche) ne reçoit jamais un prénom qui renvoie à une origine : on le décrit par son rôle (« une commerçante », « un élève ») pour ne nourrir aucun stéréotype.
- On écrit « 3ème » pour la classe.

## La fiche de cours

Elle tient sur **une page A4** : `pnpm pdf` affiche ⚠️ si elle déborde.

- **2 à 4 parties**, titrées `## 1. …`, `## 2. …`. Leurs titres sont repris sur le site (« Au programme : Les priorités opératoires · Les nombres relatifs · Les fractions ») : un titre court et parlant, sans verbe conjugué.
- **Des blocs courts**, chacun dans un encadré dont le type donne la couleur, la même dans toutes les fiches :

| Encadré | Sert à |
|---|---|
| `::: definition` | définir un mot ou une notion |
| `::: methode` | donner les étapes à suivre, numérotées |
| `::: exemple` | montrer un exemple corrigé |
| `::: astuce` | donner un moyen de retenir ou d'aller plus vite |
| `::: piege` | signaler les erreurs les plus fréquentes |
| `::: retenir` | résumer l'essentiel, en fin de fiche |

- **Au moins un exemple corrigé**, étape par étape (dans une méthode, ou dans un encadré `exemple`).
- **Un encadré « Piège »** avec les deux ou trois erreurs que font vraiment les élèves.
- **Un encadré « À retenir » pour finir, de 3 à 5 points.** Il sert de rappel avant la feuille quand l'élève refait le chapitre : il doit se suffire à lui-même.
- Peu de texte en dehors des encadrés : une phrase d'introduction au plus par partie.

### Les explications « Explique-moi comme si j'avais 5 ans »

Un encadré du cours peut avoir une explication, écrite juste après lui dans un bloc `::: explication`. Sur le site, une bulle sur l'encadré l'ouvre ; le PDF ne l'imprime pas.

```markdown
::: methode Dans quel ordre calculer ?
…
:::

::: explication
Un calcul, c'est comme une recette : on ne met pas le gâteau au four avant d'avoir mélangé.

[plus simple]

D'abord les boîtes, ensuite les ×, à la fin les +.
:::
```

- **« Dit autrement »** : le premier niveau, avec des mots simples et un exemple de tous les jours (argent, recette, trajet).
- **« Encore plus simple »** : après `[plus simple]`, facultatif. Une ou deux phrases à retenir.
- Pas d'explication sur l'encadré « À retenir » : il résume déjà la fiche.
- Le bloc suit directement son encadré, dans la même colonne s'il y en a.

## Les feuilles d'exercices

Une feuille est un **formulaire à l'écran** : chaque champ à remplir est une question, corrigée automatiquement. Elle tient aussi sur **une page A4** pour l'impression.

- **Durée** : environ 15 min pour la feuille 1, 20 min pour la feuille 2 (dans l'en-tête, `duree`).
- **2 à 4 exercices**, titrés `## Exercice 1 : …`. Ces titres sont repris sur le site comme étapes de la séance (« Exercice 1 · Échauffement : les priorités ») : court, parlant, souvent un verbe à l'infinitif (« Trouver le sujet », « Calculer l'hypoténuse »).
- **Du plus simple au plus difficile.** Le premier exercice est un échauffement : l'élève doit réussir vite. Le dernier, marqué ⭐ dans son titre, est dans le style du brevet.
- **La feuille 1** applique directement le cours. **La feuille 2** vérifie, deux jours plus tard, ce qui est resté : pas de question qui demande de relire le cours, et des énoncés différents de la feuille 1.
- **Une consigne courte par exercice, avec un verbe d'action** : calcule, écris, complète, coche, choisis, explique, justifie. Elle dit ce qu'on écrit dans le champ : « Écris seulement le résultat », « Écris les étapes, une par ligne ».
- **Un exemple résolu en tête de chaque exercice**, juste après la consigne : l'élève voit exactement ce qu'on attend dans le champ. L'exemple n'est pas une des questions. Seul l'exercice ⭐ n'en a pas : il reste au format du brevet.
- **L'exemple a la forme exacte de la réponse attendue** : ce que l'élève écrirait dans le champ, ni plus ni moins. Une lettre si le champ attend une lettre, une fraction irréductible si le champ attend une fraction irréductible, le groupe entier si le champ attend un groupe recopié. Exemples :
  - histoire (relier une date à un événement par sa lettre) : `*Exemple :* août 1914 → **E**`, la lettre E étant dans la liste des événements, plutôt que « août 1914 → début de la guerre (pas dans la liste) » ;
  - maths : `*Exemple :* $\dfrac{10}{14} = \dfrac{5}{7}$` quand les champs attendent `[...=2/3]` ;
  - français (recopier le sujet) : `*Exemple :* Le chien du voisin **aboie**. → Le chien du voisin`, le groupe entier comme dans les champs.
- **En tête de feuille, seulement ce qui vaut pour toute la feuille** : calculatrice autorisée ou non, données utiles. Une consigne sur la forme des réponses (« écris les étapes ») va sur l'exercice concerné : un champ simple n'attend que le résultat, seule une zone de calcul reçoit des étapes.
- **Des consignes faisables à l'écran comme sur papier.** Pas de « entoure », « souligne », « relie », « colorie » ou « dessine » : ces gestes n'existent pas dans un formulaire. On écrit plutôt « écris le mot », « coche la bonne réponse », « recopie le verbe ».
- **Pas de case dessinée à remplir** (`\boxed{}`, `▢` dans une formule) : on ne peut rien y écrire à l'écran. Chaque trou est un vrai champ, au besoin une expression : `$DF =$ [...=$\sqrt{100}$] $=$ [...=10] cm`.
- **Les QCM sont bienvenus** (`☐`/`☑`), même là où le brevet n'en pose pas : rapides à faire et corrigés sans ambiguïté.
- **Un champ par réponse attendue.** Chaque question est repérée par une lettre (`a)`, `b)`…) ou un numéro (`1.`, `2.`), dans l'ordre. Une question qui attend deux réponses a deux champs.
- **Une zone de calcul est suivie d'un champ de résultat** qui porte la réponse attendue : `$A =$ [...=-11]`, `Donc $BC =$ [...=7,5] cm`. Les étapes de la zone sont corrigées par une règle ou par l'IA (voir « Les zones de calcul et de rédaction ») ; le résultat, lui, est noté tout de suite. Une conclusion oui/non se coche : `☐ oui ☑ non`.
- **Chaque question est corrigée automatiquement**, par une règle ou par l'IA. Un champ court porte sa réponse exacte (`[...=17]`, `☑`). Une réponse qui ne peut pas s'écrire sous une forme exacte (une phrase, un exemple au choix de l'élève, une justification) va dans une zone de rédaction `[lignes N]`, corrigée par l'IA à partir de la réponse modèle du corrigé. Jamais de `[...]` sans réponse.
- **Choisir, puis justifier.** Quand une question demande un choix et sa justification, le choix va dans une case ou un champ, corrigé par une règle, et seule la justification va en `[lignes N]`, corrigée par l'IA. De même, plusieurs informations exactes demandées ensemble (nature, lieu, date d'un document) prennent chacune leur champ. Exemples :
  - physique-chimie : `Le fusible fond-il ? ☐ oui ☑ non. Justifie en comparant deux valeurs.` puis `[lignes 2]` ;
  - SVT : `Cette personne est : ☑ une fille ☐ un garçon. Justifie ta réponse à l'aide du document.` puis `[lignes 2]` ;
  - histoire, plutôt que « Cette photo montre-t-elle la guerre de position ou la guerre totale ? Justifie. » en `[lignes 2]` : `Cette photo montre : ☑ la guerre de position ☐ la guerre totale`, puis `Justifie avec un élément de la photo :` et `[lignes 2]` ;
  - histoire, plutôt que « Nature du document ? Où et quand a-t-il été pris ? » en `[lignes 2]` : trois lignes de liste, `- Nature : [...=photographie|photo]`, `- Lieu : [...=Somme|bataille de la Somme]`, `- Date (mois et année) : [...=juillet 1916]`, la consigne disant la forme attendue. Un champ par ligne : chacun a ainsi son propre libellé.
- **Une consigne qui ne laisse qu'une réponse juste.** Elle dit la forme attendue : « donne la fraction irréductible », « arrondis au dixième », « arrondis au mètre, par excès », « en cm ». On ne compte juste que la réponse exacte : `|` sert à des écritures équivalentes d'une même réponse (une autre orthographe admise, `0,5|1/2` quand la consigne ne fixe pas l'écriture), jamais à tolérer une erreur comme un arrondi fait trop tôt.

### Les champs

| Marque | Ce qu'elle devient | Pour |
|---|---|---|
| `[...]` | un champ texte | un nombre, un mot, une courte réponse ; la réponse attendue s'écrit dedans : `[...=17]` |
| `[...=$…$]` | un champ mathématique, avec un clavier de maths à l'écran | une expression : puissance, racine, calcul littéral (voir « Les expressions ») |
| `[cadre N]` | une zone de calcul de N lignes : une zone de texte où l'élève tape une étape par ligne, au clavier ordinaire (`*` ou `x` pour ×, `/` ou `:` pour ÷) ; le clavier de maths ne s'ouvre pas dans une zone de calcul, seulement dans un champ `[...=$…$]` | un calcul en plusieurs étapes |
| `[lignes N]` | une zone de rédaction de N lignes | une phrase ou un paragraphe |
| `☐` (ou `□`) | une case à cocher | un choix ; la bonne s'écrit `☑` ; les cases d'un même groupe vont ensemble (voir « Les cases à cocher ») |
| une cellule de tableau vide | un champ | un tableau à compléter |

### Les cases à cocher

Les cases forment **un groupe** quand elles sont dans le même bloc : la même **ligne de tableau**, le même **élément de liste** ou le même **paragraphe**. Un groupe est une question ; il a au moins une `☑`. Le libellé du groupe est la première cellule de sa ligne de tableau, sinon le texte de son paragraphe ou de son élément de liste.

- **Sur une ligne** : `d) Même $R$ : si $I$ double, $U$ double. ☑ vrai ☐ faux` (physique-chimie), `e) Je l'aide pour qu'il ☐ réussit ☑ réussisse.` (français).
- **Dans un tableau**, une ligne par question : `| a) Elle regarde **la mer**. | ☑ | ☐ |` (français, COD ou COI), `| a) Lyon | ☐ | ☐ | ☐ | ☑ |` (géographie, quel fleuve).
- **En colonne**, une option par ligne : chaque ligne, sauf la dernière, finit par `\` (un retour à la ligne dans le même paragraphe). Sans `\`, ce sont des paragraphes séparés ; écrites en liste (`- ☐ …`), ce sont des éléments séparés : dans les deux cas, chaque option devient un groupe à elle seule.

  ```markdown
  1. Le meilleur montage pour tester l'eau :\
  ☐ 10 plants sans engrais, arrosés une fois par semaine\
  ☑ 10 plants sans engrais, arrosés chaque jour\
  ☐ 10 plants avec engrais, arrosés chaque jour, à l'ombre
  ```

  (SVT ; de même en EMC : « La bonne réaction : » suivi de trois options.)
- **Deux questions, deux blocs** : deux QCM dans le même paragraphe n'en font qu'un. On les sépare par une ligne vide, ou on les met dans deux éléments de liste ou deux lignes de tableau.
- **Plusieurs bonnes réponses** : la consigne le dit (« Coche les deux facteurs qui changent », « Coche toutes les contraintes du sujet »). L'élève voit les mêmes cases dans tous les cas : sans la consigne, il ne peut pas savoir qu'il en faut plusieurs.
- Un champ et des cases peuvent partager un paragraphe : `Résistance abîmée, de $0{,}6$ $\Omega$ : $I =$ [...=20] A. Le fusible fond-il ? ☑ oui ☐ non` fait deux questions, le champ puis le groupe.

### Les tableaux

- **Pas de première cellule d'en-tête vide** : chaque colonne est nommée. Le libellé d'une cellule à compléter se fait de sa ligne et de son en-tête de colonne (« maison · Classe »), et un lecteur d'écran lit l'en-tête. `| Phrase | Vrai | Faux |` (histoire), `| Situation | Autorisé | Interdit |` (EMC), `| Groupe en gras | COD | COI |` (français), plutôt que `| | Vrai | Faux |`.
- **Une ligne par question** : la première cellule la nomme (`a) 1915`, `b) Bordeaux`).
- Dans une cellule, le `|` qui sépare des formes acceptées s'écrit `\|` (voir « Les réponses attendues »).

### Les zones de calcul et de rédaction

**Une zone suit toujours une phrase qui la nomme.** Le libellé d'une zone `[cadre N]` ou `[lignes N]` est le bloc écrit juste au-dessus d'elle : c'est ce que lisent le parent dans l'historique, le lecteur d'écran, et l'IA qui la corrige (« Question (rédaction) : … »). Une zone placée juste après un tableau prend tout le texte du tableau comme libellé ; en tête de colonne, après `[colonne]`, elle n'en a pas (« Question 3 »).

| Matière | À éviter | Mieux |
|---|---|---|
| histoire, géographie (vrai ou faux) | un tableau vrai/faux, puis `[lignes 2]` | le tableau, puis `Corrige ici les phrases fausses :` (ou `Corrige une phrase fausse :`), puis `[lignes 2]` |
| maths | `[colonne]`, puis `[cadre 2]` en haut de la colonne | `[colonne]`, puis `Tes étapes :`, puis `[cadre 2]` |
| EMC | `> « Article premier. … »`, puis `[lignes 2]` | la citation, puis `1\. Que veut dire « … » ? Explique avec tes mots.`, puis `[lignes 2]` |

**Une zone de rédaction est corrigée par l'IA**, à partir de l'énoncé de l'exercice et de sa partie du corrigé (voir « Le corrigé »).

**La longueur demandée et la zone se répondent** : la zone a au moins le plus grand nombre de lignes demandé. « Rédige 8 à 10 lignes » (développement construit en histoire ou en géographie) va avec `[lignes 10]`, « Rédige 6 à 8 lignes » (EMC, français) avec `[lignes 8]`. Si la page manque de place, on réduit la demande, pas la zone.

**Une zone de calcul est corrigée par une règle quand elle porte sur une seule expression numérique nommée**, sinon par l'IA. La règle vérifie que chaque membre de chaque ligne vaut l'expression : des étapes exactes, regroupées ou sautées, sont justes ; une égalité fausse est à revoir, avec la ligne à vérifier ; l'énoncé recopié seul, le résultat seul, ou l'énoncé suivi directement du résultat sont à revoir. La règle trouve l'expression de deux façons :

1. **La ligne juste au-dessus de la zone ne contient que l'expression**, éventuellement précédée de la lettre de la question (`e)`) ou d'un nom en majuscule (`A =`), et suivie de `:`. Il peut y avoir plusieurs zones dans l'exercice, chacune sous sa ligne.

   ```markdown
   $A = -3 + 4 \times (-2)$          ← maths : la ligne, puis la zone, puis le résultat

   [cadre 1]

   $A =$ [...=-11]

   e) $30 - 2 \times (4 + 6) \div 5$ :

   [cadre 2]

   Résultat : [...=26]
   ```

   En physique-chimie : `$M = 0{,}8 \times 250 + 120$` (la masse en grammes d'un flacon de 120 g rempli de 250 mL d'huile), puis `[cadre 2]`, puis `$M =$ [...=320] g`. Pas de mot sur cette ligne (« Calcule… », « en grammes ») ni de fraction `\dfrac` : dans ces deux cas, c'est la façon 2 qui s'applique.
2. **L'énoncé de l'exercice nomme une seule expression** (`Calcule $A = \dfrac{2}{3} + \dfrac{1}{3} \times \dfrac{5}{2}$ en détaillant les étapes.`) **et l'exercice n'a qu'une zone de calcul.** L'exemple de l'exercice ne nomme pas d'autre expression.

Dans les deux cas :
- **le nom est une seule lettre majuscule** (`A`, `B`, `M`) : `$m = …$` ou `$E_c = …$` n'est pas reconnu, et la zone part à l'IA ;
- **l'expression a au moins deux opérations** (`$A = 3 + 4 \times 5$`, `$M = 0{,}8 \times 250 + 120$`), pour qu'une étape existe entre l'énoncé et le résultat. Sur une seule opération (`$A = 0{,}8 \times 250$`), « 0,8 × 250 = 200 » serait à revoir ; une division seule (`$A = 12 \div 1{,}2$`) part à l'IA. Un calcul d'une seule opération se fait donc dans un champ simple (`$0{,}8 \times 250 =$ [...=200]`) ;
- **l'expression ne contient que des nombres** : pas de lettre (`$U = R \times I$`), pas d'unité dans la formule.

Les calculs posés à part (« 4 + 6 = 10 » puis « 2 × 10 = 20 »), les formules avec des lettres, les conversions et les problèmes en plusieurs questions passent par l'IA, qui suit le fil à partir du corrigé.

### Les réponses attendues

La réponse attendue s'écrit **dans la marque du champ**, au plus près de sa question. Le site s'en sert pour corriger ; elle n'est jamais montrée à l'élève, ni imprimée dans le PDF.

| Marque | Réponse attendue |
|---|---|
| `[...=17]` | le champ attend `17` |
| `[...=4,5\|4.5]` | plusieurs formes acceptées, séparées par `\|` |
| `[...=$x^2+7x+12$]` | le champ attend l'expression écrite en LaTeX entre `$`, comme les formules de la fiche |
| `[...~$x^2+6x+9$]` | toute écriture égale convient (`~` au lieu de `=`) |
| `☑` | la bonne case ; elle s'affiche `☐` comme les autres. Plusieurs `☑` dans un groupe : il faut toutes les cocher, et seulement elles |
| `[...=nom]` dans une cellule | une cellule à compléter et corriger ; une cellule laissée vide sans marque reste facultative et n'est pas corrigée |

Dans une cellule de tableau, le `|` qui sépare les formes acceptées s'écrit `\|` : `| a) | [...=pronom personnel\|pronom] |`. Un `|` seul couperait la cellule.

La comparaison est faite par une règle :

- **Un nombre** se compare en valeur : `4,5`, `4.5` et `4,50` sont justes pour `[...=4,5]`. Les espaces des milliers et le signe `−` sont acceptés. L'unité écrite juste après le champ est acceptée dans la réponse (`92 %`, `92%` ou `92` pour `[...=92] %`), avec ou sans espace, `cm3` pour `cm³`, `euros` pour `€` ; une autre unité est à revoir (US-47). Inutile donc d'ajouter `92|92 %`. Les unités reconnues sont dans `api/app/features/study-sessions/units.ts` : ContentTest signale une unité absente, à faire ajouter par le développement.
- **Une fraction** (`[...=2/3]`) se compare telle quelle : `4/6` n'est pas juste pour `2/3`. La consigne dit donc si la fraction doit être irréductible ; si elle ne le dit pas, ajouter les autres écritures avec `|`.
- **Un mot ou une courte réponse** : sans tenir compte des majuscules, des espaces en trop (ni de ceux autour de `; , : % < > =` : `1;2;3` vaut `1 ; 2 ; 3`), du type d'apostrophe ni du point final. Une liste se compare dans l'ordre : la consigne dit lequel (« dans l'ordre croissant »). Les accents comptent, sauf sur une majuscule : « Etat » et « ETAT » valent « État », mais « etat » est à revoir. « oe » vaut « œ » : « coeur » est juste. Une autre orthographe acceptée s'ajoute avec `|`.
- **Un article devant un mot** (le, la, les, l', un, une, des, du, de la, de l') : hors français, l'élève peut en ajouter un devant une réponse attendue écrite sans. « les tranchées » est juste pour `[...=tranchée|tranchées]`, « l'armistice » pour `[...=armistice]`, « le 11 novembre 1918 » pour `[...=11 novembre 1918]`. La réponse attendue s'écrit donc **sans article** ; ses autres formes (pluriel, synonyme) s'ajoutent avec `|`. Une réponse attendue écrite avec son article l'exige (`[...=la fibre]` quand la consigne demande deux mots). L'article ne s'enlève jamais à un nombre, à une lettre seule (`[...=A]`) ni à une réponse qui n'est qu'un article (`[...=le]`). **En français, la règle ne s'applique pas** : l'article y est souvent l'objet de la question (homophones « a » / « l'a », pronoms, groupe nominal à recopier) ; chaque forme acceptée s'écrit avec `|`.
- **Une réponse presque juste** (US-51) reste à revoir, mais son indice le dit, à la place de l'indice habituel : « Presque ! Vérifie les accents. » quand seuls les accents ou les cédilles diffèrent (« tranchees » pour `[...=tranchée|tranchées]` en histoire, « Pyrenees » pour `[...=Pyrénées]` en géographie) ; « Presque ! Vérifie l'orthographe. » pour une lettre en trop, en moins, remplacée ou deux lettres inversées dans un mot d'au moins 5 lettres (« armistise », « photosyntèse » pour `[...=photosynthèse]` en SVT), ou un trait d'union remplacé par une espace (« Sainte Hélène »). Jamais en français, où l'orthographe est souvent l'objet de la question ; jamais sur un nombre, une fraction, une expression ou une lettre seule. Conséquence pour la rédaction : **une faute d'orthographe ne s'ajoute jamais en variante avec `|`** ; elle serait comptée juste, alors que l'indice suffit à la faire corriger.
- **Une expression** (`[...=$x^2+7x+12$]`) se compare dans la même écriture, à l'ordre près : voir ci-dessous.

### Les expressions

En maths, dès qu'une réponse n'est pas un simple nombre (une puissance, une racine, une expression avec $x$), la réponse attendue s'écrit en LaTeX entre `$` : `[...=$x^2+7x+12$]`. Le champ devient un champ mathématique : quand l'élève le touche, un clavier de maths s'ouvre (x, y, x², xⁿ, √, fraction, chiffres, opérations), et ce qu'il tape s'affiche comme dans le cahier. Un nombre seul garde un champ simple : `[...=17]`.

**La réponse doit avoir la même écriture que la réponse attendue, à l'ordre près.** C'est la forme qui est évaluée : développer, factoriser, réduire.

| Réponse attendue | Juste | À revoir |
|---|---|---|
| `[...=$x^2+7x+12$]` (développer) | `x²+7x+12`, `12+7x+x²` | `(x+3)(x+4)` : pas développée ; `x²+3x+4x+12` : pas réduite |
| `[...=$x(x+3)$]` (factoriser) | `x(x+3)`, `(x+3)x`, `(3+x)×x` | `x²+3x` : pas factorisée |
| `[...=$(x+5)(x-5)$]` | `(x−5)(x+5)` | `x²−25` |
| `[...=$-4x+12$]` | `12−4x` | `−4(x−3)` |
| `[...=$7x$]` (réduire) | `7x`, `7×x` | `3x+4x` |

Ne comptent pas :
- l'ordre des termes d'une somme et des facteurs d'un produit ;
- les espaces, le × écrit ou sous-entendu (`3x`, `3×x`), le signe `−` ou `-`, la virgule ou le point décimal ;
- les parenthèses qui ne changent rien (`(3x)+2`).

Comptent :
- la forme : une somme n'est pas un produit, une expression non réduite n'est pas réduite ;
- les fractions, qui se comparent telles quelles, comme dans un champ simple ;
- les puissances : `x×x` n'est pas `x²`. Une autre forme acceptée s'ajoute avec `|` : `[...=$x^2$|$x\times x$]`.

**Quand n'importe quelle écriture égale convient**, la marque prend `~` au lieu de `=` : `[...~$x^2+6x+9$]`. La réponse est alors comparée au sens mathématique : `(x+3)²` et `x²+6x+9` sont justes. Exemple : « Écris le résultat du programme en fonction de $x$. »

La réponse attendue ne contient ni `]` ni `|` : la racine cubique et la valeur absolue ne sont pas au programme de 3ème.

Les zones de calcul (`[cadre N]`) et de rédaction (`[lignes N]`) n'ont pas de réponse dans la marque : une zone de calcul sur une expression numérique nommée est corrigée par une règle, les autres zones par l'IA à partir du corrigé (voir « Les zones de calcul et de rédaction » et « Le corrigé »).

Toutes les feuilles portent leurs réponses : un champ `[...]`, une case ou une cellule à compléter sans réponse attendue n'est pas noté, c'est une erreur de rédaction. Le test des fiches le vérifie (voir « Avant de dire qu'un chapitre est fini »).

## Le corrigé

Il est lu par l'élève à l'écran, après la réussite ou le 3e essai, et par le parent. On écrit donc pour l'élève : on tutoie, on explique.

- **Une partie par feuille** : `# Feuille 1`, puis `# Feuille 2`. Le site et `pnpm pdf` découpent le corrigé à cet endroit : un PDF par feuille (`8-corrige-1.pdf`, `9-corrige-2.pdf`), donné dès que la feuille est faite.
- **Les mêmes exercices, dans le même ordre**, avec les mêmes numéros : `## Exercice 1 : …`.
- **Chaque question sous son numéro ou sa lettre**, ceux qu'imprime la feuille (`a)`, `1.`) : la réponse, puis l'étape ou la raison qui y mène, en une ligne.
- **Chaque zone, `[lignes N]` comme `[cadre N]`**, a sous son numéro une réponse modèle (une solution modèle pour un calcul), puis ces lignes, chacune ouverte par son mot :
  - **« Attendu : »**, obligatoire : ce sans quoi la réponse est à revoir, que l'on peut vérifier dans la réponse (une idée, un mot du cours, un élément du document, une étape de méthode). Pour une zone de calcul : ce qui rend les étapes justes. Le résultat final n'y est jamais exigé : il est noté dans son propre champ ;
  - **« Accepté : »**, quand il y a lieu : ce qui est juste sans être dans le modèle (une autre formulation, une date moins précise, une autre méthode). Pour une zone de calcul, toujours : des étapes exactes, regroupées ou sautées, sont justes ; la solution modèle n'est pas une liste d'étapes obligatoires ;
  - **« À revoir : »** : les erreurs qui rendent la réponse fausse. Obligatoire pour une zone de calcul (priorité, signe, formule inversée, unité oubliée dans une conversion), conseillé pour une rédaction (la notion voisine confondue, l'élément absent du document).

  C'est à partir de ces lignes que l'IA corrige. Elle reçoit la partie du corrigé de l'exercice ; l'encadré de fin de feuille ne part qu'avec le dernier exercice. Une erreur qu'elle doit reconnaître s'écrit dans « À revoir », pas seulement dans « Erreurs fréquentes à surveiller ».

  ```markdown
  1. C'est une **photographie** prise en **juillet 1916**, dans une tranchée, pendant la **bataille de la Somme**.
     Attendu : la nature (photographie), le lieu (la Somme, en France) et la date.
     Accepté : « 1916 » sans le mois ; « photo ».
     À revoir : un autre type de document, un lieu ou une date absents.
  ```

  ```markdown
  - e) $30 - 2 \times 10 \div 5 = 30 - 4 = 26$
    Attendu : des étapes exactes qui calculent la parenthèse d'abord, puis la multiplication et la division, et la soustraction en dernier.
    Accepté : des étapes regroupées (« $30 - 4$ ») ; la division avant la multiplication ($10 \div 5 = 2$, puis $2 \times 2$).
    À revoir : commencer par $30 - 2 = 28$.
  ```

  La première vient d'histoire (une rédaction), la seconde de maths (une zone de calcul) ; en SVT, en physique-chimie, en EMC ou en français, le bloc est le même. Une zone qui sert plusieurs questions (« Tes calculs » pour les questions 1 à 3) a un seul bloc. Si le bloc ne suit pas directement sa question, il la nomme : « Attendu (e) : … ».
- **Un modèle de rédaction en plusieurs paragraphes** (développement construit, rédaction de français, réponse argumentée en EMC) sépare ses paragraphes par une ligne vide. Sans elle, le Markdown les fusionne en un seul bloc, et l'élève ne voit plus le plan qu'on lui demande.
- **Un encadré pour le parent** (`::: astuce Pour le parent`) s'adresse au parent en le vouvoyant. Il ne contient rien que l'élève ne doive pas lire : il s'affiche dans le corrigé de l'élève, et il part à l'IA avec l'exercice.
- **Pour finir chaque feuille**, un encadré `::: piege Erreurs fréquentes à surveiller`.

## La syntaxe

En-tête de chaque fiche (rien d'autre) :

```markdown
---
titre: Calculs de base : priorités, relatifs, fractions
duree: 15 min          # feuilles d'exercices uniquement
---
```

Le même titre dans les quatre fichiers du chapitre.

```markdown
::: definition                    le titre par défaut est celui du type d'encadré
Texte, formules $a^n$, virgule décimale $3{,}5$.
:::

::: methode Titre personnalisé
1. Première étape
2. Deuxième étape
:::

::::colonnes
Colonne de gauche
[colonne]
Colonne de droite
::::

*Exemple :* $3^2 = 9$             exemple résolu, en tête d'exercice
a) $2^4 =$ [...]                  champ à remplir
[cadre 4]                         zone de calcul (4 lignes)
[lignes 3]                        zone de rédaction (3 lignes)
☐ vrai ☑ faux                     cases à cocher (☑ la bonne ; □ vaut ☐)
Option A\                         \ en fin de ligne : retour à la ligne dans le même
Option B                          paragraphe (QCM en colonne, voir « Les cases à cocher »)
[saut]                            saut de page dans le PDF (rien à l'écran) ; une fiche de
                                  cours ou une feuille tient sur une page, il n'y sert pas
[figure nom 60mm]                 figures/nom.svg du chapitre (largeur facultative)
[image nom.jpg 80mm]              figures/nom.jpg du chapitre (largeur facultative)
<p class="legende">…</p>          légende sous une image
```

- **Formules** : LaTeX entre `$…$`. Virgule décimale `{,}` (`$3{,}5$`), multiplication `\times`, division `\div`, fractions `\dfrac{a}{b}`.
- **Frise chronologique** (histoire) : décrire les événements dans `figures/frise.json`, puis `python3 scripts/figures/frise.py` (voir le README à la racine).
- **Typographie** : guillemets « … », espace avant `:` `;` `?` `!`, apostrophe ’ ou '.

## Avant de dire qu'un chapitre est fini

1. `pnpm pdf <CODE>` (par exemple `pnpm pdf M05`) : aucun ⚠️, chaque fiche de cours et d'exercices tient sur une page.
2. `cd api && npx mocha --reporter spec test/features/tracks/ContentTest.ts` (moins d'une seconde, sans base ; `pnpm test` le lance aussi) : il lit chaque chapitre comme le site et signale un champ sans réponse attendue, un groupe de cases sans `☑`, une expression que le correcteur ne sait pas lire, une marque non reconnue, une feuille sans sa partie `# Feuille N` dans le corrigé, un chapitre absent de la liste de sa matière.
3. Relire les quatre fiches avec cette liste :
   - le cours a 2 à 4 parties titrées, un exemple corrigé, un piège, un « À retenir » de 3 à 5 points ;
   - chaque feuille va du facile au type brevet (⭐), avec des consignes faisables à l'écran ;
   - chaque exercice, sauf le ⭐, commence par un exemple résolu, à la forme exacte de la réponse attendue ;
   - chaque zone suit une phrase qui la nomme (jamais directement un tableau, une citation ou un début de colonne), et une longueur demandée (« 8 à 10 lignes ») tient dans sa zone ;
   - un choix se coche, seule sa justification va en `[lignes N]` ;
   - aucun tableau n'a de première cellule d'en-tête vide ;
   - chaque champ a sa réponse dans le corrigé, aux mêmes numéros ; chaque zone a son « Attendu », et ses « Accepté » et « À revoir » quand il y a lieu (toujours pour une zone de calcul) ;
   - les paragraphes d'un modèle de rédaction sont séparés par une ligne vide ;
   - le ton : tutoiement, rien de culpabilisant, pas de pression.
4. `pnpm maquette`, puis ouvrir `docs/02-maquettes/index.html` : le chapitre apparaît dans le ciel, et sa feuille se remplit à l'écran.
5. Cocher le chapitre dans la liste de la matière.
