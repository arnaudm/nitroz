---
titre: Variations et extremums : croissance, tableau de variations, maximum, minimum
---

## 1. Croissante, décroissante

::::colonnes
::: definition
Sur un intervalle $I$ :
- $f$ est **croissante** si, pour tous $a$ et $b$ de $I$ avec $a < b$, on a $f(a) \leqslant f(b)$. Sa courbe **monte** de gauche à droite.
- $f$ est **décroissante** si $a < b$ donne $f(a) \geqslant f(b)$. Sa courbe **descend**.

Une fonction croissante sur tout $I$, ou décroissante sur tout $I$, est **monotone** sur $I$.
:::

::: explication
Imagine que tu marches sur la courbe, de gauche à droite. Quand tu montes, la fonction est croissante : plus $x$ est grand, plus $f(x)$ est grand. Quand tu descends, elle est décroissante.

Une fonction croissante garde l'ordre : si $a$ est avant $b$, $f(a)$ est en dessous de $f(b)$.

[plus simple]

La courbe monte : croissante. Elle descend : décroissante.
:::

[colonne]

[figure variations-cours 38mm]

Cette fonction est croissante sur $[-3 \,;\, -1]$, décroissante sur $[-1 \,;\, 2]$, croissante sur $[2 \,;\, 4]$.

Elle l'est même **strictement** : $a < b$ donne $f(a) < f(b)$, ou $f(a) > f(b)$. Les flèches d'un tableau de variations sont toujours strictes.
::::

## 2. Le tableau de variations

::::colonnes
::: methode Dresser le tableau à partir de la courbe
1. Ligne du haut : les $x$ où la courbe change de sens, et les deux bornes.
2. Ligne du bas : leurs images, et une flèche par intervalle.

| $x$ | $-3$ | | $-1$ | | $2$ | | $4$ |
|---|---|---|---|---|---|---|---|
| $f(x)$ | $-1$ | $\nearrow$ | $3$ | $\searrow$ | $-2$ | $\nearrow$ | $2$ |
:::

::: explication
Le tableau, c'est le résumé d'un trajet en montagne : on part à $-1$, on monte jusqu'au sommet à 3, on descend dans la vallée à $-2$, puis on remonte jusqu'à 2.

En haut, on écrit où l'on est sur l'axe horizontal ; en bas, à quelle hauteur.

[plus simple]

En haut les $x$, en bas les hauteurs, et des flèches qui montent ou descendent.
:::

[colonne]

::: methode Comparer deux images
Si $a$ et $b$ sont dans un intervalle où $f$ est :
- **strictement croissante** : $f(a)$ et $f(b)$ sont dans le **même ordre** que $a$ et $b$ ;
- **strictement décroissante** : l'ordre est **inversé**.

Ici, $f$ est strictement décroissante sur $[-1 \,;\, 2]$ et $0 < 1$, donc $f(0) > f(1)$.
:::

::: explication
Sur une descente, celui qui est devant est plus bas. Entre $-1$ et $2$, la courbe descend : en $x = 1$, on est plus bas qu'en $x = 0$. Donc $f(1)$ est plus petit que $f(0)$.

[plus simple]

Ça monte : même ordre. Ça descend : ordre inversé.
:::
::::

## 3. Maximum et minimum

::::colonnes
::: definition
Sur un intervalle $I$, le **maximum** de $f$ est la plus grande valeur de $f(x)$, le **minimum** la plus petite. Ils sont **atteints** en un $x$ de $I$.

Ci-dessus, sur $[-3 \,;\, 4]$ : le maximum est $3$, atteint en $x = -1$ ; le minimum est $-2$, atteint en $x = 2$.
:::

::: explication
Le maximum, c'est l'altitude du plus haut sommet du trajet ; il est atteint à un endroit précis, en $x = -1$. Le minimum, c'est l'altitude de la vallée la plus basse.

Regarde bien l'intervalle : sur $[2 \,;\, 4]$ seulement, le plus haut point est au bout, en $x = 4$, et le maximum vaut 2.

[plus simple]

Maximum : la hauteur du point le plus haut. Minimum : celle du plus bas.
:::

::: piege
- Le maximum est une **valeur de $f(x)$** (une hauteur) ; le $x$ où il est atteint est une autre réponse.
- Les intervalles de variation se lisent sur l'axe **horizontal** : $[-1 \,;\, 2]$, pas $[3 \,;\, -2]$.
- Pour comparer $f(a)$ et $f(b)$, il faut un intervalle où $f$ ne change **pas** de sens.
:::

::: explication
« Le maximum est 3, atteint en $-1$ » : 3 est la hauteur, $-1$ est l'endroit. Ne les mélange pas.

Et si la courbe monte puis descend entre $a$ et $b$, on ne peut rien dire sans plus d'informations : le point d'arrivée peut être plus haut ou plus bas que le point de départ.

[plus simple]

Maximum = une hauteur. Intervalles = sur l'axe horizontal. Un seul sens pour comparer.
:::

[colonne]

::: retenir
- Croissante : la courbe monte, l'ordre est conservé.
- Décroissante : la courbe descend, l'ordre est inversé.
- Tableau de variations : les $x$ en haut, les images et les flèches en bas.
- Maximum, minimum : des valeurs de $f(x)$, atteintes en un $x$ de l'intervalle.
:::
::::
