---
titre: Le théorème de Pythagore
---

::::colonnes
[figure triangle-rectangle 72mm]

[colonne]

::: definition Vocabulaire
Dans un triangle rectangle, l'**hypoténuse** est le côté **en face de l'angle droit**.

C'est toujours le **plus long** des trois côtés.
:::

::: explication
Imagine une échelle posée contre un mur. Le mur et le sol forment un angle droit. L'échelle est l'hypoténuse : elle est en face de l'angle droit, et c'est le plus long des trois côtés.

[plus simple]

L'hypoténuse est en face de l'angle droit, et c'est la plus longue.
:::
::::

## 1. Le théorème : calculer une longueur

::: definition Le théorème de Pythagore
Si le triangle $ABC$ est **rectangle en $A$**, alors $\quad BC^2 = AB^2 + AC^2$

*Le carré de l'hypoténuse est égal à la somme des carrés des deux autres côtés.*
:::

::: explication
Sur chaque côté du triangle rectangle, dessine un carré. Les deux petits carrés, ensemble, ont exactement la même aire que le grand carré, celui de l'hypoténuse.

Avec 3, 4 et 5 : $3^2 + 4^2 = 9 + 16 = 25$, et $5^2 = 25$. Ça ne marche que si le triangle est rectangle.

[plus simple]

Hypoténuse au carré = un petit côté au carré + l'autre petit côté au carré.
:::

::::colonnes
::: methode Calculer l'hypoténuse
$ABC$ rectangle en $A$ ; $AB = 3$, $AC = 4$ (en cm).

$$\begin{aligned} BC^2 &= AB^2 + AC^2 \\ BC^2 &= 3^2 + 4^2 = 9 + 16 = 25 \\ BC &= \sqrt{25} = 5 \text{ cm} \end{aligned}$$
:::

::: explication
L'échelle contre le mur : son pied est à 3 m du mur, et elle touche le mur à 4 m de haut. Quelle est sa longueur ?

$3^2 + 4^2 = 25$ : c'est l'aire du carré construit sur l'échelle. Pour revenir à une longueur, on prend la racine : $\sqrt{25} = 5$, l'échelle mesure 5 m.

[plus simple]

Hypoténuse : j'additionne les carrés, puis je prends la racine.
:::

[colonne]

::: methode Calculer un autre côté
$ABC$ rectangle en $A$ ; $BC = 13$, $AB = 5$ (en cm).

$$\begin{aligned} BC^2 &= AB^2 + AC^2 \\ 13^2 &= 5^2 + AC^2 \\ AC^2 &= 169 - 25 = 144 \\ AC &= \sqrt{144} = 12 \text{ cm} \end{aligned}$$
:::

::: explication
Cette fois, tu connais l'échelle (13 m) et la distance entre son pied et le mur (5 m). Tu cherches à quelle hauteur elle touche le mur.

Le grand carré moins le petit : $13^2 - 5^2 = 169 - 25 = 144$, puis $\sqrt{144} = 12$. Elle touche le mur à 12 m.

[plus simple]

Je connais l'hypoténuse : je soustrais les carrés, puis je prends la racine.
:::
::::

## 2. La réciproque : prouver qu'un triangle est rectangle

::: methode
1. Je repère le **plus grand côté**.
2. Je calcule **séparément** son carré, puis la somme des carrés des deux autres côtés.
3. S'il y a égalité, le triangle est rectangle. Sinon, il ne l'est pas.

*Exemple :* $EF = 10$, $EG = 6$, $FG = 8$. D'une part $EF^2 = 100$. D'autre part $EG^2 + FG^2 = 36 + 64 = 100$.
Il y a égalité, donc d'après la **réciproque** du théorème de Pythagore, $EFG$ est rectangle en $G$.
:::

::: explication
C'est un test, comme celui du maçon qui vérifie qu'un coin de mur est bien droit : il mesure 60 cm sur un mur, 80 cm sur l'autre, et l'écart entre les deux marques doit faire 1 m, car $60^2 + 80^2 = 100^2$.

Ici, d'une part le plus grand côté au carré, $10^2 = 100$ ; d'autre part la somme des deux autres carrés, $36 + 64 = 100$. Les deux résultats sont égaux : l'angle droit est en face du plus grand côté, en $G$.

[plus simple]

Je fais les deux calculs à part. Égaux : rectangle. Différents : pas rectangle.
:::

::: piege
- $BC \neq AB + AC$ : on additionne les **carrés**, pas les longueurs.
- Ne pas oublier la **racine carrée** à la fin.
- Pour la réciproque, on ne part **jamais** de l'égalité : on calcule les deux membres **séparément**.
:::

::: explication
On n'additionne pas les longueurs : avec un triangle 3, 4, 5, on trouverait $3 + 4 = 7$ au lieu de 5. Couper en diagonale à travers un terrain est plus court que longer les deux bords.

Le calcul donne d'abord le carré, $BC^2 = 25$, pas la longueur : il reste la racine. Et pour la réciproque, tu ne sais pas encore si c'est rectangle : tu fais les deux calculs à part, puis tu compares.

[plus simple]

J'additionne des carrés, puis je prends la racine. Pour la réciproque, je compare à la fin.
:::

::: retenir
- Hypoténuse = côté **en face de l'angle droit** = le plus long
- **Calculer** une longueur → le théorème ; **prouver** qu'il est rectangle → la réciproque
- Phrase type : « Dans le triangle … rectangle en …, d'après le théorème de Pythagore : … »
:::
