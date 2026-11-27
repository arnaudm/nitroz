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

::: explication
Tu as 24 bonbons et 6 amis. Chacun en reçoit 4 et il n'en reste aucun : 6 est un diviseur de 24. Dans l'autre sens, 24 est dans la table de 6 : c'est un multiple de 6.

Avec 5 amis, ça ne marche pas : $24 = 5 \times 4 + 4$, il reste 4 bonbons. 5 n'est pas un diviseur de 24.

[plus simple]

Diviseur : le partage tombe juste. Multiple : le nombre est dans la table.
:::

[colonne]

::: astuce Critères de divisibilité
- **par 2** : il finit par 0, 2, 4, 6 ou 8
- **par 5** : il finit par 0 ou 5
- **par 10** : il finit par 0
- **par 3** (ou **9**) : la somme de ses chiffres est dans la table de 3 (ou de 9)
:::

::: explication
Ces critères disent si un partage tombe juste sans poser la division. Pour 2, 5 et 10, le dernier chiffre suffit.

Pour 3, j'additionne les chiffres. 147 : $1 + 4 + 7 = 12$, et 12 est dans la table de 3, donc 147 aussi ($147 = 3 \times 49$). Mais 12 n'est pas dans la table de 9 : 147 n'est pas divisible par 9.

[plus simple]

2, 5, 10 : je regarde le dernier chiffre. 3 et 9 : j'additionne les chiffres.
:::
::::

::: methode Trouver tous les diviseurs d'un nombre
J'écris les produits égaux à ce nombre, en partant de $1$, jusqu'à ce que les facteurs se rejoignent.\
$36 = 1 \times 36 = 2 \times 18 = 3 \times 12 = 4 \times 9 = 6 \times 6$. Diviseurs de 36 : 1 ; 2 ; 3 ; 4 ; 6 ; 9 ; 12 ; 18 ; 36.
:::

::: explication
Les diviseurs vont par paires. 36 élèves peuvent se ranger en 1 rang de 36, 2 rangs de 18, 3 rangs de 12, 4 rangs de 9 ou 6 rangs de 6 : chaque rangement donne deux diviseurs d'un coup. 5 rangs ne marche pas, car $36 \div 5$ ne tombe pas juste.

Arrivé à $6 \times 6$, j'ai fait le tour : la suite redonnerait les mêmes paires à l'envers ($9 \times 4$, $12 \times 3$…).

[plus simple]

Je cherche les paires qui donnent le nombre, en partant de 1. Quand elles se rejoignent, j'ai fini.
:::

## 2. Nombres premiers et décomposition

::::colonnes
::: definition Nombre premier
Un nombre **premier** a exactement **deux** diviseurs : $1$ et lui-même.

Jusqu'à 30 : 2 ; 3 ; 5 ; 7 ; 11 ; 13 ; 17 ; 19 ; 23 ; 29.

$15$ n'est pas premier : $15 = 3 \times 5$.
:::

::: explication
Tu as 7 chaises à ranger en rangées toutes de même longueur. Tu ne peux faire qu'une seule rangée de 7, ou 7 rangées d'une chaise : 7 est premier.

Avec 12 chaises, tu peux faire 2 rangées de 6 ou 3 rangées de 4 : 12 n'est pas premier.

[plus simple]

Premier : ses seuls diviseurs sont 1 et lui-même. 2, 3, 5, 7, 11…
:::

[colonne]

::: methode Décomposer en facteurs premiers
Je divise par 2, 3, 5, 7… tant que c'est possible, jusqu'à 1.

$\begin{array}{r|l} 60 & 2 \\ 30 & 2 \\ 15 & 3 \\ 5 & 5 \\ 1 & \end{array} \qquad 60 = 2^2 \times 3 \times 5$
:::

::: explication
Décomposer, c'est démonter un nombre en pièces de base, comme une construction en briques. Les briques sont les nombres premiers : on ne peut pas les casser plus.

$60 \div 2 = 30$, $30 \div 2 = 15$, $15 \div 3 = 5$, $5 \div 5 = 1$. Les briques sont 2, 2, 3 et 5 : $60 = 2 \times 2 \times 3 \times 5 = 2^2 \times 3 \times 5$.

[plus simple]

Je divise par le plus petit nombre premier possible, encore et encore, jusqu'à 1.
:::
::::

## 3. Facteurs communs : fractions et partages

::::colonnes
::: methode Rendre une fraction irréductible
Je décompose, puis je simplifie par les facteurs communs.

$\dfrac{84}{120} = \dfrac{\cancel{2} \times \cancel{2} \times \cancel{3} \times 7}{\cancel{2} \times \cancel{2} \times 2 \times \cancel{3} \times 5} = \dfrac{7}{10}$

**Irréductible** : on ne peut plus simplifier.
:::

::: explication
Simplifier une fraction, c'est comme réduire une recette sans changer le goût. 84 g de sucre pour 120 g de farine, c'est le même mélange que 7 g pour 10 g, juste 12 fois plus petit.

Le 12 vient des briques que le haut et le bas ont en commun : $2 \times 2 \times 3 = 12$. Une fois qu'on les a barrées, il ne reste plus de brique commune : $\dfrac{7}{10}$ est irréductible.

[plus simple]

Je barre les facteurs communs en haut et en bas. Quand il n'y en a plus, c'est irréductible.
:::

[colonne]

::: exemple Faire des paquets identiques
84 roses, 120 tulipes : combien de bouquets identiques, au plus ?

Facteurs communs : $2 \times 2 \times 3 = 12$, donc **12 bouquets** de 7 roses et 10 tulipes.
:::

::: explication
Les bouquets doivent être tous pareils, et toutes les fleurs doivent servir. Le nombre de bouquets doit donc diviser 84 et aussi 120. Le plus grand possible, c'est le produit des facteurs communs : 12.

Vérifie : $12 \times 7 = 84$ roses et $12 \times 10 = 120$ tulipes. Avec 24 bouquets, les tulipes iraient ($120 \div 24 = 5$), mais pas les roses ($84 \div 24 = 3{,}5$) : pas de demi-rose.

[plus simple]

Le nombre de bouquets divise les deux quantités. Le plus grand : le produit de tous leurs facteurs communs.
:::
::::

::::colonnes
::: piege
- $1$ n'est **pas** premier (un seul diviseur). $2$ est premier : c'est le seul pair.
- $60 = 2 \times 30$ n'est pas fini : $30$ n'est pas premier. On continue.
- $91$ a l'air premier, mais $91 = 7 \times 13$.
:::

::: explication
1 n'a qu'un seul diviseur, lui-même ; un nombre premier en a exactement deux. 2 est premier, et c'est le seul pair : tout autre nombre pair se divise aussi par 2.

Une décomposition est finie seulement quand toutes les briques sont premières. Et un nombre comme 91 peut avoir l'air premier : avant de conclure, essaie 2, 3, 5, 7… Ici, $91 \div 7 = 13$.

[plus simple]

1 n'est pas premier, 2 l'est. Je continue tant qu'un facteur n'est pas premier.
:::

[colonne]

::: retenir
- Diviseur : la division tombe juste (reste 0)
- Premier : exactement deux diviseurs, $1$ et lui-même
- Décomposer : diviser par 2, 3, 5, 7… jusqu'à 1
- Fraction irréductible, paquets identiques : chercher les **facteurs communs**
:::
::::
