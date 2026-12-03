---
titre: Circuits électriques : série et dérivation
---

## 1. Série ou dérivation

[figure symboles 150mm]

::::colonnes
[figure circuits 80mm]

[colonne]

::: definition
- **En série** : les dipôles se suivent dans **une seule boucle**. Une lampe dévissée, et tout s'éteint.
- **En dérivation** : **plusieurs boucles**, séparées par des **nœuds**. Chaque branche fonctionne seule : c'est le montage des prises d'une maison.
:::

::: explication
En série, c'est comme une route sans carrefour : tout le monde passe par le même chemin, l'un après l'autre. Si un pont est coupé, plus personne ne passe nulle part.

En dérivation, la route se sépare en deux à un carrefour (le nœud), puis les deux routes se rejoignent. Si une des routes est barrée, l'autre reste ouverte. Chez toi, tu peux éteindre la lampe du salon sans couper le frigo : les prises sont en dérivation.

[plus simple]

Série : un seul chemin. Dérivation : plusieurs chemins, qui se séparent aux nœuds.
:::
::::

## 2. Mesurer une intensité et une tension

::::colonnes
::: definition L'intensité $I$
Elle se mesure en **ampères** (A), avec un **ampèremètre** branché **en série** : le courant doit le traverser.
:::

::: explication
L'intensité dit combien d'électricité passe à un endroit du fil chaque seconde, comme on compte les voitures qui passent sous un pont. Pour les compter, il faut que les voitures passent sous le pont : l'ampèremètre se place donc sur le chemin du courant, dans la boucle.

[plus simple]

Ampèremètre : dans la boucle, en série.
:::

[colonne]

::: definition La tension $U$
Elle se mesure en **volts** (V), avec un **voltmètre** branché **en dérivation**, aux bornes du dipôle.
:::

::: explication
La tension, c'est une différence entre les deux bornes d'un dipôle, un peu comme la différence de hauteur entre le haut et le bas d'un toboggan. Pour la mesurer, il faut toucher les deux bouts : le voltmètre se branche sur les deux bornes, à côté du dipôle, sans couper la boucle.

[plus simple]

Voltmètre : sur les deux bornes, en dérivation.
:::
::::

## 3. Les lois des intensités et des tensions

::: definition
| Grandeur | **En série** | **En dérivation** |
|---|---|---|
| Intensité | la **même partout** : $I = I_1 = I_2$ | elle **s'additionne** : $I = I_1 + I_2$ |
| Tension | elle **s'additionne** : $U = U_1 + U_2$ | la **même** partout : $U = U_1 = U_2$ |
:::

::: explication
Imagine de l'eau qui tourne dans des tuyaux fermés, poussée par une pompe : la pompe, c'est la pile. L'intensité, c'est le débit d'eau. En série, il n'y a qu'un tuyau : le débit est le même partout, l'eau ne disparaît pas en passant dans une roue. En dérivation, le tuyau se sépare : le débit se partage entre les branches, puis se rassemble.

La tension, c'est comme la hauteur dont la pompe remonte l'eau. En série, l'eau descend cette hauteur en plusieurs marches : les marches s'additionnent. En dérivation, chaque branche descend toute la hauteur d'un coup.

L'image a ses limites : dans un fil, les électrons sont déjà partout, et ils se mettent tous en mouvement dès qu'on ferme le circuit. Et un fil coupé ne « fuit » pas : le courant s'arrête.

[plus simple]

Série : même intensité partout, les tensions s'additionnent. Dérivation : même tension, les intensités s'additionnent.
:::

::::colonnes
::: exemple En série
Pile de $4{,}5$ V et deux lampes. $U_1 = 2$ V, donc $U_2 = 4{,}5 - 2 = 2{,}5$ V.
:::

::: explication
Les deux lampes se partagent les $4{,}5$ V de la pile : $2$ V pour l'une, il reste $2{,}5$ V pour l'autre. L'intensité, elle, ne se partage pas : il n'y a qu'un chemin, le même courant traverse les deux lampes. Si un ampèremètre indique $0{,}2$ A, c'est $0{,}2$ A partout dans la boucle.

[plus simple]

En série, je soustrais les tensions ; l'intensité ne change pas.
:::

[colonne]

::: exemple En dérivation
Branche principale : $I = 0{,}5$ A. Lampe 1 : $I_1 = 0{,}2$ A. Donc $I_2 = 0{,}5 - 0{,}2 = 0{,}3$ A.
:::

::: explication
Au nœud, le courant se partage, comme des élèves qui sortent par deux portes : s'il en sort $50$ en tout et $20$ par la première porte, $30$ passent par la seconde. Personne ne se perd. La tension, elle, ne se partage pas : chaque lampe reçoit celle de la pile, $4{,}5$ V si c'est la même pile.

[plus simple]

En dérivation, je soustrais les intensités ; la tension ne change pas.
:::
::::

::: piege
- Le courant ne **s'use** pas dans une lampe : en série, l'intensité est la même avant et après.
- On additionne les **tensions** en série, les **intensités** en dérivation : pas l'inverse.
:::

::: explication
Une lampe ne « mange » pas le courant : elle convertit de l'énergie électrique en lumière et en chaleur, mais tout le courant qui entre dans la lampe en ressort. C'est l'énergie qui change de forme, pas le courant qui disparaît. Un ampèremètre placé avant la lampe et un autre placé après indiquent la même valeur.

[plus simple]

Le courant ne disparaît pas : ce qui entre dans la lampe en ressort.
:::

::: retenir
- **Série** : une seule boucle ; **dérivation** : plusieurs boucles, reliées par des nœuds.
- $I$ en A (ampèremètre **en série**) ; $U$ en V (voltmètre **en dérivation**).
- En série : **même intensité** partout, les **tensions s'additionnent**.
- En dérivation : **même tension** sur chaque branche, les **intensités s'additionnent**.
:::
