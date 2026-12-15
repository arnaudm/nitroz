---
titre: Intervalles et valeur absolue
---

## 1. Les intervalles

Un **intervalle** est l'ensemble de tous les réels compris entre deux bornes.

::::colonnes
::: definition Les crochets
| Inégalité | Intervalle |
|---|---|
| $-1 \leqslant x \leqslant 3$ | $x \in [-1 \,;\, 3]$ |
| $-1 \leqslant x < 3$ | $x \in [-1 \,;\, 3[$ |
| $x > 1$ | $x \in \left]1 \,;\, +\infty\right[$ |
| $x \leqslant 2$ | $x \in \left]-\infty \,;\, 2\right]$ |

Crochet **tourné vers le nombre** : il est compris. Crochet **tourné vers l'extérieur** : il est exclu.
:::

::: explication
Les crochets sont comme des bras. Tournés vers le nombre, ils le serrent : il fait partie du groupe. Tournés vers l'extérieur, ils le repoussent.

« Les 12 à 15 ans » : 12 et 15 compris, c'est $[12 \,;\, 15]$. « Moins de 18 ans » : 18 exclu, c'est $\left]-\infty \,;\, 18\right[$.

[plus simple]

Crochet vers le nombre : compris. Crochet à l'envers : exclu.
:::

[colonne]

[figure intervalles-cours 76mm]

::: methode Un nombre est-il dans l'intervalle ?
1. Je compare le nombre aux deux bornes.
2. S'il tombe sur une borne, je regarde le crochet.

$3 \in [-1 \,;\, 3]$, mais $3 \notin [-1 \,;\, 3[$.
:::

::: explication
C'est comme un tarif « de 6 à 12 ans » : un enfant de 9 ans y a droit. Pour un enfant de 12 ans pile, il faut savoir si 12 est compris : c'est le crochet qui le dit.

[plus simple]

Entre les deux bornes : oui. Sur une borne : le crochet décide.
:::
::::

## 2. La valeur absolue, une distance

::::colonnes
::: definition Valeur absolue
$|a|$ est la **distance** entre $a$ et $0$ sur la droite graduée : $|-5| = 5$ et $|5| = 5$.

$|a - b|$ est la **distance** entre $a$ et $b$ :\
distance entre $-2$ et $3$ : $|3 - (-2)| = 5$.
:::

::: explication
Une distance n'est jamais négative : que tu marches 5 pas vers la gauche ou vers la droite, tu as fait 5 pas. La valeur absolue enlève le signe.

Entre l'étage $-2$ (le parking) et l'étage 3, l'ascenseur monte de 5 étages.

[plus simple]

Valeur absolue : la distance, sans le signe.
:::

[colonne]

::: methode $|x - a| \leqslant r$
« La distance entre $x$ et $a$ est au plus $r$ » :
$$|x - a| \leqslant r \iff x \in [a - r \,;\, a + r]$$
$|x - 4| \leqslant 1 \iff x \in [3 \,;\, 5]$ : centre 4, rayon 1.
:::

::: explication
Un rendez-vous à 4 h, à une heure près : tu peux arriver entre 3 h et 5 h. Le centre, c'est 4 ; on recule de 1 et on avance de 1.

[plus simple]

Je pars du centre $a$, je recule de $r$ et j'avance de $r$.
:::
::::

::::colonnes
::: piege
- Du côté de $+\infty$ ou $-\infty$, le crochet est **toujours ouvert** : $\left[2 \,;\, +\infty\right[$.
- On écrit la plus petite borne à gauche : $[-3 \,;\, 1]$, jamais $[1 \,;\, -3]$.
- $|x + 1|$, c'est $|x - (-1)|$ : le centre est $-1$, pas $1$.
:::

::: explication
L'infini n'est pas un nombre qu'on peut atteindre : on ne peut pas le « serrer » avec un crochet.

Et $x + 1 = x - (-1)$ : ajouter 1, c'est enlever $-1$. La distance se compte donc depuis $-1$.

[plus simple]

Infini : crochet ouvert. Dans $|x + 1|$, le centre est $-1$.
:::

[colonne]

::: retenir
- Crochet vers le nombre : compris ; vers l'extérieur : exclu ; toujours ouvert en $\pm\infty$.
- $x \in [a \,;\, b]$ veut dire $a \leqslant x \leqslant b$.
- $|a - b|$ est la distance entre $a$ et $b$ ; $|a|$, la distance à 0.
- $|x - a| \leqslant r \iff x \in [a - r \,;\, a + r]$.
:::
::::
