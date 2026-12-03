---
titre: Intensité et tension : les lois des circuits
---

## 1. Série ou dérivation

[figure symboles 150mm]

::::colonnes
[figure circuits 80mm]

[colonne]

::: definition
- **En série** : les dipôles se suivent dans **une seule boucle**. Un dipôle débranché, et plus rien ne fonctionne.
- **En dérivation** : **plusieurs boucles**, qui se séparent et se rejoignent aux **nœuds**. Chaque branche fonctionne seule.
:::

::: explication
En série, c'est un chemin sans carrefour : tout le monde passe par le même chemin, l'un après l'autre. Si le chemin est coupé, plus personne ne passe.

En dérivation, le chemin se sépare en deux à un carrefour, le nœud, puis les deux chemins se rejoignent. Si l'un est barré, l'autre reste ouvert. Chez toi, tu éteins la lampe du salon sans couper le frigo : les prises sont en dérivation.

[plus simple]

Série : un seul chemin. Dérivation : plusieurs chemins, séparés par des nœuds.
:::
::::

## 2. Mesurer une intensité et une tension

::::colonnes
::: definition L'intensité $I$
Elle se mesure en **ampères** (A), avec un **ampèremètre** branché **en série** : le courant le traverse.

$1$ A $= 1\,000$ mA (milliampères).
:::

::: explication
L'intensité dit combien d'électricité passe à un endroit du fil, comme on compte les voitures qui passent sous un pont. Pour les compter, il faut être sur la route : l'ampèremètre se place dans la boucle, sur le chemin du courant.

[plus simple]

Ampèremètre : dans la boucle, en série.
:::

[colonne]

::: definition La tension $U$
Elle se mesure en **volts** (V), avec un **voltmètre** branché **en dérivation**, sur les deux bornes du dipôle.
:::

::: explication
La tension, c'est une différence entre les deux bornes d'un dipôle, un peu comme la différence de hauteur entre le haut et le bas d'un toboggan. Pour la mesurer, il faut toucher les deux bouts : le voltmètre se branche sur les deux bornes, à côté du dipôle, sans couper la boucle.

[plus simple]

Voltmètre : sur les deux bornes, en dérivation.
:::
::::

## 3. Les lois des circuits

::: definition
| Grandeur | **En série** | **En dérivation** |
|---|---|---|
| Intensité | la **même partout** : $I = I_1 = I_2$ | elle **s'additionne** : $I = I_1 + I_2$ |
| Tension | elle **s'additionne** : $U = U_1 + U_2$ | la **même** sur chaque branche : $U = U_1 = U_2$ |
:::

::: explication
Imagine de l'eau poussée par une pompe dans des tuyaux fermés : la pompe, c'est la pile, et le débit d'eau, c'est l'intensité. En série, il n'y a qu'un tuyau : le débit est le même partout. En dérivation, le tuyau se sépare : le débit se partage entre les branches, puis se rassemble.

La tension, c'est la hauteur dont la pompe remonte l'eau. En série, l'eau redescend en plusieurs marches : les marches s'additionnent. En dérivation, chaque branche redescend toute la hauteur.

[plus simple]

Série : même intensité, les tensions s'additionnent. Dérivation : même tension, les intensités s'additionnent.
:::

::::colonnes
::: exemple En série
Pile de $6$ V, une lampe et un moteur. $U_\text{lampe} = 2{,}5$ V, donc $U_\text{moteur} = 6 - 2{,}5 = 3{,}5$ V.
:::

::: explication
La lampe et le moteur se partagent les $6$ V de la pile : $2{,}5$ V pour la lampe, il reste $3{,}5$ V pour le moteur. L'intensité, elle, ne se partage pas : si l'ampèremètre indique $0{,}2$ A, c'est $0{,}2$ A partout dans la boucle.

[plus simple]

En série, je soustrais les tensions ; l'intensité ne change pas.
:::

[colonne]

::: exemple En dérivation
Branche principale : $I = 0{,}9$ A. Lampe : $I_1 = 0{,}6$ A. Donc moteur : $I_2 = 0{,}9 - 0{,}6 = 0{,}3$ A.
:::

::: explication
Au nœud, le courant se partage, comme des élèves qui sortent par deux portes : s'il en sort $90$ en tout et $60$ par la première porte, $30$ passent par la seconde. La tension, elle, ne se partage pas : chaque branche reçoit celle de la pile.

[plus simple]

En dérivation, je soustrais les intensités ; la tension ne change pas.
:::
::::

::: piege
- Le courant ne **s'use** pas dans une lampe : en série, l'intensité est la même avant et après.
- On additionne les **tensions** en série, les **intensités** en dérivation : pas l'inverse.
- $250$ mA $= 0{,}25$ A, et non $250$ A.
:::

::: explication
Une lampe ne « mange » pas le courant : tout le courant qui entre dans la lampe en ressort. Elle transforme de l'énergie électrique en lumière et en chaleur : c'est l'énergie qui change de forme, pas le courant qui disparaît. Pour les milliampères, « milli » veut dire un millième : on divise par $1\,000$.

[plus simple]

Le courant ne disparaît pas : ce qui entre dans la lampe en ressort.
:::

::: retenir
- **Série** : une seule boucle ; **dérivation** : plusieurs boucles, reliées par des nœuds.
- $I$ en ampères (A), avec un ampèremètre **en série** ; $U$ en volts (V), avec un voltmètre **en dérivation**.
- En série : **même intensité** partout, les **tensions s'additionnent**.
- En dérivation : **même tension** sur chaque branche, les **intensités s'additionnent**.
:::
