# Le format d'un corrigé

Ce que doit contenir un fichier `corrige.md` : comment vérifier chaque réponse de l'élève, question par question, et ce que lisent l'élève et le parent après la correction. C'est la référence du format, avec [le format d'une feuille d'exercices](format-exercices.md), qui dit ce que l'élève voit et saisit.

- **Comment bien écrire un corrigé** (ton, explications, réponses modèles) : les [consignes de rédaction](../../chapitres/README.md).
- **Les décisions** qui ont fixé ce format : [US-52](us/US-52.md).

## Le principe

**Le corrigé dit exactement comment vérifier chaque réponse. Le site n'en déduit rien.**

Le corrigé a deux parties, qui ne se mélangent pas :

- **Ce qui sert à corriger** : dans chaque exercice, un bloc `::: correction`, une entrée par question, sous l'identifiant de la question (`ex2-c`). Une entrée donne la réponse attendue et ses variantes, les règles de comparaison, la bonne option d'un choix, la cible d'un calcul, les critères de l'IA. Le site lit ce bloc ; il ne l'affiche jamais tel quel.
- **Ce qui s'affiche** : tout le reste. L'explication de chaque exercice (la réponse, puis la raison ; la réponse modèle d'une rédaction), les « Erreurs fréquentes à surveiller », l'encadré « Pour le parent ».

Les règles ne dépendent de rien d'autre que de l'entrée : ni de la matière, ni de la forme de la réponse, ni de la place de la question. Une règle qui n'est pas écrite ne s'applique pas, sauf les valeurs par défaut données ici, les mêmes pour toutes les matières.

## La structure

```
# Feuille 1                                pas d'en-tête : le titre du chapitre est celui de la fiche de cours

Texte d'introduction (facultatif)          affiché en tête de la feuille corrigée

## Exercice 1                              une partie par exercice de la feuille, au même numéro, sans titre

::: correction                             ce qui sert à corriger : une entrée par question
ex1-a = 17
…
:::

<explication de l'exercice>                ce qui s'affiche, sous l'exercice

## Exercice 2
…

::: pour-le-parent                         facultatif, n'importe où dans la feuille
…
:::

::: erreurs-frequentes                     un par feuille, à la fin
…
:::

# Feuille 2
…
```

- **Une partie par feuille**, `# Feuille 1` puis `# Feuille 2`, dans cet ordre. Le site et le PDF découpent le corrigé à cet endroit.
- **Pas d'en-tête.** Le corrigé ne recopie pas le titre du chapitre : il vient de la fiche de cours (`titre:` de `cours.md`), pour le site comme pour l'en-tête du PDF du corrigé. Un en-tête `---` en tête du corrigé fait échouer le test (vérification 15).
- **Une partie par exercice**, `## Exercice N`, au numéro de l'exercice dans la feuille, **sans titre** : l'exercice se désigne par sa référence, et son titre est celui de la feuille (décidé par l'utilisateur le 02/12/2026). `## Exercice 2 : Le vocabulaire` fait échouer le test (vérification 15). Il y a autant de parties que d'exercices dans la feuille, dans le même ordre (vérification 15).
- **Un bloc `::: correction` par exercice**, juste sous `## Exercice N`, avec une entrée pour chaque question de l'exercice, et seulement elles (vérification 12). L'ordre des entrées est libre ; on suit l'ordre de la feuille.
- **L'explication** de l'exercice suit le bloc : tout ce qui est écrit jusqu'au titre suivant, sauf les encadrés `pour-le-parent` et `erreurs-frequentes`.
- **`::: erreurs-frequentes`** : exactement un par feuille, à la fin de sa partie (vérification 15). Le site l'affiche sous le titre « Erreurs fréquentes à surveiller ».
- **`::: pour-le-parent`** : autant qu'il faut, où l'on veut dans la partie de la feuille. Le site l'affiche sous le titre « Pour le parent ». Il vouvoie l'adulte.
- Ces deux encadrés ont leur propre marque : le site les reconnaît par elle, plus par leur titre.

## Le bloc de correction

### Les entrées

Une entrée commence en début de ligne par l'identifiant de sa question, tel qu'il est écrit dans la marque de la fiche. Sa forme dépend du format déclaré par la fiche :

```
<identifiant> = <forme> | <forme> | … {<options>}      nombre, fraction, expression, texte
<identifiant> = <élément> ; <élément> ; … {<options>}  liste ; un élément peut avoir ses variantes : a | b
<identifiant> = <option>                               choix
<identifiant> = <option> ; <option> ; …                choix-multiple
<identifiant>                                          calcul ou rédaction, corrigés par l'IA
<identifiant> cible $…$                                calcul vérifié par la règle
<identifiant> hors note                                rédaction qui n'est pas corrigée
  Attendu : …                                          les critères d'une zone : sous son entrée,
  Accepté : …                                          deux espaces en tête, une ligne chacun
  À revoir : …
```

- Le format n'est pas répété dans le corrigé : c'est celui de la marque. Le test vérifie que l'entrée lui correspond (vérification 13).
- Des lignes vides peuvent séparer les entrées. Rien d'autre n'est permis dans le bloc : une ligne qui n'est ni une entrée, ni un critère sous une zone, fait échouer le test (vérification 12).

### Les formes acceptées

- **`|` sépare les formes acceptées** d'une réponse, avec ou sans espaces autour. Une seule suffit pour que la réponse soit juste.
- **La première forme est celle qu'on affiche** : dans la feuille corrigée ([US-48](us/US-48.md)), « Réponse : 5/6 ». On écrit donc d'abord la forme qu'on veut montrer.
- **Une forme ne contient jamais `|`.** Dans une liste et un choix multiple, `;` sépare les éléments ; ailleurs, `;` fait partie de la réponse.
- **Les variantes listent les écritures qu'on accepte** (une autre orthographe admise, un pluriel, `0,5 | 1/2` quand la consigne ne fixe pas l'écriture, un synonyme), jamais une erreur que la question vérifie, comme un arrondi fait trop tôt ou l'orthographe d'un mot en français.
- **Une variante que les règles acceptent déjà** est en trop : `4,5 | 4.5`, `tranchée | une tranchée` avec `{article}`, `70 | 70 %` avec `{unité %}` (vérification 1).

### Comment accepter plusieurs écritures

On liste les écritures acceptées, séparées par `|` : `ex3-a = tranchée | tranchées`. C'est le moyen principal, le même dans toutes les matières (décidé par l'utilisateur le 02/12/2026) : ce qui est listé est juste, ce qui ne l'est pas est à revoir.

Le site ignore toujours, sans qu'on l'écrive : la casse, les espaces en trop, le type d'apostrophe, le point final, et `oe` pour `œ` (le détail dans « `texte` »).

**Les accents comptent, et ne se listent pas.** Une réponse qui ne diffère d'une forme acceptée que par ses accents est à revoir, et reçoit d'office « Presque ! Vérifie les accents. » à la place de l'indice habituel : « tranchees » pour `tranchée | tranchées`. Elle n'est jamais juste : « ou » pour « où » ne passe pas. On n'écrit donc pas `tranchees` en variante (vérification 1). Une majuscule sans accent reste juste : « Etat » pour « État ».

**Quand l'accent est l'objet de la question**, la remarque donnerait la réponse : « ou » pour `où` deviendrait juste au 2e essai sans que l'élève ait fait le test du remplacement. L'option `{accents}` coupe alors la remarque : `ex1-f = où {accents}`. La réponse aux accents près reste à revoir, avec l'indice habituel. On l'écrit pour les homophones (où/ou, là/la, dû/du, sûr/sur), et pour un participe passé que l'accent distingue d'un verbe conjugué (mangé/mange) (décidé par l'utilisateur le 02/12/2026).

Deux options évitent de lister à la main ce qui se répète :
- `{article}` accepte un article devant la réponse (« la tranchée », « les tranchées ») : inutile d'écrire chaque article en variante ;
- `{presque}` n'accepte rien de plus : une réponse à une lettre près (une lettre en trop, manquante ou changée) reste à revoir, mais reçoit « Presque ! Vérifie l'orthographe. » au lieu de l'indice habituel ([US-51](us/US-51.md)). Les accents n'en ont pas besoin : ils sont traités d'office.

Sans option, une réponse texte s'écrit exactement, à ces règles de base près.

### Les options

Entre accolades, à la fin de la ligne, après une espace, séparées par des virgules : `ex3-a = armistice {article, presque}`. Une formule `$…$` se termine avant elles. Liste fermée ; une option inconnue, ou qui ne s'applique pas au format, fait échouer le test (vérification 9).

| Option | Formats | Effet | Sans elle |
|---|---|---|---|
| `{unité U}` | nombre, fraction, expression, liste | l'élève peut écrire `U` après la valeur ; plusieurs écritures se séparent par `\|` : `{unité millions d'années \| millions}`. La première est l'unité imprimée juste après le champ dans la fiche (vérification 17) | une unité écrite après la valeur la rend à revoir |
| `{±T}` | nombre | juste à `T` près, dans l'unité de la réponse : `{±2}`, `{±0,5}` ; seulement pour une valeur lue sur une figure ou une image de l'exercice | la valeur exacte |
| `{toute écriture}` | expression | toute écriture de même valeur est juste | la même écriture, à l'ordre près |
| `{casse}` | texte, liste | les majuscules comptent : `Co` n'est pas `CO` | sans casse |
| `{article}` | texte, liste | un article ajouté devant la réponse est accepté | refusé |
| `{accents}` | texte, liste | une réponse aux accents près ne reçoit pas « Presque ! Vérifie les accents. » : elle reste à revoir, avec l'indice habituel ; quand l'accent est l'objet de la question (où/ou, là/la, mangé/mange) | la remarque sur les accents |
| `{presque}` | texte | une réponse à une lettre près reçoit « Presque ! Vérifie l'orthographe. » ; les accents sont traités sans option | l'indice habituel |
| `{dans l'ordre}`, `{sans ordre}` | liste | l'un des deux, **obligatoire** | — |

Les options s'écrivent aussi longues qu'il faut : `ex1-a = 120 {±2, unité bpm}`.

## La vérification, format par format

Pour toutes les réponses : une question laissée vide empêche de valider la feuille, sauf la correction d'une ligne de tableau. Une réponse est juste, à revoir, ou hors note (elle ne compte pas dans la note : une rédaction que l'IA n'a pas pu corriger, une ligne vraie d'un tableau).

### `nombre`

**Les formes** : un nombre décimal (`17`, `4,5`, `−3`, `12 000`) ou une fraction écrite (`1/2`). La première est un nombre décimal ; une fraction ne vient qu'en variante.

**La comparaison** :
- un nombre se compare **en valeur** : `4,5`, `4.5` et `4,50` sont justes pour `4,5` ; les espaces (aussi entre les milliers) ne comptent pas ; `−`, `–` et `-` valent le signe moins ; `+3` vaut `3` ;
- une fraction se compare **telle qu'écrite** (voir `fraction`) : `2/4` n'est pas juste pour `1/2` ;
- avec `{±T}`, une valeur à `T` près au plus est juste : pour `120 {±2}`, 118 et 122 sont justes, 123 est à revoir. Le test refuse `{±T}` dans un exercice sans `[figure …]` ni `[image …]` (vérification 9) : un résultat calculé n'a pas de tolérance ;
- avec `{unité U}`, l'élève peut écrire l'unité après le nombre, avec ou sans espace, sans tenir compte de la casse : « 92 % », « 92% » et « 92 » sont justes pour `92 {unité %}`. Les écritures au clavier d'une unité connue du site valent l'unité : `cm3` et `cm^3` pour `cm³`, `m2` pour `m²`, `euro` et `euros` pour `€`, `ohm` pour `Ω`, `octet` pour `o`, `jours` pour `jour`, `ans` pour `an`. Une autre unité est à revoir : « 92 cm » pour `{unité %}`. La première écriture de `U` est l'unité imprimée juste après le champ dans la fiche : sans unité imprimée, pas de `{unité}` (vérification 17). Le test signale aussi un champ suivi d'une unité connue du site sans `{unité}` (vérification 16).

**Ce qui s'affiche** : la première forme, sans l'unité (elle est déjà imprimée).

### `fraction`

**Les formes** : une fraction `a/b` d'entiers, éventuellement signée (`5/6`, `-3/2`). Un nombre décimal peut venir en variante (`1/4 | 0,25`).

**La comparaison** : telle qu'écrite, aux espaces et à l'écriture du signe moins près. `4/6` n'est pas juste pour `2/3`, et `3/-2` ne l'est pas pour `-3/2`. La consigne dit donc si la fraction doit être irréductible ; si elle ne le dit pas, les autres écritures s'ajoutent en variantes. Options : `{unité U}`.

### `expression`

**Les formes** : une expression LaTeX entre `$` (`$x^2+7x+12$`, `$\sqrt{100}$`, `$4x+7=17$`), ou un nombre décimal (`$10^3$ | 1000`), dans l'ordre où on veut les afficher. Une forme ne contient ni `]` ni `|` : la valeur absolue s'y écrit `\lvert x-3 \rvert` (l'élève tape `|x-3|`), l'infini `\infty`.

**La comparaison, par défaut : la même écriture, à l'ordre près.** C'est la forme qui est évaluée : développer, factoriser, réduire.

| Réponse attendue | Juste | À revoir |
|---|---|---|
| `$x^2+7x+12$` (développer) | `x²+7x+12`, `12+7x+x²` | `(x+3)(x+4)` : pas développée ; `x²+3x+4x+12` : pas réduite |
| `$x(x+3)$` (factoriser) | `x(x+3)`, `(x+3)x`, `(3+x)×x` | `x²+3x` |
| `$(x+5)(x-5)$` | `(x−5)(x+5)` | `x²−25` |
| `$-4x+12$` | `12−4x` | `−4(x−3)` |
| `$7x$` (réduire) | `7x`, `7×x` | `3x+4x` |

- Ne comptent pas : l'ordre des termes d'une somme et des facteurs d'un produit ; les espaces ; le × écrit ou sous-entendu (`3x`, `3×x`) ; `−` ou `-` ; la virgule ou le point décimal ; les parenthèses qui ne changent rien (`(3x)+2`).
- Comptent : la forme (une somme n'est pas un produit, une expression non réduite n'est pas réduite) ; les fractions, comparées telles qu'écrites ; les puissances (`x×x` n'est pas `x²` : l'autre écriture s'ajoute en variante, `$x^2$ | $x\times x$`).

**Avec `{toute écriture}`** : toute écriture de même valeur est juste. `(x+3)²` et `x²+6x+9` sont justes pour `$x^2+6x+9$ {toute écriture}` (« Écris le résultat du programme en fonction de $x$ »).

**Un nombre en variante** se compare en valeur, comme pour `nombre`, avec `{unité U}` s'il y en a une.

**Une réponse que la règle ne sait pas lire** est comparée par l'IA à la forme attendue, selon la même règle (même écriture, ou toute écriture) ; si l'IA ne répond pas, la question est hors note. Une forme attendue que la règle ne sait pas lire fait échouer le test (vérification 13).

**Ce qui s'affiche** : la première forme, rendue en formule.

### `texte`

**Les formes** : un texte, sans `|`.

**La comparaison, par défaut**. Avant de comparer, de chaque côté :
- les espaces qui se suivent n'en font qu'une, et celles autour de `; , : % < > = + - * / ( ) [ ] ! ?` ne comptent pas (`1;2` vaut `1 ; 2`, `[-2;5]` vaut `[ -2 ; 5 ]`, `n=n+1` vaut `n = n + 1`) ;
- le type d'apostrophe ne compte pas (`'` vaut `’`), les guillemets (`« » " “ ”`, et `'` quand il n'est pas une apostrophe entre deux lettres) sont retirés, `−` et `–` valent `-` ;
- un point ou un point d'exclamation final ne compte pas ;
- `oe` vaut `œ` : « coeur » est juste pour « cœur ».

Puis les deux textes se comparent lettre à lettre :
- **sans tenir compte de la casse** : « paris » est juste pour « Paris » ;
- **les accents comptent, sauf sur une majuscule** : « Etat » et « ETAT » sont justes pour « État », « etat » est à revoir ; une lettre accentuée là où la forme n'en a pas est à revoir ;
- **une réponse qui serait juste aux accents près** (accents et cédilles ignorés, avec ou sans l'article que `{article}` accepte) est à revoir, et reçoit « Presque ! Vérifie les accents. » à la place de l'indice habituel, sans option, dans toutes les matières (décidé par l'utilisateur le 02/12/2026). Jamais avec `{accents}`, ni pour une forme d'un seul caractère : « a » pour « à » est à revoir, avec l'indice habituel ;
- **les exposants et les indices** (`²`, `₂`, `⁺`), que l'élève écrit avec `formule` ([format des exercices](format-exercices.md#les-exposants-et-les-indices--formule)), sont des caractères comme les autres : ils se comparent tels quels, sans conversion ni normalisation qui ramènerait `₂` à `2`. Une forme qui en contient exige `formule` sur son champ (vérification 13). Un chiffre en indice ou en exposant reste un chiffre pour `{presque}` ;
- **un chiffre en indice** de la forme (`₀` à `₉`) accepte, à sa place, le même chiffre écrit normalement, avec ou sans `formule` : « CO2 » et « CO₂ » sont justes pour `CO₂` (décidé le 02/12/2026, sur la recommandation de specs : [US-52](us/US-52.md#décidé-par-specs)). Un exposant à la place de l'indice reste à revoir : « CO² » pour `CO₂`. Rien ne change ailleurs : « 106 » reste à revoir pour `10⁶`.

**Les options** :
- `{casse}` : les lettres se comparent telles qu'écrites, majuscules et accents compris (« co₂ » est à revoir pour `CO₂`) ; le reste de la comparaison ne change pas ;
- `{article}` : l'élève peut écrire un article devant la réponse : le, la, les, l', un, une, des, du, de la, de l'. « les tranchées » est juste pour `tranchée | tranchées`, « l'armistice » pour `armistice`, « le 11 novembre 1918 » pour `11 novembre 1918`. L'article n'est jamais accepté devant une forme qui est un nombre, une lettre seule (`A`), qui a déjà son article (`la fibre` l'exige) ou qui n'est qu'un article (`le`) ;
- `{presque}` : une réponse à revoir reçoit, à la place de l'indice habituel, « Presque ! Vérifie l'orthographe. » quand, accents non comptés, une lettre est en trop, en moins, remplacée, ou deux lettres voisines inversées, dans un mot d'au moins 5 lettres de la forme (« armistise », « photosyntèse »), ou qu'un trait d'union est remplacé par une espace (« Sainte Hélène »). Jamais quand la différence porte sur un chiffre, ni pour une forme d'un seul caractère ou qui est un nombre. Avec `{article}`, la réponse est aussi regardée sans son article. La réponse reste à revoir : la note ne bouge pas.

**Sans option, la réponse s'écrit exactement** (décidé par l'utilisateur le 02/12/2026) : sans article ajouté, sans « Presque ! Vérifie l'orthographe. » ; une réponse aux accents près reste à revoir avec sa remarque, comme partout. C'est ce qu'il faut quand l'orthographe ou l'article sont l'objet de la question (homophones, accords, pronoms, groupe à recopier, formule de tableur, nom d'un segment) ; quand c'est l'accent lui-même (où/ou, mangé/mange), on ajoute `{accents}`. Quand seul le sens compte (un mot du vocabulaire d'histoire, un nom de lieu, un organe), on écrit `{article, presque}`.

**Ce qui s'affiche** : la première forme.

### `liste`

**Les formes** : des éléments séparés par `;`, chacun avec ses variantes séparées par `|` : `charbon | houille ; acier`. Un élément écrit comme un nombre se compare en valeur (comme `nombre`, avec `{unité U}`), comme une fraction tel qu'écrit, sinon comme un `texte` (avec `{casse}` et `{article}`). `{presque}` n'existe pas pour une liste. Une liste qui serait juste aux accents près de ses éléments texte est à revoir, avec « Presque ! Vérifie les accents. », sauf avec `{accents}`.

**L'ordre, obligatoire** :
- `{dans l'ordre}` : chaque élément donné se compare à l'élément attendu à la même place ;
- `{sans ordre}` : chaque élément attendu est donné une fois, dans n'importe quel ordre ; un élément donné deux fois est à revoir.

**Comment l'élève sépare ses éléments** (décidé le 02/12/2026) :
1. si sa réponse contient un `;` ou un retour à la ligne, seuls ceux-là séparent : « Sciences et techniques ; Arts » donne deux éléments ;
2. sinon, une virgule et le mot « et » séparent, sauf une virgule entre deux chiffres, qui est une virgule décimale : « 1,5, 2 » donne « 1,5 » et « 2 » ; « 3,2 » est un seul nombre ; « 3, 2 » en donne deux.

Il faut autant d'éléments que dans le corrigé : un de trop ou de moins rend la réponse à revoir.

Un élément attendu qui contient lui-même « et » ou une virgule (« pignon et crémaillère ») n'est reconnu que si l'élève sépare par `;` : la consigne le demande alors (« sépare tes réponses par un point-virgule »).

**Exemples** : pour `charbon ; acier {dans l'ordre, article}`, « charbon et acier », « le charbon, l'acier » et « du charbon et de l'acier » sont justes, « acier et charbon » est à revoir. Pour `États-Unis ; Royaume-Uni {sans ordre, article}`, « Royaume-Uni et États-Unis » est juste, « États-Unis » seul ou « États-Unis ; États-Unis » sont à revoir. Pour `-3 ; -1 ; 2 {dans l'ordre}`, « −3 ; −1 ; 2 » et « -3, -1, 2 » sont justes.

**Ce qui s'affiche** : la première forme de chaque élément, jointes par « ; ».

### `choix` et `choix-multiple`

**La réponse** : le nom de la bonne option (`choix`), ou les noms des bonnes options séparés par `;` (`choix-multiple`), tels que la fiche les donne : l'en-tête de la colonne dans un tableau, sinon le texte qui suit le rond ou la case ([format des exercices](format-exercices.md#les-choix)). Les espaces en trop ne comptent pas ; le reste s'écrit à l'identique, formules comprises.

- Un `choix` désigne exactement une option ; un `choix-multiple`, au moins une. Un nom qui ne correspond à aucune option de son groupe, ou à plusieurs, fait échouer le test (vérification 13).
- **Juste** : exactement les bonnes options cochées, aucune autre. Un choix unique n'enregistre qu'une option (l'API refuse deux options, 400) ; une réponse à deux options enregistrée avant le choix unique reste lisible, et à revoir.
- Les options se désignent par leur nom, mais une réponse se garde en base par le rang des options cochées : changer l'ordre des options d'une question, c'est en écrire une autre, avec un nouvel identifiant.

**Ce qui s'affiche** : la bonne option, marquée « bonne réponse » dans la feuille corrigée.

### `calcul`

Une zone de calcul se corrige **par la règle** quand son entrée donne une cible, **par l'IA** sinon. Ses critères sont toujours écrits : l'IA s'en sert quand la règle ne sait pas trancher.

**La cible** : `ex2-a cible $30 - 2 \times (4 + 6) \div 5$`, l'expression à calculer, en LaTeX, telle qu'elle est imprimée dans une formule `$…$` de l'énoncé de son exercice, aux espaces près (vérification 17). Des nombres seulement, et au moins une opération : une cible avec une lettre, sans opération ou que la règle ne sait pas lire fait échouer le test (vérification 9). Une formule avec des lettres (`$U = R \times I$`), une conversion, un problème en plusieurs questions n'ont pas de cible : l'IA suit le fil.

**La règle**, ligne par ligne. Chaque ligne se coupe à ses `=` ; un premier membre qui n'est qu'une lettre majuscule est un nom (`A = …`), pas une étape.
- **Une ligne dont les membres n'ont pas la même valeur** : à revoir, avec « La ligne « … » est fausse : vérifie-la. ».
- **Des membres qui valent tous la cible, dont au moins un est une étape** (ni la cible recopiée, ni un nombre seul) : juste. Des étapes exactes, regroupées ou sautées, sont justes.
- **Seulement la cible recopiée et le résultat** : à revoir, avec « Écris les étapes entre le calcul de départ et le résultat. » ; sauf quand la cible n'a **qu'une opération** entre deux nombres (`$0{,}8 \times 250$`, `$12 \div 1{,}2$`), où « 0,8 × 250 = 200 » est juste.
- **Seulement la cible recopiée** : à revoir, « Continue le calcul : recopier l'énoncé ne suffit pas. ».
- **Seulement le résultat** : à revoir, « Écris le calcul, puis son résultat. » pour une cible d'une seule opération, « Écris les étapes de ton calcul, pas seulement le résultat. » sinon.
- **La règle ne sait pas trancher** (une ligne qu'elle ne sait pas lire, une lettre, des calculs posés à part qui ne valent pas tous la cible, comme « 4 + 6 = 10 » puis « 2 × 10 = 20 ») : l'IA corrige, avec les critères.

Un nombre seul est un entier ou une fraction d'entiers. Le résultat final n'est jamais exigé dans la zone : il se saisit dans le champ qui la suit, noté à part.

**Les exposants** : la règle lit une puissance écrite `^` (« 3^2 »), et un exposant écrit en caractères, que la zone ait `formule` ou non : « 3² + 4² », « 10⁻³ ».

**Les critères** (voir « Les critères pour l'IA ») : « Attendu : » et « À revoir : » obligatoires (vérification 3), « Accepté : » toujours conseillé : des étapes exactes, regroupées ou sautées, sont justes ; la solution modèle n'est pas une liste d'étapes obligatoires.

### `rédaction`

Une zone de rédaction se corrige **par l'IA**, à partir de ses critères : « Attendu : » obligatoire (vérification 3), « Accepté : » et « À revoir : » quand il y a lieu.

**La correction d'une ligne de tableau** (vrai/faux, autorisé/interdit) :
- une ligne dont la phrase est fausse a une entrée normale, avec ses critères : la correction de l'élève est corrigée par l'IA ; laissée vide, elle est à revoir, sans appel à l'IA ;
- une ligne dont la phrase est vraie a l'entrée `ex2-d hors note` : rien à corriger, la zone n'est jamais notée, vide ou non.

Ce qui rend une ligne corrigée ou non est écrit dans son entrée, pas tiré de la colonne cochée.

## Les critères pour l'IA

Sous l'entrée d'une zone, une ligne par critère, ouverte par son mot, indentée de deux espaces :

```
ex3-d
  Attendu : un élément visible sur la photo qui montre des soldats enterrés (**tranchée**, abri, barbelés).
  Accepté : « les soldats ne bougent pas, ils attendent ».
  À revoir : un élément qui n'est pas sur la photo ; une définition de la guerre totale.
```

- **« Attendu : »** : ce sans quoi la réponse est à revoir, que l'on peut vérifier dans la réponse (une idée, un mot du cours, un élément du document, une étape de méthode). **Une rédaction est juste si elle contient tous les éléments « Attendu »**, avec ses mots, même plus courte, avec d'autres mots, des fautes d'orthographe ou une autre présentation (décision D6 du 01/12/2026). Pour une zone de calcul : ce qui rend les étapes justes ; le résultat final n'y est jamais exigé. L'adulte le lit dans la zone de sa feuille corrigée : il s'écrit pour être compris d'un parent, sans abréviation ni identifiant.
- **« Accepté : »** : ce qui est juste sans être dans la réponse modèle (une autre formulation, une date moins précise, une autre méthode).
- **« À revoir : »** : les erreurs qui rendent la réponse à revoir (la notion voisine confondue, l'élément absent du document, la priorité, le signe, la formule inversée). Une erreur que l'IA doit reconnaître s'écrit ici, pas seulement dans « Erreurs fréquentes ».
- **Les termes en gras** de « Attendu » (`**tranchée**`) sont les éléments que le retour de l'IA ne doit jamais citer à l'élève qui ne les a pas écrits (« Ce que l'IA doit taire »). On met en gras les réponses, pas les mots de liaison.
- Chaque critère tient sur une ligne, et chacun figure une fois au plus par entrée.
- L'orthographe et la longueur d'une rédaction ne comptent que si « Attendu » les cite (« au moins 4 lignes », « sans faute d'orthographe ») : décision D7 du 03/12/2026. Quand l'orthographe est l'objet de la question (un mot à écrire ou à accorder en français), « Attendu » le dit : sans cela, l'IA accepte « suprenante » pour *surprenante* (F01, feuille 2). Compter l'orthographe dans chaque rédaction ferait échouer l'élève sur ce qu'on ne lui demande pas ; elle se travaille par règle dans les champs courts (F08, F09, F22, F23).

**La réponse modèle** n'est pas un critère : elle s'écrit dans l'explication de l'exercice, sous le numéro imprimé de la question (« 3. Réponse modèle : … »), où l'élève la lit, et l'IA la reçoit avec l'explication.

### Ce que reçoit l'IA

Pour corriger une zone, et seulement elle :
- la consigne générale, la même pour toutes les feuilles ([ai-grading.ts](../../api/app/features/study-sessions/ai-grading.ts)) ;
- **l'énoncé de son exercice**, lu dans la fiche, telle que décrite dans [le format des exercices](format-exercices.md#ce-qui-part-et-vers-qui) : chaque champ en `[...]`, les options des choix avec `○` ou `☐`, les zones en `[zone de calcul]` ou `[zone de rédaction]`, l'exemple rempli, sans les indices ;
- **son entrée** : sa cible s'il y en a une, ses critères ;
- **l'explication de son exercice** : ce qui suit le bloc de correction, sans les encadrés `pour-le-parent` ni `erreurs-frequentes` ;
- **l'encadré `erreurs-frequentes` de la feuille**, quel que soit l'exercice ;
- pour une zone de calcul, la calculatrice (`calculatrice:` de la fiche) : avec elle, un calcul fait sans étape intermédiaire n'est pas un manque ;
- son format (zone de calcul ou rédaction), son libellé, la classe de l'élève (« 3ème »), la réponse de l'élève.

Jamais : les entrées des autres questions (leurs réponses, leurs critères), l'encadré `pour-le-parent`, le nom ni l'adresse de l'élève. Une zone sans « Attendu » (vérification 3, à reprendre) est corrigée avec l'explication seule.

Elle répond juste ou à revoir et, pour une réponse à revoir, une piste en une phrase adressée à l'élève, qui dit où chercher sans donner la réponse. Température 0, 20 secondes au plus, une nouvelle tentative ; sans réponse, la question est hors note et le résultat le dit ([US-22](us/US-22.md)).

**Le jeu d'essai** : 77 réponses d'élève avec leur verdict, dans `api/eval/ai-grading.cases.ts`, rejouées par `pnpm eval:ai [modèle,…]` (à la main, le service est payant). Un changement de consigne ou de modèle ne se déploie que s'il corrige comme attendu au moins 9 réponses sur 10.

### Ce que l'IA doit taire

Le serveur cache le retour de l'IA à l'élève, et affiche l'indice à sa place, s'il contient :
- une forme acceptée d'une question de son exercice, lue dans les entrées ;
- un terme en gras de l'« Attendu » de sa zone que l'élève n'a ni écrit ni lu dans l'énoncé ;
- le nom de la bonne option d'un choix de son exercice, comme mot entier ;
- une phrase, une proposition, une affirmation ou une case désignée par sa lettre (« la phrase d) », « la case B »).

Le retour reste enregistré tel quel : le parent le lit sans ce filtre dans le détail des essais ([US-31](us/US-31.md)).

## Ce qui s'affiche

### L'explication

L'explication d'un exercice s'adresse à l'élève : on le tutoie, on explique. Elle reprend chaque question sous sa lettre ou son numéro imprimés (`a)`, `2.`) : la réponse, puis la raison qui y mène, en une ligne. Pour une zone, la réponse modèle (une solution modèle pour un calcul). Plusieurs réponses courtes peuvent partager une ligne (« 1. poilus · 2. tranchée · 3. armistice »).

Une explication qui ne ferait que redire les réponses ne s'écrit pas : sur la feuille corrigée, chaque champ porte déjà sa réponse attendue et chaque choix sa bonne option. Un exercice sans explication n'a pas d'encadré « Corrigé de l'exercice N ».

- Elle est écrite en Markdown, avec les blocs de mise en page des fiches (formules, encadrés, tableaux, figures).
- **Un modèle de rédaction en plusieurs paragraphes** (développement construit, rédaction de français, réponse argumentée en EMC) sépare ses paragraphes par une ligne vide (vérification 6) : sans elle, le Markdown les fusionne en un seul bloc, et l'élève ne voit plus le plan qu'on lui demande.
- Elle ne dit rien que l'élève ne doive pas lire : ce qui s'adresse au parent va dans `::: pour-le-parent`.

### Pour qui, et quand

| | Élève | Adulte qui le suit | PDF du corrigé | IA (une zone) |
|---|---|---|---|---|
| **quand** | après la réussite de la feuille (80 %) ou son 3e essai ; avant, l'API répond 403 | quand l'élève a fait la feuille ([US-36](us/US-36.md)) ; avant, « Le corrigé de la feuille 2 s'affichera quand Léo l'aura faite. » | à côté des fiches | à la validation |
| texte avant le 1er exercice | en tête de la feuille | en tête | oui | non |
| première forme, bonne option | sous la question à revoir ou hors note ([US-48](us/US-48.md)) | dans le champ (US-48) | dans le champ ([US-49](us/US-49.md)) | non |
| autres formes, options, cible | jamais | jamais | jamais | la cible de sa zone |
| « Attendu » d'une zone | jamais (décidé par l'utilisateur le 02/12/2026) | dans la zone (décidé par l'utilisateur le 03/12/2026) | dans la zone | ceux de sa zone |
| « Accepté », « À revoir » | jamais | jamais | non | ceux de sa zone |
| explication de l'exercice | sous l'exercice | sous l'exercice | oui | celle de son exercice |
| `::: erreurs-frequentes` | en fin de feuille | en fin de feuille | oui | oui |
| `::: pour-le-parent` | jamais : il n'est pas envoyé au navigateur de l'élève | en fin de feuille | oui | jamais |
| `::: diagnostic` | jamais : il n'est pas envoyé au navigateur de l'élève | non | non | non |

Depuis [US-48](us/US-48.md), le corrigé est la feuille elle-même : l'élève y lit sa réponse à côté de la réponse attendue, l'adulte la réponse attendue dans chaque champ et l'« Attendu » dans chaque zone ; l'explication de chaque exercice suit l'exercice, dans un encadré « Corrigé de l'exercice N ». Depuis [US-49](us/US-49.md), le PDF du corrigé (`3-corrige-1.pdf`, `5-corrige-2.pdf`) imprime la feuille corrigée de l'adulte. Aucun n'affiche les blocs de correction.

## Le bloc de diagnostic

Un **bilan d'entrée** ([US-59](us/US-59.md)) est une feuille comme une autre, écrite dans `<parcours>/<matière>/bilan.md` avec son corrigé `bilan-corrige.md`. Ce qui le distingue : chaque exercice y porte un bloc `::: diagnostic`, qui dit vers quel chapitre du parcours renvoyer quand il n'est pas réussi.

```
::: diagnostic
chapitre: M0a
teste: les doubles et les paires qui font 10
budget: 5 s par question
:::
```

| Clé | Rôle | Obligatoire |
|---|---|---|
| `chapitre` | le code du chapitre mis en tête du parcours quand l'exercice n'est pas réussi ; il doit exister dans le parcours | oui |
| `teste` | ce que l'exercice vérifie, lu par le parent | oui |
| `budget` | le temps par question au-delà duquel une réponse juste est tenue pour reconstruite plutôt qu'automatique, écrit `N s par question` | non |

- **Le bloc ne part jamais vers le navigateur** : ni le chapitre visé, ni le budget. L'élève ne voit pas vers quoi son exercice renvoie, et aucun compte à rebours ne tourne.
- **Sans `budget`, rien n'est jugé sur la vitesse** dans cet exercice : seules les réponses fausses ou vides y remontent le chapitre. C'est le bon choix pour un exercice de raisonnement, où la lenteur ne veut rien dire.
- **Un exercice sans bloc ne remonte rien.** Un bilan se termine utilement par un exercice de ce genre, qui regarde sans classer.
- **Un même chapitre remonté par deux exercices ne l'est qu'une fois**, à sa première cause.

## Le test des fiches

Le test des fiches (`api/test/features/tracks/ContentTest.ts`, lancé par `pnpm test`) lit chaque feuille et son corrigé comme le site, et signale chaque problème avec le fichier, l'identifiant et la ligne.

- **Une erreur** fait toujours échouer le test : la fiche n'est pas lisible par le site, ou une question ne peut pas être corrigée.
- **Un défaut** fait échouer le test, sauf s'il figure dans `a-reprendre.tsv` (plus bas) : la fiche se lit et se corrige, mais elle est mal écrite.

Les bilans d'entrée y passent comme les autres fiches. Le test vérifie en plus que chaque `::: diagnostic` renvoie vers un chapitre qui existe dans le parcours : un renvoi vers un chapitre absent mènerait l'élève nulle part.

| N° | Ce qui est signalé | Fichier | Sorte |
|---|---|---|---|
| 1 | une forme acceptée que les règles de son entrée acceptent déjà par une autre : `4,5 \| 4.5`, `Paris \| paris`, une variante qui ne diffère d'une autre que par les accents (`croûte \| croute`), `tranchée \| une tranchée` avec `{article}`, `70 \| 70 %` avec `{unité %}`, `CO2 \| CO₂` (le chiffre en indice accepte le chiffre écrit normalement) | corrigé | défaut |
| 2 | une zone qui ne suit pas une phrase qui la nomme | fiche | défaut |
| 3 | une zone (hors `hors note`) sans « Attendu : » ; une zone de calcul sans « À revoir : » | corrigé | défaut |
| 4 | deux questions d'un exercice au même libellé | fiche | défaut |
| 5 | une longueur demandée plus grande que la zone | fiche | défaut |
| 6 | deux paragraphes d'un modèle de rédaction sans ligne vide entre eux : deux lignes de texte qui se suivent, hors liste, tableau et encadré, la première finissant par un point, sans `\` | corrigé | défaut |
| 7 | un exemple qui n'a pas la forme des réponses de son exercice | fiche et corrigé | défaut |
| 8 | un choix multiple dont l'exercice ne dit pas qu'il y a plusieurs réponses | fiche | défaut |
| 9 | une option inconnue, ou qui ne s'applique pas au format ; une liste sans `{dans l'ordre}` ni `{sans ordre}`, ou avec les deux ; `{±T}` dans un exercice sans figure ni image ; une cible illisible, avec une lettre ou sans opération | corrigé | erreur |
| 10 | un tableau dont la première cellule d'en-tête est vide | fiche | défaut |
| 11 | la syntaxe de la fiche ([format des exercices](format-exercices.md#ce-que-le-test-refuse-dans-une-fiche)) | fiche | erreur |
| 12 | une question sans entrée ; une entrée sans question ; une entrée dans la partie d'un autre exercice ; deux entrées pour un identifiant ; une ligne du bloc qui n'est ni une entrée ni un critère ; un critère sous une entrée qui n'est pas une zone ; un bloc `::: diagnostic` sans `chapitre:` ou sans `teste:`, dont le chapitre n'est pas un code, dont le budget est mal écrit, ou qui porte une clé inconnue | corrigé | erreur |
| 13 | une entrée qui ne correspond pas au format : une forme que son format n'admet pas (un mot dans un `nombre`, une expression dans une `fraction`), un `nombre` dont la première forme n'est pas un nombre décimal, une `fraction` dont la première forme n'est pas une fraction, une forme d'`expression` illisible, un `choix` qui ne désigne pas exactement une option, un nom d'option qui n'existe pas ; une forme de `texte` ou de `liste` qui contient un caractère en exposant ou en indice, sur un champ dont la marque n'a pas `formule` | fiche et corrigé | erreur |
| 14 | un indice qui contient une forme acceptée ou le nom d'une bonne option d'une question de son exercice ; un indice de question dont l'identifiant n'est pas une question de l'exercice | fiche | erreur |
| 15 | un en-tête `---` en tête du corrigé ; une feuille sans sa partie `# Feuille N` ; un exercice sans sa partie `## Exercice N`, ou une partie de trop ; un titre après le numéro (`## Exercice 2 : Le vocabulaire`) ; une feuille sans exactement un `::: erreurs-frequentes` | corrigé | erreur |
| 16 | un champ `nombre`, `fraction`, `expression` ou `liste` suivi, dans la fiche, d'une unité connue du site (`%`, `cm`, `€`…) sans `{unité}` dans son entrée | fiche et corrigé | défaut |
| 17 | ce que le corrigé recopie de la fiche et qui n'y est pas : une `cible $…$` qui ne figure pas, aux espaces près, dans une formule `$…$` de l'énoncé de son exercice ; un `{unité U}` dont la première écriture n'est pas imprimée juste après le champ (après une espace éventuelle, suivie d'une espace, d'une ponctuation ou de la fin de la ligne ou de la cellule), ou posé sur un champ après lequel aucune unité n'est imprimée | fiche et corrigé | erreur |

### `a-reprendre.tsv`

Un fichier par parcours, `chapitres/<parcours>/a-reprendre.tsv` : les défauts déjà présents dans les fiches. Une ligne par défaut :

```
vérification	ref	détail
3	H01-f1-ex3-f	zone sans « Attendu »
10	E02-f1-ex2	première cellule d'en-tête vide
à vérifier	M04-f1-ex2-a	texte qui ressemble à une liste : « 1 ; 2 ; 3 ; 6 ; 9 ; 18 »
```

- Un défaut qui figure dans la liste ne fait pas échouer le test ; un défaut qui n'y est pas le fait échouer. Une fiche nouvelle ou reprise doit donc être juste.
- Une ligne qui ne correspond plus à un défaut fait échouer le test : « H01-f1-ex3-f : corrigé, retire la ligne de a-reprendre.tsv. » La liste ne peut que se vider.
- Une erreur n'y figure jamais.
- On n'y ajoute jamais une ligne : la relecture du diff le refuse. Les deux fichiers sont vides depuis le 02/12/2026.

## Exemples complets

Les corrigés des quatre feuilles données en exemple dans [le format des exercices](format-exercices.md#exemples-complets), aux mêmes identifiants. Seule la partie de la feuille donnée en exemple est reprise.

### Maths : M01, feuille 1

```markdown
# Feuille 1

## Exercice 1

::: correction
ex1-a = 17
ex1-b = 5/6
ex1-c = -3 ; -1 ; 2 {dans l'ordre}
:::

a) $5 + 12 = 17$ : la multiplication d'abord.
b) $\dfrac{4}{6} + \dfrac{1}{6} = \dfrac{5}{6}$ : on écrit d'abord $\dfrac{2}{3}$ en sixièmes.
c) $-3 < -1 < 2$ : de deux nombres négatifs, le plus petit est le plus loin de zéro.

## Exercice 2

::: correction
ex2-a cible $30 - 2 \times (4 + 6) \div 5$
  Attendu : des étapes exactes qui calculent la parenthèse d'abord, puis la multiplication et la division, et la soustraction en dernier.
  Accepté : des étapes regroupées (« 30 − 4 ») ; la division avant la multiplication (10 ÷ 5 = 2, puis 2 × 2).
  À revoir : commencer par 30 − 2 = 28.
ex2-b = 26
:::

a) $30 - 2 \times 10 \div 5 = 30 - 4 = 26$

## Exercice 3

::: correction
ex3-a = $x^2+7x+12$
ex3-b = $4x-3$ {toute écriture}
ex3-c = 10 {unité €}
ex3-d = non
ex3-e
  Attendu : le carré d'un nombre n'est jamais **négatif**, donc aucun nombre n'a pour carré −9.
  Accepté : « 3 × 3 = 9 et (−3) × (−3) = 9 » ; « on ne peut pas prendre la racine d'un nombre négatif ».
  À revoir : « √(−9) = −3 ».
:::

1. $x^2 + 4x + 3x + 12 = x^2 + 7x + 12$.
2. $4x - 3$, ou $-3 + 4x$.
3. $4 \times 2{,}50 = 10$ €.
4. **Non**. Réponse modèle : *Un carré n'est jamais négatif : $3^2 = 9$ et $(-3)^2 = 9$. Aucun nombre n'a donc pour carré $-9$.*

::: pour-le-parent
La question 4 prépare la racine carrée. Si votre enfant hésite, demandez-lui de calculer $(-3) \times (-3)$.
:::

::: erreurs-frequentes
- Calculer de gauche à droite sans les priorités : $5 + 3 \times 4$ n'est pas $32$.
- Additionner numérateurs et dénominateurs : $\dfrac{2}{3} + \dfrac{1}{6}$ n'est pas $\dfrac{3}{9}$.
- Croire que $\sqrt{-9} = -3$.
:::
```

### Français : F09, feuille 1

```markdown
# Feuille 1

## Exercice 1

::: correction
ex1-a = a
ex1-b = son
ex1-c = sont
ex1-d = et
ex1-e = est
ex1-f = où {accents}
:::

Ce matin, Lucas ***a*** (avait) raté ***son*** (mon) bus. Ses parents ***sont*** (étaient) déjà partis ***et*** (et puis) la maison ***est*** (était) vide. Il ne sait pas ***où*** (le lieu) aller.

## Exercice 2

::: correction
ex2-a = COD
ex2-b = COI
:::

a) **COD** : elle regarde quoi ? *la mer*, sans préposition.
b) **COI** : il parle à qui ? *à sa sœur*, avec la préposition *à*.

## Exercice 3

::: correction
ex3-a = écrire à la 1re personne ; raconter une découverte
ex3-b = passé simple | le passé simple
ex3-c
  Attendu : un récit à la **1re personne**, qui se passe au grenier et commence à raconter la découverte d'un objet.
  Accepté : le présent de narration ; un début par un dialogue.
  À revoir : un récit à la 3e personne ; une description sans aucune action.
:::

1. *Tu découvres* : le récit est à la **1re personne**, et il raconte **une découverte**. Le temps n'est pas imposé.
2. **Le passé simple**, pour les actions de premier plan ; l'imparfait, pour le décor.
3. Réponse modèle :

*Ce samedi-là, il pleuvait. Je montai au grenier chercher une couverture.*

*Sous une pile de journaux, ma main heurta une boîte en fer. Je l'ouvris : une montre ancienne y dormait.*

::: erreurs-frequentes
- Écrire *a* sans faire le test : si *avait* ne va pas, c'est *à*.
- Confondre COD et COI : cherche une préposition juste après le verbe.
- Raconter à la 3e personne alors que le sujet dit *tu*.
:::
```

`ex1` et `ex3-b` n'ont pas d'option : l'orthographe est l'objet de la question, la réponse s'écrit exactement. « le passé simple » est donc écrit en variante.

### Histoire : H01, feuille 1

```markdown
# Feuille 1

## Exercice 1

::: correction
ex1-a = B
ex1-b = A
:::

1. **B** : février 1916, le début de la bataille de Verdun. 2. **A** : le 11 novembre 1918, l'armistice. La lettre E servait d'exemple.

## Exercice 2

::: correction
ex2-a = Faux
ex2-b
  Attendu : la guerre commence en **1914**.
  Accepté : « en août 1914 » ; une phrase qui ne reprend pas tout l'énoncé (« en 1914 »).
  À revoir : une autre date que 1914.
ex2-c = Vrai
ex2-d hors note
:::

- a) **Faux** : elle commence en **1914** ; 1916 est l'année de Verdun.
- b) **Vrai** : la bataille dure de février à décembre 1916.

## Exercice 3

::: correction
ex3-a = armistice {article, presque}
ex3-b = France ; Allemagne {sans ordre, article}
ex3-c = la guerre de position
ex3-d
  Attendu : un élément visible sur la photo qui montre des soldats enterrés (**tranchée**, abri, sacs de terre, barbelés).
  Accepté : « les soldats ne bougent pas, ils attendent ».
  À revoir : un élément qui n'est pas sur la photo ; une définition de la guerre totale.
:::

1. L'**armistice**, signé le 11 novembre 1918.
2. La **France** et l'**Allemagne**.
3. **La guerre de position**. Réponse modèle : *Les soldats sont dans une tranchée, abrités derrière des sacs de terre : le front ne bouge plus.*

::: pour-le-parent
Pour la photo, demandez à votre enfant de décrire d'abord ce qu'il voit, avant de l'expliquer.
:::

::: erreurs-frequentes
- Confondre **1918** (l'armistice) et **1919** (le traité de Versailles).
- Cocher « Faux » sans corriger la phrase sur sa ligne.
- Justifier avec un élément qui n'est pas sur la photo.
:::
```

### SVT : S16, feuille 2

```markdown
# Feuille 2

## Exercice 1

::: correction
ex1-a = 120 {±2, unité bpm}
ex1-b = CO₂ {casse}
:::

a) **120 bpm** : on lit la courbe à 5 min ; une lecture de 118 à 122 est juste.
b) **CO₂**, le dioxyde de carbone : les muscles en rejettent davantage quand ils travaillent.

## Exercice 2

::: correction
ex2-a = la fréquence cardiaque ; la consommation de dioxygène
:::

La **fréquence cardiaque** et la **consommation de dioxygène** augmentent ; la taille du cœur ne change pas pendant un effort.

## Exercice 3

::: correction
ex3-a
  Attendu : le volume d'un battement multiplié par le nombre de battements en une minute (70 × 68 = 4 760 mL), puis la conversion en litres.
  Accepté : la conversion faite d'abord (0,07 × 68) ; le calcul fait à la calculatrice, en une ligne.
  À revoir : une addition au lieu d'une multiplication ; une conversion qui divise par 100.
ex3-b = 4,76 {unité L}
:::

$70 \times 68 = 4\,760$ mL, soit $4\,760 \div 1\,000 = 4{,}76$ L.

::: erreurs-frequentes
- Lire la courbe au mauvais moment : repère d'abord 5 min sur l'axe horizontal.
- Confondre le dioxyde de carbone (CO₂) et le dioxygène (O₂).
- Diviser par 100 pour passer des mL aux L.
:::
```

`ex1-b` exige la casse : « co₂ » est à revoir. Sa marque porte `formule` (`[texte ex1-b court formule]`) : l'élève écrit « CO₂ » avec la barre des exposants et des indices, et sans elle la vérification 13 refuserait la forme `CO₂`. « CO2 », écrit sans la barre, est juste aussi (décidé le 02/12/2026), « CO² » à revoir : rien ne s'ajoute en variante (vérification 1).

**Ce que ces quatre corrigés emploient** : un nombre exact, à une tolérance près et avec une unité (M01, S16) ; une fraction (M01 ex1-b) ; une expression à la même écriture et à toute écriture (M01 ex3-a, ex3-b) ; un texte exact (F09), avec `{accents}` pour un homophone (F09 ex1-f), avec ses variantes écrites (F09 ex3-b), avec `{article, presque}` (H01 ex3-a) et avec `{casse}` (S16 ex1-b) ; une liste dans l'ordre (M01 ex1-c) et sans ordre (H01 ex3-b) ; un choix en ligne et dans un tableau (M01, F09, H01) ; un choix multiple (F09 ex3-a, S16 ex2-a) ; une zone de calcul avec cible (M01 ex2-a) et sans (S16 ex3-a) ; une rédaction sous une phrase (M01, F09, H01) ; une correction de ligne corrigée (H01 ex2-b) et hors note (H01 ex2-d) ; un modèle en deux paragraphes (F09 ex3-c) ; `pour-le-parent` et `erreurs-frequentes`.
