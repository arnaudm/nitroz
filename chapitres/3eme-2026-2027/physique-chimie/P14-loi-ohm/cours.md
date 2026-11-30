---
titre: La loi d'Ohm
---

## 1. La résistance

::::colonnes
::: definition
Un **conducteur ohmique**, qu'on appelle souvent « une résistance », gêne plus ou moins le passage du courant. Sa **résistance** $R$ se mesure en **ohms** ($\Omega$), avec un **ohmmètre**, hors du circuit.

$1$ k$\Omega = 1\,000$ $\Omega$.
:::

::: explication
Imagine de l'eau poussée par une pompe dans un tuyau. Si on ajoute un passage étroit, il passe moins d'eau chaque seconde dans tout le tuyau. Une résistance fait pareil : avec la même pile, plus la résistance est grande, plus l'intensité est petite.

Attention, l'image a une limite : le courant ne s'accumule pas avant la résistance comme l'eau devant un bouchon. L'intensité reste la même partout dans la boucle, avant et après la résistance : elle est juste plus petite partout.

[plus simple]

Grande résistance : petit courant. Petite résistance : grand courant.
:::

[colonne]

::: definition Le montage de mesure
[figure montage 46mm]

Ampèremètre **en série**, voltmètre **en dérivation** aux bornes de $R$.
:::

::: explication
Pour étudier une résistance, on mesure deux choses en même temps : le courant qui la traverse, avec l'ampèremètre placé dans la boucle, et la tension à ses bornes, avec le voltmètre branché sur ses deux côtés. On change la tension du générateur, et on note chaque fois les deux valeurs.

[plus simple]

On mesure $I$ et $U$ ensemble, plusieurs fois.
:::
::::

## 2. La loi d'Ohm

::::colonnes
[figure caracteristique 64mm]

[colonne]

::: definition
Pour un conducteur ohmique, la tension $U$ est **proportionnelle** à l'intensité $I$ :

$$U = R \times I$$

$U$ en **volts** (V), $R$ en **ohms** ($\Omega$), $I$ en **ampères** (A). Sa **caractéristique** ($U$ en fonction de $I$) est une **droite passant par l'origine**.
:::

::: explication
Proportionnel, c'est comme le prix de baguettes identiques : deux fois plus de baguettes, deux fois plus cher. Ici, deux fois plus d'intensité, deux fois plus de tension. Le prix d'une baguette, c'est la résistance $R$ : le nombre par lequel on multiplie.

Sur le graphique, $R = 100$ $\Omega$ : pour $I = 0{,}04$ A, on lit $U = 4$ V, et $100 \times 0{,}04 = 4$.

[plus simple]

$U$ et $I$ grandissent ensemble : le graphique est une droite qui part de zéro.
:::
::::

## 3. Calculer avec la loi d'Ohm

::::colonnes
::: methode
1. Je convertis : mA en **A** ($\div 1\,000$), k$\Omega$ en **$\Omega$** ($\times 1\,000$).
2. Je choisis : $U = R \times I$ ; $I = \dfrac{U}{R}$ ; $R = \dfrac{U}{I}$.
3. Je calcule et j'écris l'unité.
:::

::: explication
Les trois formules sont la même loi, écrite pour trouver chaque lettre. Si tu connais $U = R \times I$, tu retrouves les deux autres en divisant : $12 = 4 \times 3$, donc $3 = 12 \div 4$ et $4 = 12 \div 3$. La tension est toujours le nombre « du haut », celui qu'on divise.

[plus simple]

Pour trouver $I$ ou $R$, je divise la tension $U$ par l'autre.
:::

[colonne]

::: exemple
$R = 220$ $\Omega$ et $I = 50$ mA $= 0{,}05$ A :

$U = R \times I = 220 \times 0{,}05 = 11$ V.
:::

::: explication
D'abord, les milliampères en ampères : « milli » veut dire un millième, donc $50$ mA $= 50 \div 1\,000 = 0{,}05$ A. Ensuite on remplace $R$ et $I$ par leurs valeurs et on multiplie. Avec les ampères et les ohms, le résultat sort en volts.

[plus simple]

D'abord les mA en A, puis je multiplie.
:::
::::

::: piege
- Calculer avec des **mA** : $20$ mA $= 0{,}02$ A, et non $20$ A.
- Diviser à l'envers : $I = U \div R$, et non $R \div U$.
- La loi d'Ohm ne vaut pas pour une **lampe** ou une DEL : ce ne sont pas des conducteurs ohmiques.
:::

::: explication
Avec $20$ A au lieu de $0{,}02$ A, le résultat est $1\,000$ fois trop grand : une petite pile donnerait des milliers de volts. Un résultat bizarre est souvent une conversion oubliée.

Pour la lampe : quand elle chauffe, son filament résiste plus au courant. Sa résistance change, donc $U$ et $I$ ne sont plus proportionnelles : sa caractéristique n'est pas une droite.

[plus simple]

Des A, pas des mA. Et la loi d'Ohm, c'est seulement pour les résistances.
:::

::: retenir
- La résistance $R$ se mesure en **ohms** ($\Omega$), avec un ohmmètre.
- **Loi d'Ohm** : $U = R \times I$, avec $U$ en V, $R$ en $\Omega$, $I$ en A.
- Elle ne vaut que pour un **conducteur ohmique** : sa caractéristique est une droite qui passe par l'origine.
- $I = \dfrac{U}{R}$ et $R = \dfrac{U}{I}$ ; les mA se convertissent en A avant le calcul.
:::
