---
titre: Arithmétique : diviseurs et nombres premiers
---

# Feuille 1

## Exercice 1 : Échauffement : divisible ou pas ?
- a) **Oui** : 135 finit par 5.
- b) **Oui** : $2 + 4 + 6 = 12$, qui est dans la table de 3.
- c) **Non** : $4 + 3 + 1 = 8$, qui n'est pas dans la table de 9.
- d) **Oui** : $56 = 7 \times 8$.
- e) **Non** : $6 \times 6 = 36$ et $6 \times 7 = 42$. 40 n'est pas dans la table de 6.

## Exercice 2 : Lister les diviseurs
- a) 1 ; 2 ; 3 ; 6 ; 9 ; 18 (car $18 = 1 \times 18 = 2 \times 9 = 3 \times 6$)
- b) 1 ; 2 ; 3 ; 5 ; 6 ; 10 ; 15 ; 30 (car $30 = 1 \times 30 = 2 \times 15 = 3 \times 10 = 5 \times 6$)
- c) 1 ; 23 (seul $1 \times 23$ donne 23)
- d) **23** : il a exactement deux diviseurs, 1 et lui-même.

## Exercice 3 : Décomposer en facteurs premiers
- a) $36 = 2^2 \times 3^2$ (car $36 = 2 \times 2 \times 3 \times 3$)
- b) $90 = 2 \times 3^2 \times 5$ (car $90 = 2 \times 45 = 2 \times 3 \times 15 = 2 \times 3 \times 3 \times 5$)
- c) $98 = 2 \times 7^2$ (car $98 = 2 \times 49$)
- d) $77 = 7 \times 11$

L'ordre des facteurs ne compte pas : $3^2 \times 2^2$ est aussi juste.

## Exercice 4 : Une fraction irréductible
1. $140 = 2^2 \times 5 \times 7$ et $168 = 2^3 \times 3 \times 7$.
2. $\dfrac{140}{168} = \dfrac{2 \times 2 \times 5 \times 7}{2 \times 2 \times 2 \times 3 \times 7} = \dfrac{5}{2 \times 3} = \dfrac{5}{6}$

On a simplifié par les facteurs communs $2 \times 2 \times 7 = 28$. On ne peut plus simplifier : $\dfrac{5}{6}$ est irréductible.

Attendu (question 2) : des étapes exactes qui divisent le numérateur et le dénominateur par le même nombre, en partant des facteurs communs aux deux décompositions ($2 \times 2 \times 7 = 28$). Simplifier en une fois ($140 \div 28$ et $168 \div 28$) ou en plusieurs ($\frac{70}{84}$, $\frac{35}{42}$…) est juste. Faux : diviser le haut et le bas par des nombres différents, ou barrer un facteur qui n'est que d'un côté (le 5 ou le 3).

::: piege Erreurs fréquentes à surveiller
- Ex. 2 : oublier 1 ou le nombre lui-même dans la liste des diviseurs.
- Ex. 3 : s'arrêter trop tôt, par exemple $90 = 2 \times 45$ ou $90 = 9 \times 10$ : 45, 9 et 10 ne sont pas premiers.
- Ex. 4 : simplifier par 2 une seule fois et s'arrêter à $\dfrac{70}{84}$, qui n'est pas irréductible.
:::

# Feuille 2

## Exercice 1 : Premier ou pas ?
- a) **Premier** : 31 n'est divisible que par 1 et par 31.
- b) **Pas premier** : $57 = 3 \times 19$ (somme des chiffres $5 + 7 = 12$, dans la table de 3).
- c) **Pas premier** : 1 n'a qu'un seul diviseur.
- d) **Premier** : 2 a exactement deux diviseurs, 1 et 2.

## Exercice 2 : Décomposer
- a) $72 = 2^3 \times 3^2$ (car $72 = 2 \times 2 \times 2 \times 9$)
- b) $150 = 2 \times 3 \times 5^2$ (car $150 = 2 \times 75 = 2 \times 3 \times 25$)
- c) $231 = 3 \times 7 \times 11$ (car $2 + 3 + 1 = 6$, donc divisible par 3 : $231 = 3 \times 77$)
- d) $64 = 2^6$ (on divise six fois par 2)

## Exercice 3 : Fractions irréductibles
- a) $\dfrac{3}{4}$ : on simplifie par 15 ($45 = 3 \times 15$ et $60 = 4 \times 15$).
- b) $\dfrac{7}{10}$ : on simplifie par 18 ($126 = 7 \times 18$ et $180 = 10 \times 18$).
- c) $\dfrac{5}{7}$ : $\dfrac{3 \times 5 \times 5 \times 7}{3 \times 5 \times 7 \times 7}$, on simplifie par $3 \times 5 \times 7 = 105$.

On accepte de simplifier en plusieurs fois, pourvu que la fraction finale soit irréductible.

## Exercice 4 : Les sachets de la kermesse
1. **Non**. $90 \div 10 = 9$, mais $126 \div 10 = 12{,}6$ : 10 n'est pas un diviseur de 126, il resterait des sucettes.
2. $90 = 2 \times 3^2 \times 5$ et $126 = 2 \times 3^2 \times 7$.
3. **18 sachets**. Le nombre de sachets doit diviser 90 et 126. Facteurs communs : $2 \times 3 \times 3 = 18$, le plus grand diviseur commun.

   Attendu : l'idée que le nombre de sachets divise à la fois 90 et 126, et la recherche du plus grand diviseur commun : les facteurs communs $2 \times 3^2 = 18$, ou la liste des diviseurs communs, ou toute autre méthode juste. Le mot « PGCD » n'est pas obligatoire. Faux : multiplier tous les facteurs ($2 \times 3^2 \times 5 \times 7 = 630$), ou ne garder qu'un seul 3 ($2 \times 3 = 6$ n'est pas le plus grand).
4. **5 bonbons** ($90 \div 18 = 5$) et **7 sucettes** ($126 \div 18 = 7$) par sachet.

::: piege Erreurs fréquentes à surveiller
- Ex. 1 : croire que 1 est premier, ou que 2 ne l'est pas parce qu'il est pair.
- Ex. 4, question 3 : multiplier tous les facteurs ($2 \times 3^2 \times 5 \times 7$) au lieu de ne garder que ceux qui sont **communs**.
- Ex. 4, question 4 : répondre 18 au lieu de donner le contenu d'un sachet.
:::
