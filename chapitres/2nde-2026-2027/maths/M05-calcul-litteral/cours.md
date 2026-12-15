---
titre: Calcul littéral : identités remarquables, factorisation, quotients
---

## 1. Les trois identités remarquables

::::colonnes
::: definition
Pour tous nombres $a$ et $b$ :
- $(a + b)^2 = a^2 + 2ab + b^2$
- $(a - b)^2 = a^2 - 2ab + b^2$
- $(a + b)(a - b) = a^2 - b^2$

Lues de gauche à droite, elles **développent** ; de droite à gauche, elles **factorisent**.
:::

::: explication
$(a + b)^2$, c'est l'aire d'un carré de côté $a + b$. Découpe-le : un carré $a \times a$, un carré $b \times b$, et deux rectangles $a \times b$. Total : $a^2 + 2ab + b^2$.

C'est pour ça que $(a + b)^2$ n'est pas $a^2 + b^2$ : on oublierait les deux rectangles.

[plus simple]

Le carré du premier, le double produit, le carré du second.
:::

[colonne]

::: exemple Développer
$(x + 5)^2 = x^2 + 2 \times x \times 5 + 5^2 = x^2 + 10x + 25$

$(3x - 2)^2 = (3x)^2 - 2 \times 3x \times 2 + 2^2 = 9x^2 - 12x + 4$

$(x + 7)(x - 7) = x^2 - 49$
:::

::: explication
Dans $(3x - 2)^2$, le « premier » est $3x$ tout entier. Son carré est $3x \times 3x = 9x^2$, pas $3x^2$. Le double produit : $2 \times 3x \times 2 = 12x$, avec le signe « − » de l'identité.

[plus simple]

Je repère $a$ et $b$, puis je remplace dans la formule.
:::
::::

## 2. Factoriser

::::colonnes
::: methode Dans cet ordre
1. Un **facteur commun** ? $3x^2 - 12x = 3x(x - 4)$.\
   Il peut être une parenthèse : $(x + 1)(2x - 3) + (x + 1)(x + 4) = (x + 1)(3x + 1)$.
2. Sinon, une **identité** lue à l'envers :\
   $x^2 - 6x + 9 = (x - 3)^2$ ; $4x^2 - 25 = (2x - 5)(2x + 5)$.

Je vérifie en redéveloppant.
:::

::: explication
Factoriser, c'est ranger par paquets. Dans $(x + 1)(2x - 3) + (x + 1)(x + 4)$, la parenthèse $(x + 1)$ revient deux fois : je la sors une fois, et je mets le reste ensemble, $(2x - 3) + (x + 4) = 3x + 1$.

Pour une identité, je cherche deux carrés : $4x^2 = (2x)^2$ et $25 = 5^2$.

[plus simple]

D'abord ce qui se répète, sinon une identité. Puis je redéveloppe pour vérifier.
:::

[colonne]

::: methode Choisir la bonne forme
$C = (x - 1)^2 - 4 = x^2 - 2x - 3 = (x - 3)(x + 1)$ : trois écritures du même nombre.
- Pour calculer $C$ en $x = 0$ : la forme **développée**, $C = -3$.
- Pour trouver quand $C = 0$ : la forme **factorisée**, en $x = 3$ ou $x = -1$.
:::

::: explication
C'est comme une adresse : la même maison peut se donner par sa rue ou par ses coordonnées GPS. On prend celle qui sert.

Avec $x = 0$, la forme développée donne tout de suite $0 - 0 - 3 = -3$. Avec $(x - 3)(x + 1)$, un produit est nul dès qu'un facteur l'est : $x = 3$ ou $x = -1$.

[plus simple]

Pour une valeur : la forme développée. Pour trouver où ça fait 0 : la forme factorisée.
:::
::::

## 3. Les expressions fractionnaires

::::colonnes
::: methode Écrire en un seul quotient
Comme avec des fractions de nombres : même dénominateur, puis j'ajoute les numérateurs. Le dénominateur ne doit jamais valoir 0 : ici, $x \neq 0$.

$\dfrac{1}{x} + \dfrac{2}{3} = \dfrac{3}{3x} + \dfrac{2x}{3x} = \dfrac{3 + 2x}{3x}$
:::

::: explication
$\dfrac{1}{2} + \dfrac{1}{3}$ : tu passes en sixièmes, $\dfrac{3}{6} + \dfrac{2}{6}$. Avec $x$, c'est pareil : le dénominateur commun de $x$ et de 3, c'est $3x$.

[plus simple]

Même dénominateur, puis j'ajoute les numérateurs. Jamais de dénominateur nul.
:::

[colonne]

::: piege
- $(x + 3)^2 \neq x^2 + 9$ : il manque le double produit $6x$.
- $(3x)^2 = 9x^2$, et pas $3x^2$.
- $-(x - 4)^2 = -(x^2 - 8x + 16) = -x^2 + 8x - 16$ : le « − » change **tous** les signes.
:::

::: explication
$(x + 3)^2$, c'est $(x + 3) \times (x + 3)$ : en développant, $x \times 3$ et $3 \times x$ donnent $6x$. Il ne disparaît pas.

Devant une parenthèse, un « − » touche chaque terme : je développe d'abord le carré entre parenthèses, puis je change tous les signes.

[plus simple]

Un carré de somme a trois termes. Un « − » devant change tous les signes.
:::
::::

::: retenir
- $(a + b)^2 = a^2 + 2ab + b^2$ ; $(a - b)^2 = a^2 - 2ab + b^2$ ; $(a + b)(a - b) = a^2 - b^2$
- Factoriser : d'abord un facteur commun, sinon une identité ; vérifier en redéveloppant
- Forme développée pour calculer une valeur, forme factorisée pour savoir quand ça vaut 0
- Un quotient : même dénominateur, et un dénominateur jamais nul
:::
