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

## Où ranger les fichiers

```
chapitres/3eme-2026-2027/                le parcours : un programme et une année
  maths.md                               la liste des chapitres prévus en maths
  maths/M05-calcul-litteral/             un dossier par chapitre : <CODE>-<nom-court>
    cours.md  exercices-1.md  exercices-2.md  corrige.md
    figures/                             SVG et images du chapitre
    1-cours.pdf  2-exercices-1.pdf  …    générés par `pnpm pdf`, ne pas modifier à la main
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
- **Des personnages variés** dans les énoncés : prénoms divers, filles et garçons.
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
- **En tête de feuille, seulement ce qui vaut pour toute la feuille** : calculatrice autorisée ou non, données utiles. Une consigne sur la forme des réponses (« écris les étapes ») va sur l'exercice concerné : un champ simple n'attend que le résultat, seule une zone de calcul reçoit des étapes.
- **Des consignes faisables à l'écran comme sur papier.** Pas de « entoure », « souligne », « relie », « colorie » ou « dessine » : ces gestes n'existent pas dans un formulaire. On écrit plutôt « écris le mot », « coche la bonne réponse », « recopie le verbe ».
- **Un champ par réponse attendue.** Chaque question est repérée par une lettre (`a)`, `b)`…) ou un numéro (`1.`, `2.`), dans l'ordre. Une question qui attend deux réponses a deux champs.
- **Une zone de calcul est suivie d'un champ de résultat** qui porte la réponse attendue : `$A =$ [...=-11]`, `Donc $BC =$ [...=7,5] cm`. Les étapes de la zone attendent l'IA ; le résultat, lui, est noté tout de suite. Une conclusion oui/non se coche : `☐ oui ☑ non`.
- Pas de question ouverte sans réponse précise possible, sauf en rédaction (`[lignes N]`), qui est corrigée par l'IA à partir du corrigé.

### Les champs

| Marque | Ce qu'elle devient | Pour |
|---|---|---|
| `[...]` | un champ texte | un nombre, un mot, une courte réponse ; la réponse attendue s'écrit dedans : `[...=17]` |
| `[...=$…$]` | un champ mathématique, avec un clavier de maths à l'écran | une expression : puissance, racine, calcul littéral (voir « Les expressions ») |
| `[cadre N]` | une zone de calcul de N lignes ; en maths, une ligne par étape au clavier de maths | un calcul en plusieurs étapes |
| `[lignes N]` | une zone de rédaction de N lignes | une phrase ou un paragraphe |
| `☐` | une case à cocher | un choix ; les cases d'une même ligne (ou d'une même ligne de tableau) vont ensemble ; la bonne s'écrit `☑` |
| une cellule de tableau vide | un champ | un tableau à compléter |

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

La comparaison est faite par une règle :

- **Un nombre** se compare en valeur : `4,5`, `4.5` et `4,50` sont justes pour `[...=4,5]`. Les espaces des milliers et le signe `−` sont acceptés.
- **Une fraction** (`[...=2/3]`) se compare telle quelle : `4/6` n'est pas juste pour `2/3`. Pour accepter une forme non simplifiée, l'ajouter avec `|`.
- **Un mot ou une courte réponse** : sans tenir compte des majuscules, des espaces en trop, du type d'apostrophe ni du point final. Les accents comptent : une autre orthographe acceptée s'ajoute avec `|`.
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

Les zones de calcul (`[cadre N]`) et de rédaction (`[lignes N]`) n'ont pas de réponse dans la marque : elles seront corrigées par l'IA à partir du corrigé. En attendant, elles ne comptent pas dans la note.

Une feuille sans réponses attendues n'est pas corrigée automatiquement : l'élève est renvoyé au corrigé.

## Le corrigé

Il est lu par l'élève à l'écran, après la réussite ou le 3e essai, et par le parent. On écrit donc pour l'élève : on tutoie, on explique.

- **Une partie par feuille** : `# Feuille 1`, puis `# Feuille 2`. Le site découpe le corrigé à cet endroit.
- **Les mêmes exercices, dans le même ordre**, avec les mêmes numéros : `## Exercice 1 : …`.
- **Pour chaque question** : la réponse, puis l'étape ou la raison qui y mène, en une ligne. Pour une rédaction : une réponse modèle, puis ce qu'elle doit contenir (les mots clés, les idées attendues). C'est à partir de ces éléments que l'IA corrige.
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
[figure nom 60mm]                 figures/nom.svg du chapitre (largeur facultative)
[image nom.jpg 80mm]              figures/nom.jpg du chapitre (largeur facultative)
<p class="legende">…</p>          légende sous une image
```

- **Formules** : LaTeX entre `$…$`. Virgule décimale `{,}` (`$3{,}5$`), multiplication `\times`, division `\div`, fractions `\dfrac{a}{b}`.
- **Frise chronologique** (histoire) : décrire les événements dans `figures/frise.json`, puis `python3 scripts/figures/frise.py` (voir le README à la racine).
- **Typographie** : guillemets « … », espace avant `:` `;` `?` `!`, apostrophe ’ ou '.

## Avant de dire qu'un chapitre est fini

1. `pnpm pdf <CODE>` (par exemple `pnpm pdf M05`) : aucun ⚠️, chaque fiche de cours et d'exercices tient sur une page.
2. Relire les quatre fiches avec cette liste :
   - le cours a 2 à 4 parties titrées, un exemple corrigé, un piège, un « À retenir » de 3 à 5 points ;
   - chaque feuille va du facile au type brevet (⭐), avec des consignes faisables à l'écran ;
   - chaque exercice, sauf le ⭐, commence par un exemple résolu ;
   - chaque champ a sa réponse dans le corrigé, aux mêmes numéros ;
   - le ton : tutoiement, rien de culpabilisant, pas de pression.
3. `pnpm maquette`, puis ouvrir `docs/02-maquettes/index.html` : le chapitre apparaît dans le ciel, et sa feuille se remplit à l'écran.
4. Cocher le chapitre dans la liste de la matière.
