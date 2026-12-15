# Écrire un chapitre

Les consignes de rédaction des fiches : à suivre pour tout nouveau chapitre et à relire avant de modifier une fiche existante. Elles valent pour le site (où tout se fait à l'écran) et pour les PDF imprimables.

**Ce fichier dit comment bien écrire. La syntaxe exacte et la façon dont chaque réponse est vérifiée sont dans deux specs**, qui font foi :

- [le format des exercices](../docs/03-specs/format-exercices.md) : ce que l'élève voit et saisit, les marques des questions, leur identifiant, la taille d'un champ, `formule`, les choix, les tableaux, le libellé, l'exemple, l'indice ;
- [le format du corrigé](../docs/03-specs/format-corrige.md) : le bloc `::: correction` de chaque exercice, les formes acceptées et les options, les critères des zones, ce qui s'affiche, le test des fiches.

## Ce qu'est un chapitre

Un chapitre est l'unité de travail : un code (`M05`), un cours, deux feuilles d'exercices, un corrigé, et trois étoiles à gagner : une étoile s'allume quand l'élève réussit une feuille à 80 % ou plus.

| Fiche | Fichier | Quand l'élève s'en sert |
|---|---|---|
| Fiche de cours | `cours.md` | au début de la première séance du chapitre ; l'encadré « À retenir » sert de rappel avant de refaire une feuille ou de réviser |
| Feuille 1 | `feuille-1.md` | juste après le cours (1re étoile), puis une semaine plus tard pour la révision (3e étoile) |
| Feuille 2 | `feuille-2.md` | deux jours après, **sans regarder le cours** (2e étoile) |
| Corrigé | `corrige.md` | montré à l'élève après la réussite d'une feuille (80 %) ou après son 3e essai, et consultable par le parent |

**Les mots** : la *fiche de cours*, la *feuille* (d'exercices), l'*exercice* (une partie numérotée d'une feuille), la *question* (ce que l'élève saisit : un champ, un groupe de choix, une zone), le *corrigé*. On dit « M01, feuille 2, exercice 3 », jamais « exercices 2 ».

**Les références** : une seule écriture, la même dans le pied de page des PDF, sur le site et en base. Minuscules, tirets, sans accent.

| Ce qu'elle désigne | Référence |
|---|---|
| la fiche de cours | `M01-cours` |
| une feuille | `M01-f1`, `M01-f2` |
| un exercice | `M01-f1-ex3` |
| une question | `M01-f1-ex3-c` |
| le corrigé d'une feuille | `M01-f1-corrige`, `M01-f2-corrige` |

**L'identifiant d'une question** (`ex3-c`) est écrit dans sa marque, dans la fiche, et repris par le corrigé. C'est un nom, pas une position : les réponses des élèves y sont rattachées ([le détail](../docs/03-specs/format-exercices.md#lidentifiant)).

- **Une nouvelle feuille** : l'exercice, puis `a`, `b`, `c`… dans l'ordre des questions (`z`, puis `aa`).
- **Une question ajoutée ensuite** prend la lettre qui suit la plus haute qui ait jamais servi dans son exercice, même imprimée au milieu : `ex1-e` entre `ex1-a` et `ex1-b`.
- **Il ne se réutilise jamais.** Une question retirée l'emporte ; une question réécrite pour demander autre chose (une autre réponse, un autre sens, des options d'un choix dans un autre ordre) en prend un nouveau. Une faute de frappe corrigée ou une consigne reformulée sans changer la réponse le gardent.
- On ne renumérote jamais un chapitre ni un exercice.

## Où ranger les fichiers

```
chapitres/3eme-2026-2027/                le parcours : un programme et une année
  maths.md                               la liste des chapitres prévus en maths
  a-reprendre.tsv                        les défauts déjà connus des fiches (voir « Le test des fiches »)
  maths/M05-calcul-litteral/             un dossier par chapitre : <CODE>-<nom-court>
    cours.md  feuille-1.md  feuille-2.md  corrige.md
    figures/                             SVG et images du chapitre
    1-cours.pdf  2-feuille-1.pdf  …      générés par `pnpm pdf`, ne pas modifier à la main ;
                                         le corrigé donne un PDF par feuille : 3-corrige-1.pdf, 5-corrige-2.pdf
```

- **Le code** vient de la liste de la matière (`maths.md`) : M pour maths, F français, H histoire, G géographie, E EMC, P physique-chimie, S SVT, T technologie, C SES, N SNT, puis deux caractères. On ne renumérote jamais un chapitre existant, car les réponses des élèves y sont rattachées.
- **`<matière>0<lettre>` : un chapitre de rattrapage.** `M0a`, `M0b`, `F0a`… reprennent ce qui est attendu *avant* le niveau du parcours et que l'élève n'a pas acquis. Ils se placent en tête de la liste de leur matière, avant le premier chapitre du programme, et la lettre les ordonne entre eux. C'est vers eux que renvoie le bilan d'entrée ([US-59](../docs/03-specs/us/US-59.md)) quand il montre un blocage en amont.
  - Le rang `0` les distingue du programme de l'année : il reste libre pour en intercaler d'autres (`M0c`…) sans renuméroter ceux qui suivent.
  - Ils sont **courts** : ce sont des élèves en difficulté qui les font. Deux ou trois exercices par feuille, une notion par chapitre.
  - Ils restent **du niveau du parcours** : on y reprend ce que le programme de l'année dit de consolider, pas le programme d'une classe antérieure. Écrire les fiches d'une autre année est un autre sujet.
- **Le nom du dossier** : le code, puis quelques mots en minuscules, sans accents, reliés par des tirets.
- **La liste de la matière** donne l'ordre conseillé et la priorité. Quand un chapitre est écrit, on coche sa colonne « État ».
- **Le programme de référence** de chaque matière est donné par le `parcours.md` du dossier ; quand le parcours prépare un examen, ses épreuves ont leur fiche à côté (en 3ème, [`brevet-2027.md`](3eme-2026-2027/brevet-2027.md)). Le programme change d'une année à l'autre : on écrit pour le parcours du dossier.

## Le ton

On écrit pour un élève qui a du mal à se concentrer, parfois avec un TDAH. Chaque mot doit l'aider à commencer et à continuer.

- **On tutoie.** Phrases courtes, verbes simples, une idée par phrase. Ce qui s'adresse au parent le vouvoie.
- **On décrit, on ne juge pas.** « À revoir », jamais « faux » ou « erreur ». « La feuille reviendra », jamais « tu dois refaire ».
- **Pas de pression.** Pas de « vite », pas de « attention ! », pas de compte à rebours. La durée d'une feuille est indicative (« environ 15 min »).
- **Du concret.** Un exemple tiré de la vie de tous les jours vaut mieux qu'une définition abstraite.
- **Des personnages variés** dans les énoncés : prénoms divers, filles et garçons. Un rôle négatif (jugé, puni, qui se trompe, qui triche) ne reçoit jamais un prénom qui renvoie à une origine : on le décrit par son rôle (« une commerçante », « un élève ») pour ne nourrir aucun stéréotype.

### Écrire pour l'âge du parcours

**Le parcours dit l'âge de son lecteur, et c'est lui qui règle le ton.** Le CM1 a 9 ans, la 3ème en a 14 : ce qu'on écrit pour l'un ne convient pas à l'autre. Les consignes ci-dessus valent partout ; ce qui suit se décide parcours par parcours.

| | Ce qui varie | Repère au primaire (CM1) | Repère au collège (3ème) |
|---|---|---|---|
| **Les phrases** | leur longueur | 8 à 12 mots, une proposition | 15 à 20 mots, une subordonnée admise |
| **Les mots** | ce que l'élève a déjà rencontré | ceux de son manuel ; tout mot savant est défini à sa première apparition | le vocabulaire de la matière, donné et expliqué |
| **Les exemples** | ce qu'il a déjà vécu | billes, goûter, récréation, trajet à pied | argent, réductions, vitesse, sport, travail d'été |
| **La charge d'une feuille** | ce qu'il tient sans décrocher | des questions courtes et nombreuses, `duree` de 10 min | 3 exercices, `duree` de 15 à 20 min |
| **L'examen** | s'il y en a un | aucun : pas de 🎓, rien sur le brevet | le vocabulaire et le format du brevet, un exercice 🎓 possible |

- **Le lycée (2nde) s'écrit comme le collège** : colonne « 3ème », avec le vocabulaire de la matière en 2nde. Il n'a pas d'examen dans l'année (`cycle: lycee`, sans `examen`) : pas de 🎓, et le bac n'est jamais présenté comme une échéance.
- **L'examen se lit dans `parcours.md`** : sans `examen` ni `date-examen` (`cycle: primaire`), on n'en parle pas. Le 🎓 marque un exercice au format de l'examen : il n'a de sens que là où cet examen existe.
- **Un doute sur un mot** : on prend celui que l'élève rencontre à l'école, pas celui du programme, qui est écrit pour les enseignants.
- **On nomme la classe comme l'élève la nomme** : « CM1 », « 3ème ».
- **Un chapitre voisin du même parcours donne le ton** : c'est la référence la plus sûre, avant ce tableau.

## La fiche de cours

Elle vise **une page A4** : `pnpm pdf` affiche ⚠️ si elle déborde. Voir « Une page : un
objectif, pas un couperet ».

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
- **L'en-tête** : `titre:` seulement. C'est lui qui donne le titre du chapitre, aussi au corrigé.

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
- Pas d'explication sur l'encadré « À retenir » : il résume déjà la fiche. Jamais de `::: explication` dans une feuille d'exercices.
- Le bloc suit directement son encadré, dans la même colonne s'il y en a.

## Les feuilles d'exercices

Une feuille est un **formulaire à l'écran** : chaque question est corrigée automatiquement, par une règle ou par l'IA. Elle vise aussi **une page A4** à l'impression (voir « Une page : un objectif, pas un couperet »). **Elle ne contient aucune réponse** : ni réponse attendue, ni bonne option, ni règle. Tout cela est dans le corrigé, sous l'identifiant de la question.

### Ce qu'on y écrit

- **L'en-tête** : `titre` (le même que la fiche de cours), `duree` (au collège, environ 15 min pour la feuille 1 et 20 min pour la feuille 2 ; au primaire, moins — voir « Écrire pour l'âge du parcours »), et `calculatrice: oui` ou `non` quand la feuille a des calculs. Rien d'autre. Une calculatrice permise pour un seul exercice se dit dans sa consigne.
- **En tête de feuille, seulement ce qui vaut pour toute la feuille** : des données utiles. Une consigne sur la forme des réponses (« écris les étapes ») va sur l'exercice concerné.
- **2 à 4 exercices**, titrés `## Exercice 1 : …`, numérotés dans l'ordre. Ces titres sont repris sur le site comme étapes de la séance (« Exercice 1 · Échauffement : les priorités ») : court, parlant, souvent un verbe à l'infinitif (« Trouver le sujet », « Calculer l'hypoténuse »).
- **Du plus simple au plus difficile.** Le premier exercice est un échauffement : l'élève doit réussir vite. Dans un parcours qui prépare un examen, une feuille peut finir par un exercice à son format, marqué 🎓 dans son titre ; ce n'est pas obligatoire, et un parcours sans examen n'en a pas. Le ⭐ est réservé aux étoiles gagnées : il n'apparaît jamais dans une fiche.
- **La feuille 1** applique directement le cours. **La feuille 2** vérifie, deux jours plus tard, ce qui est resté : pas de question qui demande de relire le cours, et des énoncés différents de la feuille 1.
- **Dans un exercice, dans cet ordre** : la consigne, l'exemple, l'indice s'il y en a un, les questions.
- **Une consigne courte par exercice, avec un verbe d'action** : calcule, écris, complète, coche, choisis, explique, justifie. Elle dit ce qu'on écrit dans le champ : « Écris seulement le résultat », « Écris les étapes, une par ligne ».
- **Des consignes faisables à l'écran comme sur papier.** Pas de « entoure », « souligne », « relie », « colorie » ou « dessine » : ces gestes n'existent pas dans un formulaire. On écrit plutôt « écris le mot », « coche la bonne réponse », « recopie le verbe ».
- **Pas de case dessinée à remplir** (`\boxed{}`, `▢` dans une formule) : on ne peut rien y écrire à l'écran. Chaque trou est une vraie question, au besoin une expression : `$DF =$ [expression ex2-a moyen] $=$ [nombre ex2-b court] cm`.
- **Les QCM sont bienvenus**, même là où l'examen n'en pose pas : rapides à faire et corrigés sans ambiguïté.
- **Pas de `<` ni de `>` hors d'une formule** : une comparaison s'écrit `$19 < 20$`.

### Une question, une réponse juste

- **Une question par réponse attendue.** Chaque question est repérée à l'impression par une lettre (`a)`, `b)`…) ou un numéro (`1\.`, `2\.`), dans l'ordre. Une question qui attend deux réponses a deux champs.
- **Une consigne qui ne laisse qu'une réponse juste.** Elle dit la forme attendue : « donne la fraction irréductible », « arrondis au dixième », « arrondis au mètre, par excès », « en cm », « dans l'ordre croissant », « recopie le groupe entier ». Le corrigé ne liste ensuite que des écritures d'une même réponse.
- **Un format par question**, celui de ce que l'élève saisit (le tableau ci-dessous). Une réponse qui s'écrirait tantôt en nombre, tantôt en mots (`3` ou `roue 3`) se règle par la consigne (« Roue (son numéro) : ») ou par deux questions.
- **Ce qui ne s'écrit pas sous une forme exacte** (une phrase, un exemple au choix de l'élève, une justification) va dans une zone de rédaction, corrigée par l'IA à partir des critères du corrigé.
- **Choisir, puis justifier.** Le choix va dans un `[choix]`, corrigé par une règle, et seule la justification va dans une `[rédaction]`. Plusieurs informations exactes demandées ensemble (nature, lieu, date d'un document) prennent chacune leur champ, une par ligne, la consigne disant la forme attendue. Exemples :
  - physique-chimie : `Le fusible fond-il ? [choix ex1-c] ○ oui ○ non`, puis, dans un autre paragraphe, `Justifie en comparant deux valeurs.` et `[rédaction ex1-d 2 lignes]` ;
  - histoire, plutôt que « Cette photo montre-t-elle la guerre de position ou la guerre totale ? Justifie. » dans une seule zone : `Cette photo montre : [choix ex3-c] ○ la guerre de position ○ la guerre totale`, puis `Justifie avec un élément de la photo :` et `[rédaction ex3-d 2 lignes]` ;
  - histoire, plutôt que « Nature du document ? Où et quand a-t-il été pris ? » : `- Nature : [texte ex2-a moyen]`, `- Lieu : [texte ex2-b moyen]`, `- Date (mois et année) : [texte ex2-c moyen]`.

### Choisir le format d'une question

Chaque question est une marque qui déclare son format et son identifiant ; le site ne devine rien. Le format est **ce que l'élève saisit**, pas ce que le corrigé attend ([la liste complète](../docs/03-specs/format-exercices.md#choisir-le-format)).

| Marque | Pour |
|---|---|
| `[nombre ex1-a court]` | un nombre : `17`, `4,5`, `−3`. Même si une fraction est aussi acceptée : le corrigé l'ajoute en variante |
| `[fraction ex1-b court]` | une fraction demandée comme telle (« donne la fraction irréductible ») |
| `[expression ex1-c moyen]` | une puissance, une racine, une expression avec une lettre, une équation, un nombre écrit avec une puissance de dix : un clavier de maths s'ouvre. Un nombre seul garde `[nombre]`, plus simple à remplir |
| `[texte ex1-d moyen]` | un mot, un nom, une date, une lettre, une formule chimique (avec `formule`), un groupe de mots à recopier |
| `[liste ex1-e long]` | plusieurs éléments dans un champ (les diviseurs de 18, deux pays, des nombres à ranger), jamais un `[texte]` : une liste se compare élément par élément |
| `[choix ex1-f] ○ … ○ …` | une seule bonne réponse parmi des propositions : vrai/faux, oui/non |
| `[choix-multiple ex1-g] ☐ … ☐ …` | plusieurs bonnes réponses ; la consigne dit qu'il y en a plusieurs (« Coche **les deux**… », « toutes les bonnes réponses ») |
| `[calcul ex1-h 2 lignes]` | les étapes d'un calcul ; toujours suivie d'un champ pour le résultat |
| `[rédaction ex1-i 3 lignes]` | une phrase, une justification, un paragraphe ; « 1 ligne » au singulier |

Ce qui ne se saisit pas n'est pas une question : une cellule de tableau qui reste vide, un texte à lire, une figure.

### La taille d'un champ

Un champ (`nombre`, `fraction`, `expression`, `texte`, `liste`) déclare sa taille dans sa marque, juste après l'identifiant : `court`, `moyen` ou `long`. Le site ne la tire jamais du corrigé ([le détail : largeurs à l'écran, sur un téléphone, dans le PDF](../docs/03-specs/format-exercices.md#la-taille-dun-champ)).

- **Obligatoire hors tableau, interdite dans une cellule** : dans un tableau, le champ prend la largeur de sa colonne (`| a) 1915 | [texte ex1-a] |`). Un choix n'a pas de taille, une zone a son nombre de lignes. Le test refuse un champ sans taille hors tableau, ou avec une taille dans une cellule.
- **La choisir** d'après la place que prend une réponse juste écrite simplement, sans viser sa longueur exacte : `court` pour un nombre, une lettre, une fraction (`17`, `B`, `5/6`) ; `moyen` pour un mot, un nombre plus long, une date, une expression (`acier`, `12 000`, `1914`, `4x−3`) ; `long` pour plusieurs mots ou une liste (`la guerre de position`, `France ; Allemagne`). Le champ grandit ensuite avec ce que l'élève tape.
- **Dans un texte à trous, les champs d'une même phrase prennent la même taille**, celle qui convient à la plus longue réponse : une largeur qui change d'un trou à l'autre soufflerait la réponse (un champ court pour « a », un plus long pour « avait »).

### Les exposants et les indices : `formule`

Le clavier de l'élève n'écrit ni CO₂, ni Fe³⁺, ni 10⁶. **`formule`, à la fin de la marque, ajoute sous le champ ou la zone une barre qui écrit de vrais exposants et indices** ([le détail](../docs/03-specs/format-exercices.md#les-exposants-et-les-indices--formule)).

```markdown
b) Le gaz que les muscles rejettent (sa formule chimique) : [texte ex1-b court formule]

3\. Écris l'équation de la combustion du carbone.

[rédaction ex3-c 2 lignes formule]
```

- **Quand l'écrire** : dès qu'une réponse juste s'écrit avec un exposant ou un indice. Une formule chimique (CO₂, H₂O), un ion (Fe³⁺, Na⁺, OH⁻), une équation de réaction, une puissance dans une phrase ou dans une zone. Une forme du corrigé qui contient un exposant ou un indice l'exige : le test refuse le champ sans `formule`. Pour une zone, le test ne le voit pas : c'est à la relecture de l'ajouter.
- **Sur quels formats** : `texte`, `liste`, `calcul` et `rédaction`, seulement. Jamais sur `nombre` ni `fraction` (comparés en valeur), ni sur `expression` (qui a son clavier de maths), ni sur un choix.
- **Un nombre écrit avec une puissance de dix** (« 2,5 × 10⁶ km ») **est une `[expression]`**, dont le clavier de maths a xⁿ, pas un `[texte … formule]`.
- **Une unité n'en a pas besoin** (m², cm³) : elle est imprimée après le champ, et `{unité}` accepte `m2` pour `m²`.
- **La place** : après la taille ou le nombre de lignes (`[texte ex1-b court formule]`, `[rédaction ex3-c 2 lignes formule]`) ; dans une cellule, après l'identifiant (`[texte ex1-a formule]`).

### Les choix

- **La marque se place juste avant la première option** ; les options sont les `○` (ou les `☐`) qui la suivent dans le même bloc : la même ligne de tableau, le même élément de liste, le même paragraphe. Deux choix dans un paragraphe ont chacun leur marque.
- **Le nom d'une option** est ce que le corrigé écrit pour la désigner : dans un tableau, l'en-tête de sa colonne ; ailleurs, le texte qui suit le rond. **Le texte qui suit la dernière option fait donc partie de son nom** : une phrase après un choix (« Justifie… ») va dans un autre paragraphe, ou après un `\`. Deux options d'un groupe n'ont jamais le même nom.
- **En colonne**, une option par ligne : la marque et chaque ligne, sauf la dernière, finissent par `\` (un retour à la ligne dans le même paragraphe).

  ```markdown
  1\. Le meilleur montage pour tester l'eau : [choix ex2-a]\
  ○ 10 plants sans engrais, arrosés une fois par semaine\
  ○ 10 plants sans engrais, arrosés chaque jour\
  ○ 10 plants avec engrais, arrosés chaque jour, à l'ombre
  ```

- **Dans un tableau**, une ligne par question, la marque dans la cellule de la première option : `| a) Elle regarde **la mer**. | [choix ex2-a] ○ | ○ |`.
- **Changer l'ordre des options**, c'est écrire une autre question, avec un nouvel identifiant : une réponse se garde par le rang des options cochées.

### Les tableaux

- **Chaque colonne est nommée**, la première comprise : `| Phrase | Vrai | Faux |` (histoire), `| Situation | Autorisé | Interdit |` (EMC), `| Groupe en gras | COD | COI |` (français), jamais `| | Vrai | Faux |`. L'en-tête nomme les options d'un choix, la colonne d'un champ, et un lecteur d'écran le lit.
- **Une ligne par question** : la première cellule la nomme (`a) 1915`, `b) Bordeaux`).
- **Corriger une phrase fausse sur sa ligne** : une zone d'une ligne dans la dernière colonne, `| a) La guerre commence en 1916. | [choix ex2-a] ○ | ○ | [rédaction ex2-b 1 ligne] |`, sous un en-tête `Correction`. Le corrigé dit, pour chaque ligne, si elle est corrigée ou hors note. C'est la seule zone admise dans une cellule.

### Les zones de calcul et de rédaction

**Une zone est seule sur sa ligne**, avec une ligne vide au-dessus et au-dessous (sauf la correction d'une ligne de tableau).

**Une zone suit toujours une phrase qui la nomme.** Son libellé est le bloc écrit juste au-dessus d'elle : c'est ce que lisent le parent dans l'historique, le lecteur d'écran et l'IA qui la corrige. Jamais directement après un tableau, une figure, une image, une citation, une autre zone ou un début de colonne.

| Matière | À éviter | Mieux |
|---|---|---|
| histoire, géographie (vrai ou faux) | un tableau vrai/faux, puis la zone | le tableau, puis `Corrige ici les phrases fausses :`, puis la zone ; ou la correction sur chaque ligne |
| maths | `[colonne]`, puis la zone en haut de la colonne | `[colonne]`, puis `Tes étapes :`, puis la zone |
| EMC | `> « Article premier. … »`, puis la zone | la citation, puis `1\. Que veut dire « … » ? Explique avec tes mots.`, puis la zone |

**La longueur demandée tient dans la zone** : « Rédige 6 à 8 lignes » va avec `[rédaction ex3-c 8 lignes]`. Si la page manque de place, on réduit la demande, pas la zone.

**Une zone de calcul est suivie d'un champ de résultat**, noté à part : `$A =$ [nombre ex2-b court]`, `Donc $BC =$ [nombre ex3-c court] cm`. Une conclusion oui/non se coche : `[choix ex3-d] ○ oui ○ non`.

**Une zone de calcul se corrige par une règle quand son entrée du corrigé a une cible** : l'expression à calculer, recopiée d'une formule de l'énoncé de son exercice (`$A = -3 + 4 \times (-2)$`, `e) $30 - 2 \times (4 + 6) \div 5$ :`), des nombres seulement, au moins une opération. Le nom de l'expression et la place de la formule ne comptent pas ; sur une seule opération (`$0{,}8 \times 250$`), « 0,8 × 250 = 200 » est juste. Une formule avec des lettres (`$U = R \times I$`), une conversion, un problème en plusieurs questions n'ont pas de cible : l'IA suit le fil à partir des critères.

### L'exemple

**Un exemple résolu ouvre chaque exercice**, juste après la consigne : l'élève voit exactement ce qu'on attend. Seul un exercice 🎓 n'en a pas : il reste au format de l'examen. L'exemple n'est pas une question : il n'a pas d'identifiant ni d'entrée dans le corrigé.

- **D'autres valeurs que les questions**, et jamais une de leurs réponses.
- **La forme exacte des réponses de l'exercice** : ce que l'élève écrirait dans le champ, ni plus ni moins. Une lettre si le champ attend une lettre, une fraction irréductible si le champ attend une fraction irréductible, le groupe entier si le champ attend un groupe recopié.
  - histoire (relier une date à un événement par sa lettre) : `*Exemple :* août 1914 → [exemple=E]`, la lettre E étant dans la liste des événements, plutôt que « août 1914 → début de la guerre » ;
  - maths : `*Exemple :* $\dfrac{10}{14} = \dfrac{5}{7}$` quand les champs attendent une fraction irréductible ;
  - français (recopier le sujet) : `*Exemple :* Le chien du voisin **aboie**. → Le chien du voisin`, le groupe entier comme dans les champs.
- **Deux écritures** : en prose (`*Exemple :* …`), ou pré-rempli, `[exemple=E]`, un champ grisé que l'élève ne modifie pas et que le PDF imprime rempli.

### L'indice

Un indice s'affiche sous une question à revoir, sur le résultat et à l'essai suivant ; jamais au premier essai, jamais dans le PDF ([le détail](../docs/03-specs/format-exercices.md#laide)).

- **L'indice d'un exercice** : `::: indice`, juste après la consigne et l'exemple, en un ou deux niveaux séparés par `[plus simple]` (le premier après le 1er essai, le second après le 2e).
- **L'indice d'une question** : `::: indice ex1-c`, juste après le bloc de cette question. Il remplace celui de l'exercice pour elle seule : une question qui bute sur autre chose que le reste de l'exercice.
- **Une ou deux phrases, une action** (« Commence par… », « Cherche dans le texte le mot qui… »). **Jamais la réponse**, ni une partie de la réponse, ni le nom de la bonne option : le test le refuse. En feuille 2, jamais un renvoi au cours.
- Une aide visible dès le départ (« *Aide :* », « Rappel : ») n'est pas un indice : elle fait partie de la consigne et s'imprime.
- **Presque aucun exercice n'en a encore** (17 sur environ 1 430 au 04/12/2026) : on en ajoute à chaque relecture, d'abord dans les chapitres dont le cours n'a pas d'encadré `methode`, puis aux exercices les plus souvent à revoir.

```markdown
c) Range dans l'ordre croissant, séparés par « ; » : $2$ ; $-3$ ; $-1$. [liste ex1-c moyen]

::: indice ex1-c
Place les nombres sur une droite graduée : le plus petit est le plus à gauche.
:::
```

## Le corrigé

Il est lu par l'élève à l'écran, après la réussite ou le 3e essai, et par le parent. Il a deux parties qui ne se mélangent pas : **ce qui sert à corriger**, un bloc `::: correction` par exercice que le site lit sans jamais l'afficher, et **ce qui s'affiche**, l'explication. On écrit l'explication pour l'élève : on tutoie, on explique.

```markdown
# Feuille 1

## Exercice 1

::: correction
ex1-a = 17
ex1-b = 5/6
:::

a) $5 + 12 = 17$ : la multiplication d'abord.
b) $\dfrac{4}{6} + \dfrac{1}{6} = \dfrac{5}{6}$ : on écrit d'abord $\dfrac{2}{3}$ en sixièmes.

…

::: erreurs-frequentes
- Calculer de gauche à droite sans les priorités : $5 + 3 \times 4$ n'est pas $32$.
:::

# Feuille 2
…
```

- **Pas d'en-tête** `---` : le titre du chapitre vient de la fiche de cours.
- **Une partie par feuille**, `# Feuille 1` puis `# Feuille 2` : le site et `pnpm pdf` découpent le corrigé à cet endroit (`3-corrige-1.pdf`, `5-corrige-2.pdf`).
- **Une partie par exercice**, `## Exercice N`, au numéro de la feuille, **sans titre** : `## Exercice 2 : Le vocabulaire` est refusé.
- **Un bloc `::: correction`** juste sous `## Exercice N`, une entrée par question de l'exercice, et seulement elles.
- **L'explication** suit le bloc, si elle a quelque chose à dire (voir « L'explication »).
- **`::: pour-le-parent`**, facultatif, où l'on veut dans la feuille : il vouvoie l'adulte. Il ne contient rien que l'élève ne doive pas lire : le site ne le lui montre pas, mais le PDF du corrigé l'imprime.
- **`::: erreurs-frequentes`**, un par feuille, à la fin : les deux ou trois erreurs que font vraiment les élèves. L'IA le reçoit pour corriger chaque zone de la feuille.

### Les entrées

La syntaxe complète et la vérification format par format : [le format du corrigé](../docs/03-specs/format-corrige.md#le-bloc-de-correction).

```
ex1-a = 17                                   nombre
ex1-b = 5/6                                  fraction
ex3-a = $x^2+7x+12$                          expression, en LaTeX
ex3-b = $4x-3$ {toute écriture}              expression dont toute écriture égale convient
ex2-c = Faux                                 choix : le nom de la bonne option
ex3-a = écrire à la 1re personne ; raconter une découverte      choix multiple
ex1-c = -3 ; -1 ; 2 {dans l'ordre}           liste
ex3-a = armistice {article, presque}         texte
ex2-a cible $30 - 2 \times (4 + 6) \div 5$   zone de calcul corrigée par la règle, critères dessous
ex3-e                                        zone corrigée par l'IA, critères dessous
ex2-d hors note                              correction d'une ligne de tableau dont la phrase est vraie
```

- **`|` sépare les formes acceptées** : `ex3-a = tranchée | tranchées`. Une seule suffit. **La première est celle qu'on affiche** dans la feuille corrigée : on écrit d'abord la forme qu'on veut montrer. C'est le moyen principal d'accepter plusieurs écritures, le même dans toutes les matières : ce qui est listé est juste, ce qui ne l'est pas est à revoir.
- **Les variantes sont les écritures qu'on accepte** : une autre orthographe admise, un pluriel, un synonyme, `0,5 | 1/2` quand la consigne ne fixe pas l'écriture, `$10^5$ | 100000`. **Jamais une erreur que la question vérifie** : un arrondi fait trop tôt, l'orthographe d'un mot quand c'est elle qu'on vérifie.
- **On ne liste pas ce que les règles acceptent déjà** (le test le signale) : la casse, les espaces, le type d'apostrophe, le point final, `oe` pour `œ`, `4,5 | 4.5`, l'article avec `{article}`, l'unité avec `{unité}`, `CO2 | CO₂`.
- **Un chiffre en indice vaut le même chiffre écrit normalement**, en texte et en liste, avec ou sans `formule` (décidé par l'utilisateur le 02/12/2026) : « CO2 » est juste pour `CO₂`. On écrit donc la forme avec son indice, `CO₂`, et jamais `CO2` en variante. Cela ne vaut que pour l'indice : « CO² », un exposant à la place de l'indice, est à revoir, comme « 106 » pour `10⁶` ([le détail](../docs/03-specs/format-corrige.md#texte)).
- **Les accents ne se listent pas.** Une réponse qui ne diffère d'une forme acceptée que par ses accents est à revoir, et reçoit d'office « Presque ! Vérifie les accents. », dans toutes les matières. On n'écrit donc jamais `tranchees`, `Petain` ou `croute` en variante. Une majuscule sans accent reste juste (« Etat » pour « État ») : un exercice ne porte pas sur une majuscule.
- **Une forme ne contient jamais `|`** ; `;` ne sépare que les éléments d'une liste ou d'un choix multiple.

### Les options

Entre accolades, à la fin de l'entrée, séparées par des virgules : `ex1-a = 120 {±2, unité bpm}`. Une règle qui n'est pas écrite ne s'applique pas, quelle que soit la matière. [La liste fermée](../docs/03-specs/format-corrige.md#les-options).

| Option | Quand l'écrire |
|---|---|
| aucune | **une réponse texte s'écrit exactement** : quand l'orthographe ou l'article sont l'objet de la question (homophones, accords, pronoms, groupe à recopier, formule de tableur, nom d'un segment, coordonnées) |
| `{article, presque}` | **quand seul le sens compte** : un mot du vocabulaire d'histoire, un lieu, un organe, une notion. `{article}` accepte « l'armistice » pour `armistice` : la forme s'écrit donc sans article ; `{presque}` dit « Presque ! Vérifie l'orthographe. » à une lettre près, sans rendre la réponse juste |
| `{accents}` | **quand l'accent est l'objet de la question** : homophones (où/ou, là/la, dû/du, sûr/sur), participe passé que l'accent distingue du verbe conjugué (mangé/mange). Il coupe la remarque sur les accents, qui donnerait la réponse |
| `{casse}` | les majuscules comptent : un symbole chimique (`CO₂`, `Co`) |
| `{unité U}` | l'unité est imprimée juste après le champ dans la fiche (`[nombre ex3-c court] €` → `{unité €}`) ; sa première écriture est celle de la fiche, d'autres s'ajoutent avec `\|`. Sans unité imprimée, pas d'option |
| `{±T}` | une valeur lue sur une figure ou une image de l'exercice (un graphique, une carte à l'échelle) ; jamais un résultat calculé |
| `{toute écriture}` | une expression dont toute écriture égale convient (« Écris le résultat du programme en fonction de $x$ ») ; sans elle, c'est la forme qui est évaluée : développer, factoriser, réduire |
| `{dans l'ordre}`, `{sans ordre}` | toute liste, l'un ou l'autre, obligatoirement. Un élément qui contient « et » ou une virgule demande à l'élève de séparer par `;` : la consigne le dit |

Pour les expressions, ce qui compte ou non dans « la même écriture » (l'ordre des termes, le × sous-entendu, les puissances) est dans [le format du corrigé](../docs/03-specs/format-corrige.md#expression).

### Les zones : les critères

Sous l'entrée d'une zone, une ligne par critère, indentée de deux espaces. C'est à partir d'eux que l'IA corrige ; ils ne s'affichent ni à l'élève ni au parent.

```
ex3-d
  Attendu : un élément visible sur la photo qui montre des soldats enterrés (**tranchée**, abri, barbelés).
  Accepté : « les soldats ne bougent pas, ils attendent ».
  À revoir : un élément qui n'est pas sur la photo ; une définition de la guerre totale.
```

- **« Attendu : »**, toujours : ce sans quoi la réponse est à revoir, que l'on peut vérifier dans la réponse (une idée, un mot du cours, un élément du document, une étape de méthode). Une rédaction qui contient tous les éléments attendus est juste, même plus courte, avec d'autres mots ou des fautes. L'orthographe et la longueur ne comptent que si « Attendu » les cite : quand l'orthographe est l'objet de la question (un adjectif à accorder, un mot à réécrire), écrire « sans faute d'orthographe ». Pour un calcul : ce qui rend les étapes justes ; le résultat final n'y est jamais exigé, il a son champ. Le parent le lit dans la zone de la feuille corrigée : il s'écrit pour lui aussi, en phrases claires.
- **« Accepté : »** : ce qui est juste sans être dans la réponse modèle (une autre formulation, une date moins précise, une autre méthode). Pour un calcul, toujours : des étapes exactes, regroupées ou sautées, sont justes.
- **« À revoir : »** : les erreurs qui rendent la réponse à revoir. Obligatoire pour un calcul (priorité, signe, formule inversée, unité oubliée dans une conversion), conseillé pour une rédaction (la notion voisine confondue, l'élément absent du document). Une erreur que l'IA doit reconnaître s'écrit ici, pas seulement dans `erreurs-frequentes`.
- **En gras dans « Attendu »**, les réponses (`**tranchée**`), pas les mots de liaison : l'IA ne doit jamais les citer à l'élève qui ne les a pas écrits.
- **Chaque critère tient sur une ligne.** Une zone a une seule entrée, même si elle sert plusieurs questions imprimées (« Tes calculs » pour les questions 1 à 3).
- **La correction d'une ligne de tableau** : une ligne dont la phrase est fausse a une entrée normale, avec ses critères ; une ligne dont la phrase est vraie a `hors note`.

### L'explication

- **Chaque question sous sa lettre ou son numéro imprimés** (`a)`, `2.`) : la réponse, puis l'étape ou la raison qui y mène, en une ligne. Plusieurs réponses courtes peuvent partager une ligne (« 1. poilus · 2. tranchée · 3. armistice »).
- **Rien qui ne fasse que redire les réponses** : le corrigé est la feuille, chaque champ y porte sa réponse attendue et chaque choix sa bonne option. Un exercice dont aucune réponse n'appelle de raison ni de précision (des mots à compléter, des lettres à associer) n'a pas d'explication, et le site n'affiche pas d'encadré « Corrigé de l'exercice ».
- **Chaque zone a sa réponse modèle** (une solution modèle pour un calcul), sous le numéro de la question : « 3. Réponse modèle : … ». Les critères ne s'affichant pas à l'élève, c'est elle qui lui dit ce qu'on attendait.
- **Un modèle de rédaction en plusieurs paragraphes** (développement construit, rédaction de français, réponse argumentée en EMC) sépare ses paragraphes par une ligne vide. Sans elle, le Markdown les fusionne, et l'élève ne voit plus le plan qu'on lui demande.

## La syntaxe des blocs

En-tête de chaque fiche (rien d'autre ; le corrigé n'en a pas) :

```markdown
---
titre: Calculs de base : priorités, relatifs, fractions
duree: 15 min          # feuilles d'exercices uniquement
calculatrice: non      # feuilles d'exercices, facultatif : oui ou non
---
```

`calculatrice: non` affiche « Sans calculatrice » en tête de la feuille, sur le site et dans le PDF ; `oui`, « Calculatrice autorisée » ; sans la clé, rien (une feuille de français).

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

1\. Question                      un numéro de question en tête de paragraphe (sans \, une liste)
Option A\                         \ en fin de ligne : retour à la ligne dans le même paragraphe
Option B
[saut]                            saut de page dans le PDF (rien à l'écran) ; une fiche de
                                  cours ou une feuille tient sur une page, il n'y sert pas
[figure nom 60mm]                 figures/nom.svg du chapitre (largeur facultative)
[image nom.jpg 80mm]              figures/nom.jpg du chapitre (largeur facultative)
<p class="legende">…</p>          légende sous une image
```

- **Formules** : LaTeX entre `$…$`. Virgule décimale `{,}` (`$3{,}5$`), multiplication `\times`, division `\div`, fractions `\dfrac{a}{b}`.
- **Frise chronologique** (histoire) : décrire les événements dans `figures/frise.json`, puis `python3 scripts/figures/frise.py` (voir le README à la racine).
- **Typographie** : guillemets « … », espace avant `:` `;` `?` `!`, apostrophe ’ ou '.

## Une page : un objectif, pas un couperet

**Viser une page A4 par fiche de cours et par feuille. Jamais au prix du contenu ni de la
lisibilité** (tranché par l'utilisateur le 09/12/2026).

**La page n'existe qu'à l'impression.** `@page A4` est dans `front/src/styles/impression.css`,
chargé par la seule page `/impression` du build de `pnpm pdf` ([US-49](../docs/03-specs/us/US-49.md)).
Sur le site — là où l'élève travaille — la fiche défile : une feuille un peu longue ne gêne
personne. Le ⚠️ est un signal, pas un bloqueur : rien ne refuse une fiche qui déborde, et
une fiche livrée sur deux pages reste servie.

**Ce qui se corrige toujours** : une fiche **plus large** que la page (`trop large` dans la
sortie de `pnpm pdf`). Elle fait réduire la page entière à l'impression, donc rapetisse le
texte — l'inverse de ce qu'on veut pour un élève qui a du mal à lire.

**Ce qui est légitime pour gagner de la hauteur** : réduire la largeur demandée d'une figure,
passer un bloc en `::::colonnes`, retirer une redite, resserrer une explication bavarde.

**Ce qui ne l'est pas** : retirer une question, un exemple résolu ou un piège ; raccourcir une
zone de rédaction ou de calcul dont l'élève a besoin pour écrire ; tasser des énoncés qui
doivent se lire posément ; remplacer `\dfrac` par `\frac` là où la fraction est l'objet de la
question. Une fiche qui déborde de quelques centimètres vaut mieux qu'une fiche amputée.

## Avant de dire qu'un chapitre est fini

1. **La page** : `pnpm pdf <CODE>` (par exemple `pnpm pdf M05` ; `PARCOURS=4eme-2026-2027 pnpm pdf M05` pour un autre parcours). Aucune fiche **plus large** que la page — celui-là se corrige toujours. Un ⚠️ de hauteur se regarde, et se laisse s'il faudrait retirer du contenu pour l'enlever : voir « Une page : un objectif, pas un couperet ».
2. `cd api && npx mocha --require tsx --reporter spec test/features/tracks/ContentTest.ts` (quelques secondes, sans base ; `pnpm test` le lance aussi) : voir « Le test des fiches ».
3. Relire les quatre fiches avec cette liste :
   - le cours a 2 à 4 parties titrées, un exemple corrigé, un piège, un « À retenir » de 3 à 5 points ;
   - chaque feuille va du plus simple au plus difficile, avec des consignes faisables à l'écran ;
   - chaque exercice, sauf un exercice 🎓, commence par un exemple résolu, à la forme exacte des réponses ;
   - chaque question a son format, et sa consigne ne laisse qu'une réponse juste ;
   - chaque champ hors tableau a sa taille, aucun dans une cellule ; dans un texte à trous, les champs d'une même phrase ont la même ;
   - `formule` sur chaque champ ou zone dont la réponse s'écrit avec un exposant ou un indice, et seulement sur `texte`, `liste`, `calcul`, `rédaction` ;
   - un choix se coche, seule sa justification va dans une zone ; la phrase qui suit un choix est dans un autre paragraphe ;
   - chaque zone suit une phrase qui la nomme, et une longueur demandée tient dans sa zone ;
   - aucun tableau n'a de première cellule d'en-tête vide ;
   - chaque question a son entrée dans le corrigé, avec les options que la question demande, et rien de ce que les règles acceptent déjà ;
   - chaque zone a son « Attendu », et ses « Accepté » et « À revoir » quand il y a lieu (toujours pour un calcul), et sa réponse modèle dans l'explication, aux paragraphes séparés par une ligne vide ;
   - aucun indice ne donne la réponse ;
   - le ton : tutoiement, rien de culpabilisant, pas de pression.
4. Cocher le chapitre dans la liste de la matière.

## Avant de dire qu'une matière est finie

Une chose que la liste ci-dessus ne voit pas : elle vérifie chaque chapitre, jamais la matière.
Le CM1 a été déclaré fini deux fois à tort (09/12/2026) parce que la couverture n'avait été
vérifiée que contre `maths.md` — une liste écrite par la même main que les chapitres. Un plan
ne prouve pas sa propre complétude.

**Avant d'annoncer qu'une matière est couverte, la confronter à la source**, c'est-à-dire au
programme officiel dans `sources/`, pas à la liste de la matière :

1. Extraire les objectifs d'apprentissage de la bonne classe (`pdftotext -layout`). Un PDF de
   cycle en couvre trois : le sommaire répète les titres, le corps vient après. Vérifier le
   compte obtenu — un bloc anormalement petit signale un découpage faux, pas une partie courte.
2. Confronter chaque objectif aux `cours.md` et aux deux feuilles. Un objectif cité dans un
   cours mais sans aucune question n'est **pas** couvert.
3. Classer ce qui manque : ce qu'une règle pourrait corriger (un nombre, un choix, un mot, une
   figure fournie) est un **manque** ; ce qui demande un tracé, un instrument ou une production
   libre est **écarté**, et se dit dans la liste de la matière.

Ce qui manque s'écrit ou se documente, nommément, dans la liste de la matière et dans l'US.
Tant que ce passage n'a pas eu lieu, une matière est « avancée », pas « finie ».

La maquette (`docs/02-maquettes/`) est archivée : `pnpm maquette` n'existe plus.

### Le test des fiches

Il lit chaque feuille avec son corrigé, comme le site, et signale chaque problème avec le fichier, l'identifiant et la ligne. [Ce qu'il vérifie](../docs/03-specs/format-corrige.md#le-test-des-fiches), numéro par numéro.

- **Une erreur** fait toujours échouer le test : la fiche n'est pas lisible, ou une question ne peut pas être corrigée.
- **Un défaut** (une zone sans « Attendu », un libellé en double, une variante en trop…) le fait échouer, sauf s'il figure dans `a-reprendre.tsv`.

**`a-reprendre.tsv`**, un par parcours : les défauts déjà présents dans les fiches, une ligne par défaut (vérification, identifiant, détail). Une fiche nouvelle ou reprise doit être juste : un défaut absent de la liste fait échouer le test. Quand une reprise corrige un défaut, le test demande de retirer sa ligne (« H01-f1-ex3-f : corrigé, retire la ligne de a-reprendre.tsv. ») : la liste ne peut que se vider, **on n'y ajoute jamais de ligne**. Les lignes « à vérifier » viennent des scripts de migration : ce qu'un script n'a pas su trancher ; on les retire une fois vues, en reprenant la question ou en la laissant telle quelle.

