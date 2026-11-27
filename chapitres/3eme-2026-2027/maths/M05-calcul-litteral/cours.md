---
titre: Calcul littéral : développer et factoriser
---

## 1. Écrire et réduire

::::colonnes
::: definition Les écritures
$3 \times x = 3x \qquad x \times x = x^2 \qquad 1x = x$

Une **expression** contient une lettre : $x$ remplace un nombre qu'on ne connaît pas encore.
:::

::: explication
La lettre $x$ remplace un nombre qu'on ne connaît pas encore, comme le prix d'une place de cinéma pas encore affiché. 3 places coûtent $3 \times x$, qu'on écrit plus court $3x$.

De la même façon, $x \times x$ s'écrit $x^2$, et une seule place, $1x$, s'écrit simplement $x$.

[plus simple]

$3x$ veut dire $3 \times x$ : entre un nombre et une lettre, le × est caché.
:::

[colonne]

::: definition Réduire
Regrouper les termes de même sorte, comme on range des pommes avec des pommes :

$3x + 5x - 2 + 7 = 8x + 5$
:::

::: explication
$3x + 5x$ : 3 paquets de cartes plus 5 paquets, ça fait 8 paquets, quel que soit le nombre de cartes dans un paquet. D'où $8x$.

Les nombres seuls sont des cartes en vrac : $-2 + 7 = 5$. On ne mélange pas les paquets et les cartes en vrac : $8x + 5$ reste comme ça.

[plus simple]

Les $x$ avec les $x$, les nombres avec les nombres.
:::
::::

## 2. Développer : d'un produit à une somme

::::colonnes
::: methode Simple distributivité
$k(a + b) = ka + kb$

$4(x + 3) = 4x + 12$\
$-2(x - 5) = -2x + 10$
:::

::: explication
4 copains prennent chacun un menu à $x$ € et un dessert à 3 €. Le total, c'est $4(x + 3)$. On peut aussi compter 4 menus et 4 desserts : $4x + 12$. C'est la même somme.

Le nombre devant la parenthèse multiplie chaque terme, avec son signe : $-2 \times x = -2x$ et $-2 \times (-5) = +10$.

[plus simple]

Le nombre devant multiplie tout ce qu'il y a dans la parenthèse, signe compris.
:::

[colonne]

::: methode Double distributivité
$(a + b)(c + d) = ac + ad + bc + bd$

$(x + 2)(x + 5) = x^2 + 5x + 2x + 10$\
$\phantom{(x + 2)(x + 5)} = x^2 + 7x + 10$
:::

::: explication
Chaque terme de la première parenthèse serre la main de chaque terme de la deuxième. Dans $(x + 2)(x + 5)$ : $x$ serre la main de $x$ et de 5, puis 2 serre la main de $x$ et de 5.

4 poignées de main, 4 produits : $x \times x + x \times 5 + 2 \times x + 2 \times 5$. Il reste à réduire : $5x + 2x = 7x$.

[plus simple]

Chacun de la 1re parenthèse multiplie chacun de la 2e : 4 produits, puis je réduis.
:::
::::

## 3. Factoriser : d'une somme à un produit

::::colonnes
::: methode Le facteur commun
Je repère le facteur présent dans chaque terme, et je le mets devant.

$6x + 15 = 3 \times 2x + 3 \times 5 = 3(2x + 5)$\
$x^2 - 7x = x \times x - x \times 7 = x(x - 7)$
:::

::: explication
Factoriser, c'est le chemin inverse de développer : on part du total et on retrouve ce qui se répète.

Dans $6x$ il y a un 3 ($3 \times 2x$), et dans 15 aussi ($3 \times 5$). Je sors ce 3 devant, une seule fois : $3(2x + 5)$. Pour vérifier, je développe : $3 \times 2x + 3 \times 5 = 6x + 15$.

[plus simple]

Je trouve ce qui est dans chaque terme, je le mets devant, une seule fois. Je vérifie en développant.
:::

[colonne]

::: definition Une différence de deux carrés
$a^2 - b^2 = (a + b)(a - b)$

$x^2 - 9 = x^2 - 3^2 = (x + 3)(x - 3)$\
$4x^2 - 25 = (2x)^2 - 5^2 = (2x + 5)(2x - 5)$

Dans l'autre sens : $(x + 7)(x - 7) = x^2 - 49$.
:::

::: explication
$a^2 - b^2$, c'est un grand carré dont on a enlevé un petit carré dans un coin. Ce qui reste se découpe et se recolle en un rectangle de côtés $a + b$ et $a - b$.

Avec des nombres : $10^2 - 3^2 = 100 - 9 = 91$, et $(10 + 3)(10 - 3) = 13 \times 7 = 91$. Pour t'en servir, repère deux carrés séparés par un « − », comme $x^2$ et $9 = 3^2$.

[plus simple]

Carré moins carré = (somme) × (différence) : $x^2 - 9 = (x + 3)(x - 3)$.
:::
::::

## 4. Tester et prouver

::::colonnes
::: methode Tester : remplacer la lettre
Je remets les $\times$ et des parenthèses. Pour $x = -2$ :

$3x^2 - 5 = 3 \times (-2)^2 - 5 = 12 - 5 = 7$
:::

::: explication
Une expression, c'est comme une formule de tableur : tu changes la valeur de $x$, elle calcule le résultat.

Pour $x = -2$, je remplace chaque $x$ par $(-2)$, entre parenthèses, et je remets les ×. $3x^2$ devient $3 \times (-2)^2 = 3 \times 4 = 12$. Sans les parenthèses, j'écrirais $-2^2 = -4$ : faux.

[plus simple]

Je remplace $x$ par le nombre entre parenthèses, je remets les ×, et je respecte les priorités.
:::

[colonne]

::: exemple Prouver : calculer avec la lettre
« Ajouter 2, multiplier par 3, enlever 6 » donne toujours le triple du nombre $x$ choisi :

$3(x + 2) - 6 = 3x + 6 - 6 = 3x$
:::

::: explication
Essayer avec quelques nombres, c'est comme goûter 3 bonbons d'un paquet : ça ne prouve pas que tous ont le même goût. Avec $x$, on calcule pour tous les nombres d'un coup.

$3(x + 2) - 6 = 3x + 6 - 6 = 3x$ : quel que soit le nombre choisi, on obtient son triple. Essai avec 4 : $(4 + 2) \times 3 - 6 = 12$, et $3 \times 4 = 12$.

[plus simple]

Un exemple montre, la lettre prouve : je calcule avec $x$.
:::
::::

::::colonnes
::: piege
- $(x + 3)^2 \neq x^2 + 9$ : c'est $(x + 3)(x + 3) = x^2 + 6x + 9$.
- $-(x - 2) = -x + 2$ : le « − » devant change **tous** les signes.
- $3x + 2$ ne se réduit pas : ce n'est **pas** $5x$.
:::

::: explication
$(x + 3)^2$, c'est l'aire d'un carré de côté $x + 3$. Il contient un carré $x^2$, un carré $9$, et aussi deux rectangles de $3x$ chacun : ce sont eux qu'on oublie. Essai avec $x = 1$ : $(1 + 3)^2 = 16$, mais $1^2 + 9 = 10$.

Le « − » devant une parenthèse agit comme un $-1 \times$ : il change le signe de chaque terme. Et $3x + 2$, ce sont 3 paquets et 2 cartes en vrac, pas 5 paquets.

[plus simple]

$(x + 3)^2 = (x + 3)(x + 3)$ : 4 produits. Un « − » devant la parenthèse change tous les signes.
:::

[colonne]

::: retenir
- Développer : produit → somme. Factoriser : somme → produit.
- $k(a + b) = ka + kb$
- $a^2 - b^2 = (a + b)(a - b)$
- Un exemple ne prouve pas que c'est toujours vrai : on calcule avec $x$.
:::
::::
