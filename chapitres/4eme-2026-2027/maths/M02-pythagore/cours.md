---
titre: Le théorème de Pythagore et sa réciproque
---

## 1. Carré et racine carrée

::::colonnes
::: definition
Le **carré** de $7$ : $\;7^2 = 7 \times 7 = 49$.\
La **racine carrée** de $49$, le nombre **positif** dont le carré vaut $49$ : $\;\sqrt{49} = 7$.

*À connaître :* les carrés de $1$ à $12$ : $1$, $4$, $9$, $16$, $25$, $36$, $49$, $64$, $81$, $100$, $121$, $144$.
:::

::: explication
Une pièce carrée de 7 m de côté a une surface de $7 \times 7 = 49$ m². C'est le carré de 7.

La racine carrée fait le chemin inverse : la pièce fait 49 m², combien mesure son côté ? 7 m. Un côté n'est jamais négatif : la racine carrée est toujours positive.

[plus simple]

Le carré : du côté vers l'aire. La racine : de l'aire vers le côté.
:::

[colonne]

::: methode À la calculatrice
Quand la racine ne « tombe pas juste » : $\sqrt{30} \approx 5{,}477\,2…$

$\sqrt{30}$ est la **valeur exacte**. $5{,}5$ est son **arrondi au dixième**, une valeur approchée.
:::

::: explication
$\sqrt{30}$ a des chiffres après la virgule qui ne s'arrêtent jamais : la calculatrice n'en montre que quelques-uns. On garde ce qui est utile, comme un chrono qui affiche 12,5 s au lieu de 12,477… s.

Pour arrondir au dixième, je regarde le chiffre juste après : $5{,}4\mathbf{7}…$, c'est 5 ou plus, j'arrondis au-dessus, $5{,}5$.

[plus simple]

$\sqrt{30}$ est exact. $5{,}5$ est approché.
:::
::::

## 2. Le théorème : calculer une longueur

::::colonnes
[figure triangle-rectangle 56mm]

[colonne]

::: definition Le théorème de Pythagore
L'**hypoténuse** est le côté **en face de l'angle droit**. C'est le plus long.

Si le triangle $ABC$ est **rectangle en $A$**, alors

$BC^2 = AB^2 + AC^2$.
:::

::: explication
Imagine un carré posé sur chaque côté du triangle rectangle. Les deux petits carrés, ensemble, ont exactement la même aire que le grand carré, celui de l'hypoténuse.

Avec 3, 4 et 5 : $3^2 + 4^2 = 9 + 16 = 25$, et $5^2 = 25$. Ça ne marche que si le triangle est rectangle.

[plus simple]

Hypoténuse au carré = un petit côté au carré + l'autre petit côté au carré.
:::
::::

::::colonnes
::: methode Calculer l'hypoténuse
Rectangle en $A$, $AB = 6$ cm, $AC = 8$ cm :\
$BC^2 = AB^2 + AC^2 = 6^2 + 8^2 = 100$\
$BC = \sqrt{100} = 10$ cm
:::

::: explication
Une échelle est posée contre un mur : son pied est à 6 m du mur, elle touche le mur à 8 m de haut. L'échelle est l'hypoténuse.

$6^2 + 8^2 = 100$, c'est l'aire du carré construit sur l'échelle. Pour revenir à une longueur, je prends la racine : l'échelle mesure 10 m.

[plus simple]

Hypoténuse : j'additionne les carrés, puis je prends la racine.
:::

[colonne]

::: methode Calculer un autre côté
Rectangle en $A$, $BC = 17$ cm, $AB = 8$ cm :\
$AC^2 = BC^2 - AB^2 = 17^2 - 8^2 = 225$\
$AC = \sqrt{225} = 15$ cm
:::

::: explication
Un câble de 17 m tient un mât : il va du haut du mât jusqu'au sol, à 8 m du pied du mât. Le câble est l'hypoténuse. Tu cherches la hauteur du mât.

Le grand carré moins le petit : $289 - 64 = 225$, puis $\sqrt{225} = 15$.

[plus simple]

Je connais l'hypoténuse : je soustrais les carrés, puis je prends la racine.
:::
::::

## 3. La réciproque : montrer qu'un triangle est rectangle

::: methode
1. Je repère le **plus grand côté**.
2. Je calcule **séparément** son carré, puis la somme des carrés des deux autres côtés.
3. Égalité : rectangle, d'après la **réciproque** du théorème de Pythagore. Sinon : pas rectangle.

*Exemple :* $EF = 13$, $EG = 5$, $FG = 12$. $EF^2 = 169$ et $EG^2 + FG^2 = 25 + 144 = 169$ : $EFG$ est rectangle en $G$.
:::

::: explication
C'est un test, comme celui d'une menuisière qui vérifie qu'un cadre a un coin bien droit. Elle mesure 30 cm sur un bord, 40 cm sur l'autre, et l'écart entre les deux marques doit faire 50 cm, car $30^2 + 40^2 = 50^2$.

Tu ne sais pas encore si le triangle est rectangle : tu fais les deux calculs à part, puis tu compares.

[plus simple]

Deux calculs à part. Égaux : rectangle. Différents : pas rectangle.
:::

::: piege
- $BC \neq AB + AC$ : on additionne les **carrés**, pas les longueurs. Et $BC^2 = 100$ n'est pas fini : il reste la **racine**.
- Pour la réciproque, on ne part **pas** de l'égalité : on calcule les deux membres **séparément**.
:::

::: explication
Avec un triangle 6, 8, 10, additionner les longueurs donnerait $6 + 8 = 14$ au lieu de 10. Couper en diagonale à travers un terrain est plus court que longer les deux bords.

Et le calcul donne d'abord une aire, $BC^2 = 100$ : la longueur, c'est sa racine, 10.

[plus simple]

J'additionne des carrés, puis je prends la racine.
:::

::: retenir
- $\sqrt{a}$ est le nombre positif dont le carré vaut $a$ : $\sqrt{81} = 9$.
- Hypoténuse = côté **en face de l'angle droit** = le plus long.
- **Calculer** une longueur → le théorème ; **montrer** qu'un triangle est rectangle → la réciproque.
- Phrase type : « Le triangle … est rectangle en …, donc d'après le théorème de Pythagore : … »
:::
