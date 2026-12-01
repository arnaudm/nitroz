---
titre: Scratch : lire, compléter et corriger un programme
duree: 15 min
---

## Exercice 1 : Échauffement : que vaut x à la fin ?

Écris seulement la valeur de x à la fin.
*Exemple :* `mettre x à 2` puis `ajouter 5 à x` : x vaut 7.

::::colonnes
a) `mettre x à 3` puis `ajouter 4 à x` : [...=7]

b) `mettre x à 3` puis `mettre x à 4` : [...=4]

[colonne]

c) `mettre x à 6` puis `mettre x à (x * x)` : [...=36]

d) `mettre x à 10` puis `ajouter -2 à x` : [...=8]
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
| 4 | [...=3] |
| 10 | [...=15] |
| $-2$ | [...=-9] |
::::

## Exercice 3 : Compléter un tracé

Le script `stylo en position d'écriture`, `répéter ? fois` : `avancer de 60 pas`, `tourner ↺ de ? degrés` trace un polygone régulier. Complète le nombre de répétitions et l'angle.
*Exemple :* pour un carré, répéter **4** fois et tourner de **90** degrés.

| Figure | répéter … fois | tourner de … degrés |
|---|---|---|
| triangle équilatéral | [...=3] | [...=120] |
| hexagone régulier (6 côtés) | [...=6] | [...=60] |
| octogone régulier (8 côtés) | [...=8] | [...=45] |

## Exercice 4 : Le programme de Nadia ⭐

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

[cadre 2]

Le lutin dit [...=24].
::::

2\. On appelle $x$ le nombre choisi. Écris le résultat en fonction de $x$ : [...~$(x+1)(x-1)$]

3\. Coche l'expression égale à ce résultat : ☐ $x^2 + 1$ ☑ $x^2 - 1$ ☐ $2x$ ☐ $x^2 - 2x - 1$

4\. On ajoute `si résultat > 20 alors dire « oui » sinon dire « non »`. Avec 4, le lutin dit enfin : [...=non]
