---
titre: La racine carrée
---

## 1. Définition

::: definition
Soit $a$ un nombre **positif**. La **racine carrée** de $a$, notée $\sqrt{a}$, est le nombre **positif** qui, multiplié par lui-même, donne $a$.

$$\sqrt{a} \times \sqrt{a} = a \qquad \text{autrement dit} \qquad \left(\sqrt{a}\right)^2 = a$$

*Exemples :* $\sqrt{25} = 5$ car $5 \times 5 = 25$ et $5$ est positif ; $\sqrt{0} = 0$ ; $\sqrt{1} = 1$ ; $\left(\sqrt{7}\right)^2 = 7$
:::

::: explication
Une pièce carrée a une surface de 25 m². Combien mesure un de ses côtés ? 5 m, car $5 \times 5 = 25$. La racine carrée, c'est ça : on connaît l'aire d'un carré, on cherche son côté. $\sqrt{25} = 5$.

Un côté ne mesure jamais une longueur négative : la racine carrée est toujours positive. Et $\left(\sqrt{7}\right)^2 = 7$ : le côté multiplié par lui-même redonne l'aire.

[plus simple]

$\sqrt{a}$ : le nombre positif qui, multiplié par lui-même, donne $a$.
:::

## 2. Les carrés parfaits, à connaître par cœur

| $n$ | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| $n^2$ | 1 | 4 | 9 | 16 | 25 | 36 | 49 | 64 | 81 | 100 | 121 | 144 | 169 | 196 | 225 |

Lu à l'envers, le tableau donne les racines : $\sqrt{144} = 12$, $\sqrt{81} = 9$…

## 3. Quand la racine ne « tombe pas juste »

::::colonnes
::: methode Encadrer entre deux entiers
Je cherche les deux carrés parfaits qui entourent le nombre.

$25 < 30 < 36$, donc $5 < \sqrt{30} < 6$.
:::

::: explication
Pour $\sqrt{30}$, tu cherches le côté d'un carré d'aire 30. Un carré de côté 5 a une aire de 25 ; un carré de côté 6, une aire de 36. 30 est entre les deux, donc le côté est entre 5 et 6.

[plus simple]

Je cherche les deux carrés parfaits autour du nombre : leurs racines encadrent la sienne.
:::

[colonne]

::: methode À la calculatrice
$\sqrt{30} \approx 5{,}477\,225…$

Arrondi au dixième : $\sqrt{30} \approx 5{,}5$\
Arrondi au centième : $\sqrt{30} \approx 5{,}48$
:::

::: explication
$\sqrt{30}$ a des décimales qui ne s'arrêtent jamais : la calculatrice n'en montre que quelques-unes. On n'en garde que ce qui est utile, comme un chrono qui affiche 12,5 s au lieu de 12,4772… s.

Pour arrondir, je regarde le chiffre juste après le dernier que je garde. Au dixième, je garde $5{,}4$ et le chiffre suivant est 7 : c'est 5 ou plus, j'arrondis au-dessus, $5{,}5$. Au centième, je garde $5{,}47$, le suivant est encore 7 : $5{,}48$.

[plus simple]

Chiffre suivant 5 ou plus : j'arrondis au-dessus. Moins de 5 : je garde.
:::
::::

::: astuce Valeur exacte ou valeur approchée ?
$\sqrt{30}$ est la **valeur exacte**. $5{,}48$ n'est qu'une **valeur approchée**. Au brevet, on demande souvent les deux : « Donner la valeur exacte, puis l'arrondi au dixième. »
:::

::: explication
$\sqrt{30}$, c'est le nombre exact, comme dire « un tiers de la pizza ». $5{,}48$ est une valeur approchée, comme dire « 0,33 de la pizza » : très proche, mais pas tout à fait. La preuve : $5{,}48 \times 5{,}48 = 30{,}0304$, pas 30.

[plus simple]

Avec la racine, c'est exact. Le nombre à virgule arrondi est approché.
:::

## 4. Résoudre $x^2 = a$

::: methode
- Si $a > 0$ : **deux** solutions, $\sqrt{a}$ et $-\sqrt{a}$. Exemple : $x^2 = 49$ donne $x = 7$ ou $x = -7$.
- Si $a = 0$ : une solution, $x = 0$.
- Si $a < 0$ : **aucune** solution (un carré n'est jamais négatif).
:::

::: explication
$x^2 = 49$ demande : quel nombre, multiplié par lui-même, donne 49 ? 7, car $7 \times 7 = 49$. Mais −7 aussi : $(-7) \times (-7) = 49$, puisque deux « − » donnent un « + ».

Un nombre multiplié par lui-même ne donne jamais un résultat négatif. Donc $x^2 = -4$ n'a aucune solution.

[plus simple]

Nombre positif : deux solutions, $\sqrt{a}$ et $-\sqrt{a}$. Zéro : une seule, 0. Nombre négatif : aucune.
:::

::: piege
- $\sqrt{-4}$ **n'existe pas** : on ne prend pas la racine d'un nombre négatif.
- $\sqrt{9 + 16} = \sqrt{25} = 5$, mais $\sqrt{9} + \sqrt{16} = 3 + 4 = 7$. **On ne coupe pas une racine en morceaux** sur un « + ».
:::

::: explication
$\sqrt{-4}$ demanderait un nombre qui, multiplié par lui-même, donne −4. Il n'existe pas : $2 \times 2 = 4$ et $(-2) \times (-2) = 4$ aussi.

Pour le « + », reprends les carrés. Un carré de côté 3 a une aire de 9, un carré de côté 4 une aire de 16. Avec toute leur surface, 25, on fait un carré de côté 5, pas de côté $3 + 4 = 7$.

[plus simple]

Pas de racine d'un nombre négatif. Sous la racine, je calcule d'abord ce qu'il y a dedans.
:::

::: retenir
- $\sqrt{a}$ est le nombre **positif** dont le carré vaut $a$, et $\left(\sqrt{a}\right)^2 = a$
- Connaître les carrés de 1 à 15
- $\sqrt{\text{nombre négatif}}$ n'existe pas
- $x^2 = a$ (avec $a > 0$) a deux solutions : $\sqrt{a}$ et $-\sqrt{a}$
:::
