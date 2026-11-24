---
titre: Fonctions linéaires et affines
---

## 1. Deux familles de fonctions

::::colonnes
::: definition Fonction affine
$f(x) = ax + b$, avec deux nombres $a$ et $b$.
- $a$ : le **coefficient directeur**
- $b$ : l'**ordonnée à l'origine**

*Taxi :* 3 € de départ, puis 2 € par km.\
Prix pour $x$ km : $f(x) = 2x + 3$.
:::

[colonne]

::: definition Fonction linéaire
$g(x) = ax$ : c'est une fonction affine avec $b = 0$.
Elle traduit la **proportionnalité**.

*Pommes :* 3 € le kilo.\
Prix pour $x$ kg : $g(x) = 3x$.

Augmenter de 20 %, c'est $x \longmapsto 1{,}2\,x$.
:::
::::

## 2. La représentation graphique : une droite

::::colonnes
[figure droites-cours 44mm]

[colonne]

::: methode Lire les deux nombres sur la droite
- **$b$** : là où la droite coupe l'axe **vertical**. Pour $f$ : $b = 1$.
- **$a$** : j'avance de **1** vers la droite, je compte de combien je monte (ou je descends). Pour $f$ : $+2$, donc $a = 2$.

Donc $f(x) = 2x + 1$.
:::

Une fonction **linéaire** est représentée par une droite qui passe par l'**origine** : c'est le cas de $g(x) = -x$.
::::

## 3. Retrouver la fonction par le calcul

::: methode Avec deux valeurs connues
$f$ est affine, $f(1) = 5$ et $f(3) = 9$.
1. $a = \dfrac{\text{écart des images}}{\text{écart des } x} = \dfrac{9 - 5}{3 - 1} = \dfrac{4}{2} = 2$
2. Je trouve $b$ avec une valeur : $f(1) = 2 \times 1 + b = 5$, donc $b = 3$. Ainsi $f(x) = 2x + 3$.

Si $f$ est **linéaire**, une seule valeur suffit : $f(4) = 12$ donne $a = 12 \div 4 = 3$.
:::

::: piege
- Dans $f(x) = 5 - 2x$, $a = -2$ (le nombre devant $x$) et $b = 5$, même s'il est écrit en premier.
- Pour $a$ : écart des **images** en haut, écart des **$x$** en bas, dans le même ordre.
- Une fonction affine avec $b \neq 0$ n'est **pas** proportionnelle : on ne peut pas faire de produit en croix.
:::

::: retenir
- Affine : $f(x) = ax + b$. Linéaire : $f(x) = ax$ (proportionnalité).
- Le graphique est une **droite** ; elle passe par l'origine si la fonction est linéaire.
- $b$ se lit sur l'axe vertical ; $a$ = ce que l'on monte quand on avance de 1.
- $a = \dfrac{f(x_2) - f(x_1)}{x_2 - x_1}$, puis $b$ avec une des valeurs.
:::
