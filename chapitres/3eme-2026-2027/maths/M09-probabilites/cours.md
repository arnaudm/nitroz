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

::: explication
Lancer un dé, c'est une expérience aléatoire : avant de lancer, impossible de savoir ce qui va sortir. Chaque résultat possible est une issue : il y en a 6.

Un événement, c'est une condition sur le résultat, comme « obtenir un nombre pair ». Il regroupe des issues : 2, 4 et 6. Ouvrir un coffre au contenu aléatoire dans un jeu vidéo, c'est pareil : chaque objet qui peut en sortir est une issue.

[plus simple]

Expérience : je ne sais pas ce qui va sortir. Issue : un résultat possible. Événement : un groupe d'issues.
:::

[colonne]

::: definition Impossible, certain, contraire
- **Impossible** : 0 (*obtenir 7*). **Certain** : 1 (*obtenir moins de 7*).
- **Contraire** de $A$ : « $A$ ne se produit pas ».\
  $P(\text{non } A) = 1 - P(A)$
:::

::: explication
Une probabilité va de 0 à 1, comme une jauge vide ou pleine. 0 : ça n'arrive jamais, comme faire 7 avec un dé à 6 faces. 1 : ça arrive à coup sûr.

Le contraire, c'est tout le reste. S'il y a 70 % de chances qu'il pleuve, il y a 30 % de chances qu'il ne pleuve pas : $1 - 0{,}7 = 0{,}3$.

[plus simple]

Impossible = 0, certain = 1. Probabilité du contraire = 1 − la probabilité.
:::
::::

## 2. Calculer une probabilité

::::colonnes
::: methode Issues qui ont la même chance
$$P(A) = \dfrac{\text{nombre d'issues favorables}}{\text{nombre d'issues possibles}}$$
:::

::: explication
Quand toutes les issues ont la même chance, la probabilité, c'est « combien me conviennent » sur « combien il y en a en tout ».

À une tombola de 100 tickets, si tu en as acheté 5, tu as 5 chances sur 100 de gagner le lot : $\dfrac{5}{100} = 0{,}05$. Avec un dé, un nombre pair, c'est 3 issues sur 6 : $\dfrac{3}{6} = \dfrac{1}{2}$.

[plus simple]

Ce qui me convient ÷ tout ce qui peut arriver.
:::

[colonne]

::: exemple
Un sac contient 3 boules rouges, 5 bleues et 2 vertes. On en tire une au hasard.\
$P(\text{rouge}) = \dfrac{3}{10} = 0{,}3$, soit 30 %.\
$P(\text{pas rouge}) = 1 - 0{,}3 = 0{,}7$
:::

::: explication
On compte les boules, pas les couleurs : 10 boules en tout, chacune avec la même chance, et 3 sont rouges. D'où $\dfrac{3}{10}$.

Pas rouge, ce sont les 7 autres : $\dfrac{7}{10} = 0{,}7$, le même résultat que $1 - 0{,}3$.

[plus simple]

3 rouges sur 10 boules : $0{,}3$. Pas rouge : $1 - 0{,}3$.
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

::: explication
Prends deux pièces différentes, une de 1 € et une de 2 €. Elles peuvent tomber de 4 façons : PP, PF, FP, FF. PF et FP sont bien deux issues différentes : ce n'est pas la même pièce qui fait Pile.

Deux faces identiques : PP ou FF, 2 issues sur 4.

[plus simple]

Le tableau liste tout : 2 issues × 2 issues = 4. Je compte celles qui me conviennent.
:::

[colonne]

::: methode Deux dés : un tableau
Deux dés, on fait la somme : un tableau à double entrée donne $6 \times 6 = 36$ issues.

La somme 7 apparaît 6 fois (1+6, 2+5, 3+4, 4+3, 5+2, 6+1) :\
$P(\text{somme} = 7) = \dfrac{6}{36} = \dfrac{1}{6}$
:::

::: explication
Imagine un dé rouge et un dé bleu. Le tableau a 6 lignes pour le rouge et 6 colonnes pour le bleu : 36 cases, 36 issues qui ont toutes la même chance.

Pour une somme de 7, je compte les cases où elle apparaît : 6, d'où $\dfrac{6}{36}$. C'est la somme la plus probable avec deux dés. La somme 2, elle, n'apparaît que dans une case (1 + 1) : $\dfrac{1}{36}$.

[plus simple]

Je remplis le tableau, je compte les cases qui me conviennent, je divise par 36.
:::
::::

## 4. Fréquence et probabilité

::::colonnes
::: definition
En répétant une expérience **un grand nombre de fois**, la **fréquence** se rapproche de la **probabilité**. *Pièce lancée 10 000 fois : environ 5 000 Pile.*
:::

::: explication
La probabilité, c'est ce qu'on attend ; la fréquence, c'est ce qu'on observe. Lance une pièce 10 fois : tu peux très bien avoir 7 Pile, soit 70 %. Lance-la 10 000 fois : tu seras proche de 50 %.

La pièce ne « rattrape » pas son retard : chaque lancer reste à une chance sur deux. C'est le grand nombre d'essais qui rapproche la fréquence de la probabilité.

[plus simple]

Peu d'essais : la fréquence peut être loin. Beaucoup d'essais : elle se rapproche de la probabilité.
:::

[colonne]

::: piege
- 3 couleurs ≠ « 1 chance sur 3 » : on compte les **issues**, pas les couleurs.
- Deux pièces : « Pile et Face », c'est **2 issues** (PF, FP).
:::

::: explication
Un sac contient 1 boule rouge, 1 bleue et 8 vertes. Il y a 3 couleurs, mais tirer la rouge, c'est 1 chance sur 10, pas 1 sur 3 : les couleurs n'ont pas la même chance, les boules si.

Avec deux pièces, « une Pile et une Face » arrive de 2 façons : Pile sur la 1re et Face sur la 2e, ou l'inverse. Donc $\dfrac{2}{4} = \dfrac{1}{2}$, pas $\dfrac{1}{3}$.

[plus simple]

Je compte les issues qui ont la même chance, pas les catégories.
:::
::::

::: retenir
- Issues qui ont la même chance : $P = \dfrac{\text{favorables}}{\text{possibles}}$
- $0 \le P \le 1$ ; impossible = 0 ; certain = 1 ; $P(\text{non } A) = 1 - P(A)$
- Deux épreuves : un **tableau à double entrée** pour compter toutes les issues
- Beaucoup d'essais : la fréquence se rapproche de la probabilité
:::
