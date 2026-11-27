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

::: explication
C'est le prix du taxi : une somme fixe au départ, puis le même prix pour chaque kilomètre. $b$, c'est la somme de départ (3 €), que tu paies même pour 0 km. $a$, c'est ce qui s'ajoute à chaque km (2 €).

Pour 5 km : 2 × 5 + 3 = 13 €.

[plus simple]

$a$ : ce qui s'ajoute quand $x$ augmente de 1. $b$ : ce qu'on a au départ.
:::

[colonne]

::: definition Fonction linéaire
$g(x) = ax$ : c'est une fonction affine avec $b = 0$.
Elle traduit la **proportionnalité**.

*Pommes :* 3 € le kilo.\
Prix pour $x$ kg : $g(x) = 3x$.

Augmenter de 20 %, c'est $x \longmapsto 1{,}2\,x$.
:::

::: explication
C'est le prix au marché : pas de somme de départ, tu paies seulement ce que tu prends. 0 kg coûte 0 €, 2 kg coûtent 6 €, 4 kg coûtent 12 €. Deux fois plus de pommes, deux fois plus cher : c'est la proportionnalité.

Une hausse de 20 % marche pareil : un jeu à 50 € passe à 50 × 1,2 = 60 €.

[plus simple]

Linéaire : pas de somme de départ, et 0 donne 0.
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

::: explication
Vois la droite comme une route en montée. $b$, c'est la hauteur de départ : là où la route croise l'axe vertical. $a$, c'est la pente : de combien tu montes à chaque pas de 1 vers la droite.

Ici, tu pars de 1 et tu montes de 2 à chaque pas : 1, puis 3, puis 5. Si la route descend, $a$ est négatif.

[plus simple]

$b$ : où je pars sur l'axe vertical. $a$ : de combien je monte pour un pas vers la droite.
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

::: explication
Une salle d'escalade : 1 séance te coûte 5 € en tout, 3 séances te coûtent 9 €.

Les 2 séances en plus ont coûté 9 − 5 = 4 €, donc une séance coûte 4 ÷ 2 = 2 € : c'est $a$. Pour 1 séance, tu as payé 5 €, dont 2 € pour la séance : il reste 3 € d'inscription, c'est $b$.

[plus simple]

$a$ = de combien ça monte ÷ de combien on avance. Puis je retrouve $b$ avec une des valeurs.
:::

::: piege
- Dans $f(x) = 5 - 2x$, $a = -2$ (le nombre devant $x$) et $b = 5$, même s'il est écrit en premier.
- Pour $a$ : écart des **images** en haut, écart des **$x$** en bas, dans le même ordre.
- Une fonction affine avec $b \neq 0$ n'est **pas** proportionnelle : on ne peut pas faire de produit en croix.
:::

::: explication
$5 - 2x$, c'est $-2x + 5$ écrit dans un autre ordre, comme 3 € + 2 € et 2 € + 3 € font la même somme. $a$ est le nombre collé au $x$, avec son signe : $-2$.

Et le taxi n'est pas proportionnel : 1 km coûte 5 €, mais 2 km ne coûtent pas 10 €, seulement 7 €. À cause de la somme de départ, pas de produit en croix.

[plus simple]

$a$ est toujours devant le $x$, même s'il est écrit en second. Une somme de départ casse la proportionnalité.
:::

::: retenir
- Affine : $f(x) = ax + b$. Linéaire : $f(x) = ax$ (proportionnalité).
- Le graphique est une **droite** ; elle passe par l'origine si la fonction est linéaire.
- $b$ se lit sur l'axe vertical ; $a$ = ce que l'on monte quand on avance de 1.
- $a = \dfrac{f(x_2) - f(x_1)}{x_2 - x_1}$, puis $b$ avec une des valeurs.
:::
