---
titre: Arithmétique : nombres premiers et fractions
---

## 1. Diviseurs et nombres premiers

::::colonnes
::: definition
$35 = 5 \times 7$ : $5$ est un **diviseur** de $35$, et $35$ est un **multiple** de $5$. La division $35 \div 5$ tombe juste.

Un nombre **premier** a exactement **deux** diviseurs : $1$ et lui-même. $13$ est premier ; $15$ ne l'est pas, car $15 = 3 \times 5$.
:::

::: explication
Tu ranges 35 chaises en rangées toutes pareilles. 5 rangées de 7, ça marche : 5 est un diviseur de 35. 4 rangées, non : il resterait 3 chaises.

Avec 13 chaises, tu ne peux faire qu'une seule rangée de 13, ou 13 rangées d'une chaise. 13 est premier : il ne se range pas autrement.

[plus simple]

Diviseur : le partage tombe juste. Premier : seulement 1 et lui-même.
:::

[colonne]

::: astuce Les critères de divisibilité
- par **2** : il finit par 0, 2, 4, 6 ou 8
- par **5** : il finit par 0 ou 5
- par **3** : la somme de ses chiffres est dans la table de 3 ($51$ : $5 + 1 = 6$)
:::

::: explication
Ces critères disent si une division tombe juste sans la poser. Pour 2 et 5, le dernier chiffre suffit.

Pour 3, j'additionne les chiffres : 51 donne $5 + 1 = 6$, qui est dans la table de 3. Donc 51 aussi : $51 = 3 \times 17$.

[plus simple]

2 et 5 : je regarde le dernier chiffre. 3 : j'additionne les chiffres.
:::
::::

::: methode Les nombres premiers jusqu'à 100
2 ; 3 ; 5 ; 7 ; 11 ; 13 ; 17 ; 19 ; 23 ; 29 ; 31 ; 37 ; 41 ; 43 ; 47 ; 53 ; 59 ; 61 ; 67 ; 71 ; 73 ; 79 ; 83 ; 89 ; 97

**Pour tester un nombre jusqu'à 100**, j'essaie de le diviser par $2$, $3$, $5$ et $7$. Aucune division ne tombe juste : il est premier.\
$89$ : ni pair, ni dans la table de 3 ($8 + 9 = 17$), ni de 5, ni de 7 ($7 \times 12 = 84$, $7 \times 13 = 91$). $89$ est premier.
:::

::: explication
Pourquoi s'arrêter à 7 ? Un nombre qui n'est pas premier s'écrit comme un produit de deux nombres, et le plus petit des deux est au plus 9 : $11 \times 11 = 121$ dépasse déjà 100. Les nombres premiers jusqu'à 9 sont 2, 3, 5 et 7 : ils suffisent.

[plus simple]

Jusqu'à 100, je teste 2, 3, 5 et 7. Rien ne tombe juste : premier.
:::

## 2. Décomposer en facteurs premiers

::::colonnes
::: methode
Je divise par le plus petit nombre premier possible (2, puis 3, 5, 7…), encore et encore, jusqu'à 1.

$\begin{array}{r|l} 90 & 2 \\ 45 & 3 \\ 15 & 3 \\ 5 & 5 \\ 1 & \end{array} \qquad 90 = 2 \times 3^2 \times 5$
:::

::: explication
Décomposer, c'est démonter un nombre en briques de base. Les briques sont les nombres premiers : on ne peut pas les casser plus.

$90 \div 2 = 45$, $45 \div 3 = 15$, $15 \div 3 = 5$, $5 \div 5 = 1$. Les briques sont 2, 3, 3 et 5. Le 3 sert deux fois : on écrit $3^2$.

[plus simple]

Je divise par 2, 3, 5, 7… jusqu'à 1. Les diviseurs utilisés sont les briques.
:::

[colonne]

::: exemple Une autre façon : en produits
$84 = 2 \times 42 = 2 \times 2 \times 21 = 2 \times 2 \times 3 \times 7$

$84 = 2^2 \times 3 \times 7$ : tous les facteurs sont premiers, c'est fini.
:::

::: explication
On peut aussi casser le nombre en deux, puis casser chaque morceau qui n'est pas premier. 42 n'est pas premier : je le casse en $2 \times 21$. 21 non plus : $3 \times 7$.

Quel que soit le chemin, on trouve toujours les mêmes briques.

[plus simple]

Je casse tant qu'un morceau n'est pas premier.
:::
::::

## 3. Simplifier une fraction

::::colonnes
::: methode
1. Je décompose le numérateur et le dénominateur.
2. Je barre les facteurs **communs**, en haut et en bas.
3. Je multiplie ce qui reste.

$\dfrac{84}{90} = \dfrac{\cancel{2} \times 2 \times \cancel{3} \times 7}{\cancel{2} \times \cancel{3} \times 3 \times 5} = \dfrac{14}{15}$
:::

::: explication
Simplifier, c'est diviser en haut et en bas par le même nombre. Les facteurs communs disent par quoi : ici $2 \times 3 = 6$, car $84 \div 6 = 14$ et $90 \div 6 = 15$.

Quand il ne reste plus de brique commune, on ne peut plus simplifier : la fraction est **irréductible**.

[plus simple]

Je barre les briques qui sont en haut et en bas. Plus rien à barrer : c'est fini.
:::

[colonne]

::: exemple Deux fractions égales ?
$\dfrac{21}{35} = \dfrac{3 \times \cancel{7}}{5 \times \cancel{7}} = \dfrac{3}{5}$ et $\dfrac{33}{55} = \dfrac{3 \times \cancel{11}}{5 \times \cancel{11}} = \dfrac{3}{5}$

Elles se simplifient en la même fraction : elles sont **égales**.
:::

::: explication
Pour comparer deux fractions, je les simplifie le plus possible. Si j'arrive à la même fraction, elles sont égales, comme deux recettes qui ont les mêmes proportions avec des quantités différentes.

[plus simple]

Même fraction simplifiée : fractions égales.
:::
::::

::::colonnes
::: piege
- $1$ n'est **pas** premier : il n'a qu'un diviseur. $2$ est premier, le seul pair.
- $90 = 9 \times 10$ n'est pas fini : $9$ et $10$ ne sont pas premiers.
- $51$ et $91$ ont l'air premiers : $51 = 3 \times 17$, $91 = 7 \times 13$.
:::

::: explication
Un nombre premier a exactement deux diviseurs ; 1 n'en a qu'un. Une décomposition n'est finie que si toutes les briques sont premières.

Et un nombre impair qui ne finit pas par 5 peut quand même se diviser : essaie toujours 3 et 7 avant de conclure.

[plus simple]

1 n'est pas premier. Je teste 3 et 7 avant de dire « premier ».
:::

[colonne]

::: retenir
- Premier : exactement deux diviseurs, $1$ et lui-même.
- Jusqu'à 100, je teste $2$, $3$, $5$ et $7$.
- Décomposer : diviser par 2, 3, 5, 7… jusqu'à 1 ; une puissance quand un facteur se répète.
- Simplifier : barrer les facteurs communs en haut et en bas.
:::
::::
