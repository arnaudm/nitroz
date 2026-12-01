---
titre: Puissances et notation scientifique
---

## 1. Les puissances d'un nombre

::::colonnes
::: definition
Pour un nombre entier $n \geqslant 1$ :\
$a^n = \underbrace{a \times a \times \dots \times a}_{n \text{ facteurs}}$

On lit « $a$ exposant $n$ ». $a^2$ se lit « $a$ au carré », $a^3$ « $a$ au cube ».

*Exemples :* $2^5 = 2 \times 2 \times 2 \times 2 \times 2 = 32$ ; $(-3)^2 = 9$ ; $(-2)^3 = -8$
:::

::: explication
Une puissance, c'est une multiplication qui se répète. Un dossier contient 3 sous-dossiers ; chacun en contient 3 ; et chacun de ceux-là contient 3 photos. Ça fait $3 \times 3 \times 3 = 3^3 = 27$ photos.

L'exposant, le petit nombre en haut, dit combien de fois le nombre est écrit dans la multiplication.

[plus simple]

$a^n$ : j'écris $a$ $n$ fois, avec des × entre eux.
:::

[colonne]

::: piege
- $2^3 = 2 \times 2 \times 2 = 8$, et **pas** $2 \times 3 = 6$.
- $(-3)^2 = 9$, mais $-3^2 = -9$ : sans parenthèses, l'exposant ne porte que sur le 3.
- Les puissances se calculent **avant** × et ÷ : $5 + 2 \times 3^2 = 5 + 18 = 23$.
:::

::: explication
$2 \times 3$, c'est 2 € gagnés trois fois : 6 €. $2^3$, c'est doubler trois fois en partant de 1 € : 2, puis 4, puis 8 €.

Dans $-3^2$, l'exposant ne touche que le 3 : je calcule $3^2 = 9$, puis je mets le « − ». Dans $(-3)^2$, le « − » est dans la parenthèse : $(-3) \times (-3) = 9$.

[plus simple]

L'exposant compte des multiplications, pas un ×. Il ne prend que ce qu'il touche.
:::
::::

## 2. Les puissances de 10

::::colonnes
::: definition
- $10^n = 1\underbrace{0\dots0}_{n \text{ zéros}}$ : $\;10^4 = 10\,000$ ; $\;10^1 = 10$ ; $\;10^0 = 1$
- $10^{-n} = \dfrac{1}{10^n} = 0{,}0\dots01$ : le 1 est au $n$-ième rang après la virgule. $\;10^{-3} = 0{,}001$
:::

::: explication
$10^4$, c'est 1 suivi de 4 zéros. Avec un exposant négatif, on coupe en 10 au lieu de multiplier : un mètre coupé en 10 donne 1 dm, encore en 10 donne 1 cm, encore en 10 donne 1 mm. Trois coupes : $10^{-3}$ m $= 0{,}001$ m.

[plus simple]

Exposant positif : autant de zéros après le 1. Exposant négatif : le 1 est à ce rang après la virgule.
:::

[colonne]

::: methode Calculer avec des puissances de 10
- Multiplier par $10^n$ : la virgule avance de $n$ rangs vers la **droite**. $\;3{,}7 \times 10^4 = 37\,000$
- Multiplier par $10^{-n}$ : elle recule de $n$ rangs vers la **gauche**. $\;52 \times 10^{-3} = 0{,}052$
- Je compte les facteurs 10 : $10^2 \times 10^3$ en a $2 + 3 = 5$, donc $10^2 \times 10^3 = 10^5$
- Diviser : en haut 6 facteurs 10, en bas 4 ; j'en barre 4 de chaque côté. $\;10^6 \div 10^4 = 10^2$
:::

::: explication
Multiplier par 10, c'est rendre un nombre 10 fois plus grand : chaque chiffre monte d'un rang. Multiplier par $10^4$, c'est le faire 4 fois.

Pour $10^2 \times 10^3$, pas besoin de règle : j'écris tous les 10 à la suite, j'en compte 5. Pour $10^6 \div 10^4$, j'écris 6 facteurs 10 en haut, 4 en bas : 4 s'en vont, il en reste 2.

[plus simple]

Je décale la virgule d'autant de rangs que l'exposant : vers la droite s'il est positif, vers la gauche s'il est négatif.
:::
::::

## 3. Notation scientifique et préfixes

::::colonnes
::: definition La notation scientifique
Un nombre s'écrit $a \times 10^n$, avec **un seul chiffre, différent de 0, avant la virgule** de $a$.

$45\,000 = 4{,}5 \times 10^4$ ; $\;0{,}00062 = 6{,}2 \times 10^{-4}$

$37 \times 10^2$ ne l'est pas : $37 = 3{,}7 \times 10$, donc $37 \times 10^2 = 3{,}7 \times 10^3$.

Pour comparer, je regarde d'abord l'exposant : $9 \times 10^3 < 1{,}2 \times 10^4$.
:::

::: explication
On place la virgule juste après le premier chiffre qui n'est pas 0, puis on compte de combien de rangs elle a bougé : c'est l'exposant. $45\,000$ : la virgule saute 4 rangs, donc $10^4$. $0{,}00062$ : elle saute 4 rangs dans l'autre sens, donc $10^{-4}$.

Un grand nombre a un exposant positif ; un nombre plus petit que 1, un exposant négatif.

[plus simple]

Un chiffre avant la virgule, puis × une puissance de 10. Le plus grand exposant donne le plus grand nombre.
:::

[colonne]

::: astuce Les préfixes, de nano à giga
| giga | méga | kilo | milli | micro | nano |
|---|---|---|---|---|---|
| G | M | k | m | µ | n |
| $10^9$ | $10^6$ | $10^3$ | $10^{-3}$ | $10^{-6}$ | $10^{-9}$ |

1 Go $= 10^9$ octets ; 1 nm $= 10^{-9}$ m.
:::

::: explication
Tu les croises tous les jours. Un kilomètre, c'est $10^3$ m, soit 1 000 m. Un téléphone de 128 Go contient $128 \times 10^9$ octets. Un millimètre, c'est $10^{-3}$ m.

[plus simple]

Kilo, méga, giga : mille, million, milliard. Milli, micro, nano : millième, millionième, milliardième.
:::
::::

::: retenir
- $a^n = a \times a \times \dots \times a$ ($n$ facteurs) ; les puissances passent avant × et ÷
- $10^n$ : 1 suivi de $n$ zéros ; $10^{-n}$ : le 1 au $n$-ième rang après la virgule ; $10^0 = 1$
- Notation scientifique : $a \times 10^n$, **un seul chiffre non nul avant la virgule**
- Préfixes : giga $10^9$, méga $10^6$, kilo $10^3$, milli $10^{-3}$, micro $10^{-6}$, nano $10^{-9}$
:::
