---
titre: Multiples, diviseurs, nombres pairs et impairs
---

## 1. Multiple et diviseur

::::colonnes
::: definition
$a$ et $b$ sont deux entiers relatifs : $a \in \mathbb{Z}$, $b \in \mathbb{Z}$, $b \neq 0$. $a$ est un **multiple** de $b$ s'il existe un entier $k$ tel que
$$a = k \times b.$$
On dit aussi que $b$ est un **diviseur** de $a$, ou que $a$ est **divisible** par $b$.

$42 = 7 \times 6$ : $42$ est un multiple de $6$, et $6$ est un diviseur de $42$.
:::

::: explication
Range 42 œufs dans des boîtes de 6 : tu remplis 7 boîtes, sans œuf en trop. C'est ça, « 42 est un multiple de 6 ». Avec des boîtes de 5, il resterait 2 œufs : 42 n'est pas un multiple de 5.

[plus simple]

$a$ multiple de $b$ : la division de $a$ par $b$ tombe juste.
:::

[colonne]

::: astuce Les critères de divisibilité
Un entier est divisible par
- **2** s'il finit par 0, 2, 4, 6 ou 8 ;
- **5** s'il finit par 0 ou 5 ; **10** s'il finit par 0 ;
- **3** (ou **9**) si la somme de ses chiffres est divisible par 3 (ou par 9).

$117$ : $1 + 1 + 7 = 9$, donc $117$ est divisible par 3 et par 9.
:::

::: explication
Ces critères évitent de poser la division. Pour 3 et 9, on additionne les chiffres jusqu'à obtenir un petit nombre qu'on connaît : 9 est dans la table de 3 et de 9.

[plus simple]

Pour 2, 5, 10 : le dernier chiffre. Pour 3 et 9 : la somme des chiffres.
:::
::::

## 2. Démontrer avec des lettres

::::colonnes
::: definition Pair, impair
$n$ est un entier.
- Un nombre **pair** s'écrit $2k$, avec $k$ entier.
- Un nombre **impair** s'écrit $2k + 1$, avec $k$ entier.

$14 = 2 \times 7$ est pair ; $15 = 2 \times 7 + 1$ est impair.
:::

::: explication
Un nombre pair, c'est un nombre de chaussettes qu'on peut ranger par paires. Impair : il en reste toujours une toute seule, c'est le $+ 1$.

[plus simple]

Pair : $2 \times$ un entier. Impair : $2 \times$ un entier, plus 1.
:::

[colonne]

::: exemple Le carré d'un impair est impair
Soit $n = 2k + 1$ un nombre impair.
$$n^2 = (2k + 1)(2k + 1) = 4k^2 + 4k + 1 = 2(2k^2 + 2k) + 1.$$
$2k^2 + 2k$ est un entier : $n^2$ s'écrit $2 \times$ entier $+ 1$, il est impair.
:::

::: explication
Tester $3^2 = 9$, $5^2 = 25$, $7^2 = 49$ donne une idée, mais pas une preuve : on ne peut pas tester tous les nombres. Avec la lettre $k$, le calcul vaut pour tous les impairs d'un coup.

[plus simple]

Je remplace par $2k + 1$, je calcule, et je fais apparaître $2 \times (\ldots) + 1$.
:::
::::

## 3. Fraction irréductible

::::colonnes
::: methode Simplifier jusqu'au bout
Une fraction est **irréductible** quand son numérateur et son dénominateur n'ont plus de diviseur commun autre que 1.
1. Je cherche un diviseur commun (critères, tables).
2. Je divise en haut et en bas, et je recommence.

$\dfrac{84}{126} = \dfrac{42}{63} = \dfrac{14}{21} = \dfrac{2}{3}$ (par 2, par 3, par 7).
:::

::: explication
Simplifier une fraction, c'est comme partager une pizza en moins de parts plus grandes : $\dfrac{4}{8}$ de pizza, c'est la même quantité que $\dfrac{1}{2}$. On s'arrête quand on ne peut plus partager en haut et en bas en même temps.

[plus simple]

Je divise en haut et en bas par le même nombre, jusqu'à ce que ce ne soit plus possible.
:::

[colonne]

::: piege
- $0$ est un multiple de tous les entiers : $0 = 0 \times b$.
- Vérifier sur quelques exemples ne **démontre** pas une propriété. Il faut des lettres.
- Dans une démonstration, deux nombres différents prennent deux lettres différentes : $2k$ et $2k'$.
:::

::: explication
Si tu écris deux nombres pairs $2k$ et $2k$, tu as écrit deux fois le même nombre. Pour en avoir deux quelconques, il faut deux lettres : $k$ et $k'$ (« $k$ prime »).

[plus simple]

Deux nombres quelconques : deux lettres.
:::
::::

::: retenir
- $a$ est un multiple de $b$ (et $b$ un diviseur de $a$) si $a = k \times b$, avec $k$ entier.
- Pair : $2k$ ; impair : $2k + 1$.
- Pour démontrer, j'écris les nombres avec des lettres, puis je fais apparaître la forme voulue.
- Irréductible : je divise en haut et en bas par un diviseur commun, jusqu'au bout.
:::
