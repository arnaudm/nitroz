---
titre: Probabilités
---

## 1. Le vocabulaire

::::colonnes
::: definition
- **Expérience aléatoire** : son résultat est imprévisible (*un dé*).
- **Issue** : un résultat possible (*1, 2… ou 6*).
- **Événement** : des issues (*« pair » : 2, 4, 6*).
:::

[colonne]

::: definition Impossible, certain, contraire
- **Impossible** : 0 (*obtenir 7*). **Certain** : 1 (*obtenir moins de 7*).
- **Contraire** de $A$ : « $A$ ne se produit pas ».\
  $P(\text{non } A) = 1 - P(A)$
:::
::::

## 2. Calculer une probabilité

::::colonnes
::: methode Issues qui ont la même chance
$$P(A) = \dfrac{\text{nombre d'issues favorables}}{\text{nombre d'issues possibles}}$$
:::

[colonne]

::: exemple
Un sac contient 3 boules rouges, 5 bleues et 2 vertes. On en tire une au hasard.\
$P(\text{rouge}) = \dfrac{3}{10} = 0{,}3$, soit 30 %.\
$P(\text{pas rouge}) = 1 - 0{,}3 = 0{,}7$
:::
::::

## 3. Deux épreuves à la suite

::::colonnes
::: methode Deux pièces : un tableau
Deux lancers de pièce : $2 \times 2 = 4$ issues.

| 1er \ 2e | P | F |
|---|---|---|
| **P** | PP | PF |
| **F** | FP | FF |

$P(\text{deux faces identiques}) = \dfrac{2}{4} = \dfrac{1}{2}$ (PP et FF)
:::

[colonne]

::: methode Deux dés : un tableau
Deux dés, on fait la somme : un tableau à double entrée donne $6 \times 6 = 36$ issues.

La somme 7 apparaît 6 fois (1+6, 2+5, 3+4, 4+3, 5+2, 6+1) :\
$P(\text{somme} = 7) = \dfrac{6}{36} = \dfrac{1}{6}$
:::
::::

## 4. Fréquence et probabilité

::::colonnes
::: definition
En répétant une expérience **un grand nombre de fois**, la **fréquence** se rapproche de la **probabilité**. *Pièce lancée 10 000 fois : environ 5 000 Pile.*
:::

[colonne]

::: piege
- 3 couleurs ≠ « 1 chance sur 3 » : on compte les **issues**, pas les couleurs.
- Deux pièces : « Pile et Face », c'est **2 issues** (PF, FP).
:::
::::

::: retenir
- Issues qui ont la même chance : $P = \dfrac{\text{favorables}}{\text{possibles}}$
- $0 \le P \le 1$ ; impossible = 0 ; certain = 1 ; $P(\text{non } A) = 1 - P(A)$
- Deux épreuves : un **tableau à double entrée** pour compter toutes les issues
- Beaucoup d'essais : la fréquence se rapproche de la probabilité
:::
