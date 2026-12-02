# Le format d'une feuille d'exercices

Version du 02/12/2026. Ce que doit contenir un fichier `exercices-N.md` : ce que l'élève voit, et comment il répond. C'est la référence du format, avec [le format du corrigé](format-corrige.md) qui dit comment chaque réponse se vérifie. Les deux remplacent « Le format des feuilles » du 01/12/2026.

- **Comment bien écrire une feuille** (ton, progression, exemples, consignes faisables à l'écran) : les [consignes de rédaction](../../chapitres/README.md), tenues par content.
- **Les décisions** qui ont fixé ce format, la migration et ce qui reste à développer : [US-52](us/US-52.md).

**Statut.** Ce format est décidé le 02/12/2026 et lu par le site depuis la bascule de [US-52](us/US-52.md) (lot 7, 02/12/2026), qui a réécrit toutes les fiches d'un coup. L'ancien format (la réponse dans la marque, `[...=17]`, `●`, `☑`) n'est plus lu : le test des fiches le refuse (vérification 11). La barre des exposants et des indices (`formule`) est livrée au lot 8 (02/12/2026).

## Le principe

**La feuille d'exercices (la « fiche », par opposition au corrigé) déclare tout ce que l'élève voit et tout ce qu'il peut saisir. Elle ne contient aucune réponse.**

- **Chaque question est une marque** qui dit son format de saisie, son identifiant et sa place : `[nombre ex1-a court]`, `[texte ex2-c moyen]`, `[choix ex3-a] ○ Vrai ○ Faux`, `[rédaction ex3-d 2 lignes]`. Le site ne devine rien : ni le type d'une réponse d'après sa forme, ni l'identifiant d'après le rang, ni un groupe de cases d'après sa place, ni la largeur d'un champ d'après sa réponse.
- **Aucune réponse n'y est écrite** : ni réponse attendue, ni bonne option (`●`, `☑`), ni règle de correction, ni cible de calcul. Tout cela est dans le [corrigé](format-corrige.md), sous l'identifiant de la question.
- **La fiche peut donc partir telle quelle** vers le navigateur, le PDF et l'IA : il n'y a rien à retirer pour cacher une réponse. Le serveur n'en garde pour plus tard que les indices, qui s'affichent avec le résultat (« L'aide »).

Une seule source donne le formulaire du site, le PDF imprimable et l'énoncé que lit l'IA.

## Les fichiers

Un chapitre a deux feuilles et un corrigé commun, dans `chapitres/<parcours>/<matière>/<CODE>-<nom>/` :

| Fichier | Contenu |
|---|---|
| `exercices-1.md`, `exercices-2.md` | une feuille chacun : ce document |
| `corrige.md` | `# Feuille 1`, puis `# Feuille 2` : [le format du corrigé](format-corrige.md) |
| `figures/` | les SVG et images citées par `[figure …]` et `[image …]` |

## La structure d'une feuille

```
---                                    en-tête YAML
titre: …                               le même que dans la fiche de cours ; le corrigé n'en a pas
duree: 15 min
calculatrice: oui | non                facultatif
---

Texte d'introduction (facultatif)      données valables pour toute la feuille

## Exercice 1 : <titre>                un exercice par titre de niveau 2, numérotés 1, 2, 3…
<consigne>
<exemple>                              *Exemple :* …, ou [exemple=…]
::: indice … :::                       facultatif
<questions>

## Exercice 2 : …
…
## Exercice 3 ⭐ : …                    le dernier, au format du brevet, sans exemple
```

- **L'en-tête** n'a que `titre`, `duree` et `calculatrice`. Une autre clé fait échouer le test (vérification 11).
- **Les exercices sont numérotés dans l'ordre** : `## Exercice 1`, `## Exercice 2`… Le numéro écrit est celui du corrigé (`## Exercice 2` dans `# Feuille 1`), qui y rattache l'explication de l'exercice. Un numéro qui saute ou se répète fait échouer le test (vérification 11).
- **L'exercice d'une question est celui du `##` qui la contient** dans la fiche, jamais le numéro écrit dans son identifiant (voir « L'identifiant »).
- **L'ordre dans un exercice** (consigne, exemple, indice, questions) est une règle de rédaction, pas de syntaxe.

## Les blocs de mise en page

Markdown standard (paragraphes, listes, tableaux, gras, italique), plus :

| Marque | Effet |
|---|---|
| `$…$` | formule LaTeX, rendue par KaTeX ; virgule décimale `{,}`, multiplication `\times`, division `\div`, fraction `\dfrac{a}{b}` |
| `::: definition`, `methode`, `piege`, `exemple`, `retenir`, `astuce` (titre facultatif après le type), fermé par `:::` | un encadré coloré |
| `::::colonnes` … `[colonne]` … `::::` | deux colonnes ; sur téléphone, elles s'empilent |
| `[figure nom 60mm]`, seul sur sa ligne | `figures/nom.svg`, largeur facultative |
| `[image nom.jpg 80mm]`, seul sur sa ligne | `figures/nom.jpg` |
| `<p class="legende">…</p>` | légende sous une image |
| `\` en fin de ligne | retour à la ligne dans le même paragraphe |
| `[saut]` | saut de page dans le PDF ; une feuille tient sur une page, il n'y sert pas |

- Une ligne qui commence par `1.` devient une liste numérotée Markdown. Pour un numéro de question en tête de paragraphe, on écrit `1\.`.
- Pas de `<` ni de `>` hors d'une formule : une comparaison s'écrit `$19 < 20$`.
- `::: explication` appartient à la fiche de cours : dans une feuille, il fait échouer le test (vérification 11).

## Les questions

### La marque

Une question s'écrit entre crochets : son **format**, une espace, son **identifiant**, puis ce que son format demande, dans cet ordre : la **taille** d'un champ ou le **nombre de lignes** d'une zone, et `formule` pour écrire des exposants et des indices.

```
[<nombre|fraction|expression> <identifiant> <taille>]      un champ
[<texte|liste> <identifiant> <taille>]                     un champ
[<texte|liste> <identifiant> <taille> formule]             un champ avec exposants et indices
[<choix|choix-multiple> <identifiant>]                     le début d'un groupe de choix
[<calcul|rédaction> <identifiant> <N> lignes]              une zone ; « 1 ligne » au singulier
[<calcul|rédaction> <identifiant> <N> lignes formule]      une zone avec exposants et indices
```

`<taille>` vaut `court`, `moyen` ou `long` (« La taille d'un champ »). Dans une cellule de tableau, un champ n'a pas de taille : `[texte ex1-a]`, `[texte ex1-a formule]`.

Les formats, les tailles et les mots qui les suivent forment des listes fermées. Une marque dont le format est inconnu, sans identifiant, sans taille hors tableau ou avec une taille dans une cellule, avec une taille inconnue, avec `formule` sur un format qui ne l'admet pas, ou avec un autre mot ou un autre ordre, fait échouer le test (vérification 11).

| Marque | Ce que voit l'élève | Pour | Ce que le corrigé donne |
|---|---|---|---|
| `[nombre ex1-a court]` | un champ, clavier ordinaire | un nombre : `17`, `4,5`, `−3`, `12 000` | un nombre ; d'autres écritures en variantes |
| `[fraction ex1-b court]` | un champ, clavier ordinaire | une fraction écrite `a/b` : `5/6`, `−3/2` | une fraction |
| `[expression ex1-c moyen]` | un champ mathématique : un clavier de maths s'ouvre quand l'élève le touche (x, x², xⁿ, √, fraction, chiffres, opérations), et ce qu'il tape s'affiche comme dans le cahier ; c'est le seul format qui a ce clavier | une puissance, une racine, une expression littérale, une équation | une expression LaTeX `$…$` |
| `[texte ex1-d moyen]` | un champ texte ; avec `formule`, la barre des exposants et des indices | un mot, un nom, une date, une lettre, un groupe de mots, une formule chimique, une phrase courte dont on attend les mots exacts | un texte |
| `[liste ex1-e long]` | un champ texte ; avec `formule`, la barre des exposants et des indices | plusieurs éléments dans un même champ : les pays d'une liste, les diviseurs d'un nombre, des nombres à ranger | des éléments, dans l'ordre ou non |
| `[choix ex1-f] ○ … ○ …` | des boutons ronds : une seule option se coche | vrai/faux, oui/non, une seule bonne réponse | le nom de la bonne option |
| `[choix-multiple ex1-g] ☐ … ☐ …` | des cases carrées : plusieurs se cochent | plusieurs bonnes réponses ; la consigne le dit | les noms des bonnes options |
| `[calcul ex1-h 2 lignes]` | une zone de calcul de 2 lignes : l'élève tape une étape par ligne, au clavier ordinaire (`*` ou `x` pour ×, `/` ou `:` pour ÷) ; le clavier de maths ne s'y ouvre pas ; avec `formule`, la barre des exposants et des indices | les étapes d'un calcul ; toujours suivie d'un champ pour le résultat | une cible (facultative) et des critères |
| `[rédaction ex1-i 3 lignes]` | une zone de rédaction de 3 lignes ; avec `formule`, la barre des exposants et des indices | une phrase, une justification, un paragraphe | des critères pour l'IA |

Ce qui ne se saisit pas n'est pas une question : une cellule de tableau vide reste vide (le format du 01/12/2026 en faisait un champ facultatif, aucune fiche ne s'en servait au 02/12/2026), un texte à lire, une figure.

### Choisir le format

Le format est ce que l'élève saisit, pas ce que le corrigé attend. Il se choisit d'après la consigne :

- **Un nombre** : `[nombre]`, même si une fraction est aussi acceptée (le corrigé l'ajoute en variante). **Une fraction** demandée comme telle (« donne la fraction irréductible ») : `[fraction]`.
- **Une expression avec une lettre, une puissance ou une racine** : `[expression]`. Un nombre seul garde `[nombre]` : son champ est plus simple à remplir.
- **Un mot ou une lettre** : `[texte]`. Une réponse qui n'est qu'une suite de valeurs (« 1 ; 2 ; 3 ; 6 ») est une `[liste]`, jamais un `[texte]` : la liste se compare élément par élément.
- **Une seule bonne réponse parmi des propositions** : `[choix]`. Plusieurs : `[choix-multiple]`, et la consigne dit qu'il y en a plusieurs (vérification 8).
- **Ce qui ne s'écrit pas sous une forme exacte** (une phrase, un exemple au choix de l'élève, une justification) : `[rédaction]`. **Choisir, puis justifier** : le choix dans un `[choix]`, la justification dans une `[rédaction]`. Plusieurs informations exactes demandées ensemble (nature, lieu, date d'un document) prennent chacune leur champ, une par ligne.
- **Les étapes d'un calcul** : `[calcul]`, suivi d'un champ pour le résultat.
- **Une réponse qui s'écrit avec des exposants ou des indices** (CO₂, Fe³⁺, une puissance de dix dans une phrase) : `formule` sur son `[texte]`, sa `[liste]`, sa `[rédaction]` ou son `[calcul]`. Un nombre écrit avec une puissance de dix (« 2,5 × 10⁶ km ») est une `[expression]`, dont le clavier de maths a xⁿ. Une unité (m², cm³) n'en a pas besoin : elle est imprimée après le champ, et `{unité}` du corrigé accepte `m2` pour `m²`.

### Où se place une marque

- **Un champ** (`nombre`, `fraction`, `expression`, `texte`, `liste`) se place dans le texte, à l'endroit où l'élève écrit : dans une phrase, un élément de liste, une cellule de tableau. Plusieurs champs peuvent partager une phrase (un texte à trous).
- **Un groupe de choix** : la marque se place **juste avant la première option** ; les options sont les `○` (ou les `☐`) qui la suivent dans le même bloc (la même ligne de tableau, le même élément de liste, le même paragraphe), jusqu'à la marque suivante. Voir « Les choix ».
- **Une zone** (`calcul`, `rédaction`) est seule sur sa ligne, avec une ligne vide au-dessus et au-dessous, et suit une phrase qui la nomme (« Le libellé »). Seule exception : la correction d'une ligne de tableau, `[rédaction ex2-b 1 ligne]` dans la dernière cellule (« Les tableaux »).
- **Jamais dans une figure** : une carte, un croquis ou un schéma portent des repères (numéros, lettres), et les champs vont dessous, un par ligne (`1\. Métropole 1 : [texte ex2-a moyen]`).

Une zone a au moins 2 lignes à l'écran, quel que soit `N` ; le PDF en imprime `N`, et la feuille doit tenir sur une page (`pnpm pdf` sans ⚠️).

### La taille d'un champ

Décidé par l'utilisateur le 02/12/2026 ([US-52](us/US-52.md), lu par le site à la bascule du lot 7) : **la taille d'un champ est déclarée dans sa marque**, jamais tirée du corrigé. Elle dit la place qu'on laisse à l'élève, pas la longueur de la réponse attendue.

| Taille | Pour | À l'écran, au départ | Sur un téléphone (390 px) | Dans le PDF |
|---|---|---|---|---|
| `court` | un nombre, une lettre, une fraction : `17`, `B`, `5/6` | 6 caractères | environ 75 px | 16 mm |
| `moyen` | un mot, un nombre plus long, une date, une expression : `acier`, `12 000`, `1914`, `4x−3` | 10 caractères | environ 115 px, un tiers de la ligne | 28 mm |
| `long` | plusieurs mots, une liste : `la guerre de position`, `France ; Allemagne` | 20 caractères | environ 215 px, un peu plus de la moitié de la ligne | 30 mm |

- **À l'écran**, un caractère est la largeur d'un chiffre dans la police de la feuille (l'unité `ch`, environ 10 px) : la même taille sur ordinateur et sur téléphone, à la taille du texte près (18 px, 17 px). Un champ mathématique, écrit plus grand, est d'autant plus large. Le champ grandit ensuite avec ce que l'élève tape, sans jamais dépasser la largeur de sa ligne (environ 350 px sur un téléphone de 390 px).
- **Dans le PDF**, le champ est un trait pointillé de cette longueur, pour écrire à la main. Avant le lot 7, tous les champs y faisaient 28 mm ; les PDF de `chapitres/` prennent ces largeurs à leur régénération, dernière étape du [chantier de contenu](chantiers-de-contenu.md#mettre-les-feuilles-au-format-de-us-52). `long` y fait 30 mm, pas 40 : à 40 mm, cinq feuilles passaient sur deux pages, un champ long renvoyant la suite de sa phrase à la ligne (décidé par l'utilisateur le 02/12/2026, [US-52](us/US-52.md), lot 8). À l'écran, rien ne change.
- **Obligatoire sur chaque champ hors tableau** : `nombre`, `fraction`, `expression`, `texte`, `liste`. Un choix n'en a pas (ses options s'affichent telles quelles), une zone a son nombre de lignes.
- **Dans une cellule de tableau, pas de taille** : le champ prend la largeur de sa colonne, à l'écran comme dans le PDF (20 mm au moins). Une taille y serait sans effet, ou élargirait les colonnes au-delà d'un écran de téléphone.
- **Choisir la taille** : la place d'une réponse juste écrite simplement, sans viser sa longueur exacte. Dans un texte à trous, une même taille pour les champs d'une phrase évite que la largeur souffle la réponse (règle de rédaction, tenue par content).

La migration a écrit sur chaque champ la taille qui correspondait à la largeur que le site lui donnait (6 caractères `court`, 10 ou 14 `moyen`, 20 `long`) : à la bascule, seuls les champs de 14 caractères sont partis un peu plus étroits, et les 11 champs mathématiques d'une cellule ont pris la largeur de leur colonne ([US-52](us/US-52.md), lot 7).

### Les exposants et les indices : `formule`

Décidé par l'utilisateur le 02/12/2026 ([US-52](us/US-52.md) : lu au lot 7, la barre livrée au lot 8). Le clavier de l'élève n'écrit ni CO₂, ni Fe³⁺, ni 10⁶. **`formule`, à la fin de la marque, ajoute sous le champ ou la zone une barre qui écrit de vrais caractères en exposant ou en indice dans le texte.**

```markdown
b) Le gaz que les muscles rejettent (sa formule chimique) : [texte ex1-b court formule]

3\. Écris l'équation de la combustion du carbone.

[rédaction ex3-c 2 lignes formule]
```

**Pour quels formats** : `texte`, `liste`, `calcul` et `rédaction`. Pas `nombre` ni `fraction`, qui se comparent en valeur ; pas `expression`, qui a son clavier de maths : **le clavier de maths reste réservé à `[expression]`**. Pas les choix, où rien ne se tape.

**Ce que voit l'élève** :
- **La barre** : quand le champ ou la zone a le focus, quatre boutons s'affichent juste dessous : « x² » (exposant), « x₂ » (indice), « ⁺ », « ⁻ ». Sous un champ pris dans une phrase, la barre s'affiche par-dessus ce qui suit, sans déplacer le texte ; sous une zone, elle prend sa place sous la zone. Elle disparaît quand le focus quitte le champ et la barre. Jamais en lecture seule (résultat, feuille corrigée, côté adulte), jamais dans le PDF.
- **« x² » et « x₂ » sont des interrupteurs.** Appuyé, « x² » écrit en exposant les caractères tapés ensuite qui en ont un : chiffres, +, −, =, parenthèses. Le premier caractère qui n'en a pas (une lettre, une espace, une ponctuation) s'écrit normalement et relâche l'interrupteur : « CO », x₂, « 2 », espace donne « CO₂ » ; « H », x₂, « 2 », « O » donne « H₂O » ; « Fe », x², « 3+ » donne « Fe³⁺ ». Il se relâche aussi quand l'élève appuie de nouveau dessus, appuie sur l'autre (qui prend le relais), tape Échap ou quitte le champ.
- **Avec une sélection**, « x² » ou « x₂ » met en exposant ou en indice ce qui peut l'être dans le texte sélectionné, sans rester appuyé : l'élève qui a tapé « CO2 » sélectionne le 2 et touche x₂.
- **« ⁺ » et « ⁻ »** écrivent un plus ou un moins en exposant au curseur, quel que soit l'état des interrupteurs : « Na », ⁺ donne « Na⁺ ».
- **Toucher un bouton ne retire pas le focus du champ** : le curseur reste où il était et, sur un téléphone, le clavier reste ouvert. Les boutons font au moins 44 px de côté.

**Au clavier**, la barre est une barre d'outils, un seul arrêt de tabulation après le champ : Tab y entre, ← et → passent d'un bouton à l'autre, Entrée ou Espace actionne le bouton et rend le focus au champ, curseur à sa place ; Maj+Tab revient au champ.

**Pour un lecteur d'écran** :
- la barre a le rôle de barre d'outils, nommée « Exposants et indices » ; les boutons se nomment « Exposant », « Indice », « Plus en exposant », « Moins en exposant » ; « Exposant » et « Indice » disent s'ils sont appuyés ;
- un changement fait en tapant (un caractère qui relâche l'interrupteur) s'annonce sans interrompre : « Exposant », « Indice », « Texte normal » ;
- le champ a pour description « Exposants et indices : barre d'outils après le champ. » ;
- la réponse est lue comme le lecteur d'écran lit ces caractères ; aucune violation WCAG 2.1 AA (l'audit des E2E).

**La réponse reste du texte simple** : les exposants et les indices sont des caractères Unicode (`²`, `₂`, `⁺`), enregistrés tels quels, et un texte collé n'est pas converti. La correction compare « CO₂ » à « CO₂ » sans conversion ([format du corrigé](format-corrige.md#texte)), l'IA lit la réponse telle quelle, le PDF imprime le champ ou la zone comme d'habitude.

**Une forme qui contient un exposant ou un indice exige `formule`** sur son champ : sans la barre, l'élève ne pourrait pas l'écrire (vérification 13). La migration pose `formule` sur les 25 champs dont une forme en contient ([US-52](us/US-52.md), lot 7).

## L'identifiant

```
M21-f1-ex4-b          la référence complète, en base (answers.question_ref)
│   │  └──┴── ex4-b    l'identifiant, écrit dans la marque et dans le corrigé
│   └──────── f1       la feuille (exercices-1.md)
└──────────── M21      le chapitre
```

- **Sa forme** : `ex`, un nombre, un tiret, une ou plusieurs lettres minuscules sans accent (`ex1-a`, `ex3-c`, `ex2-aa`). Rien d'autre (vérification 11).
- **Il est unique dans la feuille.** La référence complète, `<CODE>-f<N>-<identifiant>`, est donc unique dans le parcours.
- **C'est un nom, pas une position.** Réordonner les questions, en insérer une au milieu, déplacer un exercice ne change aucun identifiant : les réponses déjà enregistrées et le corrigé restent attachés à leur question. Le site ne tire jamais le numéro de l'exercice de l'identifiant : `ex4-b` déplacée dans l'exercice 3 reste `ex4-b`.
- **Il ne s'affiche pas** : l'élève voit la lettre ou le numéro imprimés (`a)`, `2.`), qui n'ont pas à le suivre.
- **Une nouvelle feuille** prend des identifiants qui suivent ce qui est imprimé : l'exercice, puis `a`, `b`, `c`… dans l'ordre des questions, `z` puis `aa`, `ab`. C'est la règle qu'appliquait le site jusqu'ici : les identifiants actuels (`M21-f1-ex4-b`) sont gardés tels quels par la migration, et aucune réponse en base n'est à reprendre.
- **Une question ajoutée ensuite** prend le numéro de l'exercice où elle s'ajoute et la lettre qui suit la plus haute qui y ait jamais servi, même si elle est imprimée au milieu :

  ```markdown
  a) $5 + 3 \times 4 =$ [nombre ex1-a court]

  b) $2 \times 7 - 4 =$ [nombre ex1-e court]        ajoutée après le déploiement

  c) $(5 + 3) \times 4 =$ [nombre ex1-b court]
  ```

- **Il ne se réutilise jamais.** Une question retirée emporte son identifiant ; une question réécrite pour demander autre chose (une autre réponse, un autre sens) en prend un nouveau. Une faute de frappe corrigée, une consigne reformulée sans changer la réponse gardent le leur.
- **Ce qui le cite** : la marque de la fiche, l'entrée du corrigé, un indice de question (`::: indice ex1-c`), la base (`answers.question_ref`, les signalements de [US-38](us/US-38.md)), le détail des essais côté famille.

## Les choix

- **Choix unique** : `[choix ex2-a]`, puis `○` devant chaque option. L'élève voit des boutons ronds : cocher une option décoche l'autre. L'API refuse d'enregistrer deux options pour un même choix (400, `/problems/single-choice`).
- **Choix multiple** : `[choix-multiple ex2-b]`, puis `☐` (ou `□`) devant chaque option. L'élève voit des cases carrées et en coche autant qu'il veut ; la consigne dit qu'il y en a plusieurs (« Coche **les deux** facteurs… », « toutes les bonnes réponses ») : sans elle, il ne peut pas le savoir (vérification 8).
- **Au moins deux options** par groupe. `☐` après `[choix]`, `○` après `[choix-multiple]`, `○` ou `☐` sans marque avant lui dans son bloc font échouer le test (vérification 11).
- **`●` et `☑` sont refusés** : la bonne option se dit dans le corrigé (vérification 11).

**Le nom d'une option** est ce que le corrigé écrit pour la désigner, et ce que lit un lecteur d'écran :
- dans un tableau, l'en-tête de sa colonne (« Vrai », « COD ») ;
- ailleurs, le texte qui suit le rond jusqu'au rond suivant, à la marque suivante, au `\` de fin de ligne ou à la fin du bloc, sans les espaces et la ponctuation qui l'entourent (`. , ; :`).

Le texte qui suit la dernière option fait donc partie de son nom : une phrase qui suit un choix (« Justifie… ») va dans un autre paragraphe, ou après un `\`. Deux options d'un groupe n'ont jamais le même nom.

```markdown
Le fusible fond-il ? [choix ex1-c] ○ oui ○ non

Justifie en comparant deux valeurs.

[rédaction ex1-d 2 lignes]
```

**En colonne**, une option par ligne, chaque ligne sauf la dernière finie par `\` : sans lui, ce sont des paragraphes séparés, et les options qui suivent la première n'ont plus de marque.

```markdown
1\. Le meilleur montage pour tester l'eau : [choix ex2-a]\
○ 10 plants sans engrais, arrosés une fois par semaine\
○ 10 plants sans engrais, arrosés chaque jour\
○ 10 plants avec engrais, arrosés chaque jour, à l'ombre
```

**Deux choix dans un même paragraphe** sont deux groupes, chacun commencé par sa marque : `[choix ex1-a] ○ oui ○ non, et [choix ex1-b] ○ avant ○ après`. Un champ et un choix peuvent aussi partager un paragraphe : `$I =$ [nombre ex2-c court] A. Le fusible fond-il ? [choix ex2-d] ○ oui ○ non`.

Le PDF imprime `○` pour un choix unique et `☐` pour un choix multiple, de la même largeur.

## Les tableaux

- **Chaque colonne est nommée**, la première comprise : `| Phrase | Vrai | Faux |`, jamais `| | Vrai | Faux |` (vérification 10). L'en-tête nomme les options d'un choix et la colonne d'un champ.
- **Une ligne par question** ; sa première cellule la nomme (`a) 1915`, `b) Bordeaux`).
- **Un champ dans une cellule** : `| a) 1915 | [texte ex1-a] |`, sans taille : il prend la largeur de sa colonne (« La taille d'un champ »).
- **Un choix par ligne** : la marque dans la cellule de la première option.

  ```markdown
  | Phrase | Vrai | Faux |
  |---|---|---|
  | a) La guerre commence en 1916. | [choix ex2-a] ○ | ○ |
  ```

- **La correction d'une ligne de vrai/faux** : une zone d'une ligne dans la dernière colonne, nommée par son en-tête. Le corrigé dit, pour chaque ligne, si elle est corrigée (une phrase fausse) ou hors note (une phrase vraie). Elle n'est jamais obligatoire pour valider la feuille : le navigateur ne doit pas apprendre quelles lignes sont fausses.

  ```markdown
  | Phrase | Vrai | Faux | Correction |
  |---|---|---|---|
  | a) La guerre commence en 1916. | [choix ex2-a] ○ | ○ | [rédaction ex2-b 1 ligne] |
  | b) Verdun est une bataille de 1916. | [choix ex2-c] ○ | ○ | [rédaction ex2-d 1 ligne] |
  ```

- Une zone de calcul, ou une zone de rédaction de plus d'une ligne, ne va jamais dans une cellule (vérification 11).

## Le libellé

Le libellé d'une question est ce que lisent le parent dans l'historique, le lecteur d'écran et l'IA. Il n'est pas écrit à part : c'est le texte que l'élève a sous les yeux, pris autour de la marque, sans les champs ni les marques, coupé à 120 caractères ; à défaut, « Question N », N étant le rang de la question dans l'exercice. Une formule s'y lit dans sa source LaTeX, sans espaces : `$\dfrac{2}{3} + \dfrac{1}{6} =$` donne « 2/3+1/6= », `$\sqrt{36 + 64}$` « √(36+64) », `$3{,}5 \times 10^3$` « 3,5×10³ ».

| Question | Libellé |
|---|---|
| champ dans un paragraphe ou un élément de liste | le début du bloc jusqu'au premier champ ; pour les champs suivants, ce début, puis « … · », puis le texte qui sépare le champ du précédent : « Ce matin, Lucas », « Ce matin, Lucas … · raté » |
| champ dans un tableau | `première cellule de la ligne · en-tête de la colonne` : « a) 1915 · Lettre » |
| choix dans un tableau | la première cellule de sa ligne |
| choix ailleurs | son paragraphe ou son élément de liste, options comprises |
| zone de calcul ou de rédaction | le bloc juste au-dessus d'elle |
| correction d'une ligne de tableau | la première cellule de sa ligne |

D'où trois règles d'écriture :
- **une zone suit toujours une phrase qui la nomme**, jamais directement un tableau, une figure, une image, une citation, une autre zone ou un début de colonne (vérification 2) : `Corrige ici les phrases fausses :` sous un vrai/faux, `Tes étapes :` en tête de colonne ;
- **un tableau nomme chaque colonne** (vérification 10) ;
- **deux questions d'un exercice n'ont pas le même libellé** (vérification 4) : deux champs séparés par une simple espace (`[texte ex1-a court] [texte ex1-b court]`) se nomment pareil ; un mot entre eux, ou un champ par ligne, les distingue.

**Une réponse garde le libellé de sa question** (`answers.question_label`) : l'historique reste lisible même si la fiche change. Quand le serveur montre une réponse d'un essai en cours, ou recopie une réponse juste dans l'essai suivant, il compare ce libellé au libellé actuel. S'ils diffèrent, la question a changé : la réponse n'est ni montrée ni recopiée, et le champ revient vide et modifiable. **La lecture n'efface rien** : la réponse masquée reste en base jusqu'à ce que l'élève réponde à cette question ou valide la feuille, qui la remplacent (décidé le 02/12/2026, [US-52](us/US-52.md) lot 5). Au résultat, une question juste dont le libellé a changé n'a plus de note affichée et se refait sur place.

## L'exemple

Un exemple résolu ouvre chaque exercice, sauf le ⭐ (consignes de rédaction). Deux façons de l'écrire :

- **en prose** : `*Exemple :* $10 \div 2 = 5$`, `*Exemple :* août 1914 → **E**` ;
- **pré-rempli** : `[exemple=E]` dans la phrase d'exemple. Il s'affiche comme un champ rempli, grisé, qu'on ne peut pas modifier, lu « Exemple : E » par un lecteur d'écran ; le PDF l'imprime rempli. Sa valeur est un texte ou un nombre, sans `]`.

L'exemple n'est pas une question : il n'a pas d'identifiant, pas d'entrée dans le corrigé, et ne compte pas dans la note. Il a la forme exacte des réponses de son exercice : quand toutes les réponses de l'exercice ont une même forme (une lettre seule, un nombre, une fraction), la valeur de l'exemple (`[exemple=…]`, sinon ce qui suit `→`, sinon le dernier passage en gras de la ligne « *Exemple :* ») l'a aussi (vérification 7).

## L'aide

### L'indice d'un exercice

Un bloc juste après la consigne et l'exemple, en un ou deux niveaux :

```markdown
::: indice
Commence par la parenthèse, puis les × et les ÷.

[plus simple]

Calcule d'abord 4 + 6.
:::
```

### L'indice d'une question

Décidé par l'utilisateur le 02/12/2026 ([US-52](us/US-52.md), lot 6) : le même bloc, suivi de l'identifiant d'une question de l'exercice, placé juste après le bloc de cette question. Il remplace l'indice de l'exercice pour cette question seulement.

```markdown
c) Range dans l'ordre croissant : $2$ ; $-3$ ; $-1$. [liste ex1-c moyen]

::: indice ex1-c
Place les nombres sur une droite graduée : le plus petit est le plus à gauche.
:::
```

### Ce qu'il dit, et quand il s'affiche

- **Une ou deux phrases**, tutoiement, une action (« Commence par… », « Cherche dans le texte le mot qui… »). Jamais la réponse ni une partie de la réponse, ni le nom de la bonne option d'un choix : le test refuse un indice qui contient une forme acceptée ou une bonne option d'une question de son exercice, lue dans le corrigé (vérification 14). En feuille 2, qui se fait sans le cours, jamais un renvoi au cours.
- **Quand** : sur le résultat et sur la feuille de l'essai suivant, sous une question à revoir. Le premier niveau après le 1er essai, le second (s'il existe) après le 2e. Jamais avec la feuille du premier essai, jamais dans le PDF, jamais à l'IA.
- **Ce qui passe avant lui** : sous une question à revoir s'affiche le premier qui existe de : le retour de la correction (« Presque ! », la ligne fausse d'un calcul, le retour de l'IA), l'indice de la question, l'indice de l'exercice, l'indice générique. L'indice d'un exercice s'affiche sous la première question à revoir de l'exercice qui n'a ni retour ni indice propre.
- **L'indice générique**, quand l'exercice n'en a pas, dépend du format et de la feuille :

| Format | Feuille 1 | Feuille 2 |
|---|---|---|
| `nombre`, `fraction`, `expression`, `texte`, `liste` | « Relis la partie de la fiche de cours qui en parle, puis réessaie. » | « Relis la consigne et l'exemple de l'exercice, puis réessaie. » |
| `choix`, `choix-multiple` | « Relis les définitions de la fiche de cours. » | « Relis chaque proposition jusqu'au bout avant de choisir. » |
| `calcul` | « Écris chaque étape sur une ligne : l'erreur se voit mieux. » | idem |
| `rédaction` | « Relis l'encadré « À retenir » : ta réponse doit reprendre ses mots clés. » | « Relis la question : ta réponse doit y répondre avec les mots du sujet. » |

### Ce qui n'est pas un indice

Une aide visible dès le départ (« *Aide :* », « Rappel : », « Aide-toi du document 2 ») fait partie de la consigne : elle s'écrit en texte, dans l'exercice, et s'imprime.

## La calculatrice

`calculatrice: oui` ou `calculatrice: non` dans l'en-tête de la feuille.

- Le site l'affiche en tête de la feuille : « Calculatrice autorisée » ou « Sans calculatrice ». Le PDF l'imprime sur la ligne de l'en-tête, au même texte ([US-52](us/US-52.md) lot 5 : il ne l'imprimait pas au 02/12/2026).
- Sans la clé, rien ne s'affiche : une feuille de français, d'histoire.
- L'IA le reçoit pour une zone de calcul : avec la calculatrice, un calcul fait sans étape intermédiaire n'est pas un manque.
- Une autre valeur que `oui` ou `non` fait échouer le test (vérification 11).
- Une calculatrice permise pour un seul exercice se dit dans sa consigne.

## Ce qui part, et vers qui

| | Navigateur (feuille à remplir) | PDF de la feuille | IA (pour une zone) |
|---|---|---|---|
| texte, formules, figures, tableaux | oui | oui | l'énoncé de l'exercice de la zone |
| une marque de champ | un champ : son identifiant, son format, sa taille, `formule` | un trait pointillé de la longueur de sa taille, ou de sa colonne | `[...]` |
| une marque de choix | le groupe : son identifiant, unique ou multiple, ses options | `○` ou `☐` devant chaque option | les options, `○` ou `☐` |
| une marque de zone | la zone : son identifiant, son format, son nombre de lignes, `formule` | un cadre ou des lignes | `[zone de calcul]` ou `[zone de rédaction]` |
| `[exemple=E]` | rempli, grisé | rempli | la valeur |
| `::: indice` | avec le résultat seulement | non | non |
| `calculatrice:` | en tête de feuille | sur la ligne de l'en-tête | oui, pour une zone de calcul |

**Rien du corrigé ne sert à construire la feuille**, et rien n'en part avec elle : ni réponse, ni bonne option, ni règle, ni critère, ni la longueur d'une réponse. La largeur d'un champ vient de sa taille, écrite dans la fiche (« La taille d'un champ »). Avant le lot 7 de [US-52](us/US-52.md), le site la tirait de la plus longue forme acceptée, arrondie à 6, 10, 14 ou 20 caractères.

## Ce que le test refuse dans une fiche

Le test des fiches (`pnpm test`) lit chaque feuille avec son corrigé, comme le site. Les numéros sont ceux de la liste complète, dans [le format du corrigé](format-corrige.md#le-test-des-fiches), qui dit aussi lesquels peuvent figurer dans `a-reprendre.tsv`.

| N° | Ce qui est refusé | Sorte |
|---|---|---|
| 2 | une zone qui ne suit pas une phrase qui la nomme | défaut |
| 4 | deux questions d'un exercice au même libellé | défaut |
| 5 | une longueur demandée plus grande que la zone (« Rédige 8 à 10 lignes » avec `[rédaction … 8 lignes]`) : on réduit la demande, pas la zone | défaut |
| 7 | un exemple qui n'a pas la forme des réponses de son exercice | défaut |
| 8 | un choix multiple dont la consigne ne dit pas qu'il y a plusieurs réponses (« les deux », « toutes », « les bonnes réponses », « plusieurs ») | défaut |
| 10 | un tableau dont la première cellule d'en-tête est vide | défaut |
| 11 | une clé d'en-tête inconnue ; des exercices mal numérotés ; une marque inconnue ou mal écrite (format, identifiant, taille, « N lignes », `formule`, ou leur ordre) ; un champ sans taille hors tableau, ou avec une taille dans une cellule ; `formule` sur `nombre`, `fraction`, `expression` ou un choix ; un identifiant en double dans la feuille ; une réponse dans la fiche (`[...=`, `[...~`, `●`, `☑`, `{…}` après une marque) ; un `○` ou un `☐` sans sa marque, ou du mauvais symbole ; un groupe de moins de deux options, ou deux options au même nom ; une zone qui n'est pas seule sur sa ligne hors d'une cellule, une zone de calcul ou de plusieurs lignes dans une cellule ; `::: explication` dans une feuille | erreur |
| 12 | une question sans entrée dans le corrigé (et l'inverse) | erreur |
| 13 | une forme acceptée qui contient un caractère en exposant ou en indice, sur un champ sans `formule` (et ce que [le format du corrigé](format-corrige.md#le-test-des-fiches) vérifie d'une entrée) | erreur |
| 14 | un indice qui contient une réponse de son exercice, ou un indice de question dont l'identifiant n'est pas une question de l'exercice | erreur |
| 17 | une `cible` du corrigé absente des formules de l'énoncé de son exercice ; une unité `{unité}` du corrigé qui n'est pas imprimée juste après son champ, ou un champ sans unité imprimée qui en reçoit une | erreur |

## Exemples complets

Quatre feuilles, une par matière, qui à elles quatre emploient chaque format, chaque marque et chaque bloc. Leurs corrigés sont dans [le format du corrigé](format-corrige.md#exemples-complets), aux mêmes identifiants.

### Maths : M01, feuille 1

```markdown
---
titre: Calculs de base : priorités, relatifs, fractions
duree: 15 min
calculatrice: non
---

## Exercice 1 : Échauffement

Calcule. Écris seulement le résultat.

*Exemple :* $2 + 3 \times 5 =$ [exemple=17]

::: indice
Commence par les × et les ÷, puis les + et les −.

[plus simple]

Dans a), calcule d'abord $3 \times 4$.
:::

a) $5 + 3 \times 4 =$ [nombre ex1-a court]

b) $\dfrac{2}{3} + \dfrac{1}{6} =$ [fraction ex1-b court] (donne la fraction irréductible)

c) Range dans l'ordre croissant, séparés par « ; » : $2$ ; $-3$ ; $-1$. [liste ex1-c moyen]

::: indice ex1-c
Place les nombres sur une droite graduée : le plus petit est le plus à gauche.
:::

## Exercice 2 : Détailler un calcul

Écris les étapes, une par ligne, puis le résultat.

*Exemple :* $10 - 2 \times 3 = 10 - 6 = 4$

a) $30 - 2 \times (4 + 6) \div 5$ :

[calcul ex2-a 2 lignes]

Résultat : [nombre ex2-b court]

## Exercice 3 ⭐ : Développer et raisonner

1\. Développe et réduis $(x + 3)(x + 4)$ : [expression ex3-a moyen]

2\. Programme : choisir $x$, le multiplier par 4, soustraire 3. Écris le résultat en fonction de $x$ : [expression ex3-b moyen]

3\. Un cahier coûte $2{,}50$ €. Prix de 4 cahiers : [nombre ex3-c court] €

4\. Le nombre $\sqrt{-9}$ existe-t-il ? [choix ex3-d] ○ oui ○ non

Explique pourquoi.

[rédaction ex3-e 2 lignes]
```

### Français : F09, feuille 1

```markdown
---
titre: Les homophones grammaticaux
duree: 15 min
---

## Exercice 1 : Avec avoir et être

Complète avec *a* ou *à*, *et* ou *est*, *son* ou *sont*, *ou* ou *où*. Fais le test du remplacement.

*Exemple :* Elle … un chat. → [exemple=a]

Ce matin, Lucas [texte ex1-a court] raté [texte ex1-b court] bus. Ses parents [texte ex1-c court] déjà partis [texte ex1-d court] la maison [texte ex1-e court] vide. Il ne sait pas [texte ex1-f court] aller.

## Exercice 2 : COD ou COI ?

Coche la fonction du groupe en gras.

*Exemple :* Je lis **un livre**. → COD

| Phrase | COD | COI |
|---|---|---|
| a) Elle regarde **la mer**. | [choix ex2-a] ○ | ○ |
| b) Il parle **à sa sœur**. | [choix ex2-b] ○ | ○ |

## Exercice 3 ⭐ : Préparer un récit

Sujet : *Au grenier, tu découvres un objet ancien. Raconte cette découverte.*

1\. Coche **les deux** contraintes du sujet. [choix-multiple ex3-a] ☐ écrire à la 1re personne ☐ écrire au futur ☐ raconter une découverte

2\. Le temps des actions de premier plan dans un récit au passé : [texte ex3-b long]

3\. Rédige les quatre premières lignes du récit.

[rédaction ex3-c 4 lignes]
```

### Histoire : H01, feuille 1

```markdown
---
titre: Civils et militaires dans la Première Guerre mondiale
duree: 15 min
---

## Exercice 1 : Les repères

Écris la lettre de l'événement qui correspond à chaque date.

**A.** l'armistice · **B.** la bataille de Verdun · **E.** le début de la guerre

*Exemple :* août 1914 → [exemple=E]

1\. février 1916 : [texte ex1-a court]

2\. 11 novembre 1918 : [texte ex1-b court]

## Exercice 2 : Vrai ou faux ?

Coche Vrai ou Faux. Corrige chaque phrase fausse sur sa ligne.

*Exemple :* « La guerre se termine en 1918. » → Vrai

| Phrase | Vrai | Faux | Correction |
|---|---|---|---|
| a) La guerre commence en 1916. | [choix ex2-a] ○ | ○ | [rédaction ex2-b 1 ligne] |
| b) Verdun est une bataille de 1916. | [choix ex2-c] ○ | ○ | [rédaction ex2-d 1 ligne] |

## Exercice 3 ⭐ : Analyser une photographie

[image tranchee.jpg 70mm]

1\. Accord qui met fin aux combats : [texte ex3-a moyen]

2\. Les deux pays qui s'affrontent à Verdun : [liste ex3-b long]

3\. Cette photo montre : [choix ex3-c] ○ la guerre de position ○ la guerre totale

Justifie avec un élément de la photo :

[rédaction ex3-d 2 lignes]
```

### SVT : S16, feuille 2

```markdown
---
titre: Le cœur et l'effort
duree: 20 min
calculatrice: oui
---

## Exercice 1 : Lire un graphique

[figure frequence-cardiaque 70mm]

Lis la fréquence cardiaque sur le graphique.

*Exemple :* au repos → [exemple=70] bpm

a) Après 5 min de course : [nombre ex1-a court] bpm

b) Le gaz que les muscles rejettent davantage pendant l'effort (sa formule chimique) : [texte ex1-b court formule]

## Exercice 2 : Ce qui change pendant l'effort

Coche **les deux** grandeurs qui augmentent pendant l'effort.

[choix-multiple ex2-a] ☐ la fréquence cardiaque ☐ la taille du cœur ☐ la consommation de dioxygène

## Exercice 3 ⭐ : Calculer un débit

Le cœur de Léa envoie $70$ mL de sang à chaque battement, $68$ fois par minute. Calcule le volume de sang envoyé en une minute, en litres.

Tes étapes :

[calcul ex3-a 3 lignes]

Volume : [nombre ex3-b moyen] L
```

**Ce que ces quatre feuilles emploient** : `nombre` (M01 ex1-a, ex2-b, ex3-c ; S16 ex1-a, ex3-b), `fraction` (M01 ex1-b), `expression` (M01 ex3-a, ex3-b), `texte` (F09 ex1, ex3-b ; H01 ex1, ex3-a ; S16 ex1-b), `liste` (M01 ex1-c ; H01 ex3-b), `choix` en ligne (M01 ex3-d ; H01 ex3-c) et dans un tableau (F09 ex2 ; H01 ex2), `choix-multiple` en ligne (F09 ex3-a) et seul dans son paragraphe (S16 ex2-a), `calcul` corrigé par la règle (M01 ex2-a) ou par l'IA (S16 ex3-a), `rédaction` sous une phrase (M01, F09, H01) et dans une ligne de tableau (H01 ex2-b, ex2-d), une unité imprimée (M01 ex3-c, S16), une lecture sur une figure (S16 ex1-a), les trois tailles (`court` partout, `moyen` pour M01 ex1-c, ex3-a, ex3-b, H01 ex3-a, S16 ex3-b, `long` pour F09 ex3-b, H01 ex3-b), la même taille pour les champs d'un texte à trous (F09 ex1), `formule` (S16 ex1-b), `[exemple=…]` et l'exemple en prose, l'indice d'exercice et de question (M01), `calculatrice: oui` et `non`, un texte à trous dense (F09 ex1).
