---
titre: Notion de fonction : image et antécédent
---

## 1. Une fonction, une machine à nombres

::: definition Fonction, image, antécédent
Une **fonction** $f$ associe à chaque nombre $x$ **un seul** nombre, noté $f(x)$ (on lit « $f$ de $x$ »).
*Exemple :* $f(x) = 3x - 2$. Si j'entre 4 : $\; 4 \xrightarrow{\;\; f \;\;} 3 \times 4 - 2 = 10$, donc $f(4) = 10$.
- **10 est l'image de 4** : c'est le nombre qui **sort** de la machine.
- **4 est un antécédent de 10** : c'est un nombre qui **entre** dans la machine.
:::

::: explication
Une fonction marche comme un distributeur de boissons : tu tapes un code, une boisson sort. Pour un même code, c'est toujours la même boisson.

Avec $f(x) = 3x - 2$, la machine fait « fois 3, puis moins 2 ». Tu entres 4 : 4 × 3 = 12, puis 12 − 2 = 10. Il sort 10.

Ce qui sort, c'est l'image (10). Ce qui est entré, c'est un antécédent (4).

[plus simple]

L'antécédent entre, l'image sort.
:::

::::colonnes
## 2. Par le calcul

::: methode
Avec $f(x) = 3x - 2$ :
- **Image de 5** : je remplace $x$ par 5.\
  $f(5) = 3 \times 5 - 2 = 13$
- **Antécédent de 7** : je résous $f(x) = 7$.\
  $3x - 2 = 7$, donc $3x = 9$, donc $x = 3$
:::

::: explication
Chercher une image, c'est faire tourner la machine : tu mets 5 dedans et tu regardes ce qui sort, $3 \times 5 - 2 = 13$.

Chercher un antécédent, c'est le trajet retour : tu sais ce qui est sorti (7) et tu cherches ce qui est entré. Tu défais les étapes à l'envers : 7 + 2 = 9, puis 9 ÷ 3 = 3. C'est exactement ce que fait l'équation $3x - 2 = 7$.

[plus simple]

Image : je calcule. Antécédent : je résous une équation.
:::

[colonne]

## 3. Dans un tableau de valeurs

| $x$ | $-2$ | $0$ | $1$ | $3$ |
|---|---|---|---|---|
| $f(x)$ | $5$ | $-1$ | $4$ | $5$ |

::: exemple
- Image de 1 : je lis **sous** 1. C'est **4**.
- Antécédents de 5 : je cherche 5 **en bas**. Ce sont **−2 et 3**.
:::

::: explication
Le tableau se lit comme une grille de tarifs : en haut ce que tu choisis, juste en dessous ce que ça donne.

Image de 1 : je trouve 1 en haut, je descends d'une case, je lis 4.

Antécédents de 5 : je trouve 5 en bas, je remonte. Le 5 est dans deux cases, donc il a deux antécédents : −2 et 3.

[plus simple]

Image : je descends. Antécédent : je remonte.
:::
::::

## 4. Sur un graphique

::::colonnes
[figure courbe-cours 46mm]

[colonne]

::: methode Lire sur la courbe
- **Image de 3** : je pars de 3 sur l'axe **horizontal**, je monte jusqu'à la courbe, je lis sur l'axe **vertical** : $f(3) = 1$.
- **Antécédents de 1** : je pars de 1 sur l'axe **vertical**, je vais jusqu'à la courbe, je lis sur l'axe **horizontal** : $-1$ et $3$.
:::

::: explication
Vois l'axe horizontal comme le sol et l'axe vertical comme un mur.

Pour une image, tu pars du sol, tu montes (ou tu descends) jusqu'à la courbe, puis tu vas jusqu'au mur pour lire. Pour un antécédent, tu fais le trajet à l'envers : du mur jusqu'à la courbe, puis jusqu'au sol. Si ton trajet touche la courbe deux fois, il y a deux antécédents.

[plus simple]

Image : du sol à la courbe, puis au mur. Antécédent : du mur à la courbe, puis au sol.
:::

Le point de coordonnées $(3 \,;\, 1)$ est sur la courbe, car $f(3) = 1$.
::::

::: piege
- Dans $f(4) = 10$, l'image est **10**, pas 4.
- Un nombre a **une seule** image, mais il peut avoir **aucun, un ou plusieurs** antécédents.
- $f(3)$ ne veut pas dire « $f \times 3$ » : c'est « $f$ de 3 », l'image de 3.
:::

::: explication
Dans $f(4) = 10$, le nombre entre parenthèses est celui qui entre, et celui après le = est celui qui sort. L'image, c'est donc 10.

Le distributeur donne toujours une seule boisson pour un code. Mais une même boisson peut sortir avec un code, avec plusieurs, ou avec aucun : un nombre peut avoir un antécédent, plusieurs, ou aucun.

Et $f(3)$ n'est pas une multiplication : c'est le nom de ce qui sort quand on entre 3.

[plus simple]

Entre parenthèses : ce qui entre. Après le = : l'image.
:::

::: retenir
- $f(x)$ est l'**image** de $x$ ; $x$ est **un antécédent** de $f(x)$.
- Image : je **remplace** $x$ par le nombre. Antécédent : je **résous** $f(x) = \ldots$
- Tableau : $x$ en haut, son image juste en dessous.
- Graphique : $x$ sur l'axe horizontal, $f(x)$ sur l'axe vertical.
:::
