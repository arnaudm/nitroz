---
titre: Résistance et loi d'Ohm
---

## 1. La résistance

::::colonnes
::: definition
Un **conducteur ohmique**, souvent appelé « une résistance », gêne plus ou moins le passage du courant. Sa **résistance** $R$ se mesure en **ohms** ($\Omega$), avec un **ohmmètre**, hors du circuit. Son symbole est un rectangle.

$1$ k$\Omega = 1\,000$ $\Omega$.
:::

::: explication
Imagine de l'eau poussée par une pompe dans un tuyau. Si on ajoute un passage étroit, il passe moins d'eau chaque seconde dans tout le tuyau. Une résistance fait pareil avec le courant. L'ohmmètre se branche sur la résistance seule, débranchée du circuit : il envoie lui-même un petit courant pour la mesurer.

[plus simple]

Une résistance freine le courant. On la mesure en ohms, hors du circuit.
:::

[colonne]

::: definition Son effet dans un circuit en série
Avec la même pile, plus la résistance est **grande**, plus l'intensité est **petite**. Une lampe en série avec elle brille moins.

On s'en sert pour **protéger** un dipôle, une DEL par exemple, d'un courant trop fort.
:::

::: explication
C'est comme un robinet : plus tu le fermes, moins l'eau coule, et partout dans le tuyau. Avec une résistance de $10$ $\Omega$, la lampe brille bien ; avec $100$ $\Omega$, l'intensité diminue, et la lampe brille à peine.

[plus simple]

Grande résistance : petit courant. Petite résistance : grand courant.
:::
::::

## 2. La loi d'Ohm

::::colonnes
[figure caracteristique 64mm]

[colonne]

::: definition
Pour un conducteur ohmique, la tension $U$ est **proportionnelle** à l'intensité $I$ :

$$U = R \times I$$

$U$ en **volts** (V), $R$ en **ohms** ($\Omega$), $I$ en **ampères** (A). Sa **caractéristique** ($U$ en fonction de $I$) est une **droite qui passe par l'origine**.
:::

::: explication
Proportionnel, c'est comme le prix de croissants identiques : deux fois plus de croissants, deux fois plus cher. Ici, deux fois plus d'intensité, deux fois plus de tension. Le prix d'un croissant, c'est la résistance $R$ : le nombre par lequel on multiplie.

Sur le graphique, $R = 50$ $\Omega$ : pour $I = 0{,}08$ A, on lit $U = 4$ V, et $50 \times 0{,}08 = 4$.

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
Les trois formules sont la même loi, écrite pour trouver chaque lettre. Avec $12 = 4 \times 3$, on a aussi $3 = 12 \div 4$ et $4 = 12 \div 3$. La tension est toujours le nombre qu'on divise.

[plus simple]

Pour trouver $I$ ou $R$, je divise la tension $U$ par l'autre.
:::

[colonne]

::: exemple
$R = 150$ $\Omega$ et $I = 40$ mA $= 0{,}04$ A :

$U = R \times I = 150 \times 0{,}04 = 6$ V.
:::

::: explication
D'abord, les milliampères en ampères : « milli » veut dire un millième, donc $40$ mA $= 40 \div 1\,000 = 0{,}04$ A. Ensuite, je remplace $R$ et $I$ par leurs valeurs, et je multiplie. Avec des ampères et des ohms, le résultat sort en volts.

[plus simple]

D'abord les mA en A, puis je multiplie.
:::
::::

::: piege
- Calculer avec des **mA** : $40$ mA $= 0{,}04$ A, et non $40$ A.
- Diviser à l'envers : $I = U \div R$, et non $R \div U$.
- La loi d'Ohm ne vaut pas pour une **lampe** : ce n'est pas un conducteur ohmique.
:::

::: explication
Avec $40$ A au lieu de $0{,}04$ A, le résultat est $1\,000$ fois trop grand : une petite pile donnerait des milliers de volts. Un résultat bizarre est souvent une conversion oubliée. Pour la lampe : quand son filament chauffe, il freine plus le courant ; sa caractéristique n'est pas une droite.

[plus simple]

Des A, pas des mA. Et la loi d'Ohm, c'est seulement pour les résistances.
:::

::: retenir
- La résistance $R$ se mesure en **ohms** ($\Omega$), avec un ohmmètre ; $1$ k$\Omega = 1\,000$ $\Omega$.
- En série, plus $R$ est **grande**, plus l'intensité est **petite**.
- **Loi d'Ohm** : $U = R \times I$, avec $U$ en V, $R$ en $\Omega$, $I$ en A ; la caractéristique est une droite qui passe par l'origine.
- $I = \dfrac{U}{R}$ et $R = \dfrac{U}{I}$ ; les mA se convertissent en A avant le calcul.
:::
