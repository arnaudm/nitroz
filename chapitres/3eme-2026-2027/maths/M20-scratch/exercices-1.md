---
titre: Scratch : lire, compléter et corriger un programme
duree: 15 min
calculatrice: non
---

## Exercice 1 : Échauffement : que vaut x à la fin ?

Écris seulement la valeur de x à la fin.
*Exemple :* `mettre x à 2` puis `ajouter 5 à x` : x vaut 7.

::::colonnes
a) `mettre x à 3` puis `ajouter 4 à x` : [nombre ex1-a court]

b) `mettre x à 3` puis `mettre x à 4` : [nombre ex1-b court]

[colonne]

c) `mettre x à 6` puis `mettre x à (x * x)` : [nombre ex1-c court]

d) `mettre x à 10` puis `ajouter -2 à x` : [nombre ex1-d court]
::::

## Exercice 2 : Suivre un programme de calcul

Écris le nombre que dit le lutin.
*Exemple :* je choisis 1. x vaut 1, puis 2, puis $-3$. Le lutin dit $-3$.

::::colonnes
```
quand le drapeau vert est cliqué
demander « Nombre ? » et attendre
mettre x à réponse
mettre x à (x * 2)
mettre x à (x - 5)
dire x
```

[colonne]

| Nombre choisi | Le lutin dit |
|---|---|
| 4 | [nombre ex2-a] |
| 10 | [nombre ex2-b] |
| $-2$ | [nombre ex2-c] |
::::

## Exercice 3 : Compléter un tracé

Le script `stylo en position d'écriture`, `répéter ? fois` : `avancer de 60 pas`, `tourner ↺ de ? degrés` trace un polygone régulier. Complète le nombre de répétitions et l'angle.
*Exemple :* pour un carré, répéter **4** fois et tourner de **90** degrés.

| Figure | répéter … fois | tourner de … degrés |
|---|---|---|
| triangle équilatéral | [nombre ex3-a] | [nombre ex3-b] |
| hexagone régulier (6 côtés) | [nombre ex3-c] | [nombre ex3-d] |
| octogone régulier (8 côtés) | [nombre ex3-e] | [nombre ex3-f] |

## Exercice 4 : Le programme de Nadia 🎓

::::colonnes
```
1  quand le drapeau vert est cliqué
2  demander « Nombre ? » et attendre
3  mettre a à (réponse + 1)
4  mettre b à (réponse - 1)
5  mettre résultat à (a * b)
6  dire résultat
```

[colonne]

1\. Nadia choisit 5. Quel nombre le lutin dit-il ? Écris les étapes.

[calcul ex4-a 2 lignes]

Le lutin dit [nombre ex4-b court].
::::

2\. On appelle $x$ le nombre choisi. Écris le résultat en fonction de $x$ : [expression ex4-c moyen]

3\. Coche l'expression égale à ce résultat : [choix ex4-d] ○ $x^2 + 1$ ○ $x^2 - 1$ ○ $2x$ ○ $x^2 - 2x - 1$

4\. On ajoute `si résultat > 20 alors dire « oui » sinon dire « non »`. Avec 4, le lutin dit enfin : [texte ex4-e court]
