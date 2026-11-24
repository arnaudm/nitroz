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
::::

## 1. Le théorème : calculer une longueur

::: definition Le théorème de Pythagore
Si le triangle $ABC$ est **rectangle en $A$**, alors $\quad BC^2 = AB^2 + AC^2$

*Le carré de l'hypoténuse est égal à la somme des carrés des deux autres côtés.*
:::

::::colonnes
::: methode Calculer l'hypoténuse
$ABC$ rectangle en $A$ ; $AB = 3$, $AC = 4$ (en cm).

$$\begin{aligned} BC^2 &= AB^2 + AC^2 \\ BC^2 &= 3^2 + 4^2 = 9 + 16 = 25 \\ BC &= \sqrt{25} = 5 \text{ cm} \end{aligned}$$
:::

[colonne]

::: methode Calculer un autre côté
$ABC$ rectangle en $A$ ; $BC = 13$, $AB = 5$ (en cm).

$$\begin{aligned} BC^2 &= AB^2 + AC^2 \\ 13^2 &= 5^2 + AC^2 \\ AC^2 &= 169 - 25 = 144 \\ AC &= \sqrt{144} = 12 \text{ cm} \end{aligned}$$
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

::: piege
- $BC \neq AB + AC$ : on additionne les **carrés**, pas les longueurs.
- Ne pas oublier la **racine carrée** à la fin.
- Pour la réciproque, on ne part **jamais** de l'égalité : on calcule les deux membres **séparément**.
:::

::: retenir
- Hypoténuse = côté **en face de l'angle droit** = le plus long
- **Calculer** une longueur → le théorème ; **prouver** qu'il est rectangle → la réciproque
- Phrase type : « Dans le triangle … rectangle en …, d'après le théorème de Pythagore : … »
:::
