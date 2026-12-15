---
titre: Généralités sur les fonctions : ensemble de définition, courbe, résolution graphique
---

## 1. L'ensemble de définition

::::colonnes
::: definition
Une fonction $f$ associe à chaque nombre $x$ d'un ensemble $D$ **un seul** nombre $f(x)$, son **image**.

$D$ est l'**ensemble de définition** de $f$ : les nombres qu'on a le droit d'entrer. C'est souvent un intervalle, ou une réunion d'intervalles (symbole $\cup$).
:::

::: explication
Une fonction, c'est une machine à nombres. L'ensemble de définition, c'est la liste des nombres que la machine accepte, comme un distributeur qui n'accepte que certaines pièces.

Si on entre un nombre qui n'est pas dans $D$, la machine ne donne rien : le calcul n'a pas de sens.

[plus simple]

$D$ : les nombres qu'on a le droit de mettre à la place de $x$.
:::

[colonne]

::: methode Trouver les nombres interdits
- **Une division** : le bas ne doit pas valoir 0.\
  $f(x) = \dfrac{1}{x - 2}$ : $x - 2 = 0$ pour $x = 2$.\
  $D = \,]-\infty \,;\, 2[ \,\cup\, ]2 \,;\, +\infty[$
- **Une racine carrée** : ce qui est dessous doit être positif ou nul.\
  $g(x) = \sqrt{x}$ : $D = [0 \,;\, +\infty[$
:::

::: explication
On ne peut pas partager 10 bonbons entre 0 personne : diviser par 0 n'a pas de sens. Pour $\dfrac{1}{x - 2}$, le seul nombre qui pose problème est 2, car $2 - 2 = 0$. Tous les autres sont acceptés.

Et aucun nombre n'a pour carré un nombre négatif : $\sqrt{-4}$ n'existe pas. Sous une racine, il faut 0 ou plus.

[plus simple]

Jamais de 0 en bas d'une fraction. Jamais de négatif sous une racine.
:::
::::

## 2. La courbe d'une fonction

::::colonnes
::: definition Courbe représentative
Dans un repère, la **courbe** $C_f$ de $f$ est l'ensemble des points $M(x \,;\, y)$ tels que $y = f(x)$. On dit que $y = f(x)$ est son **équation**.

Avec $f(x) = x^2 - 3$, le point de $C_f$ d'abscisse 4 a pour ordonnée $f(4) = 16 - 3 = 13$.
:::

::: explication
Chaque point de la courbe, c'est un nombre et son image mis ensemble : l'abscisse est le nombre qui entre, l'ordonnée est ce qui sort.

Un point dont l'ordonnée n'est pas l'image de son abscisse n'est pas sur la courbe, même s'il en a l'air sur le dessin.

[plus simple]

Sur la courbe : l'ordonnée est toujours l'image de l'abscisse.
:::

[colonne]

::: methode Un point est-il sur la courbe ?
$f(x) = x^2 - 3$. Le point $A(2 \,;\, 1)$ est-il sur $C_f$ ?
1. Je calcule l'image de l'abscisse : $f(2) = 2^2 - 3 = 1$.
2. Je compare à l'ordonnée : $1 = 1$, donc **oui**, $A$ est sur $C_f$.
:::

::: explication
C'est comme vérifier un ticket de caisse : l'abscisse dit ce que tu as acheté, l'ordonnée le prix écrit. Tu recalcules le prix avec $f$. Même prix : le ticket est juste, le point est sur la courbe.

$B(1 \,;\, 5)$ : $f(1) = 1 - 3 = -2$, et pas 5. $B$ n'est pas sur la courbe.

[plus simple]

Je calcule $f$(abscisse). Si je trouve l'ordonnée, le point est sur la courbe.
:::
::::

## 3. Résoudre graphiquement

::::colonnes
[figure courbe-cours 44mm]

[colonne]

::: methode Avec la courbe de $f(x) = x^2 - 2x - 1$
- **$f(x) = 2$** : je trace la droite horizontale $y = 2$. Les solutions sont les **abscisses** des points où elle coupe $C$ : $S = \{-1 \,;\, 3\}$.
- **$f(x) < 2$** : je garde les $x$ où la courbe est **sous** la droite : $S = \,]-1 \,;\, 3[$.
- **$f(x) = g(x)$** : les abscisses des points où les deux courbes se coupent. **$f(x) < g(x)$** : les $x$ où $C_f$ est sous $C_g$.
:::

::: explication
La droite $y = 2$, c'est une ligne d'eau. Résoudre $f(x) = 2$, c'est chercher où la courbe touche l'eau. Résoudre $f(x) < 2$, c'est chercher où la courbe est sous l'eau : entre $-1$ et $3$, en rouge sur l'axe.

À $-1$ et à $3$, la courbe est pile à la hauteur 2, pas en dessous : les crochets sont tournés vers l'extérieur.

[plus simple]

$=$ : les points de contact. $<$ : la partie sous la droite. Je lis toujours sur l'axe horizontal.
:::
::::

::::colonnes
::: piege
- Les solutions sont des **abscisses** (sur l'axe horizontal), pas des ordonnées : ici $-1$ et $3$, pas $2$.
- Une inégalité stricte ($<$, $>$) donne des **crochets ouverts** ; avec $\leqslant$ ou $\geqslant$, ils sont fermés.
- Une équation peut avoir **aucune, une ou plusieurs** solutions : regarde toute la courbe.
:::

::: explication
On cherche les nombres qui entrent dans la machine, pas ce qui en sort : ils se lisent sur l'axe horizontal.

Pour $f(x) < 2$, les nombres $-1$ et $3$ donnent exactement 2 : ils ne sont pas « plus petits que 2 », donc ils sont exclus. Avec $f(x) \leqslant 2$, ils seraient inclus : $[-1 \,;\, 3]$.

[plus simple]

Solutions sur l'axe horizontal. Strict : crochets ouverts.
:::

[colonne]

::: retenir
- Pas de 0 au dénominateur, pas de négatif sous une racine.
- $M(x \,;\, y)$ est sur $C_f$ quand $y = f(x)$.
- $f(x) = k$ : abscisses des points de $C_f$ à la hauteur $k$.
- $f(x) < k$ : les $x$ où $C_f$ est sous la droite $y = k$.
- $f(x) = g(x)$ : abscisses des points communs à $C_f$ et $C_g$.
:::
::::
