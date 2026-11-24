---
titre: Arithmétique : diviseurs et nombres premiers
---

## 1. Multiples et diviseurs

::::colonnes
::: definition
$24 = 6 \times 4$, donc :
- $24$ est un **multiple** de $6$ ;
- $6$ est un **diviseur** de $24$ ;
- $24$ est **divisible** par $6$.

24 bonbons se partagent entre 6 amis sans reste.
:::

[colonne]

::: astuce Critères de divisibilité
- **par 2** : il finit par 0, 2, 4, 6 ou 8
- **par 5** : il finit par 0 ou 5
- **par 10** : il finit par 0
- **par 3** (ou **9**) : la somme de ses chiffres est dans la table de 3 (ou de 9)
:::
::::

::: methode Trouver tous les diviseurs d'un nombre
J'écris les produits égaux à ce nombre, en partant de $1$, jusqu'à ce que les facteurs se rejoignent.\
$36 = 1 \times 36 = 2 \times 18 = 3 \times 12 = 4 \times 9 = 6 \times 6$. Diviseurs de 36 : 1 ; 2 ; 3 ; 4 ; 6 ; 9 ; 12 ; 18 ; 36.
:::

## 2. Nombres premiers et décomposition

::::colonnes
::: definition Nombre premier
Un nombre **premier** a exactement **deux** diviseurs : $1$ et lui-même.

Jusqu'à 30 : 2 ; 3 ; 5 ; 7 ; 11 ; 13 ; 17 ; 19 ; 23 ; 29.

$15$ n'est pas premier : $15 = 3 \times 5$.
:::

[colonne]

::: methode Décomposer en facteurs premiers
Je divise par 2, 3, 5, 7… tant que c'est possible, jusqu'à 1.

$\begin{array}{r|l} 60 & 2 \\ 30 & 2 \\ 15 & 3 \\ 5 & 5 \\ 1 & \end{array} \qquad 60 = 2^2 \times 3 \times 5$
:::
::::

## 3. Facteurs communs : fractions et partages

::::colonnes
::: methode Rendre une fraction irréductible
Je décompose, puis je simplifie par les facteurs communs.

$\dfrac{84}{120} = \dfrac{\cancel{2} \times \cancel{2} \times \cancel{3} \times 7}{\cancel{2} \times \cancel{2} \times 2 \times \cancel{3} \times 5} = \dfrac{7}{10}$

**Irréductible** : on ne peut plus simplifier.
:::

[colonne]

::: exemple Faire des paquets identiques
84 roses, 120 tulipes : combien de bouquets identiques, au plus ?

Facteurs communs : $2 \times 2 \times 3 = 12$, donc **12 bouquets** de 7 roses et 10 tulipes.
:::
::::

::::colonnes
::: piege
- $1$ n'est **pas** premier (un seul diviseur). $2$ est premier : c'est le seul pair.
- $60 = 2 \times 30$ n'est pas fini : $30$ n'est pas premier. On continue.
- $91$ a l'air premier, mais $91 = 7 \times 13$.
:::

[colonne]

::: retenir
- Diviseur : la division tombe juste (reste 0)
- Premier : exactement deux diviseurs, $1$ et lui-même
- Décomposer : diviser par 2, 3, 5, 7… jusqu'à 1
- Fraction irréductible, paquets identiques : chercher les **facteurs communs**
:::
::::
